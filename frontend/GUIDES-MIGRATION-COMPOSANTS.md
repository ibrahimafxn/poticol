/* ═══════════════════════════════════════════════════════════════
   GUIDES DE MIGRATION — Appliquer améliorations à composants
   ═══════════════════════════════════════════════════════════════ */

/* ═════════════════════════════════════════════════════════════════
   EXEMPLE 1: Composant NOTIFICATIONS (pagination modernisée)
   ═════════════════════════════════════════════════════════════════ */

/* AVANT (disparate) */
/*
.notif-pager {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

.pg-btn {
  min-width: 4rem;
  padding: 0.5rem 1rem;
  border: 1px solid #ccc;
  background: #f5f5f5;
  cursor: pointer;
  border-radius: 4px;
  font-size: 0.9rem;
  transition: 0.14s;  /* ⚠️ Inconsistant */
}
*/

/* APRÈS (moderne + accessible) */

<div class="notifications-container">
  <div class="notifications-list">
    @for (notification of notifications$ | async; track notification.id) {
      <div class="notification-item" role="listitem">
        <span class="notification-icon">
          {{ notification.icon }}
        </span>
        <div class="notification-body">
          <h3>{{ notification.title }}</h3>
          <p>{{ notification.message }}</p>
          <time class="notification-time">{{ notification.createdAt | date }}</time>
        </div>
        <button
          class="notification-dismiss"
          [attr.aria-label]="'Supprimer: ' + notification.title"
          (click)="onDismiss(notification.id)"
          type="button">
          ✕
        </button>
      </div>
    }
  </div>

  <!-- 🎯 Utiliser PaginationV2 au lieu de .pg-btn -->
  <app-pagination-v2
    [total]="total"
    [page]="currentPage"
    [pageSize]="pageSize"
    [showPageNumbers]="true"
    [showInfo]="true"
    (pageChange)="onPageChange($event)">
  </app-pagination-v2>
</div>

/* SCSS migré */
.notifications-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
}

.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.notification-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--ios-surface);
  border-radius: var(--ios-radius-md);

  /* Momentum scroll si scrollable */
  -webkit-overflow-scrolling: touch;

  /* Animation entrée */
  animation: fadeIn var(--transition-normal) var(--ease-standard);

  @include tablet {
    gap: 1rem;
    padding: 1.25rem;
  }
}

.notification-icon {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 122, 255, 0.12);
  border-radius: 50%;
  font-size: 1.25rem;
}

.notification-body {
  flex: 1;
  min-width: 0;

  h3 {
    margin: 0 0 0.25rem;
    font-size: 0.95rem;
    color: var(--ios-label);
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  p {
    margin: 0 0 0.5rem;
    font-size: 0.85rem;
    color: var(--ios-secondary);
    line-height: 1.4;
  }
}

.notification-time {
  font-size: 0.75rem;
  color: var(--ios-tertiary);
}

.notification-dismiss {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  min-width: 44px;  /* Min tap target iOS */
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 0;
  border-radius: 50%;
  color: var(--ios-secondary);
  cursor: pointer;

  /* Feedback tactile */
  transition:
    transform var(--transition-fast) var(--ease-spring),
    background-color var(--transition-fast) var(--ease-standard);

  &:focus-visible {
    outline: 2px solid var(--ios-blue);
    outline-offset: 2px;
  }

  &:active {
    transform: scale(0.95);
    background: rgba(0, 0, 0, 0.05);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active {
      transform: none;
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ═════════════════════════════════════════════════════════════════
   EXEMPLE 2: Composant APPBAR (avec collapse au scroll)
   ═════════════════════════════════════════════════════════════════ */

/* TypeScript */
import { Component, OnInit, HostListener } from '@angular/core';
import { HapticService } from './services/haptic.service';

@Component({
  selector: 'app-appbar',
  template: `
    <div
      class="np-appbar"
      [class.is-hidden]="appbarHidden"
      #appbar>

      <!-- Back button avec NavButton -->
      <app-nav-button
        variant="back"
        size="md"
        [ariaLabel]="'Retour à ' + previousPageTitle"
        (clicked)="goBack()">
      </app-nav-button>

      <h1 class="appbar-title">{{ title }}</h1>

      <button
        class="appbar-action"
        [attr.aria-label]="'Menu options'"
        (click)="showMenu()"
        type="button">
        ⋮
      </button>
    </div>
  `,
  styleUrls: ['./appbar.component.scss']
})
export class AppbarComponent implements OnInit {
  title = 'Page Title';
  previousPageTitle = 'Previous';
  appbarHidden = false;
  private lastScrollTop = 0;
  private scrollThreshold = 44; /* appbar height */

  @HostListener('window:scroll', ['$event'])
  onScroll(): void {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > this.lastScrollTop) {
      /* Scroll DOWN: hide appbar */
      if (scrollTop > this.scrollThreshold) {
        this.appbarHidden = true;
        HapticService.trigger('light');  /* Subtle feedback */
      }
    } else {
      /* Scroll UP: show appbar */
      this.appbarHidden = false;
    }

    this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
  }

  goBack(): void {
    HapticService.trigger('medium');
    window.history.back();
  }

  showMenu(): void {
    HapticService.trigger('light');
    /* Show menu logic */
  }
}

/* SCSS */
.np-appbar {
  position: sticky;
  top: 0;
  z-index: 10;

  /* Conteneur flex */
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: env(safe-area-inset-top) 1rem 1rem 1rem;

  /* Background + separator */
  background: var(--ios-surface);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  /* Animation collapse au scroll */
  transition: transform var(--transition-normal) var(--ease-standard);

  &.is-hidden {
    transform: translateY(-100%);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.appbar-title {
  flex: 1;
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--ios-label);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.appbar-action {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;

  background: transparent;
  border: 0;
  border-radius: 50%;
  color: var(--ios-label);
  cursor: pointer;

  transition:
    transform var(--transition-fast) var(--ease-spring),
    background-color var(--transition-fast) var(--ease-standard);

  &:focus-visible {
    outline: 2px solid var(--ios-blue);
    outline-offset: -2px;
  }

  &:active {
    transform: scale(0.94);
    background: rgba(0, 0, 0, 0.05);
  }
}

/* ═════════════════════════════════════════════════════════════════
   EXEMPLE 3: Composant FORMULAIRE (floating labels + validation)
   ═════════════════════════════════════════════════════════════════ */

<form [formGroup]="form" (ngSubmit)="onSubmit()">

  <!-- Floating label input -->
  <div class="floating-label-group">
    <input
      class="floating-input"
      id="email"
      type="email"
      formControlName="email"
      placeholder=" "  /* ⚠️ Important: space pour :placeholder-shown */
      [attr.aria-describedby]="form.get('email')?.errors ? 'email-error' : 'email-help'"
      (blur)="onFieldBlur('email')"
      autocomplete="email"
      inputMode="email">

    <label class="floating-label" for="email">
      Email
    </label>

    <!-- Helper text ou error -->
    @if (form.get('email')?.errors?.['required']) {
      <span id="email-error" class="error-text" role="alert">
        Email requis
      </span>
    }
    @if (form.get('email')?.errors?.['email']) {
      <span id="email-error" class="error-text" role="alert">
        Email invalide
      </span>
    }
  </div>

  <!-- Textarea avec character counter -->
  <div class="input-with-counter">
    <textarea
      class="floating-textarea"
      id="message"
      formControlName="message"
      placeholder=" "
      maxlength="500"
      rows="4"
      [attr.aria-describedby]="'message-counter'"
      (input)="onCharacterInput($event)">
    </textarea>

    <label class="floating-label" for="message">
      Message
    </label>

    <span
      id="message-counter"
      class="char-counter"
      [class.is-warning]="messageChars >= 450"
      [class.is-error]="messageChars >= 500">
      {{ messageChars }} / 500
    </span>
  </div>

  <!-- Actions -->
  <div class="form-actions">
    <app-nav-button
      variant="label"
      label="Annuler"
      size="md"
      (clicked)="onCancel()">
    </app-nav-button>

    <button
      type="submit"
      class="np-btn np-btn--primary"
      [disabled]="!form.valid || isSubmitting"
      [attr.aria-busy]="isSubmitting">
      {{ isSubmitting ? 'Envoi...' : 'Envoyer' }}
    </button>
  </div>

</form>

/* TypeScript */
export class FormComponent {
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    message: ['', Validators.required]
  });

  messageChars = 0;
  isSubmitting = false;

  constructor(private fb: FormBuilder) {}

  onCharacterInput(event: Event): void {
    const input = event.target as HTMLTextAreaElement;
    this.messageChars = input.value.length;

    /* Haptic feedback à 90% */
    if (this.messageChars >= 450) {
      HapticService.trigger('warning');
    }
  }

  onFieldBlur(fieldName: string): void {
    HapticService.trigger('light');
    /* Validation au blur */
  }

  onSubmit(): void {
    if (!this.form.valid) {
      HapticService.trigger('error');
      return;
    }

    this.isSubmitting = true;
    HapticService.trigger('medium');

    /* Submit logic */
  }

  onCancel(): void {
    HapticService.trigger('light');
    window.history.back();
  }
}

/* SCSS */
.floating-label-group {
  position: relative;
  display: flex;
  flex-direction: column-reverse;
  margin-bottom: 1.5rem;
}

.floating-input,
.floating-textarea {
  padding: 1rem 0.75rem 0.5rem;
  border: 1px solid var(--ios-separator);
  border-radius: var(--ios-radius-md);
  background: var(--ios-surface);
  color: var(--ios-label);
  font-family: inherit;
  font-size: 1rem;
  line-height: 1.5;

  /* Resize handle pour textarea */
  resize: vertical;
  min-height: 44px;

  transition:
    border-color var(--transition-fast) var(--ease-standard),
    box-shadow var(--transition-fast) var(--ease-standard);

  &::placeholder {
    color: transparent;  /* Hide placeholder */
  }

  &:focus {
    outline: 0;
    border-color: var(--ios-blue);
    box-shadow: 0 0 0 3px rgba(0, 122, 255, 0.12);
  }
}

.floating-label {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1rem;
  color: var(--ios-secondary);
  font-weight: 500;
  pointer-events: none;

  /* Animation vers haut au focus */
  transition:
    top var(--transition-fast) var(--ease-standard),
    font-size var(--transition-fast) var(--ease-standard),
    color var(--transition-fast) var(--ease-standard);
}

/* Label remonte au focus ou texte */
.floating-input:focus ~ .floating-label,
.floating-input:not(:placeholder-shown) ~ .floating-label {
  top: 0.25rem;
  font-size: 0.75rem;
  color: var(--ios-blue);
  font-weight: 600;
}

.floating-textarea:focus ~ .floating-label,
.floating-textarea:not(:placeholder-shown) ~ .floating-label {
  top: -0.75rem;
  font-size: 0.75rem;
  color: var(--ios-blue);
  font-weight: 600;
}

.input-with-counter {
  position: relative;
  margin-bottom: 1.5rem;
}

.char-counter {
  position: absolute;
  bottom: 0.5rem;
  right: 0.75rem;
  font-size: 0.75rem;
  color: var(--ios-secondary);
  font-weight: 600;

  &.is-warning {
    color: var(--ios-orange);
  }

  &.is-error {
    color: var(--ios-red);
  }
}

.error-text {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: var(--ios-red);
  font-weight: 500;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 2rem;

  @include phone {
    flex-direction: column;
  }

  @include tablet {
    flex-direction: row;
  }
}

/* ═════════════════════════════════════════════════════════════════
   EXEMPLE 4: Composant LISTE (avec gesture support)
   ═════════════════════════════════════════════════════════════════ */

<div
  class="list-container"
  appSwipeGesture
  (swipeRight)="goBack()"
  (swipeDown)="onRefresh()">

  <!-- Pull-to-refresh indicator -->
  @if (isPulling) {
    <div class="pull-indicator">
      ↓ Relâcher pour actualiser
    </div>
  }

  <!-- List items -->
  <ul class="np-list np-list--inset" role="list">
    @for (item of items$ | async; track item.id) {
      <li class="np-row" role="listitem">
        <div class="np-row__icon np-row__icon--blue">
          {{ item.icon }}
        </div>

        <div class="np-row__body">
          <div class="np-row__title">{{ item.title }}</div>
          <div class="np-row__subtitle">{{ item.subtitle }}</div>
        </div>

        <div class="np-row__value">{{ item.value }}</div>
        <div class="np-row__chevron"></div>
      </li>
    }
  </ul>

  <!-- Pagination -->
  <app-pagination-v2
    [total]="total"
    [page]="currentPage"
    [pageSize]="pageSize"
    (pageChange)="onPageChange($event)">
  </app-pagination-v2>
</div>

/* TypeScript */
import { SwipeGestureDirective } from './directives/swipe-gesture.directive';

@Component({
  selector: 'app-list-view',
  template: `<!-- see above -->`,
  styleUrls: ['./list-view.component.scss'],
  standalone: true,
  imports: [CommonModule, SwipeGestureDirective, PaginationV2Component]
})
export class ListViewComponent {
  isPulling = false;

  items$ = new BehaviorSubject([]);

  onRefresh(): void {
    this.isPulling = true;
    HapticService.trigger('medium');

    /* Load data... */
    setTimeout(() => {
      this.isPulling = false;
      HapticService.trigger('success');
    }, 1000);
  }

  goBack(): void {
    HapticService.trigger('light');
    window.history.back();
  }
}

/* SCSS */
.list-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;

  /* Momentum scroll */
  -webkit-overflow-scrolling: touch;
}

.pull-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0.75rem;
  background: var(--ios-surface);
  border-radius: var(--ios-radius-md);
  color: var(--ios-blue);
  font-weight: 600;
  font-size: 0.9rem;

  animation: slideDown var(--transition-normal) var(--ease-spring);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ═════════════════════════════════════════════════════════════════
   CHECKLIST: À FAIRE PER COMPONENT
   ═════════════════════════════════════════════════════════════════ */

/*
Pour chaque composant existant:

1. ANIMATIONS:
   ☐ Remplacer transitions disparates par variables
   ☐ Utiliser --transition-fast, --normal, --slow
   ☐ Ajouter spring easing pour feedback

2. ACCESSIBILITÉ:
   ☐ Aria-labels sur tous les boutons
   ☐ Focus ring visible :focus-visible
   ☐ Proper heading hierarchy (h1, h2, h3...)
   ☐ Form labels explicites (for/id)

3. RESPONSIVE:
   ☐ Utiliser mixins breakpoints (@include phone, @tablet, @desktop)
   ☐ Tester sur 375px, 600px, 1024px
   ☐ Safe areas (notch, home bar)

4. INTERACTIONS:
   ☐ Min tap target 44×44 px
   ☐ Haptic feedback au clique
   ☐ Momentum scroll si applicable
   ☐ Touch-highlight supprimée

5. DARK MODE:
   ☐ Tester avec html.dark
   ☐ Contrast ratio ≥ 4.5:1
   ☐ Shadows ajustés (plus fort en dark)

6. PERFORMANCE:
   ☐ will-change sur animations
   ☐ CSS contain sur listes
   ☐ Lazy-load images
   ☐ Respect prefers-reduced-motion
*/
