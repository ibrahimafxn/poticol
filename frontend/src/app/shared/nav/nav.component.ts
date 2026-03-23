import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { UnreadMessagesService } from '../../core/services/unread-messages.service';
import { TranslationService } from '../../core/services/translation.service';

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
  readonly auth           = inject(AuthService);
  private unreadMessages  = inject(UnreadMessagesService);
  private router          = inject(Router);
  readonly ts             = inject(TranslationService);

  navOpen  = signal(false);
  darkMode = signal(localStorage.getItem('darkMode') === '1');

  toggleNav(): void  { this.navOpen.update(v => !v); }
  closeNav(): void   { this.navOpen.set(false); }

  toggleLang(): void {
    const cycle: Record<string, 'fr' | 'ar' | 'en'> = { fr: 'ar', ar: 'en', en: 'fr' };
    void this.ts.setLang(cycle[this.ts.lang()]);
  }

  toggleDark(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    localStorage.setItem('darkMode', next ? '1' : '0');
    document.documentElement.classList.toggle('dark', next);
  }

  // Horloge
  heureActuelle  = signal('');
  dateActuelle   = signal('');
  private clockInterval?: ReturnType<typeof setInterval>;
  private unreadInterval?: ReturnType<typeof setInterval>;

  readonly unreadCount = this.unreadMessages.count;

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
    document.documentElement.classList.toggle('dark', this.darkMode());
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
    this.unreadMessages.refresh(ecoleId);
  }

  goSearch(event: Event): void {
    event.preventDefault();
    const form  = event.target as HTMLFormElement;
    const input = form.querySelector('input') as HTMLInputElement;
    const q     = input.value.trim();
    if (q) {
      void this.router.navigate(['/recherche'], { queryParams: { q } });
      input.value = '';
      this.closeNav();
    }
  }

  logout(): void { this.auth.logout(); }
}
