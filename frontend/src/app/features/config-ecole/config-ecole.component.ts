import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConfirmService } from '../../core/services/confirm.service';
import {
  CYCLE_LABELS,
  EcoleProgramme,
  MatiereProgramme,
  ProgrammeOfficiel,
  ReferentielCiApiService,
  SERIE_LABELS,
  SerieLycee,
} from '../../core/services/referentiel-ci-api.service';
import {
  CycleScolaire,
  NIVEAUX_PAR_CYCLE,
  NiveauSection,
} from '../../core/services/sections-api.service';
import { SchoolsApiService, type TypeEtablissement } from '../../core/services/schools-api.service';

type CycleSel = Record<CycleScolaire, boolean>;

const CYCLES_PAR_TYPE: Record<TypeEtablissement, CycleScolaire[]> = {
  prescolaire: ['maternelle'],
  maternelle: ['maternelle'],
  maternelle_primaire: ['maternelle', 'primaire'],
  primaire: ['primaire'],
  college: ['college'],
  lycee: ['lycee'],
  mixte: ['maternelle', 'primaire', 'college', 'lycee'],
};

@Component({
  selector: 'app-config-ecole',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './config-ecole.component.html',
  styleUrls: ['./config-ecole.component.scss'],
})
export class ConfigEcoleComponent implements OnInit {
  private api = inject(ReferentielCiApiService);
  private confirmSvc = inject(ConfirmService);
  private schoolsApi = inject(SchoolsApiService);

  // ── Étape 1 : sélection des cycles ─────────────────────────────────
  /** typeEtablissement de l'école, chargé en ngOnInit. */
  typeEtablissement = signal<TypeEtablissement | null>(null);

  /** Cycles autorisés par le type d'établissement (filtré). */
  readonly cycles = computed<CycleScolaire[]>(() => {
    const t = this.typeEtablissement();
    return t ? CYCLES_PAR_TYPE[t] : ['maternelle', 'primaire', 'college', 'lycee'];
  });
  readonly cycleLabels = CYCLE_LABELS;
  readonly serieLabels = SERIE_LABELS;

  cyclesSel = signal<CycleSel>({
    maternelle: false,
    primaire: false,
    college: false,
    lycee: false,
  });

  bootstrapLoading = signal(false);
  bootstrapMessage = signal<string | null>(null);

  // ── Étape 2 : visualisation / édition des programmes ───────────────
  programmes = signal<EcoleProgramme[]>([]);
  catalogue = signal<ProgrammeOfficiel[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  /** Programme actuellement édité (modal). */
  editing = signal<EcoleProgramme | null>(null);
  editMatieres = signal<MatiereProgramme[]>([]);

  /** Group programmes par cycle pour l'affichage. */
  programmesByCycle = computed(() => {
    const out: Record<CycleScolaire, EcoleProgramme[]> = {
      maternelle: [],
      primaire: [],
      college: [],
      lycee: [],
    };
    for (const p of this.programmes()) {
      const cycle = this.cycleFromNiveau(p.niveau);
      if (cycle) out[cycle].push(p);
    }
    return out;
  });

  private cycleFromNiveau(niveau: NiveauSection): CycleScolaire | null {
    if (NIVEAUX_PAR_CYCLE.maternelle.includes(niveau)) return 'maternelle';
    if (NIVEAUX_PAR_CYCLE.primaire.includes(niveau)) return 'primaire';
    if (NIVEAUX_PAR_CYCLE.college.includes(niveau)) return 'college';
    if (NIVEAUX_PAR_CYCLE.lycee.includes(niveau)) return 'lycee';
    return null;
  }

  ngOnInit(): void {
    this.schoolsApi.getMonEcole().subscribe({
      next: (ecole) => {
        this.typeEtablissement.set(ecole.typeEtablissement);
        // Pré-cocher automatiquement les cycles imposés par le type
        const forced = this.cycles();
        this.cyclesSel.update((s) => {
          const next = { ...s };
          for (const c of forced) next[c] = true;
          return next;
        });
      },
      error: () => {},
    });
    this.loadAll();
    this.api.getCatalogue().subscribe({
      next: (c) => this.catalogue.set(c),
      error: () => {},
    });
  }

  loadAll(): void {
    this.loading.set(true);
    this.api
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (list) => this.programmes.set(list),
        error: () => this.error.set('Impossible de charger les programmes.'),
      });
  }

  toggleCycle(c: CycleScolaire): void {
    this.cyclesSel.update((s) => ({ ...s, [c]: !s[c] }));
  }

  cycleEstActif(c: CycleScolaire): boolean {
    return this.cyclesSel()[c];
  }

  selectionVide(): boolean {
    return !this.cycles().some((c) => this.cyclesSel()[c]);
  }

  async lancerBootstrap(): Promise<void> {
    const choisis = this.cycles().filter((c) => this.cyclesSel()[c]);
    if (choisis.length === 0) return;

    const ok = await this.confirmSvc.confirm({
      title: 'Initialiser les programmes',
      message: `Pré-remplir les programmes officiels MENA-CI pour : ${choisis
        .map((c) => CYCLE_LABELS[c])
        .join(', ')} ?\n\nLes programmes déjà customisés ne seront pas écrasés.`,
      confirmLabel: 'Initialiser',
    });
    if (!ok) return;

    this.bootstrapLoading.set(true);
    this.bootstrapMessage.set(null);
    this.error.set(null);

    this.api
      .bootstrap({ cycles: choisis })
      .pipe(finalize(() => this.bootstrapLoading.set(false)))
      .subscribe({
        next: (res) => {
          this.bootstrapMessage.set(
            `${res.crees} programme(s) initialisé(s), ${res.ignores} ignoré(s) (déjà customisés).`,
          );
          this.loadAll();
        },
        error: () => this.error.set('Bootstrap échoué.'),
      });
  }

  // ── Édition matières ──────────────────────────────────────────────
  editerProgramme(p: EcoleProgramme): void {
    this.editing.set(p);
    this.editMatieres.set(p.matieres.map((m) => ({ ...m })));
  }

  ajouterMatiere(): void {
    this.editMatieres.update((arr) => [
      ...arr,
      { code: '', libelle: '', coefficient: 1, horaireHebdo: 1, obligatoire: true },
    ]);
  }

  supprimerMatiere(i: number): void {
    this.editMatieres.update((arr) => arr.filter((_, idx) => idx !== i));
  }

  setMatiere(i: number, field: keyof MatiereProgramme, value: string | number | boolean): void {
    this.editMatieres.update((arr) =>
      arr.map((m, idx) => (idx === i ? { ...m, [field]: value } : m)),
    );
  }

  fermerEdition(): void {
    this.editing.set(null);
    this.editMatieres.set([]);
  }

  async sauvegarder(): Promise<void> {
    const p = this.editing();
    if (!p) return;

    const ok = await this.confirmSvc.confirm({
      title: 'Sauvegarder le programme',
      message: `Enregistrer les matières et coefficients pour ${this.classeLabel(p)} ?`,
    });
    if (!ok) return;

    this.loading.set(true);
    this.api
      .upsert({
        niveau: p.niveau,
        serie: p.serie ?? null,
        matieres: this.editMatieres(),
        domaines: p.domaines,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (updated) => {
          this.programmes.update((list) =>
            list.map((it) =>
              it.niveau === updated.niveau && (it.serie ?? null) === (updated.serie ?? null)
                ? updated
                : it,
            ),
          );
          this.success.set('Programme enregistré.');
          this.fermerEdition();
        },
        error: () => this.error.set('Sauvegarde échouée.'),
      });
  }

  async reinitialiser(p: EcoleProgramme): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title: 'Réinitialiser ce programme',
      message: `Restaurer les matières officielles MENA-CI pour ${this.classeLabel(p)} ?\n\nVos personnalisations seront perdues.`,
      confirmLabel: 'Réinitialiser',
      type: 'danger',
    });
    if (!ok) return;

    this.api.remove(p.niveau, p.serie ?? null).subscribe({
      next: () => {
        this.success.set('Programme réinitialisé.');
        this.loadAll();
      },
      error: () => this.error.set('Réinitialisation échouée.'),
    });
  }

  classeLabel(p: { niveau: NiveauSection; serie?: SerieLycee | null }): string {
    return p.serie ? `${p.niveau} — ${SERIE_LABELS[p.serie]}` : p.niveau;
  }

  totalCoefficients(p: EcoleProgramme): number {
    return p.matieres.reduce((sum, m) => sum + m.coefficient, 0);
  }
}
