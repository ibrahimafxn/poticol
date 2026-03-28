import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { TranslationService } from '../../core/services/translation.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { AcquisApiService, Acquis } from '../../core/services/acquis-api.service';
import { PresencesApiService, PresenceRecord } from '../../core/services/presences-api.service';
import { GalerieApiService, GaleriePhoto } from '../../core/services/galerie-api.service';
import { VieQuotidienneApiService, VieQuotidienne } from '../../core/services/vie-quotidienne-api.service';
import { AppreciationsApiService, Appreciation } from '../../core/services/appreciations-api.service';

interface Stat {
  key:      string;
  icon:     string;
  labelKey: string;
  target:   number;
  color:    string;
  suffix?:  string;
}

@Component({
  selector: 'app-annee-en-chiffres',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './annee-en-chiffres.component.html',
})
export class AnneeEnChiffresComponent implements OnInit, OnDestroy {
  private auth             = inject(AuthService);
  readonly ts              = inject(TranslationService);
  private elevesApi        = inject(ElevesApiService);
  private acquisApi        = inject(AcquisApiService);
  private presencesApi     = inject(PresencesApiService);
  private galerieApi       = inject(GalerieApiService);
  private vqApi            = inject(VieQuotidienneApiService);
  private appreciationsApi = inject(AppreciationsApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  enfants      = signal<Eleve[]>([]);
  selectedId   = signal<string | null>(null);
  loading      = signal(true);
  stats        = signal<Stat[]>([]);
  displayed    = signal<Record<string, number | undefined>>({});
  domainesData = signal<{ key: string; acquis: number; total: number }[]>([]);
  humeurData   = signal({ heureux: 0, neutre: 0, triste: 0, total: 0 });
  photos       = signal<GaleriePhoto[]>([]);
  lightboxUrl  = signal<string | null>(null);

  private animIntervals: ReturnType<typeof setInterval>[] = [];

  readonly selectedEnfant = computed((): Eleve | null =>
    this.enfants().find(e => e._id === this.selectedId()) ?? this.enfants()[0] ?? null
  );

  // Mois de l'année scolaire 2025-2026 jusqu'au mois courant
  private readonly schoolMonths = (() => {
    const now = new Date();
    const months: { year: number; month: number }[] = [];
    const cur = new Date(2025, 8, 1); // Septembre 2025
    const limit = new Date(Math.min(now.getTime(), new Date(2026, 5, 30).getTime()));
    while (cur <= limit) {
      months.push({ year: cur.getFullYear(), month: cur.getMonth() + 1 });
      cur.setMonth(cur.getMonth() + 1);
    }
    return months;
  })();

  readonly DOMAINS = [
    'Langage',
    'Mathématiques',
    'Activités artistiques',
    'Éducation physique',
    'Découverte du monde',
    'Comportement / Vie de classe',
  ];

  ngOnInit(): void {
    this.elevesApi.getEleves(this.ecoleId).subscribe({
      next: (enfants) => {
        this.enfants.set(enfants);
        if (enfants.length > 0) this.loadForEnfant(enfants[0]._id);
        else this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  selectEnfant(id: string): void {
    this.selectedId.set(id);
    this.clearAnimations();
    this.loading.set(true);
    this.loadForEnfant(id);
  }

  private loadForEnfant(eleveId: string): void {
    forkJoin({
      acquis:        this.acquisApi.getByEleve(eleveId),
      galerie:       this.galerieApi.getByEcole(this.ecoleId, undefined, eleveId),
      vq:            this.vqApi.getByEleve(eleveId),
      appreciations: this.appreciationsApi.getByEleve(eleveId, '2025-2026'),
    }).subscribe({
      next: ({ acquis, galerie, vq, appreciations }) => {
        const presObs = this.schoolMonths.map(m =>
          this.presencesApi.getByEleveMonth(eleveId, m.year, m.month)
        );
        forkJoin(presObs).subscribe({
          next: (presMonths) => {
            this.buildStats(acquis, galerie, vq, appreciations, presMonths.flat());
            this.loading.set(false);
          },
          error: () => {
            this.buildStats(acquis, galerie, vq, appreciations, []);
            this.loading.set(false);
          },
        });
      },
      error: () => this.loading.set(false),
    });
  }

  private buildStats(
    acquis: Acquis[],
    galerie: GaleriePhoto[],
    vq: VieQuotidienne[],
    appreciations: Appreciation[],
    presences: PresenceRecord[],
  ): void {
    const joursPresent   = presences.filter(p => p.statut === 'present').length;
    const acquisCount    = acquis.filter(a => a.niveau === 'acquis').length;
    const enCoursCount   = acquis.filter(a => a.niveau === 'en_cours').length;
    const activitesCount = vq.reduce((s, r) => s + r.activites.length, 0);
    const bonneHumeur    = vq.filter(r => r.humeur === 'heureux' || r.humeur === 'excite').length;
    const tauxPresence   = presences.length > 0
      ? Math.round((joursPresent / presences.length) * 100) : 0;

    this.humeurData.set({
      heureux: vq.filter(r => r.humeur === 'heureux' || r.humeur === 'excite').length,
      neutre:  vq.filter(r => r.humeur === 'neutre' || r.humeur === 'fatigue').length,
      triste:  vq.filter(r => r.humeur === 'triste').length,
      total:   vq.filter(r => r.humeur !== null).length,
    });

    this.photos.set(galerie);

    this.domainesData.set(this.DOMAINS.map(key => ({
      key,
      acquis: acquis.filter(a => a.domaine === key && a.niveau === 'acquis').length,
      total:  acquis.filter(a => a.domaine === key).length,
    })));

    const stats: Stat[] = [
      { key: 'presence',  icon: '📅', labelKey: 'anneeChiffres.joursPresence',      target: joursPresent,    color: 'linear-gradient(135deg,#667eea 0%,#764ba2 100%)' },
      { key: 'taux',      icon: '📈', labelKey: 'anneeChiffres.tauxPresence',        target: tauxPresence,    color: 'linear-gradient(135deg,#f093fb 0%,#f5576c 100%)', suffix: '%' },
      { key: 'acquis',    icon: '⭐', labelKey: 'anneeChiffres.competencesAcquises', target: acquisCount,     color: 'linear-gradient(135deg,#4facfe 0%,#00f2fe 100%)' },
      { key: 'enCours',   icon: '🔄', labelKey: 'anneeChiffres.enCours',             target: enCoursCount,    color: 'linear-gradient(135deg,#43e97b 0%,#38f9d7 100%)' },
      { key: 'photos',    icon: '📸', labelKey: 'anneeChiffres.photosGalerie',       target: galerie.length,  color: 'linear-gradient(135deg,#fa709a 0%,#fee140 100%)' },
      { key: 'activites', icon: '🎨', labelKey: 'anneeChiffres.activites',           target: activitesCount,  color: 'linear-gradient(135deg,#a18cd1 0%,#fbc2eb 100%)' },
      { key: 'humeur',    icon: '😊', labelKey: 'anneeChiffres.joursHeureux',        target: bonneHumeur,     color: 'linear-gradient(135deg,#ffecd2 0%,#fcb69f 100%)' },
      { key: 'apprs',     icon: '📝', labelKey: 'anneeChiffres.appreciations',       target: appreciations.length, color: 'linear-gradient(135deg,#a1c4fd 0%,#c2e9fb 100%)' },
    ];
    this.stats.set(stats);

    const init: Record<string, number> = {};
    for (const s of stats) init[s.key] = 0;
    this.displayed.set(init);

    setTimeout(() => this.startAnimations(stats), 120);
  }

  private startAnimations(stats: Stat[]): void {
    const duration = 1800;
    const fps = 60;
    const steps = Math.round(duration / (1000 / fps));
    for (const stat of stats) {
      if (stat.target === 0) continue;
      let step = 0;
      const interval = setInterval(() => {
        step++;
        const t = step / steps;
        const value = Math.round((1 - Math.pow(1 - t, 3)) * stat.target);
        this.displayed.update(v => ({ ...v, [stat.key]: value }));
        if (step >= steps) {
          this.displayed.update(v => ({ ...v, [stat.key]: stat.target }));
          clearInterval(interval);
        }
      }, 1000 / fps);
      this.animIntervals.push(interval);
    }
  }

  private clearAnimations(): void {
    for (const i of this.animIntervals) clearInterval(i);
    this.animIntervals = [];
  }

  ngOnDestroy(): void { this.clearAnimations(); }

  get prenom(): string { return this.selectedEnfant()?.prenom ?? ''; }

  humeurPct(n: number): number {
    const t = this.humeurData().total;
    return t > 0 ? Math.round((n / t) * 100) : 0;
  }

  domainShort(key: string): string {
    const map: Record<string, string> = {
      'Langage': 'Langage', 'Mathématiques': 'Maths',
      'Activités artistiques': 'Arts', 'Éducation physique': 'Sport',
      'Découverte du monde': 'Découverte', 'Comportement / Vie de classe': 'Vie de classe',
    };
    return map[key] ?? key;
  }

  domainIcon(key: string): string {
    const map: Record<string, string> = {
      'Langage': '📖', 'Mathématiques': '🔢', 'Activités artistiques': '🎨',
      'Éducation physique': '⚽', 'Découverte du monde': '🌍',
      'Comportement / Vie de classe': '🤝',
    };
    return map[key] ?? '📚';
  }
}
