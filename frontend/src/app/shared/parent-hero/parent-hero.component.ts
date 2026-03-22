import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-parent-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './parent-hero.component.html',
})
export class ParentHeroComponent {
  readonly auth = inject(AuthService);

  get prenom(): string {
    const u = this.auth.currentUser();
    return (u as any)?.prenom ?? u?.email?.split('@')[0] ?? 'Parent';
  }

  get isParent(): boolean {
    return this.auth.hasRole('PARENT');
  }
}
