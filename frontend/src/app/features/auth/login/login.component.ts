import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth/auth.service';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly ts    = inject(TranslationService);

  email = signal('');
  password = signal('');
  loading = signal(false);
  error = signal<string | null>(null);
  showPassword = signal(false);
  audience = signal<'institution' | 'family'>(this.readAudienceFromRoute());
  readonly audienceIsFamily = computed(() => this.audience() === 'family');

  setAudience(audience: 'institution' | 'family'): void {
    this.audience.set(audience);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { audience: audience === 'family' ? 'family' : null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  contentKey(key: string): string {
    return this.audienceIsFamily() ? `login.family.${key}` : `login.${key}`;
  }

  onSubmit() {
    if (!this.email() || !this.password()) return;

    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.email(), this.password()).subscribe({
      next: () => void this.router.navigate([this.landingRouteForUser()]),
      error: (err: unknown) => {
        this.error.set(this.getErrorMessage(err));
        this.loading.set(false);
      },
    });
  }

  /**
   * Choisit la route de destination après login en fonction du rôle :
   *  - SUPER_ADMIN       → console concepteur (multi-tenant)
   *  - SUPERVISEUR_MENA  → espace ministère (Pilotage National)
   *  - SUPERVISEUR_IEPP/DRENA → espace pilotage territorial
   *  - Autres → /eleves (espace école standard)
   */
  private landingRouteForUser(): string {
    if (this.auth.hasRole('SUPER_ADMIN'))       return '/supervision';
    if (this.auth.hasRole('SUPERVISEUR_MENA'))  return '/pilotage-national';
    if (this.auth.hasRole('SUPERVISEUR_IEPP'))  return '/pilotage-territorial';
    if (this.auth.hasRole('SUPERVISEUR_DRENA')) return '/pilotage-territorial';
    return '/eleves';
  }

  private getErrorMessage(err: unknown): string {
    const status = this.getErrorStatus(err);

    if (status === 0) {
      return "Impossible de joindre le backend. Vérifie la connexion ou l'URL de l'API.";
    }

    if (status === 401) {
      return 'Identifiants invalides. Veuillez réessayer.';
    }

    const backendMessage = this.getBackendMessage(err);
    if (backendMessage) {
      return backendMessage;
    }

    if (err instanceof Error && err.message) {
      return `Erreur lors de la connexion: ${err.message}`;
    }

    const fallbackMessage = this.describeUnknownError(err);
    return fallbackMessage
      ? `Erreur lors de la connexion: ${fallbackMessage}`
      : 'Erreur lors de la connexion: erreur inattendue.';
  }

  private getErrorStatus(err: unknown): number | null {
    if (err instanceof HttpErrorResponse) {
      return err.status;
    }

    if (typeof err === 'object' && err !== null && 'status' in err) {
      const status = (err as { status?: unknown }).status;
      return typeof status === 'number' ? status : null;
    }

    return null;
  }

  private getBackendMessage(err: unknown): string {
    if (typeof err !== 'object' || err === null) return '';

    const maybeError = err as {
      error?: unknown;
      message?: unknown;
    };

    const directMessage =
      typeof maybeError.message === 'string' ? maybeError.message.trim() : '';
    if (directMessage) return directMessage;

    const nestedMessage =
      typeof maybeError.error === 'object' && maybeError.error !== null && 'message' in maybeError.error
        ? String((maybeError.error as { message?: unknown }).message ?? '').trim()
        : '';

    return nestedMessage;
  }

  private describeUnknownError(err: unknown): string {
    if (typeof err === 'string') {
      return err.trim();
    }

    if (typeof err !== 'object' || err === null) {
      return '';
    }

    const parts: string[] = [];
    const maybeErr = err as {
      status?: unknown;
      statusText?: unknown;
      message?: unknown;
      error?: unknown;
    };

    if (typeof maybeErr.status === 'number') {
      parts.push(`status ${maybeErr.status}`);
    }

    if (typeof maybeErr.statusText === 'string' && maybeErr.statusText.trim()) {
      parts.push(maybeErr.statusText.trim());
    }

    if (typeof maybeErr.message === 'string' && maybeErr.message.trim()) {
      parts.push(maybeErr.message.trim());
    } else if (typeof maybeErr.error === 'string' && maybeErr.error.trim()) {
      parts.push(maybeErr.error.trim());
    }

    return parts.join(' - ');
  }

  private readAudienceFromRoute(): 'institution' | 'family' {
    const rawAudience = this.route.snapshot.queryParamMap.get('audience')?.toLowerCase();
    if (rawAudience === 'family' || rawAudience === 'parent' || rawAudience === 'parents' || rawAudience === 'eleve' || rawAudience === 'student') {
      return 'family';
    }
    return 'institution';
  }
}
