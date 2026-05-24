import { Injectable, OnDestroy, inject } from '@angular/core';
import { Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { TokenStorageService } from '../auth/token-storage.service';
import { environment } from '../../../environments/environment';
import type { AppNotification, NotificationSettings } from './notifications-api.service';

const WS_URL = environment.apiUrl.replace('/api/v1', '');

@Injectable({ providedIn: 'root' })
export class NotificationsRealtimeService implements OnDestroy {
  private tokenStorage = inject(TokenStorageService);
  private socket: Socket | null = null;

  readonly notification$ = new Subject<AppNotification>();
  readonly settingsUpdated$ = new Subject<NotificationSettings>();

  connect(): void {
    if (this.socket?.connected) return;
    const token = this.tokenStorage.getAccessToken();
    if (!token) return;

    this.socket = io(`${WS_URL}/notifications`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    });

    this.socket.on('notification', (notification: AppNotification) => {
      this.notification$.next(notification);
    });

    this.socket.on('settings_updated', (settings: NotificationSettings) => {
      this.settingsUpdated$.next(settings);
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  get connected(): boolean {
    return this.socket?.connected ?? false;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
