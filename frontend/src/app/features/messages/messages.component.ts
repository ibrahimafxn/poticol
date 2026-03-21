import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { MessagesApiService, Message } from '../../core/services/messages-api.service';
import { AuthService } from '../../core/auth/auth.service';


@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './messages.component.html',
})
export class MessagesComponent implements OnInit {
  private messagesApi = inject(MessagesApiService);
  readonly auth = inject(AuthService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  activeTab = signal<'inbox' | 'sent'>('inbox');
  inbox = signal<Message[]>([]);
  sent = signal<Message[]>([]);
  unreadCount = signal(0);
  showCompose = signal(false);

  newSujet = signal('');
  newCorps = signal('');
  newDestinataire = signal('');

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  ngOnInit(): void {
    this.loadInbox();
    this.loadUnread();
  }

  loadInbox(): void {
    this.loading.set(true);
    this.error.set(null);

    this.messagesApi
      .getInbox(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.inbox.set(data),
        error: () => this.error.set('Impossible de charger la boîte de réception.'),
      });
  }

  loadSent(): void {
    this.loading.set(true);
    this.error.set(null);

    this.messagesApi
      .getSent(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.sent.set(data),
        error: () => this.error.set('Impossible de charger les messages envoyés.'),
      });
  }

  loadUnread(): void {
    this.messagesApi.countUnread(this.ecoleId).subscribe({
      next: (res) => this.unreadCount.set(res.nonLus),
      error: () => {},
    });
  }

  switchTab(tab: 'inbox' | 'sent'): void {
    this.activeTab.set(tab);
    if (tab === 'inbox') {
      this.loadInbox();
    } else {
      this.loadSent();
    }
  }

  sendMessage(): void {
    if (!this.newDestinataire() || !this.newSujet() || !this.newCorps()) {
      return;
    }
    if (!confirm(`Envoyer le message "${this.newSujet()}" ?`)) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.messagesApi
      .send({
        ecoleId: this.ecoleId,
        destinataireId: this.newDestinataire(),
        sujet: this.newSujet(),
        corps: this.newCorps(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Message envoyé.');
          this.showCompose.set(false);
          this.newSujet.set('');
          this.newCorps.set('');
          this.newDestinataire.set('');
          this.loadUnread();
        },
        error: () => this.error.set("Impossible d'envoyer le message."),
      });
  }

  markRead(id: string): void {
    this.messagesApi.markAsRead(id).subscribe({
      next: () => {
        this.inbox.update((msgs) =>
          msgs.map((m) => (m._id === id ? { ...m, lu: true } : m)),
        );
        this.loadUnread();
      },
      error: () => {},
    });
  }

  deleteMsg(id: string): void {
    if (!confirm('Supprimer ce message ?')) return;
    this.messagesApi.deleteMessage(id).subscribe({
      next: () => {
        this.inbox.update((msgs) => msgs.filter((m) => m._id !== id));
        this.sent.update((msgs) => msgs.filter((m) => m._id !== id));
      },
      error: () => this.error.set('Impossible de supprimer le message.'),
    });
  }
}
