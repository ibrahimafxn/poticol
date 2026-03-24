import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { AgendaApiService, Evenement, TYPE_LABELS } from '../../core/services/agenda-api.service';
import { PresencesApiService } from '../../core/services/presences-api.service';
import { MessagesApiService } from '../../core/services/messages-api.service';

@Component({
  selector: 'app-tableau-de-bord-enseignant',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './tableau-de-bord-enseignant.component.html',
})
export class TableauDeBordEnseignantComponent implements OnInit {
  readonly auth        = inject(AuthService);
  private sectionsApi  = inject(SectionsApiService);
  private elevesApi    = inject(ElevesApiService);
  private agendaApi    = inject(AgendaApiService);
  private presencesApi = inject(PresencesApiService);
  private messagesApi  = inject(MessagesApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly userId  = this.auth.currentUser()?.userId ?? '';

  mesSections      = signal<Section[]>([]);
  mesEleves        = signal<Eleve[]>([]);
  evenements       = signal<Evenement[]>([]);
  messagesNonLus   = signal(0);
  presencesStats   = signal<{ present: number; absent: number; nonSaisi: number; total: number }>({
    present: 0, absent: 0, nonSaisi: 0, total: 0,
  });
  loading = signal(true);

  readonly today  = new Date().toISOString().slice(0, 10);
  readonly typeLabels = TYPE_LABELS;

  get dateLabel(): string {
    return new Date().toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
  }

  get prenomLabel(): string {
    const email = this.auth.currentUser()?.email ?? '';
    const local = email.split('@')[0];
    const parts = local.split(/[._-]/);
    return parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : local;
  }

  ngOnInit(): void {
    const in30 = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);

    forkJoin({
      sections:   this.sectionsApi.getByEcole(this.ecoleId),
      eleves:     this.elevesApi.getEleves(this.ecoleId),
      evenements: this.agendaApi.getByEcole(this.ecoleId, this.today, in30).pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ sections, eleves, evenements }) => {
        const mes = sections.filter(s => s.enseignantId === this.userId);
        this.mesSections.set(mes);

        const mySectionIds = new Set(mes.map(s => s._id));
        const actifs = eleves.filter(e => e.actif && e.sectionId && mySectionIds.has(e.sectionId));
        this.mesEleves.set(actifs);
        this.evenements.set(evenements.slice(0, 5));

        // Présences d'aujourd'hui pour leurs élèves
        if (actifs.length > 0) {
          this.presencesApi.getByDate(this.ecoleId, this.today).subscribe({
            next: (records) => {
              const myIds = new Set(actifs.map(e => e._id));
              const myRec = records.filter(r => myIds.has(r.eleveId));
              const present  = myRec.filter(r => r.statut === 'present' || r.statut === 'cantine').length;
              const absent   = myRec.filter(r => r.statut === 'absent'  || r.statut === 'justifie').length;
              const nonSaisi = actifs.length - myRec.length;
              this.presencesStats.set({ present, absent, nonSaisi, total: actifs.length });
            },
            error: () => {},
          });
        }

        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.messagesApi.countUnread(this.ecoleId).subscribe({
      next: (r) => this.messagesNonLus.set(r.nonLus),
      error: () => {},
    });
  }

  typeColor(type: string): string {
    const map: Record<string, string> = {
      SORTIE: '#1565c0', REUNION: '#6a1b9a', CONGE: '#e53935',
      ACTIVITE: '#2e7d32', RAPPEL: '#fb8c00', INTERVENANT: '#00838f',
      RYTHME: '#546e7a', AUTRE: '#757575',
    };
    return map[type] ?? '#757575';
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('fr-FR', {
      weekday: 'short', day: 'numeric', month: 'long',
    });
  }
}
