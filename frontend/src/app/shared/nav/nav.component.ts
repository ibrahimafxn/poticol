import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './nav.component.html',
})
export class NavComponent {
  readonly auth = inject(AuthService);

  isDirecteurOrAdmin(): boolean {
    return this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN');
  }

  isParent(): boolean {
    return this.auth.hasRole('PARENT');
  }

  isStaff(): boolean {
    return !this.isParent();
  }

  logout(): void {
    this.auth.logout();
  }
}
