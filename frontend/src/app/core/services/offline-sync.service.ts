import { Injectable, inject, signal, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { OfflineDbService } from './offline-db.service';

const MAX_RETRIES = 5;

@Injectable({ providedIn: 'root' })
export class OfflineSyncService implements OnDestroy {
  private http   = inject(HttpClient);
  private db     = inject(OfflineDbService);

  /** Nombre d'actions en attente (lu par le bandeau UI) */
  readonly pendingCount = signal(0);
  readonly isSyncing    = signal(false);

  private onlineHandler  = () => this.sync();
  private refreshTimer?: ReturnType<typeof setInterval>;

  constructor() {
    window.addEventListener('online', this.onlineHandler);
    // Refresh du compteur toutes les 10 s
    this.refreshTimer = setInterval(() => this.refreshCount(), 10_000);
    this.refreshCount();
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.onlineHandler);
    if (this.refreshTimer) clearInterval(this.refreshTimer);
  }

  get isOnline(): boolean {
    return navigator.onLine;
  }

  async enqueue(url: string, method: string, body: unknown, authToken?: string): Promise<void> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

    await this.db.enqueue({
      url,
      method: method.toUpperCase(),
      body: JSON.stringify(body),
      headers: JSON.stringify(headers),
    });
    await this.refreshCount();
  }

  async sync(): Promise<void> {
    if (this.isSyncing()) return;
    const items = await this.db.getAll();
    if (!items.length) return;

    this.isSyncing.set(true);
    for (const item of items) {
      if (!navigator.onLine) break;
      try {
        const headers = new HttpHeaders(JSON.parse(item.headers));
        await lastValueFrom(
          this.http.request(item.method, item.url, { body: JSON.parse(item.body), headers }),
        );
        await this.db.remove(item.id!);
      } catch {
        if (item.retries >= MAX_RETRIES) {
          await this.db.remove(item.id!);
        } else {
          await this.db.incrementRetry(item.id!);
        }
      }
    }
    this.isSyncing.set(false);
    await this.refreshCount();
  }

  private async refreshCount(): Promise<void> {
    const n = await this.db.count();
    this.pendingCount.set(n);
  }
}
