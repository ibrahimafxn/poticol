/**
 * EXEMPLE D'INTÉGRATION — Migration vers NavButton & PaginationV2
 *
 * Avant: Boutons retour/pagination disparates
 * Après: Uniformisé, mobile-first, accessible
 */

import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { NavButtonComponent } from './nav-button/nav-button.component';
import { PaginationV2Component } from './pagination-v2/pagination-v2.component';

@Component({
  selector: 'app-example-page',
  standalone: true,
  imports: [CommonModule, NavButtonComponent, PaginationV2Component],
  template: `
    <!-- Header avec appbar iOS-style -->
    <header class="np-appbar">
      <div class="np-appbar__row">
        <!-- Bouton retour unifié -->
        <app-nav-button variant="back" (clicked)="goBack()" />

        <!-- Titre -->
        <h1 class="np-appbar__title">{{ title }}</h1>

        <!-- Action (settings, menu, etc.) -->
        <button class="np-appbar__action" (click)="onSettings()">⚙</button>
      </div>
    </header>

    <!-- Contenu principal -->
    <div class="np-page">
      <div class="np-large-title">
        <h2>{{ title }}</h2>
      </div>

      <!-- Liste avec pagination -->
      @if (loading()) {
        <p class="np-loading">Chargement...</p>
      } @else if (items().length === 0) {
        <div class="np-empty">
          <div class="np-empty__icon">📭</div>
          <p>Aucun élément</p>
        </div>
      } @else {
        <section class="np-section">
          <div class="np-list">
            @for (item of items(); track item.id) {
              <button type="button" class="np-row" (click)="selectItem(item)">
                <span class="np-row__icon np-row__icon--blue">📌</span>
                <div class="np-row__body">
                  <div class="np-row__title">{{ item.title }}</div>
                  <div class="np-row__subtitle">{{ item.desc }}</div>
                </div>
                <span class="np-row__chevron"></span>
              </button>
            }
          </div>
        </section>
      }

      <!-- Pagination uniformisée mobile-first -->
      <app-pagination-v2
        [total]="total()"
        [page]="page()"
        [pageSize]="pageSize"
        [showPageNumbers]="true"
        [showInfo]="true"
        (pageChange)="onPageChange($event)"
      />

      <!-- Boutons d'action en bas (accessibles au pouce) -->
      <div class="action-buttons">
        <app-nav-button
          variant="label"
          label="Précédent"
          size="lg"
          [disabled]="page() === 1"
          (clicked)="goToPrevious()"
        />

        <app-nav-button variant="label" label="Valider" size="lg" (clicked)="submit()" />

        <app-nav-button
          variant="label"
          label="Suivant"
          size="lg"
          [disabled]="page() >= totalPages"
          (clicked)="goToNext()"
        />
      </div>
    </div>
  `,
  styles: [
    `
      .action-buttons {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-top: 1.5rem;
        padding: 0 1rem;
        margin-bottom: 1rem;
      }

      @media (min-width: 600px) {
        .action-buttons {
          flex-direction: row;
          gap: 1rem;
        }

        app-nav-button {
          flex: 1;
        }
      }
    `,
  ],
})
export class ExamplePageComponent implements OnInit {
  private location = inject(Location);

  title = 'Exemple Page Mobile-First';
  pageSize = 20;

  items = signal<{ id: string; title: string; desc: string }[]>([]);
  loading = signal(true);
  page = signal(1);
  total = signal(0);

  ngOnInit(): void {
    this.loadPage();
  }

  loadPage(): void {
    this.loading.set(true);
    // Simuler chargement API
    setTimeout(() => {
      this.items.set([
        { id: '1', title: 'Élément 1', desc: 'Description court' },
        { id: '2', title: 'Élément 2', desc: 'Autre description' },
        { id: '3', title: 'Élément 3', desc: 'Et encore une' },
      ]);
      this.total.set(65); // Total items
      this.loading.set(false);
    }, 600);
  }

  get totalPages(): number {
    return Math.ceil(this.total() / this.pageSize);
  }

  goBack(): void {
    this.location.back();
  }

  onSettings(): void {
    console.log('Settings clicked');
  }

  selectItem(item: any): void {
    console.log('Selected:', item);
  }

  onPageChange(newPage: number): void {
    if (newPage !== this.page()) {
      this.page.set(newPage);
      this.loadPage();
    }
  }

  goToPrevious(): void {
    if (this.page() > 1) {
      this.onPageChange(this.page() - 1);
    }
  }

  goToNext(): void {
    if (this.page() < this.totalPages) {
      this.onPageChange(this.page() + 1);
    }
  }

  submit(): void {
    alert('Formulaire validé!');
  }
}
