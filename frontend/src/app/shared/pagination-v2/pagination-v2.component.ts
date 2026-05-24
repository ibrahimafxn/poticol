import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavButtonComponent } from '../nav-button/nav-button.component';

/**
 * PaginationV2 — Pagination uniformisée mobile-first
 *
 * Remplace les anciens styles .pg-btn, .notif-pager, etc.
 *
 * Utilisations:
 * <app-pagination-v2
 *   [total]="100"
 *   [page]="currentPage()"
 *   [pageSize]="10"
 *   (pageChange)="onPageChange($event)" />
 *
 * Ergonomie:
 * - Boutons 44px de haut minimum
 * - Labels clairs du statut pagination
 * - Spacing généreux pour pouce
 * - Contraste élevé pour lisibilité
 */
@Component({
  selector: 'app-pagination-v2',
  standalone: true,
  imports: [CommonModule, NavButtonComponent],
  templateUrl: './pagination-v2.component.html',
  styleUrl: './pagination-v2.component.scss',
})
export class PaginationV2Component {
  @Input() total = 0;
  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() showPageNumbers = true;
  @Input() showInfo = true;

  @Output() pageChange = new EventEmitter<number>();

  readonly Math = Math;

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  get from(): number {
    return Math.min(this.total, (this.page - 1) * this.pageSize + 1);
  }

  get to(): number {
    return Math.min(this.total, this.page * this.pageSize);
  }

  get pageNumbers(): (number | '…')[] {
    const t = this.totalPages;
    const p = this.page;
    if (t <= 7) {
      return Array.from({ length: t }, (_, i) => i + 1);
    }

    const pages: (number | '…')[] = [1];

    if (p > 3) pages.push('…');

    for (let i = Math.max(2, p - 1); i <= Math.min(t - 1, p + 1); i++) {
      pages.push(i);
    }

    if (p < t - 2) pages.push('…');
    pages.push(t);

    return pages;
  }

  canPrev(): boolean {
    return this.page > 1;
  }

  canNext(): boolean {
    return this.page < this.totalPages;
  }

  goPage(p: number | '…'): void {
    if (typeof p === 'number' && p !== this.page && p >= 1 && p <= this.totalPages) {
      this.pageChange.emit(p);
    }
  }

  goPrev(): void {
    if (this.canPrev()) {
      this.pageChange.emit(this.page - 1);
    }
  }

  goNext(): void {
    if (this.canNext()) {
      this.pageChange.emit(this.page + 1);
    }
  }
}
