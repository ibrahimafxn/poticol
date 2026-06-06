import { Injectable, inject, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Subject } from 'rxjs';
import { TokenStorageService } from '../auth/token-storage.service';
import { environment } from '../../../environments/environment';

export interface SocketNewMessage {
  _id: string;
  sujet: string;
  corps: string;
  type?: 'texte' | 'vocal';
  audioUrl?: string | null;
  audioMimeType?: string | null;
  audioDurationSeconds?: number | null;
  audioSizeBytes?: number | null;
  expediteurId: string;
  expediteurEmail?: string;
  expediteurRole?: string;
  destinataireId: string;
  lu: boolean;
  createdAt: string;
}

const WS_URL = environment.apiUrl.replace('/api/v1', '');

@Injectable({ providedIn: 'root' })
export class ChatSocketService implements OnDestroy {
  private tokenStorage = inject(TokenStorageService);
  private socket: Socket | null = null;

  readonly newMessage$ = new Subject<SocketNewMessage>();
  readonly messageRead$ = new Subject<{ messageId: string }>();

  connect(): void {
    if (this.socket?.connected) return;
    const token = this.tokenStorage.getAccessToken();
    if (!token) return;

    this.socket = io(`${WS_URL}/messages`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    });

    this.socket.on('new_message', (msg: SocketNewMessage) => {
      this.newMessage$.next(msg);
    });

    this.socket.on('message_read', (data: { messageId: string }) => {
      this.messageRead$.next(data);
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
