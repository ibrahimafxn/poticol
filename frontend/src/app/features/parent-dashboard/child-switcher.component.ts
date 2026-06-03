import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Eleve } from '../../core/services/eleves-api.service';

@Component({
  selector: 'app-child-switcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-child-switcher">
      @for (enfant of enfants; track enfant._id; let i = $index) {
        <button
          type="button"
          class="p-chip"
          [class.p-chip--active]="enfant._id === selectedChildId"
          [style.--child-color]="colorFor(enfant, i)"
          (click)="selectChild(enfant._id)"
        >
          <span class="p-chip__avatar">{{ initials(enfant) }}</span>
          <span class="p-chip__name">{{ enfant.prenom }}</span>
          @if (badgeFor(enfant) > 0) {
            <span class="p-chip__badge">{{ badgeFor(enfant) }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: [
    `
      .p-child-switcher {
        display: flex;
        gap: 0.55rem;
        max-width: 100%;
        min-width: 0;
        overflow-x: auto;
        padding: 0.25rem 0 1rem;
        scrollbar-width: none;
        scroll-snap-type: x proximity;
        -webkit-overflow-scrolling: touch;
      }

      .p-child-switcher::-webkit-scrollbar {
        display: none;
      }

      .p-chip {
        --child-color: #2563eb;
        min-height: 44px;
        border: 1px solid #e2e8f0;
        border-radius: 999px;
        background: #fff;
        color: #334155;
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.35rem 0.75rem 0.35rem 0.4rem;
        font: inherit;
        font-size: 0.84rem;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
        scroll-snap-align: start;
      }

      .p-chip--active {
        border-color: var(--child-color);
        color: #0f172a;
        background: color-mix(in srgb, var(--child-color) 10%, #fff);
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
      }

      .p-chip__avatar {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--child-color);
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.72rem;
        font-weight: 800;
        flex: 0 0 auto;
      }

      .p-chip__name {
        max-width: 9rem;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .p-chip__badge {
        min-width: 20px;
        height: 20px;
        padding: 0 0.35rem;
        border-radius: 999px;
        background: #dc2626;
        color: #fff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.68rem;
        font-weight: 800;
      }
    `,
  ],
})
export class ChildSwitcherComponent {
  @Input() enfants: Eleve[] = [];
  @Input() selectedChildId: string | null = null;
  @Input() badges: Record<string, number> = {};
  @Output() selectedChildIdChange = new EventEmitter<string>();

  selectChild(id: string) {
    if (id !== this.selectedChildId) {
      this.selectedChildIdChange.emit(id);
    }
  }

  initials(enfant: Eleve): string {
    return `${enfant.prenom[0] ?? ''}${enfant.nom[0] ?? ''}`.toUpperCase();
  }

  colorFor(enfant: Eleve, index: number): string {
    const palette = ['#2563eb', '#db2777', '#059669', '#d97706', '#7c3aed', '#0891b2'];
    let hash = index;
    for (const char of enfant._id) hash = (hash + char.charCodeAt(0)) % palette.length;
    return palette[hash];
  }

  badgeFor(enfant: Eleve): number {
    return this.badges[enfant._id] || 0;
  }
}
