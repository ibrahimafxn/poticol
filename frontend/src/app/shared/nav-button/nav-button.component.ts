import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type NavButtonVariant = 'back' | 'next' | 'prev' | 'label';
export type NavButtonSize = 'sm' | 'md' | 'lg';

/**
 * NavButton — Bouton de navigation uniformisé pour mobile-first
 *
 * Utilisations:
 * - Retour vers page précédente: <app-nav-button variant="back" (click)="goBack()" />
 * - Pagination: <app-nav-button variant="prev" [disabled]="page === 1" (click)="prevPage()" />
 * - Avec label: <app-nav-button variant="next" label="Suivant" (click)="nextPage()" />
 *
 * Caractéristiques ergonomie mobile:
 * - Min 44px de hauteur (standard iOS/Android touche tactile)
 * - Padding généreux pour accès au pouce
 * - Feedback :active cohérent
 * - Accessibilité WCAG AAA
 */
@Component({
  selector: 'app-nav-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './nav-button.component.html',
  styleUrl: './nav-button.component.scss',
})
export class NavButtonComponent {
  @Input() variant: NavButtonVariant = 'back';
  @Input() size: NavButtonSize = 'md';
  @Input() label: string = '';
  @Input() disabled = false;
  @Input() ariaLabel: string = '';
  @Input() title: string = '';

  @Output() clicked = new EventEmitter<void>();

  onClick(): void {
    if (!this.disabled) {
      this.clicked.emit();
    }
  }

  get icon(): string {
    switch (this.variant) {
      case 'back':
      case 'prev':
        return '‹';
      case 'next':
        return '›';
      default:
        return '';
    }
  }

  get defaultAriaLabel(): string {
    if (this.ariaLabel) return this.ariaLabel;

    switch (this.variant) {
      case 'back':
        return 'Retour';
      case 'next':
      case 'prev':
        return this.label || (this.variant === 'next' ? 'Suivant' : 'Précédent');
      default:
        return this.label || '';
    }
  }

  get hasLabel(): boolean {
    return this.variant === 'label' || !!this.label;
  }
}
