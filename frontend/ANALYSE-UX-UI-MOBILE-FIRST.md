# 📱 ANALYSE UX/UI — MOBILE-FIRST COMME APP NATIVE
**Date:** 24 mai 2026 | **Version:** 1.0

---

## 🎯 RÉSUMÉ EXÉCUTIF

### État actuel : ✅ Très solide (7/10)
- ✅ Briques de base iOS-native respectées
- ✅ Animations fluides (cubic-bezier cohérent)
- ✅ Minima tactiles 44×44 px
- ✅ Safe-area insets (notches, home indicator)
- ⚠️ **Opportunités majeurs** : Haptics, gestures, momentum scrolling, interactions avancées

---

## 📊 ANALYSE DÉTAILLÉE

### 1. **ANIMATIONS & TRANSITIONS** ✅ Bon, *peut mieux*

**Situation actuelle:**
```scss
--ios-ease: cubic-bezier(.4, 0, .2, 1);     // 150ms standard
--ios-bounce: cubic-bezier(.34, 1.56, .64, 1);  // FAB uniquement
```

**Observations:**
- ✅ Easing cohérent appliqué globalement
- ✅ Durée 120–280ms respecte normes Apple (150ms idéal)
- ⚠️ Pas de **spring/bounce** pour feedback tactile naturel
- ⚠️ Pas de **haptic feedback** (vibration OS natif)
- ⚠️ Transitions inconsistantes dans composants globaux (0.14s, 0.15s, 0.18s)

**Recommandations:**
```scss
// 🎯 Standardiser les durées
--transition-feedback: 120ms;  // Feedback immédiat (tap)
--transition-standard: 180ms;  // Mouvements UI (appbar scroll)
--transition-lazy: 280ms;      // Entrées/sorties (sheet, modal)

// 🎯 Ajouter spring animations
--spring-bounce: cubic-bezier(.175, .885, .32, 1.275);   // Léger bounce
--spring-bounce-hard: cubic-bezier(.34, 1.56, .64, 1);   // Fort (FAB)

// Exemples d'utilisation:
.np-btn:active {
  transition: transform 120ms var(--spring-bounce);
  transform: scale(0.94);  // Feedback immédiat
}

.np-sheet {
  animation: slideUp 280ms var(--spring-bounce);
}
```

**À implémenter:**
- [ ] Ajouter CSS variables pour les durées unifiées
- [ ] Utiliser spring easing pour boutons/interactions
- [ ] Vibration feedback sur actions critiques (via `navigator.vibrate()`)

---

### 2. **GESTES & INTERACTIONS** ⚠️ Minimal

**Situation actuelle:**
- ✅ Tap-highlight supprimée (natif)
- ✅ Active states cohérents (scale 0.97–0.98)
- ❌ Pas de **swipe gesture** (arrière, refresh)
- ❌ Pas de **long-press** menu
- ❌ Pas de **pinch-to-zoom** images
- ❌ Pas de **pull-to-refresh**

**Opportunités majeures:**

```typescript
// 🎯 Swipe back gesture
import { GestureController } from '@angular/cdk/gestures';

@Directive({ selector: '[appSwipeBack]' })
export class SwipeBackDirective {
  constructor(
    private hammer: HammerGestureConfig,
    private location: Location
  ) {
    this.hammer.buildHammer(element).on('swipeleft', () => {
      this.location.back();
    });
  }
}

// 🎯 Pull-to-refresh (liste)
@Component({
  template: `
    <div
      class="pull-to-refresh"
      (hammerswipedown)="onRefresh()"
      [ngClass]="{ 'pull-to-refresh--pulling': isPulling }">
      @if (isPulling) {
        <div class="pull-indicator">↓ Relâcher pour actualiser</div>
      }
      <!-- Contenu liste -->
    </div>
  `
})

// 🎯 Long-press menu
<button
  appLongPress
  (longPress)="showContextMenu($event)"
  class="list-item">
  <!-- item -->
</button>
```

**À implémenter:**
- [ ] Gesture detection (HammerJS ou native Touch API)
- [ ] Swipe-back native (remplace "goBack()")
- [ ] Pull-to-refresh sur listes (momentum)
- [ ] Long-press context menus
- [ ] Pinch-to-zoom pour images/portfolios

---

### 3. **SCROLLING & MOMENTUM** ⚠️ À améliorer

**Situation actuelle:**
```scss
/* Scrollbar webkit personnalisé */
&::-webkit-scrollbar { width: 6px; }
&::-webkit-scrollbar-thumb { /* styling */ }

/* Pas de bounce iOS */
```

**Problèmes identifiés:**
- ✅ Scrollbar compact (6px ≠ 44px min)
- ⚠️ Pas de **inertia scrolling** (momentum) iOS natif
- ⚠️ Pas de **rubber-band** effet aux bords
- ⚠️ Appbar sticky mais pas de masquage au scroll (collapse)

**Recommandations:**

```scss
// 🎯 Momentum scrolling natif
body {
  -webkit-overflow-scrolling: touch;  /* iOS momentum */
  overscroll-behavior: contain;       /* Empêcher refresh implicite */
}

// 🎯 Appbar qui se réduit au scroll (iOS Safari)
.np-appbar {
  position: sticky;
  top: 0;
  transition: transform 180ms var(--ios-ease);

  &.is-scrolling-down {
    transform: translateY(-44px);  /* Masquer au scroll down */
  }

  &.is-scrolling-up {
    transform: translateY(0);  /* Réapparaître au scroll up */
  }
}

// 🎯 Indicator scroll (type iOS)
.scroll-indicator {
  position: fixed;
  right: 0;
  height: 40px;
  width: 3px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 1.5px;
  opacity: 0;
  transition: opacity 180ms ease;

  &.is-scrolling {
    opacity: 1;
  }
}
```

**À implémenter:**
- [ ] `-webkit-overflow-scrolling: touch` (momentum)
- [ ] Appbar auto-masque au scroll down
- [ ] Indicator scroll iOS-style
- [ ] Rubber-band effect aux extrémités
- [ ] FPS monitoring (60fps mobile)

---

### 4. **BREAKPOINTS & RESPONSIVE** ✅ Bon, *incomplet*

**Situation actuelle:**
- Breakpoints inconsistants: 360px, 375px, 480px, 600px, 640px, 720px, 768px, 960px, 1024px

**Problème:**
```scss
// ❌ Inconsistant
@media (max-width: 768px) { /* tablet */ }
@media (max-width: 480px) { /* mobile */ }
@media (max-width: 640px) { /* overlap! */ }
```

**Standardisation recommandée:**

```scss
// 🎯 Breakpoints iOS-Android cohérents
$breakpoint-compact: 374px;      // iPhone SE 1ère gen
$breakpoint-phone: 375px;        // iPhone standard (6/7/8/X/11)
$breakpoint-phone-large: 428px;  // iPhone 14 Plus
$breakpoint-tablet: 600px;       // iPad mini (horizontal)
$breakpoint-tablet-lg: 768px;    // iPad standard
$breakpoint-desktop: 1024px;     // iPad Pro / desktop

// 🎯 Mixin responsive
@mixin phone-compact {
  @media (max-width: #{$breakpoint-compact}) { @content; }
}
@mixin phone {
  @media (min-width: #{$breakpoint-phone}) and (max-width: #{$breakpoint-phone-large - 1}) { @content; }
}
@mixin tablet {
  @media (min-width: #{$breakpoint-tablet}) and (max-width: #{$breakpoint-tablet-lg - 1}) { @content; }
}
@mixin desktop {
  @media (min-width: #{$breakpoint-desktop}) { @content; }
}

// Usage
.card {
  padding: 0.75rem;

  @include phone { padding: 1rem; }
  @include tablet { padding: 1.25rem; }
  @include desktop { padding: 1.5rem; }
}
```

**À implémenter:**
- [ ] Créer `_breakpoints.scss` centralisé
- [ ] Utiliser mixins partout
- [ ] Tester sur tous les devices majeurs
- [ ] Documenter grille de conception

---

### 5. **FORMULAIRES & INPUTS** ⚠️ À améliorer

**Situation actuelle:**
- ✅ Inputs visuellement corrects
- ⚠️ Pas d'**auto-focus** management
- ⚠️ Pas de **keyboard auto-dismiss**
- ⚠️ Pas de **floating labels** (Material Design modern)
- ⚠️ Pas de **character counter**
- ⚠️ Pas de **haptic feedback** sur erreur

**Recommandations:**

```typescript
// 🎯 Auto-focus management
@Component({
  template: `
    <input
      #firstInput
      autofocus
      (keydown.enter)="goToNext($event)"
      aria-label="Email" />
  `
})
export class FormComponent implements AfterViewInit {
  @ViewChild('firstInput') input!: ElementRef;

  ngAfterViewInit() {
    // Auto-focus avec délai (après render)
    setTimeout(() => this.input.nativeElement.focus());

    // Clavier iOS mobile
    if (this.isMobile) {
      this.input.nativeElement.type = 'email';  // Affiche @ sur clavier
      this.input.nativeElement.inputMode = 'email';
    }
  }
}

// 🎯 Floating labels
.form-group {
  position: relative;

  input {
    &:placeholder-shown + label {
      top: 50%;
      transform: translateY(-50%);
      font-size: 1rem;
      color: var(--ios-secondary);
    }

    &:not(:placeholder-shown) + label,
    &:focus + label {
      top: 0.25rem;
      transform: translateY(0);
      font-size: 0.75rem;
      color: var(--ios-blue);
      font-weight: 600;
    }
  }

  label {
    position: absolute;
    left: 0.75rem;
    transition: top 180ms var(--ios-ease),
                transform 180ms var(--ios-ease),
                font-size 180ms var(--ios-ease);
    pointer-events: none;
  }
}

// 🎯 Character counter + haptic
<div class="input-wrapper">
  <input
    #inputField
    maxlength="100"
    (input)="onCharacterInput($event)" />
  <span class="char-counter">{{ chars }} / 100</span>
</div>

export class InputComponent {
  chars = 0;

  onCharacterInput(event: Event) {
    this.chars = (event.target as HTMLInputElement).value.length;

    // Haptic feedback à 90% capacity
    if (this.chars >= 90) {
      navigator.vibrate(50);  // 50ms pulse
    }
  }
}
```

**À implémenter:**
- [ ] Floating labels animés
- [ ] Input type mapping (email → @, phone → numpad)
- [ ] Character counters sur textarea
- [ ] Haptic feedback erreurs validation
- [ ] Keyboard safe-area management (iPad)

---

### 6. **MODALES & SHEETS** ✅ Bon

**Situation actuelle:**
```scss
.np-sheet {
  animation: npSlideUp .28s var(--ios-ease);  // ✅ Bon
  padding: .55rem 1rem calc(1.5rem + env(safe-area-inset-bottom));
}

@keyframes npSlideUp {
  from { transform: translateY(100%); }
  to   { transform: translateY(0); }
}
```

**Recommandations complémentaires:**

```scss
// 🎯 Améliorer UX sheet
.np-sheet {
  // Grabber (poignée de rouleau)
  &__grabber {
    width: 36px;
    height: 5px;
    border-radius: 999px;
    background: var(--ios-tertiary);
    margin: 0 auto 0.9rem;
    cursor: grab;

    &:active { cursor: grabbing; }
  }

  // Draggable dismiss
  &.is-dragging {
    transition: none;  // Temps réel au doigt
  }

  // Scroll momentum
  -webkit-overflow-scrolling: touch;
}

// 🎯 Backdrop
.np-sheet-backdrop {
  animation: npFade .2s var(--ios-ease);
  will-change: opacity;  /* Perf GPU */
}

@keyframes npFade {
  from { opacity: 0; }
  to   { opacity: 1; }
}
```

**À implémenter:**
- [ ] Draggable dismiss (gesture)
- [ ] Momentum scroll inside sheet
- [ ] Backdrop dimming animé
- [ ] Edge swipe-up (show more)

---

### 7. **ACCESSIBILITÉ & SEMANTIQUE** ⚠️ Critiques

**Situation actuelle:**
```scss
button { -webkit-tap-highlight-color: transparent; }  // ✅
// Mais...
```

**Problèmes:**
- ❌ Peu d'aria-labels auto
- ❌ Focus rings non-visibles (hidden par transition)
- ❌ Pas de skip links
- ❌ Pas de live regions

**Recommandations:**

```html
<!-- 🎯 Button accéssible -->
<button
  type="button"
  aria-label="Retour à la page précédente"
  aria-pressed="false"
  (click)="goBack()">
  Retour
</button>

<!-- 🎯 Focus ring visible -->
button:focus-visible {
  outline: 3px solid var(--ios-blue);
  outline-offset: 2px;
}

<!-- 🎯 Skip link -->
<a href="#main-content" class="skip-link">
  Aller au contenu principal
</a>

<!-- 🎯 Live region notifications -->
<div aria-live="polite" aria-atomic="true" id="notifications">
  {{ notificationMessage }}
</div>

<!-- 🎯 Heading hierarchy -->
<h1>Titre principal</h1>
<h2>Sous-titre</h2>  <!-- Pas h3 direct -->

<!-- 🎯 Form labels explicit -->
<label for="email">Email</label>
<input id="email" type="email" />
```

**À implémenter:**
- [ ] Aria-labels génériques
- [ ] Focus indicators visibles
- [ ] Skip links
- [ ] Live regions
- [ ] Vérifier WCAG AAA sur tous boutons

---

### 8. **PERFORMANCE & PERF MOTEUR** ⚠️ À monitorer

**Observations:**
```scss
.np-sheet-backdrop {
  animation: npFade .2s var(--ios-ease);  // Will GPU-accelerate
  will-change: opacity;  /* ✅ Bonus perf */
}
```

**Optimisations recommandées:**

```scss
// 🎯 GPU acceleration
.np-btn {
  transition: transform 120ms var(--ios-ease);
  will-change: transform;  /* Hint GPU */
}

// 🎯 Avoid layout thrashing
.np-row {
  contain: layout style paint;  /* CSS containment */
}

// 🎯 Scroll perf
.np-page {
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;

  /* Mais PAS smooth scroll au doigt (pas natif) */
  @media (prefers-reduced-motion: reduce) {
    scroll-behavior: auto;
  }
}

// 🎯 Animation perf
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

**À implémenter:**
- [ ] `will-change` sur animations
- [ ] CSS `contain` sur listes grandes
- [ ] Respecter `prefers-reduced-motion`
- [ ] Lazy-load images (intersection observer)
- [ ] Monitoring 60fps (DevTools)

---

### 9. **SAFE AREAS & NOTCHES** ✅ Correct

**Situation actuelle:**
```scss
.np-appbar {
  padding-top: env(safe-area-inset-top);
}

.np-sheet {
  padding: .55rem 1rem calc(1.5rem + env(safe-area-inset-bottom));
}
```

**Statut:** ✅ Correct. Continuer!

---

### 10. **DARK MODE & CONTRASTE** ✅ Bon

**Situation actuelle:**
```scss
html.dark { --color-text: #edf7f2; }
html.contrast { --color-primary: #ffd23f; }
```

**Recommandations complémentaires:**

```scss
// 🎯 Ajouter motion color dans dark
html.dark {
  --ios-shadow-card: 0 1px 2px rgba(0,0,0,.32);  // Plus fort en dark
  --ios-shadow-fab: 0 4px 14px rgba(0,0,0,.48);
}

// 🎯 Haute contrast amélioré
html.contrast {
  --color-border: #ffffff;  // Toujours blanc ✅

  button {
    border: 2px solid #ffffff;  /* Pas 1px */
  }
}

// 🎯 System preference
@media (prefers-color-scheme: dark) {
  /* Automatically apply */
}
```

---

## 🎨 CHECKLIST DE MIGRATION

### Phase 1: Foundation (Semaine 1)
- [ ] Ajouter variables easing unifiées
- [ ] Standardiser breakpoints
- [ ] Implémenter haptic feedback API

### Phase 2: Interactions (Semaine 2–3)
- [ ] Gesture detection (swipe back, pull-refresh)
- [ ] Long-press menus
- [ ] Appbar collapse au scroll

### Phase 3: Accessibilité (Semaine 3)
- [ ] Aria-labels systématiques
- [ ] Focus ring visible
- [ ] Skip links

### Phase 4: Perf & Polish (Semaine 4)
- [ ] Lazy images
- [ ] GPU acceleration
- [ ] Testing sur devices réels

---

## 📚 RESSOURCES

- [Apple HIG — iOS](https://developer.apple.com/design/human-interface-guidelines/ios/)
- [Material Design 3](https://m3.material.io/)
- [MDN — Touch Events](https://developer.mdn.org/en-US/docs/Web/API/Touch_events)
- [Web.dev — Performance](https://web.dev/performance/)
- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 🚀 PRIORISATION

**Critique (Semaine 1):**
1. Variables easing unifiées
2. Haptic feedback
3. Aria-labels

**Important (Semaine 2):**
4. Gestures (swipe back)
5. Focus ring visible
6. Appbar collapse

**Nice-to-have (Semaine 3+):**
7. Pull-to-refresh
8. Long-press
9. Pinch-zoom
