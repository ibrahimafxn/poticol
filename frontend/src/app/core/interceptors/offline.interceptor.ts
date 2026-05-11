import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError, of } from 'rxjs';
import { OfflineSyncService } from '../services/offline-sync.service';
import { TokenStorageService } from '../auth/token-storage.service';

/** Méthodes mutantes qui doivent être mises en file d'attente hors-ligne */
const QUEUEABLE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Routes critiques concernées par le mode offline */
const OFFLINE_PATHS = ['/presences', '/pointage'];

function isCriticalRoute(url: string): boolean {
  return OFFLINE_PATHS.some((p) => url.includes(p));
}

export const offlineInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const sync    = inject(OfflineSyncService);
  const storage = inject(TokenStorageService);

  if (
    navigator.onLine ||
    !QUEUEABLE_METHODS.has(req.method) ||
    !isCriticalRoute(req.url)
  ) {
    return next(req);
  }

  // Hors-ligne + mutation critique → on met en queue
  const token = storage.getAccessToken() ?? '';
  sync.enqueue(req.url, req.method, req.body, token);

  // On retourne une réponse fictive 202 pour ne pas bloquer l'UI
  return of(new HttpResponse({ status: 202, body: { queued: true } }));
};
