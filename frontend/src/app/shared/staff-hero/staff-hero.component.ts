import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-staff-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './staff-hero.component.html',
})
export class StaffHeroComponent {
  readonly auth = inject(AuthService);
  readonly ts   = inject(TranslationService);

  get visible(): boolean {
    return this.auth.isAuthenticated() && !this.auth.hasRole('PARENT');
  }

  get isAdmin(): boolean {
    return this.auth.hasRole('ADMIN') || this.auth.hasRole('DIRECTEUR');
  }

  get prenom(): string {
    const u = this.auth.currentUser();
    return u?.prenom ?? u?.nom ?? u?.email?.split('@')[0] ?? '';
  }

  get tag(): string {
    if (this.auth.hasRole('ADMIN'))      return this.ts.t('hero.espaceAdmin');
    if (this.auth.hasRole('DIRECTEUR'))  return this.ts.t('hero.espaceDirection');
    if (this.auth.hasRole('ENSEIGNANT')) return this.ts.t('hero.espacePedagogique');
    if (this.auth.hasRole('ATSEM'))      return this.ts.t('hero.espaceAtsem');
    return this.ts.t('hero.espaceEquipe');
  }

  get subtitle(): string {
    const key = (this.auth.hasRole('ADMIN') || this.auth.hasRole('DIRECTEUR'))
      ? 'hero.soustitrePilotage'
      : 'hero.soustritreEnseignant';
    return `${this.ts.t(key)} <strong>LadoniSô</strong>`;
  }

  get mascotLeft(): string {
    if (this.auth.hasRole('ADMIN'))      return '🦄';
    if (this.auth.hasRole('DIRECTEUR'))  return '🌈';
    if (this.auth.hasRole('ENSEIGNANT')) return '🌻';
    return '🐝';
  }

  get mascotRight(): string {
    if (this.auth.hasRole('ADMIN'))      return '⭐';
    if (this.auth.hasRole('DIRECTEUR'))  return '🎉';
    if (this.auth.hasRole('ENSEIGNANT')) return '🦋';
    return '🌸';
  }
}
