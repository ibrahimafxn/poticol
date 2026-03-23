import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-staff-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './staff-hero.component.html',
})
export class StaffHeroComponent {
  readonly auth = inject(AuthService);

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
    if (this.auth.hasRole('ADMIN'))      return 'ESPACE ADMIN';
    if (this.auth.hasRole('DIRECTEUR'))  return 'ESPACE DIRECTION';
    if (this.auth.hasRole('ENSEIGNANT')) return 'ESPACE PÉDAGOGIQUE';
    if (this.auth.hasRole('ATSEM'))      return 'ESPACE ATSEM';
    return 'ESPACE ÉQUIPE';
  }

  get subtitle(): string {
    if (this.auth.hasRole('ADMIN') || this.auth.hasRole('DIRECTEUR'))
      return 'Gérez, pilotez et supervisez votre école <strong>LadoniSô</strong>';
    return 'Accompagnez et suivez vos élèves à <strong>LadoniSô</strong>';
  }
}
