import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpResponse } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { from, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { TokenStorageService } from '../auth/token-storage.service';

/** Méthodes mutantes qui doivent être mises en file d'attente hors-ligne */
const QUEUEABLE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Routes critiques concernées par le mode offline */
const OFFLINE_PATHS = ['/presences', '/pointage', '/acquis', '/appreciations'];

function isCriticalRoute(url: string): boolean {
  return OFFLINE_PATHS.some((p) => url.includes(p));
}

export const offlineInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const injector = inject(Injector);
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
  return from(import('../services/offline-sync.service')).pipe(
    switchMap(({ OfflineSyncService }) =>
      from(injector.get(OfflineSyncService).enqueue(req.url, req.method, req.body, token)),
    ),
    map(() => new HttpResponse({ status: 202, body: { queued: true } })),
  );
};
