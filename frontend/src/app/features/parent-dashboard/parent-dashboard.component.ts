import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, Observable } from 'rxjs';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { TranslationService } from '../../core/services/translation.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { AgendaApiService, Evenement } from '../../core/services/agenda-api.service';
import { MessagesApiService } from '../../core/services/messages-api.service';
import { AcquisApiService, Acquis } from '../../core/services/acquis-api.service';
import { PresencesApiService, PresenceRecord } from '../../core/services/presences-api.service';
import { FamilleApiService, ResponsableLegal } from '../../core/services/famille-api.service';
import { AppreciationsApiService, Appreciation } from '../../core/services/appreciations-api.service';
import { NotificationsApiService } from '../../core/services/notifications-api.service';

@Component({
  selector: 'app-parent-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './parent-dashboard.component.html',
})
export class ParentDashboardComponent implements OnInit {
  readonly auth           = inject(AuthService);
  readonly ts             = inject(TranslationService);
  private router          = inject(Router);
  private elevesApi       = inject(ElevesApiService);
  private agendaApi       = inject(AgendaApiService);
  private messagesApi     = inject(MessagesApiService);
  private acquisApi       = inject(AcquisApiService);
  private presencesApi    = inject(PresencesApiService);
  private familleApi      = inject(FamilleApiService);
  private appreciationsApi = inject(AppreciationsApiService);
  private notifApi         = inject(NotificationsApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly periode = '2025-2026';

  readonly RADAR_DOMAINS = [
    { key: 'Langage',                     short: 'Langage' },
    { key: 'Mathématiques',               short: 'Maths' },
    { key: 'Activités artistiques',       short: 'Arts' },
    { key: 'Éducation physique',          short: 'Sport' },
    { key: 'Découverte du monde',         short: 'Découverte' },
    { key: 'Comportement / Vie de classe', short: 'Vie de classe' },
  ];
  readonly CX = 120; readonly CY = 115; readonly R = 82; readonly N = 6;

  enfants             = signal<Eleve[]>([]);
  evenements          = signal<Evenement[]>([]);
  messagesNonLus      = signal(0);
  notifsNonLues       = this.notifApi.unreadCount;
  acquisEnfant        = signal<Acquis[]>([]);
  allAcquisMap        = signal<Record<string, Acquis[]>>({});
  presencesMois       = signal<PresenceRecord[]>([]);
  loading           = signal(true);
  exportingBulletinId = signal<string | null>(null);

  responsablesParEnfant  = signal<Record<string, ResponsableLegal[]>>({});
  appreciationsParEnfant = signal<Record<string, Appreciation[]>>({});

  readonly moisActuel = new Date().getMonth() + 1;
  readonly anneeActuelle = new Date().getFullYear();

  ngOnInit(): void {
    // Redirect vers le tableau de bord adapté au rôle
    if (this.auth.hasRole('ADMIN') || this.auth.hasRole('DIRECTEUR')) {
      void this.router.navigate(['/dashboard']);
      return;
    }
    if (this.auth.hasRole('ENSEIGNANT')) {
      void this.router.navigate(['/tableau-de-bord-enseignant']);
      return;
    }
    if (!this.auth.hasRole('PARENT')) {
      void this.router.navigate(['/eleves']);
      return;
    }
    this.load();
  }

  load(): void {
    const today  = new Date().toISOString().slice(0, 10);
    const in30   = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);

    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (enfants) => {
        this.enfants.set(enfants);
        const premier = enfants[0];
        if (premier) {
          this.presencesApi.getByEleveMonth(premier._id, this.anneeActuelle, this.moisActuel).subscribe({
            next: (list) => this.presencesMois.set(list),
          });
        }
        // Acquis + responsables + appréciations par enfant
        if (enfants.length > 0) {
          type EnfantData = { acquis: Acquis[]; responsables: ResponsableLegal[]; appreciations: Appreciation[] };
          const queries: Record<string, Observable<EnfantData>> = {};
          for (const e of enfants) {
            queries[e._id] = forkJoin({
              acquis:        this.acquisApi.getByEleve(e._id),
              responsables:  this.familleApi.getResponsables(e._id),
              appreciations: this.appreciationsApi.getByEleve(e._id, this.periode),
            });
          }

          forkJoin(queries).subscribe({
            next: (results) => {
              const resp: Record<string, ResponsableLegal[]> = {};
              const appr: Record<string, Appreciation[]> = {};
              const acqMap: Record<string, Acquis[]> = {};
              for (const id of Object.keys(results)) {
                resp[id]   = results[id].responsables;
                appr[id]   = results[id].appreciations;
                acqMap[id] = results[id].acquis;
              }
              this.responsablesParEnfant.set(resp);
              this.appreciationsParEnfant.set(appr);
              this.allAcquisMap.set(acqMap);
              // Widget "compétences maîtrisées" : premier enfant avec des acquis
              const premierAvecAcquis = enfants.find(e => acqMap[e._id]?.length > 0);
              if (premierAvecAcquis) {
                this.acquisEnfant.set(
                  acqMap[premierAvecAcquis._id].filter(a => a.niveau === 'acquis').slice(0, 5)
                );
              }
            },
            error: () => {},
          });
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    this.agendaApi.getByEcole(this.ecoleId, today, in30).subscribe({
      next: (evts) => this.evenements.set(evts.filter(e => e.visibleParents).slice(0, 5)),
    });

    this.messagesApi.countUnread(this.ecoleId).subscribe({
      next: (r) => this.messagesNonLus.set(r.nonLus),
    });

    this.notifApi.refresh(this.ecoleId);
  }

  get prenomLabel(): string {
    const u = this.auth.currentUser();
    if (u?.prenom) return u.prenom;
    const local = (u?.email ?? '').split('@')[0];
    const parts = local.split(/[._-]/);
    return parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : local;
  }

  get dateLabel(): string {
    const localeMap: Record<string, string> = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-SA' };
    const locale = localeMap[this.ts.lang()] ?? 'fr-FR';
    return new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  exportBulletinPdf(enfant: Eleve): void {
    this.exportingBulletinId.set(enfant._id);
    this.elevesApi.exportDossierPdf(enfant._id)
      .pipe(finalize(() => this.exportingBulletinId.set(null)))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob as Blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `bulletin-${enfant.prenom}-${enfant.nom}.pdf`;
          a.click();
          URL.revokeObjectURL(url);
        },
        error: () => {},
      });
  }

  get presentsCount(): number {
    return this.presencesMois().filter(p => p.statut === 'present').length;
  }

  get absentsCount(): number {
    return this.presencesMois().filter(p => p.statut === 'absent').length;
  }

  get tauxPresence(): number {
    const total = this.presencesMois().length;
    return total > 0 ? Math.round((this.presentsCount / total) * 100) : 0;
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
  }

  moisLabel(): string {
    return new Date(this.anneeActuelle, this.moisActuel - 1, 1)
      .toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  }

  niveauLabel(n: string): string {
    const map: Record<string, string> = {
      acquis: 'acquis.acquis',
      en_cours: 'acquis.enCours',
      non_evalue: 'acquis.nonEvalue',
    };
    return map[n] ? this.ts.t(map[n]) : n;
  }

  genreLabel(g: string): string {
    return g === 'Fille' ? this.ts.t('genre.fille') : this.ts.t('genre.garcon');
  }

  initiales(e: Eleve): string {
    return `${e.prenom[0] ?? ''}${e.nom[0] ?? ''}`.toUpperCase();
  }

  typeResponsable(t: string): string {
    const key = ({ pere: 'responsable.pere', mere: 'responsable.mere', tuteur: 'responsable.tuteur' } as Record<string, string>)[t];
    return key ? this.ts.t(key) : t;
  }

  respInitiales(r: ResponsableLegal): string {
    return `${r.prenom[0] ?? ''}${r.nom[0] ?? ''}`.toUpperCase();
  }

  typeColor(type: string): string {
    const map: Record<string, string> = {
      SORTIE: '#1565c0', REUNION: '#6a1b9a', CONGE: '#e53935',
      ACTIVITE: '#2e7d32', RAPPEL: '#fb8c00', INTERVENANT: '#00838f',
      RYTHME: '#546e7a', AUTRE: '#757575',
    };
    return map[type] ?? '#757575';
  }

  // ── Radar SVG ────────────────────────────────────────────────────
  radarDataFor(acquis: Acquis[]) {
    return this.RADAR_DOMAINS.map(({ key, short }) => {
      const all = acquis.filter(a => a.domaine === key);
      const acquired = all.filter(a => a.niveau === 'acquis').length;
      return { key, short, pct: all.length > 0 ? acquired / all.length : 0, acquired, total: all.length };
    });
  }

  radarPolygonFor(acquis: Acquis[]): string {
    return this.radarDataFor(acquis).map((d, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / this.N;
      const r = this.R * d.pct;
      return `${this.CX + r * Math.cos(a)},${this.CY + r * Math.sin(a)}`;
    }).join(' ');
  }

  radarGrid(level: number): string {
    return Array.from({ length: this.N }, (_, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / this.N;
      return `${this.CX + this.R * level * Math.cos(a)},${this.CY + this.R * level * Math.sin(a)}`;
    }).join(' ');
  }

  radarAxisEnd(i: number) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / this.N;
    return { x: this.CX + this.R * Math.cos(a), y: this.CY + this.R * Math.sin(a) };
  }

  radarLabel(i: number) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / this.N;
    const x = this.CX + (this.R + 20) * Math.cos(a);
    const y = this.CY + (this.R + 20) * Math.sin(a);
    const anchor = Math.cos(a) > 0.1 ? 'start' : Math.cos(a) < -0.1 ? 'end' : 'middle';
    return { x, y, anchor };
  }

  readonly GRID_LEVELS = [0.25, 0.5, 0.75, 1];
}
