import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import {
  EvaluationsApiService,
  Evaluation,
  TypeEvaluation,
  Trimestre,
  TRIMESTRE_LABELS,
  TYPE_EVAL_LABELS,
} from '../../core/services/evaluations-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { SectionsApiService, Section, NIVEAU_TO_CYCLE } from '../../core/services/sections-api.service';
import {
  MatiereProgramme,
  ReferentielCiApiService,
} from '../../core/services/referentiel-ci-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { currentSchoolYear } from '../../shared/utils/school-year';

/**
 * Module Évaluations — saisie de notes (système ivoirien /20, par trimestre).
 * Réservé ENSEIGNANT / DIRECTEUR / ADMIN.
 */
@Component({
  selector: 'app-evaluations',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe, RouterLink],
  templateUrl: './evaluations.component.html',
  styleUrls: ['./evaluations.component.scss'],
})
export class EvaluationsComponent implements OnInit {
  private api          = inject(EvaluationsApiService);
  private elevesApi    = inject(ElevesApiService);
  private sectionsApi  = inject(SectionsApiService);
  private refCiApi     = inject(ReferentielCiApiService);
  private confirm      = inject(ConfirmService);
  readonly auth        = inject(AuthService);

  readonly ecoleId       = this.auth.currentUser()?.ecoleId ?? '';
  readonly currentUserId = this.auth.currentUser()?.userId ?? '';

  readonly canEdit = computed(() =>
    this.auth.hasRole('ENSEIGNANT') || this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN'),
  );

  // Référentiels
  sections = signal<Section[]>([]);
  eleves   = signal<Eleve[]>([]);

  /** Matières disponibles pour la section courante (résolues école → catalogue). */
  matieresDisponibles = signal<MatiereProgramme[]>([]);
  sourceMatieres = signal<'ecole' | 'catalogue' | null>(null);

  // Filtres
  selectedSection   = signal('');
  selectedTrimestre = signal<Trimestre>('T1');
  anneeScol         = signal(currentSchoolYear());

  // Données
  evaluations  = signal<Evaluation[]>([]);
  selectedEleve = signal<string>('');

  // UI
  loading = signal(false);
  saving  = signal(false);
  error   = signal<string | null>(null);
  success = signal<string | null>(null);
  showForm = signal(false);

  // Formulaire saisie
  form = signal<{
    eleveId: string;
    matiere: string;
    type: TypeEvaluation;
    note: number | null;
    bareme: number;
    coefficient: number;
    commentaire: string;
  }>({
    eleveId: '',
    matiere: '',
    type: 'devoir',
    note: null,
    bareme: 20,
    coefficient: 1,
    commentaire: '',
  });

  readonly trimestres: Trimestre[] = ['T1', 'T2', 'T3'];
  readonly types: TypeEvaluation[] = ['interrogation', 'devoir', 'composition', 'participation', 'examen_blanc'];
  readonly trimestreLabels = TRIMESTRE_LABELS;
  readonly typeLabels = TYPE_EVAL_LABELS;

  /** Sections filtrées : un enseignant ne voit que les siennes. */
  visibleSections = computed(() => {
    const all = this.sections();
    if (this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN')) return all;
    return all.filter((s) => s.enseignantId === this.currentUserId);
  });

  /** Élèves de la section sélectionnée. */
  elevesSection = computed(() => {
    const sid = this.selectedSection();
    if (!sid) return [];
    return this.eleves().filter((e) => e.sectionId === sid);
  });

  /** Évaluations regroupées par matière pour la section + trimestre courant. */
  parMatiere = computed(() => {
    const groupes = new Map<string, Evaluation[]>();
    for (const e of this.evaluations()) {
      if (!groupes.has(e.matiere)) groupes.set(e.matiere, []);
      groupes.get(e.matiere)!.push(e);
    }
    return Array.from(groupes.entries())
      .map(([matiere, evals]) => ({
        matiere,
        evals: evals.sort((a, b) => +new Date(b.dateEval) - +new Date(a.dateEval)),
      }))
      .sort((a, b) => a.matiere.localeCompare(b.matiere));
  });

  ngOnInit(): void {
    this.loadReferentiels();
  }

  private loadReferentiels(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      sections: this.sectionsApi.getByEcole(this.ecoleId).pipe(catchError(() => of<Section[]>([]))),
      eleves:   this.elevesApi.getEleves(this.ecoleId).pipe(catchError(() => of<Eleve[]>([]))),
    }).pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ sections, eleves }) => {
          this.sections.set(sections);
          this.eleves.set(eleves);
          const first = this.visibleSections()[0];
          if (first && !this.selectedSection()) {
            this.selectedSection.set(first._id);
          }
        },
        error: () => this.error.set('Impossible de charger sections et élèves.'),
      });
  }

  onSectionChange(sid: string): void {
    this.selectedSection.set(sid);
    this.selectedEleve.set('');
    this.evaluations.set([]);
    this.loadMatieresForSection(sid);
  }

  private loadMatieresForSection(sid: string): void {
    const section = this.sections().find((s) => s._id === sid);
    if (!section) {
      this.matieresDisponibles.set([]);
      this.sourceMatieres.set(null);
      return;
    }
    this.refCiApi.resolveMatieres(section.niveau, section.serie ?? null).subscribe({
      next: (res) => {
        this.matieresDisponibles.set(res.matieres);
        this.sourceMatieres.set(res.source);
      },
      error: () => {
        this.matieresDisponibles.set([]);
        this.sourceMatieres.set(null);
      },
    });
  }

  /** Auto-remplit le coefficient quand l'utilisateur choisit une matière. */
  onMatiereChange(code: string): void {
    const m = this.matieresDisponibles().find((mat) => mat.code === code);
    this.form.update((f) => ({
      ...f,
      matiere: m?.libelle ?? code,
      coefficient: m?.coefficient ?? f.coefficient,
    }));
  }

  onTrimestreChange(t: Trimestre): void {
    this.selectedTrimestre.set(t);
    if (this.selectedEleve()) this.loadEvaluations();
  }

  selectEleve(eleveId: string): void {
    this.selectedEleve.set(eleveId);
    this.loadEvaluations();
  }

  private loadEvaluations(): void {
    const eleveId = this.selectedEleve();
    if (!eleveId) return;
    this.loading.set(true);
    this.error.set(null);
    this.api.findByEleve(eleveId, this.anneeScol(), this.selectedTrimestre())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next:  (evals) => this.evaluations.set(evals),
        error: () => this.error.set('Impossible de charger les évaluations.'),
      });
  }

  openForm(): void {
    if (!this.selectedEleve()) return;
    this.form.set({
      eleveId: this.selectedEleve(),
      matiere: this.suggestedMatiere(),
      type: 'devoir',
      note: null,
      bareme: 20,
      coefficient: 1,
      commentaire: '',
    });
    this.showForm.set(true);
    this.success.set(null);
    this.error.set(null);
  }

  closeForm(): void {
    this.showForm.set(false);
  }

  /** Suggère une matière par défaut selon le cycle de la section. */
  private suggestedMatiere(): string {
    const section = this.sections().find((s) => s._id === this.selectedSection());
    if (!section) return '';
    const cycle = NIVEAU_TO_CYCLE[section.niveau];
    return cycle === 'maternelle' ? 'Langage' : 'Mathématiques';
  }

  cycleLabel(): string {
    const section = this.sections().find((s) => s._id === this.selectedSection());
    if (!section) return '';
    return NIVEAU_TO_CYCLE[section.niveau];
  }

  saveEvaluation(): void {
    const f = this.form();
    if (!f.eleveId || !f.matiere || f.note === null) {
      this.error.set('Élève, matière et note sont obligatoires.');
      return;
    }
    if (f.note < 0 || f.note > f.bareme) {
      this.error.set(`La note doit être comprise entre 0 et ${f.bareme}.`);
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    this.api.create({
      eleveId:     f.eleveId,
      sectionId:   this.selectedSection(),
      matiere:     f.matiere.trim(),
      type:        f.type,
      note:        f.note,
      bareme:      f.bareme,
      coefficient: f.coefficient,
      trimestre:   this.selectedTrimestre(),
      anneeScol:   this.anneeScol(),
      commentaire: f.commentaire.trim() || undefined,
    }).pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Note enregistrée.');
          this.showForm.set(false);
          this.loadEvaluations();
        },
        error: () => this.error.set("Échec de l'enregistrement de la note."),
      });
  }

  async deleteEvaluation(ev: Evaluation): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Supprimer la note',
      message: `Supprimer définitivement la note ${ev.note}/${ev.bareme} en ${ev.matiere} ?`,
      type: 'danger',
    });
    if (!ok) return;
    this.api.remove(ev._id).subscribe({
      next: () => { this.success.set('Note supprimée.'); this.loadEvaluations(); },
      error: () => this.error.set('Impossible de supprimer la note.'),
    });
  }

  /** Note ramenée sur 20 — utile quand barème différent. */
  noteSur20(ev: Evaluation): number {
    return Math.round((ev.note / ev.bareme) * 20 * 10) / 10;
  }

  eleveLabel(eleveId: string): string {
    const e = this.eleves().find((x) => x._id === eleveId);
    return e ? `${e.prenom} ${e.nom}` : eleveId;
  }
}
