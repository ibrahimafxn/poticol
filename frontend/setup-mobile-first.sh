#!/usr/bin/env bash

# ═══════════════════════════════════════════════════════════════
# SETUP SCRIPT — Initialiser améliorations UX/UI mobile-first
# Usage: bash setup-mobile-first.sh
# ═══════════════════════════════════════════════════════════════

set -e

echo "🚀 Installation UX/UI Mobile-First..."

# ─────────────────────────────────────────────────────────────
# 1. Créer fichiers services
# ─────────────────────────────────────────────────────────────

echo "📝 Créant services..."

# HapticService
cat > frontend/src/app/core/services/haptic.service.ts << 'EOF'
import { Injectable } from '@angular/core';

/**
 * Haptic Feedback Service — Vibration tactile natif
 * Patterns iOS compatibles
 */
@Injectable({ providedIn: 'root' })
export class HapticService {
  /**
   * Vibration patterns natifs iOS
   */
  static readonly Pattern = {
    ImpactLight: [10],                    // 10ms
    ImpactMedium: [50],                   // 50ms
    ImpactHeavy: [100],                   // 100ms
    NotificationWarning: [50, 100, 50],   // Double tap
    NotificationError: [100, 200, 100],   // Triple tap
    NotificationSuccess: [50, 50, 50],    // Triple short
  };

  /**
   * Trigger vibration
   * @param type Pattern name or custom ms array
   */
  static trigger(
    type:
      | 'light'
      | 'medium'
      | 'heavy'
      | 'warning'
      | 'error'
      | 'success'
      | number[]
  ): void {
    if (!navigator.vibrate) {
      console.debug('Vibration API not supported');
      return;
    }

    const patterns = {
      light: this.Pattern.ImpactLight,
      medium: this.Pattern.ImpactMedium,
      heavy: this.Pattern.ImpactHeavy,
      warning: this.Pattern.NotificationWarning,
      error: this.Pattern.NotificationError,
      success: this.Pattern.NotificationSuccess,
    };

    const pattern =
      typeof type === 'string' ? patterns[type] : type;
    navigator.vibrate(pattern);
  }

  /**
   * Stop vibration
   */
  static stop(): void {
    navigator.vibrate(0);
  }
}
EOF

echo "✅ HapticService créé"

# ScrollCollapseService
cat > frontend/src/app/core/services/scroll-collapse.service.ts << 'EOF'
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

/**
 * Scroll Collapse Service — Détection scroll up/down pour appbar
 */
@Injectable({ providedIn: 'root' })
export class ScrollCollapseService {
  private isCollapsed$ = new BehaviorSubject<boolean>(false);
  private lastScrollTop = 0;
  private scrollThreshold = 44; // Appbar height

  constructor() {
    this.initScrollListener();
  }

  /**
   * Observable indiquant si appbar est masqué
   */
  getCollapsedState(): Observable<boolean> {
    return this.isCollapsed$.asObservable().pipe(
      debounceTime(50) // Throttle updates
    );
  }

  /**
   * Initialize scroll listener
   */
  private initScrollListener(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener(
      'scroll',
      () => this.handleScroll(),
      { passive: true }
    );
  }

  /**
   * Handle scroll events
   */
  private handleScroll(): void {
    const scrollTop =
      window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > this.lastScrollTop) {
      // Scroll DOWN
      if (scrollTop > this.scrollThreshold) {
        this.isCollapsed$.next(true);
      }
    } else {
      // Scroll UP
      this.isCollapsed$.next(false);
    }

    this.lastScrollTop = Math.max(0, scrollTop);
  }
}
EOF

echo "✅ ScrollCollapseService créé"

# ─────────────────────────────────────────────────────────────
# 2. Créer directives
# ─────────────────────────────────────────────────────────────

echo "📝 Créant directives..."

# SwipeGestureDirective
cat > frontend/src/app/shared/directives/swipe-gesture.directive.ts << 'EOF'
import {
  Directive,
  EventEmitter,
  HostListener,
  Output,
} from '@angular/core';

/**
 * Swipe Gesture Directive — Détection swipe natif
 */
@Directive({
  selector: '[appSwipeGesture]',
  standalone: true,
})
export class SwipeGestureDirective {
  @Output() swipeLeft = new EventEmitter<void>();
  @Output() swipeRight = new EventEmitter<void>();
  @Output() swipeUp = new EventEmitter<void>();
  @Output() swipeDown = new EventEmitter<void>();

  private touchStartX = 0;
  private touchStartY = 0;
  private readonly SWIPE_THRESHOLD = 50; // pixels

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(event: TouchEvent): void {
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;

    const diffX = this.touchStartX - touchEndX;
    const diffY = this.touchStartY - touchEndY;

    if (Math.abs(diffX) > this.SWIPE_THRESHOLD) {
      diffX > 0 ? this.swipeLeft.emit() : this.swipeRight.emit();
    }

    if (Math.abs(diffY) > this.SWIPE_THRESHOLD) {
      diffY > 0 ? this.swipeUp.emit() : this.swipeDown.emit();
    }
  }
}
EOF

echo "✅ SwipeGestureDirective créé"

# LongPressDirective
cat > frontend/src/app/shared/directives/long-press.directive.ts << 'EOF'
import {
  Directive,
  EventEmitter,
  HostListener,
  Output,
} from '@angular/core';

/**
 * Long Press Directive — Détection long-press (700ms)
 */
@Directive({
  selector: '[appLongPress]',
  standalone: true,
})
export class LongPressDirective {
  @Output() longPress = new EventEmitter<MouseEvent | TouchEvent>();

  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly LONG_PRESS_DURATION = 700; // ms

  @HostListener('mousedown', ['$event'])
  @HostListener('touchstart', ['$event'])
  onPress(event: MouseEvent | TouchEvent): void {
    this.pressTimer = setTimeout(() => {
      this.longPress.emit(event);
    }, this.LONG_PRESS_DURATION);
  }

  @HostListener('mouseup')
  @HostListener('touchend')
  onRelease(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  @HostListener('mouseleave')
  onLeave(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }
}
EOF

echo "✅ LongPressDirective créé"

# ─────────────────────────────────────────────────────────────
# 3. Ajouter variables SCSS centralisées
# ─────────────────────────────────────────────────────────────

echo "📝 Ajoutant variables SCSS..."

# Créer _breakpoints.scss
cat > frontend/src/styles/_breakpoints.scss << 'EOF'
/* ═════════════════════════════════════════════════════════════
   BREAKPOINTS CENTRALISÉS
   iOS/Android device family coverage
   ═════════════════════════════════════════════════════════════ */

// Device breakpoints
$breakpoint-phone-compact: 374px;      // iPhone SE gen 1
$breakpoint-phone: 375px;              // iPhone 6/7/8/X/11/12/13/14
$breakpoint-phone-large: 428px;        // iPhone 14 Plus
$breakpoint-tablet: 600px;             // iPad mini (landscape)
$breakpoint-tablet-lg: 768px;          // iPad standard
$breakpoint-desktop: 1024px;           // iPad Pro / desktop

// Mixins
@mixin phone-compact {
  @media (max-width: #{$breakpoint-phone-compact}) {
    @content;
  }
}

@mixin phone {
  @media (min-width: #{$breakpoint-phone}) and
    (max-width: #{$breakpoint-phone-large - 1}) {
    @content;
  }
}

@mixin phone-large {
  @media (min-width: #{$breakpoint-phone-large}) and
    (max-width: #{$breakpoint-tablet - 1}) {
    @content;
  }
}

@mixin tablet {
  @media (min-width: #{$breakpoint-tablet}) and
    (max-width: #{$breakpoint-tablet-lg - 1}) {
    @content;
  }
}

@mixin tablet-lg {
  @media (min-width: #{$breakpoint-tablet-lg}) and
    (max-width: #{$breakpoint-desktop - 1}) {
    @content;
  }
}

@mixin desktop {
  @media (min-width: #{$breakpoint-desktop}) {
    @content;
  }
}

// Any device smaller than phone
@mixin mobile-only {
  @media (max-width: #{$breakpoint-phone-large - 1}) {
    @content;
  }
}

// Any device >= tablet
@mixin tablet-and-up {
  @media (min-width: #{$breakpoint-tablet}) {
    @content;
  }
}
EOF

echo "✅ _breakpoints.scss créé"

# Ajouter transitions unifiées à styles.scss
cat >> frontend/src/styles.scss << 'EOF'

/* ═════════════════════════════════════════════════════════════
   TRANSITIONS UNIFIÉES (Mobile-First)
   ═════════════════════════════════════════════════════════════ */

:root {
  // Standardized durations
  --transition-fast: 120ms;    // Feedback immédiat
  --transition-normal: 180ms;  // Mouvements UI
  --transition-slow: 280ms;    // Entrées/sorties

  // Standardized easing
  --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);        // iOS
  --ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275); // Bounce léger
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);     // Bounce fort
}

// Respect user preference
@media (prefers-reduced-motion: reduce) {
  * {
    --transition-fast: 0.01ms;
    --transition-normal: 0.01ms;
    --transition-slow: 0.01ms;
  }
}
EOF

echo "✅ Variables transitions ajoutées"

# ─────────────────────────────────────────────────────────────
# 4. Ajouter imports breakpoints dans styles.scss
# ─────────────────────────────────────────────────────────────

echo "📝 Important _breakpoints.scss dans styles.scss..."

# Check if import already exists
if ! grep -q "@import 'styles/_breakpoints'" frontend/src/styles.scss; then
  sed -i '1i @import "styles/breakpoints";' frontend/src/styles.scss
  echo "✅ Import breakpoints ajouté"
else
  echo "⚠️  Import déjà présent"
fi

# ─────────────────────────────────────────────────────────────
# 5. Créer fichier config préférences utilisateur
# ─────────────────────────────────────────────────────────────

echo "📝 Créant UserPreferencesService..."

cat > frontend/src/app/core/services/user-preferences.service.ts << 'EOF'
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * User Preferences — Dark mode, density, contrast
 */
@Injectable({ providedIn: 'root' })
export class UserPreferencesService {
  private darkMode$ = new BehaviorSubject<boolean>(
    this.getSystemDarkMode()
  );
  private density$ = new BehaviorSubject<'compact' | 'standard' | 'comfortable'>(
    'standard'
  );
  private highContrast$ = new BehaviorSubject<boolean>(
    this.getSystemContrast()
  );

  constructor() {
    this.initSystemPreferences();
  }

  private getSystemDarkMode(): boolean {
    return (
      window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
    );
  }

  private getSystemContrast(): boolean {
    return (
      window.matchMedia?.('(prefers-contrast: more)').matches ?? false
    );
  }

  private initSystemPreferences(): void {
    // Listen to system dark mode changes
    const darkModeQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    darkModeQuery?.addEventListener('change', (e) => {
      this.darkMode$.next(e.matches);
      this.applyTheme();
    });

    // Listen to high contrast
    const contrastQuery = window.matchMedia?.(
      '(prefers-contrast: more)'
    );
    contrastQuery?.addEventListener('change', (e) => {
      this.highContrast$.next(e.matches);
      this.applyTheme();
    });

    this.applyTheme();
  }

  setDarkMode(enabled: boolean): void {
    this.darkMode$.next(enabled);
    this.applyTheme();
  }

  setDensity(
    value: 'compact' | 'standard' | 'comfortable'
  ): void {
    this.density$.next(value);
    this.applyTheme();
  }

  setHighContrast(enabled: boolean): void {
    this.highContrast$.next(enabled);
    this.applyTheme();
  }

  getDarkMode$(): Observable<boolean> {
    return this.darkMode$.asObservable();
  }

  getDensity$(): Observable<
    'compact' | 'standard' | 'comfortable'
  > {
    return this.density$.asObservable();
  }

  getHighContrast$(): Observable<boolean> {
    return this.highContrast$.asObservable();
  }

  private applyTheme(): void {
    const root = document.documentElement;

    if (this.darkMode$.value) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (this.highContrast$.value) {
      root.classList.add('contrast');
    } else {
      root.classList.remove('contrast');
    }

    root.setAttribute('data-density', this.density$.value);
  }
}
EOF

echo "✅ UserPreferencesService créé"

# ─────────────────────────────────────────────────────────────
# 6. Créer example app.component avec tout activé
# ─────────────────────────────────────────────────────────────

echo "📝 Créant app.component example..."

cat > frontend/src/app/app-component-example.ts << 'EOF'
import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserPreferencesService } from './core/services/user-preferences.service';
import { ScrollCollapseService } from './core/services/scroll-collapse.service';
import { HapticService } from './core/services/haptic.service';
import { SwipeGestureDirective } from './shared/directives/swipe-gesture.directive';

/**
 * Root App Component — Avec améliorations UX/UI mobile-first
 */
@Component({
  selector: 'app-root',
  template: `
    <div
      class="app-root"
      appSwipeGesture
      (swipeRight)="goBack()"
      (swipeDown)="onRefresh()">

      <!-- Header avec collapse au scroll -->
      <header
        class="app-header"
        [class.is-hidden]="isAppbarHidden$ | async">
        <h1>LadoniSO</h1>
      </header>

      <!-- Main content -->
      <main class="app-main">
        <!-- Your pages here -->
        <router-outlet></router-outlet>
      </main>

      <!-- Settings button (bottom right) -->
      <button
        class="settings-fab"
        (click)="showSettings()"
        aria-label="Paramètres">
        ⚙️
      </button>
    </div>
  `,
  styles: [`
    .app-root {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    .app-header {
      position: sticky;
      top: 0;
      z-index: 10;
      padding: env(safe-area-inset-top) 1rem 1rem;
      background: var(--ios-surface);
      transition: transform var(--transition-normal) var(--ease-standard);

      &.is-hidden {
        transform: translateY(-100%);
      }
    }

    .app-main {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }

    .settings-fab {
      position: fixed;
      right: 1rem;
      bottom: calc(1rem + env(safe-area-inset-bottom));
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 0;
      background: var(--ios-blue);
      color: white;
      font-size: 1.5rem;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
      transition: transform var(--transition-fast) var(--ease-spring);

      &:active {
        transform: scale(0.92);
      }
    }
  `],
  standalone: true,
  imports: [CommonModule, SwipeGestureDirective],
})
export class AppComponent implements OnInit {
  isAppbarHidden$: Observable<boolean>;

  constructor(
    private preferences: UserPreferencesService,
    private scrollCollapse: ScrollCollapseService
  ) {
    this.isAppbarHidden$ = this.scrollCollapse.getCollapsedState();
  }

  ngOnInit(): void {
    // Initialize preferences
    this.preferences.getDarkMode$().subscribe((isDark) => {
      console.log('Dark mode:', isDark);
    });
  }

  goBack(): void {
    HapticService.trigger('light');
    window.history.back();
  }

  onRefresh(): void {
    HapticService.trigger('medium');
    window.location.reload();
  }

  showSettings(): void {
    HapticService.trigger('light');
    // Show settings modal
  }
}
EOF

echo "✅ app.component-example.ts créé"

# ─────────────────────────────────────────────────────────────
# 7. Afficher résumé
# ─────────────────────────────────────────────────────────────

echo ""
echo "════════════════════════════════════════════════════════"
echo "✅ SETUP COMPLÈTE!"
echo "════════════════════════════════════════════════════════"
echo ""
echo "📂 Fichiers créés:"
echo "  • frontend/src/app/core/services/haptic.service.ts"
echo "  • frontend/src/app/core/services/scroll-collapse.service.ts"
echo "  • frontend/src/app/core/services/user-preferences.service.ts"
echo "  • frontend/src/app/shared/directives/swipe-gesture.directive.ts"
echo "  • frontend/src/app/shared/directives/long-press.directive.ts"
echo "  • frontend/src/styles/_breakpoints.scss"
echo ""
echo "📚 Documentation:"
echo "  • frontend/ANALYSE-UX-UI-MOBILE-FIRST.md"
echo "  • frontend/RESUME-EXECUTIF-UX-UI.md"
echo "  • frontend/GUIDES-MIGRATION-COMPOSANTS.md"
echo ""
echo "🚀 Prochaines étapes:"
echo "  1. Intégrer services dans app.module.ts providers"
echo "  2. Utiliser SwipeGestureDirective dans composants"
echo "  3. Appeler HapticService.trigger() aux interactions"
echo "  4. Remplacer breakpoints ad-hoc par mixins"
echo "  5. Tester sur device réel (iPhone, Android)"
echo ""
echo "💡 Tip: Commencer par une page simple (notif, settings)"
echo "════════════════════════════════════════════════════════"
EOF

chmod +x frontend/setup-mobile-first.sh

echo "✅ Setup script créé: frontend/setup-mobile-first.sh"
