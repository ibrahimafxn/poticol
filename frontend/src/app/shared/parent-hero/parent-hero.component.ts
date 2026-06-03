import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/auth/auth.service';
import { SchoolsApiService } from '../../core/services/schools-api.service';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-parent-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './parent-hero.component.html',
})
export class ParentHeroComponent {
  readonly auth = inject(AuthService);
  private readonly schoolsApi = inject(SchoolsApiService);
  private readonly destroyRef = inject(DestroyRef);
  readonly ts = inject(TranslationService);
  readonly schoolName = signal<string>('');

  constructor() {
    const ecoleId = this.auth.currentUser()?.ecoleId;
    if (!this.auth.hasRole('PARENT') || !ecoleId) return;
    this.schoolsApi
      .getPublicLoginBranding(ecoleId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (school) => this.schoolName.set(school?.nom ?? ''),
        error: () => this.schoolName.set(''),
      });
  }

  get prenom(): string {
    const u = this.auth.currentUser();
    return u?.prenom ?? u?.nom ?? this.ts.t('hero.famille');
  }

  get isParent(): boolean {
    return this.auth.hasRole('PARENT');
  }

  get schoolLabel(): string {
    return this.schoolName() || 'votre école';
  }
}
