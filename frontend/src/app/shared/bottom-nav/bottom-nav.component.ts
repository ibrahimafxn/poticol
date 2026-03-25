import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { UnreadMessagesService } from '../../core/services/unread-messages.service';
import { NotificationsApiService } from '../../core/services/notifications-api.service';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="bottom-nav">
      @if (isParent()) {
        <a routerLink="/parent-dashboard" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">🏡</span><span class="bn-label">Accueil</span>
        </a>
        <a routerLink="/eleves" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">👧</span><span class="bn-label">Enfants</span>
        </a>
        <a routerLink="/messages" routerLinkActive="bn-active" class="bn-item bn-item--badge">
          <span class="bn-icon">✉️</span>
          @if (unreadCount() > 0) { <span class="bn-badge">{{ unreadCount() }}</span> }
          <span class="bn-label">Messages</span>
        </a>
        <a routerLink="/journal-de-vie" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">📖</span><span class="bn-label">Journal</span>
        </a>
        <a routerLink="/notifications" routerLinkActive="bn-active" class="bn-item bn-item--badge">
          <span class="bn-icon">🔔</span>
          @if (notifCount() > 0) { <span class="bn-badge">{{ notifCount() }}</span> }
          <span class="bn-label">Notifs</span>
        </a>
      } @else if (isEnseignant()) {
        <a routerLink="/tableau-de-bord-enseignant" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">📊</span><span class="bn-label">TDB</span>
        </a>
        <a routerLink="/eleves" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">👧</span><span class="bn-label">Élèves</span>
        </a>
        <a routerLink="/presences" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">✅</span><span class="bn-label">Présences</span>
        </a>
        <a routerLink="/acquis" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">🎯</span><span class="bn-label">Acquis</span>
        </a>
        <a routerLink="/messages" routerLinkActive="bn-active" class="bn-item bn-item--badge">
          <span class="bn-icon">✉️</span>
          @if (unreadCount() > 0) { <span class="bn-badge">{{ unreadCount() }}</span> }
          <span class="bn-label">Messages</span>
        </a>
      } @else {
        <a routerLink="/dashboard" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">📊</span><span class="bn-label">TDB</span>
        </a>
        <a routerLink="/eleves" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">👧</span><span class="bn-label">Élèves</span>
        </a>
        <a routerLink="/presences" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">✅</span><span class="bn-label">Présences</span>
        </a>
        <a routerLink="/messages" routerLinkActive="bn-active" class="bn-item bn-item--badge">
          <span class="bn-icon">✉️</span>
          @if (unreadCount() > 0) { <span class="bn-badge">{{ unreadCount() }}</span> }
          <span class="bn-label">Messages</span>
        </a>
        <a routerLink="/agenda" routerLinkActive="bn-active" class="bn-item">
          <span class="bn-icon">📅</span><span class="bn-label">Agenda</span>
        </a>
      }
    </nav>
  `,
})
export class BottomNavComponent {
  private auth       = inject(AuthService);
  readonly unreadCount = inject(UnreadMessagesService).count;
  readonly notifCount  = inject(NotificationsApiService).unreadCount;

  isParent():    boolean { return this.auth.hasRole('PARENT'); }
  isEnseignant():boolean { return this.auth.hasRole('ENSEIGNANT') && !this.auth.hasRole('DIRECTEUR') && !this.auth.hasRole('ADMIN'); }
}
