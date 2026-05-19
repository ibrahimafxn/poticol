import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { NotificationsApiService, AppNotification } from '../../core/services/notifications-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { TranslationService } from '../../core/services/translation.service';

const TYPE_ICONS: Record<string, string> = {
  NOUVEAU_MESSAGE:      '✉️',
  ABSENCE_ENREGISTREE:  '📅',
  NOUVEAU_ACQUIS:       '🎯',
  CONSENTEMENT_EXPIRE:  '🔐',
  EXPORT_DISPONIBLE:    '📄',
  ALERTE_ACCES:         '⚠️',
};

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.scss',
})
export class NotificationsComponent implements OnInit {
  private notifApi = inject(NotificationsApiService);
  private auth     = inject(AuthService);
  readonly ts      = inject(TranslationService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly Math = Math;

  notifications = signal<AppNotification[]>([]);
  loading       = signal(true);
  marking       = signal(false);
  total         = signal(0);
  page          = signal(1);
  readonly LIMIT = 20;

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.notifApi.getAll(this.ecoleId, this.page(), this.LIMIT)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.notifications.set(res.items);
          this.total.set(res.total);
        },
        error: () => {},
      });
  }

  markRead(n: AppNotification): void {
    if (n.lue) return;
    this.notifApi.markAsRead(n._id).subscribe({
      next: (updated) => {
        this.notifications.update(list => list.map(x => x._id === updated._id ? updated : x));
        this.notifApi.refresh(this.ecoleId);
      },
    });
  }

  markAll(): void {
    this.marking.set(true);
    this.notifApi.markAllAsRead(this.ecoleId)
      .pipe(finalize(() => this.marking.set(false)))
      .subscribe({
        next: () => {
          this.notifications.update(list => list.map(n => ({ ...n, lue: true })));
          this.notifApi.unreadCount.set(0);
        },
      });
  }

  prev(): void { if (this.page() > 1) { this.page.update(p => p - 1); this.load(); } }
  next(): void { if (this.page() * this.LIMIT < this.total()) { this.page.update(p => p + 1); this.load(); } }

  icon(type: string): string { return TYPE_ICONS[type] ?? '🔔'; }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }
}
