import { Component, computed, inject, signal, OnInit, OnDestroy, ElementRef, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { UnreadMessagesService } from '../../core/services/unread-messages.service';
import { AgendaBadgeService } from '../../core/services/agenda-badge.service';
import { TranslationService } from '../../core/services/translation.service';
import { NotificationsApiService } from '../../core/services/notifications-api.service';
import { PreferencesService } from '../../core/services/preferences.service';

const ROLE_I18N_KEYS: Record<string, string> = {
  ADMIN:             'roles.admin',
  DIRECTEUR:         'roles.directeur',
  ENSEIGNANT:        'roles.enseignant',
  PARENT:            'roles.parent',
};

// Labels « en dur » pour les rôles institutionnels (pas d'i18n nécessaire).
const ROLE_TUTELLE_LABELS: Record<string, string> = {
  SUPERVISEUR_MENA:  'Cabinet Ministériel MENA-CI',
  SUPERVISEUR_DRENA: 'Direction Régionale (DRENA)',
  SUPERVISEUR_IEPP:  'Inspection (IEPP)',
  SUPER_ADMIN:       'Administration plateforme Doniso',
};

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './nav.component.html',
})
export class NavComponent implements OnInit, OnDestroy {
  readonly auth           = inject(AuthService);
  private elementRef      = inject(ElementRef<HTMLElement>);
  private unreadMessages  = inject(UnreadMessagesService);
  private agendaBadge     = inject(AgendaBadgeService);
  private notifApi        = inject(NotificationsApiService);
  private router          = inject(Router);
  readonly preferences    = inject(PreferencesService);
  readonly ts             = inject(TranslationService);

  readonly agendaBadgeCount  = this.agendaBadge.count;
  readonly notifCount        = this.notifApi.unreadCount;

  navOpen  = signal(this.isDesktopViewport());
  darkMode = computed(() => ['dark', 'contrast'].includes(this.preferences.effectiveTheme()));

  toggleNav(): void  { this.navOpen.update(v => !v); }
  closeNav(): void   { this.navOpen.set(false); }

  toggleLang(): void {
    const cycle: Record<string, 'fr' | 'ar' | 'en'> = { fr: 'ar', ar: 'en', en: 'fr' };
    void this.ts.setLang(cycle[this.ts.lang()]);
  }

  toggleDark(): void {
    this.preferences.toggleTheme();
  }

  openPreferences(): void {
    this.preferences.openPanel();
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
    // Priorité aux rôles institutionnels (un superviseur MENA n'est pas
    // affiché comme "PARENT" même si le label de ce dernier serait techniquement matchable).
    for (const r of ['SUPER_ADMIN', 'SUPERVISEUR_MENA', 'SUPERVISEUR_DRENA', 'SUPERVISEUR_IEPP']) {
      if (roles.includes(r as never)) return ROLE_TUTELLE_LABELS[r];
    }
    for (const r of ['ADMIN', 'DIRECTEUR', 'ENSEIGNANT', 'PARENT']) {
      if (roles.includes(r as never)) return this.ts.t(ROLE_I18N_KEYS[r]);
    }
    return '';
  }

  get avatarColor(): string {
    const colors = ['#4f46e5','#10b981','#7c3aed','#f59e0b','#0891b2','#ef4444'];
    const idx = (this.user?.email ?? '').charCodeAt(0) % colors.length;
    return colors[idx];
  }

  isDirecteurOrAdmin(): boolean { return this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN'); }
  isAdmin(): boolean            { return this.auth.hasRole('ADMIN'); }
  isParent(): boolean           { return this.auth.hasRole('PARENT'); }
  isEnseignant(): boolean       { return this.auth.hasRole('ENSEIGNANT') && !this.isDirecteurOrAdmin(); }
  isStaff(): boolean            { return !this.isParent(); }
  isSuperviseur(): boolean      { return this.auth.hasRole('SUPERVISEUR_IEPP') || this.auth.hasRole('SUPERVISEUR_DRENA'); }
  isMena(): boolean             { return this.auth.hasRole('SUPERVISEUR_MENA'); }
  /** Administration plateforme Doniso — accès console multi-tenant. */
  isSuperAdmin(): boolean       { return this.auth.hasRole('SUPER_ADMIN'); }
  /** Autorité de tutelle ou éditeur — pas attaché à une école. */
  isTutelle(): boolean          { return this.isMena() || this.isSuperviseur() || this.isSuperAdmin(); }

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

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.navOpen()) return;
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.closeNav();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.syncNavWithViewport();
  }

  private tickClock(): void {
    const localeMap: Record<string, string> = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-SA' };
    const locale = localeMap[this.ts.lang()] ?? 'fr-FR';
    const now = new Date();
    this.heureActuelle.set(now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    this.dateActuelle.set(now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }));
  }

  private loadUnread(): void {
    const ecoleId = this.user?.ecoleId;
    if (!ecoleId) return;
    this.unreadMessages.refresh(ecoleId);
    this.notifApi.refresh(ecoleId);
    if (this.isParent()) this.agendaBadge.refresh(ecoleId);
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

  private isDesktopViewport(): boolean {
    return typeof window !== 'undefined' && window.innerWidth > 768;
  }

  private syncNavWithViewport(): void {
    if (!this.isDesktopViewport()) {
      this.navOpen.set(false);
    }
  }
}
