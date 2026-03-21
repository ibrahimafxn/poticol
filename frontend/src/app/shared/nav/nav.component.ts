import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { MessagesApiService } from '../../core/services/messages-api.service';

const ROLE_LABELS: Record<string, string> = {
  ADMIN:      'Administrateur',
  DIRECTEUR:  'Directeur',
  ENSEIGNANT: 'Enseignant',
  PARENT:     'Parent',
};

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './nav.component.html',
})
export class NavComponent implements OnInit, OnDestroy {
  readonly auth        = inject(AuthService);
  private messagesApi  = inject(MessagesApiService);

  // Horloge
  heureActuelle  = signal('');
  dateActuelle   = signal('');
  private clockInterval?: ReturnType<typeof setInterval>;
  private unreadInterval?: ReturnType<typeof setInterval>;

  // Messages non lus
  unreadCount = signal(0);

  get user() { return this.auth.currentUser(); }

  get initiales(): string {
    const email = this.user?.email ?? '';
    const parts = email.split('@')[0].split(/[._-]/);
    return parts.slice(0, 2).map(p => p[0]?.toUpperCase() ?? '').join('') || '?';
  }

  get roleLabel(): string {
    const roles = this.user?.roles ?? [];
    for (const r of ['ADMIN', 'DIRECTEUR', 'ENSEIGNANT', 'PARENT']) {
      if (roles.includes(r as never)) return ROLE_LABELS[r];
    }
    return '';
  }

  get avatarColor(): string {
    const colors = ['#1565c0','#2e7d32','#6a1b9a','#e65100','#00838f','#c62828'];
    const idx = (this.user?.email ?? '').charCodeAt(0) % colors.length;
    return colors[idx];
  }

  isDirecteurOrAdmin(): boolean { return this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN'); }
  isParent(): boolean           { return this.auth.hasRole('PARENT'); }
  isStaff(): boolean            { return !this.isParent(); }

  ngOnInit(): void {
    this.tickClock();
    this.clockInterval = setInterval(() => this.tickClock(), 1000);
    this.loadUnread();
    this.unreadInterval = setInterval(() => this.loadUnread(), 60_000);
  }

  ngOnDestroy(): void {
    clearInterval(this.clockInterval);
    clearInterval(this.unreadInterval);
  }

  private tickClock(): void {
    const now = new Date();
    this.heureActuelle.set(now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    this.dateActuelle.set(now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
  }

  private loadUnread(): void {
    const ecoleId = this.user?.ecoleId;
    if (!ecoleId) return;
    this.messagesApi.countUnread(ecoleId).subscribe({
      next: ({ nonLus }) => this.unreadCount.set(nonLus),
      error: () => {},
    });
  }

  logout(): void { this.auth.logout(); }
}
