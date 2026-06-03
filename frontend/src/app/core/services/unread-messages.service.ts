import { Injectable, inject, signal } from '@angular/core';
import { MessagesApiService } from './messages-api.service';

@Injectable({ providedIn: 'root' })
export class UnreadMessagesService {
  private messagesApi = inject(MessagesApiService);

  readonly count = signal(0);

  refresh(ecoleId: string): void {
    this.messagesApi.countUnread(ecoleId).subscribe({
      next: ({ nonLus }) => this.count.set(nonLus),
      error: () => {},
    });
  }

  increment(): void {
    this.count.update((n) => n + 1);
  }

  decrement(): void {
    this.count.update((n) => Math.max(0, n - 1));
  }
}
