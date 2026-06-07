import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import {
  SchoolLoginDirectoryItem,
  SchoolsApiService,
} from '../../../core/services/schools-api.service';
import { PwaBrandingService } from '../../../core/services/pwa-branding.service';

@Component({
  selector: 'app-access-portal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './access-portal.component.html',
  styleUrl: './access-portal.component.scss',
})
export class AccessPortalComponent {
  private readonly schoolsApi = inject(SchoolsApiService);
  private readonly pwaBranding = inject(PwaBrandingService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly search$ = new Subject<string>();

  readonly schoolQuery = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly results = signal<SchoolLoginDirectoryItem[]>([]);
  readonly hasTypedEnough = computed(() => this.schoolQuery().trim().length >= 2);

  constructor() {
    this.redirectFromGeneralLogin();
    this.search$
      .pipe(
        debounceTime(250),
        distinctUntilChanged(),
        switchMap((query) => {
          const trimmed = query.trim();
          if (trimmed.length < 2) {
            this.loading.set(false);
            this.error.set(null);
            this.results.set([]);
            return of([]);
          }
          this.loading.set(true);
          this.error.set(null);
          return this.schoolsApi.searchPublicDirectory(trimmed);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (schools) => {
          this.results.set(schools);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.results.set([]);
          this.error.set(this.describeSearchError(err));
        },
      });
  }

  onSchoolQueryChange(value: string): void {
    this.schoolQuery.set(value);
    this.search$.next(value);
  }

  goToMinistryLogin(): void {
    void this.router.navigate(['/login/ministere']);
  }

  goToSchoolLogin(schoolId: string): void {
    this.pwaBranding.rememberSchoolContext(schoolId);
    void this.router.navigate(['/login/ecole', schoolId]);
  }

  typeLabel(type: string): string {
    const labels: Record<string, string> = {
      prescolaire: 'Préscolaire',
      maternelle: 'Maternelle',
      maternelle_primaire: 'Maternelle + primaire',
      primaire: 'Primaire',
      college: 'Collège',
      lycee: 'Lycée',
      mixte: 'Mixte',
    };
    return labels[type] ?? type;
  }

  private describeSearchError(err: unknown): string {
    if (err instanceof HttpErrorResponse && err.status === 0) {
      return "Impossible de charger l'annuaire des écoles pour le moment.";
    }
    return 'La recherche des écoles est momentanément indisponible.';
  }

  private redirectFromGeneralLogin(): void {
    if (this.route.snapshot.data['skipGeneralLoginRedirect']) return;
    const schoolId = this.pwaBranding.preferredSchoolId();
    if (schoolId) {
      void this.router.navigate(['/login/ecole', schoolId], {
        queryParams: { audience: 'family' },
        replaceUrl: true,
      });
      return;
    }
    void this.router.navigate(['/login/ministere'], { replaceUrl: true });
  }
}
