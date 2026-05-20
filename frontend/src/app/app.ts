import { Component, computed, DestroyRef, inject, Injector, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { NavComponent } from './shared/nav/nav.component';
import { ConfirmModalComponent } from './shared/confirm-modal/confirm-modal.component';
import { ParentHeroComponent } from './shared/parent-hero/parent-hero.component';
import { StaffHeroComponent } from './shared/staff-hero/staff-hero.component';
import { FooterComponent } from './shared/footer/footer.component';
import { ToastComponent } from './shared/toast/toast.component';
import { BottomNavComponent } from './shared/bottom-nav/bottom-nav.component';
import { OfflineBannerComponent } from './shared/offline-banner/offline-banner.component';
import { PreferencesPanelComponent } from './shared/preferences-panel/preferences-panel.component';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavComponent, ConfirmModalComponent, ParentHeroComponent, StaffHeroComponent, FooterComponent, ToastComponent, BottomNavComponent, OfflineBannerComponent, PreferencesPanelComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  readonly auth = inject(AuthService);
  private injector = inject(Injector);
  private router = inject(Router);
  // Capturé à l'injection pour pouvoir être passé à takeUntilDestroyed()
  // depuis ngOnInit (qui n'est pas un contexte d'injection — cf. NG0203).
  private destroyRef = inject(DestroyRef);
  private currentUrl = signal(this.router.url);
  readonly isLoginRoute = computed(() => this.currentUrl().startsWith('/login'));
  readonly showAuthenticatedChrome = computed(() => this.auth.isAuthenticated() && !this.isLoginRoute());

  ngOnInit(): void {
    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.currentUrl.set(event.urlAfterRedirects);
        }
      });

    if (environment.pushNotificationsEnabled) {
      void import('./core/services/push-notifications.service').then(({ PushNotificationsService }) =>
        this.injector.get(PushNotificationsService).init(),
      );
    }
  }
}
