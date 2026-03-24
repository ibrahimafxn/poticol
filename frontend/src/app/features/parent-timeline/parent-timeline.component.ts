import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { AcquisApiService } from '../../core/services/acquis-api.service';
import { AppreciationsApiService } from '../../core/services/appreciations-api.service';
import { TranslationService } from '../../core/services/translation.service';

export type TimelineType = 'acquis' | 'appreciation' | 'photo';

export interface TimelineItem {
  type: TimelineType;
  date: string;
  label: string;
  icon: string;
  // acquis
  niveau?: string;
  competence?: string;
  domaine?: string | null;
  // appreciation
  texte?: string;
}

@Component({
  selector: 'app-parent-timeline',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './parent-timeline.component.html',
})
export class ParentTimelineComponent implements OnInit {
  readonly auth        = inject(AuthService);
  readonly ts          = inject(TranslationService);
  private elevesApi    = inject(ElevesApiService);
  private acquisApi    = inject(AcquisApiService);
  private appreciationsApi = inject(AppreciationsApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly periode = '2025-2026';

  enfants  = signal<Eleve[]>([]);
  items    = signal<TimelineItem[]>([]);
  loading  = signal(true);
  error    = signal<string | null>(null);

  niveauLabel(niveau: string): string {
    const icon: Record<string, string> = { acquis: '✅', en_cours: '🔄', non_evalue: '—', non_acquis: '—' };
    const key: Record<string, string>  = { acquis: 'acquis.acquis', en_cours: 'acquis.enCours', non_evalue: 'acquis.nonEvalue', non_acquis: 'acquis.nonEvalue' };
    return `${icon[niveau] ?? ''} ${this.ts.t(key[niveau] ?? niveau)}`.trim();
  }

  ngOnInit(): void {
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (enfants) => {
        this.enfants.set(enfants);
        if (enfants.length === 0) { this.loading.set(false); return; }
        this.loadTimeline(enfants);
      },
      error: () => { this.error.set('Impossible de charger les données.'); this.loading.set(false); },
    });
  }

  loadTimeline(enfants: Eleve[]): void {
    const all: TimelineItem[] = [];

    let remaining = enfants.length;
    enfants.forEach(enfant => {
      forkJoin({
        acquis:        this.acquisApi.getByEleve(enfant._id, this.periode),
        appreciations: this.appreciationsApi.getByEleve(enfant._id, this.periode),
      }).subscribe({
        next: ({ acquis, appreciations }) => {
          const nomEnfant = `${enfant.prenom} ${enfant.nom}`;

          for (const a of acquis) {
            if (a.niveau === 'non_evalue') continue;
            all.push({
              type:       'acquis',
              date:       a._id.slice(0, 8),
              label:      nomEnfant,
              icon:       '🎯',
              niveau:     a.niveau,
              competence: a.competence,
              domaine:    a.domaine,
            });
          }

          for (const ap of appreciations) {
            all.push({
              type:  'appreciation',
              date:  ap.createdAt?.slice(0, 10) ?? ap._id.slice(0, 8),
              label: nomEnfant,
              icon:  '📝',
              texte: ap.texte,
            });
          }

          remaining--;
          if (remaining === 0) {
            this.items.set(
              all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 50)
            );
            this.loading.set(false);
          }
        },
        error: () => { remaining--; if (remaining === 0) this.loading.set(false); },
      });
    });
  }

  formatDate(d: string): string {
    if (!d || d.length < 8) return '';
    try {
      const ts = d.length === 8
        ? parseInt(d, 16) * 1000   // ObjectId timestamp
        : new Date(d).getTime();
      return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch { return d; }
  }
}
