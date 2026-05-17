import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import {
  EvaluationsApiService,
  BulletinTrimestriel,
  Trimestre,
  TRIMESTRE_LABELS,
  mention,
} from '../../core/services/evaluations-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { currentSchoolYear } from '../../shared/utils/school-year';

/**
 * Bulletin trimestriel — système éducatif ivoirien (notes /20, trimestres T1/T2/T3).
 * Visible par PARENT (filtré à ses enfants par le backend) + ENSEIGNANT / DIRECTEUR / ADMIN.
 */
@Component({
  selector: 'app-bulletin-trimestre',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './bulletin-trimestre.component.html',
  styleUrls: ['./bulletin-trimestre.component.scss'],
})
export class BulletinTrimestreComponent implements OnInit {
  private api         = inject(EvaluationsApiService);
  private elevesApi   = inject(ElevesApiService);
  private sectionsApi = inject(SectionsApiService);
  readonly auth       = inject(AuthService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  // Référentiels
  eleves   = signal<Eleve[]>([]);
  sections = signal<Section[]>([]);

  // Sélection
  selectedEleve     = signal('');
  selectedTrimestre = signal<Trimestre>('T1');
  anneeScol         = signal(currentSchoolYear());

  // Bulletin chargé
  bulletin = signal<BulletinTrimestriel | null>(null);

  loading = signal(false);
  error   = signal<string | null>(null);

  readonly trimestres: Trimestre[] = ['T1', 'T2', 'T3'];
  readonly trimestreLabels = TRIMESTRE_LABELS;

  readonly isParent = computed(() =>
    this.auth.hasRole('PARENT') && !this.auth.hasRole('ENSEIGNANT') && !this.auth.hasRole('DIRECTEUR'),
  );

  /** Mention pédagogique selon la moyenne. */
  mentionLabel = computed(() => {
    const b = this.bulletin();
    return b ? mention(b.moyenneGenerale) : '';
  });

  /** Classe de couleur selon la moyenne (pour visuel ministre). */
  mentionClass = computed(() => {
    const m = this.bulletin()?.moyenneGenerale ?? 0;
    if (m >= 14) return 'mention-bien';
    if (m >= 10) return 'mention-passable';
    return 'mention-insuffisant';
  });

  ngOnInit(): void {
    this.loadReferentiels();
  }

  private loadReferentiels(): void {
    this.loading.set(true);
    forkJoin({
      eleves:   this.elevesApi.getEleves(this.ecoleId).pipe(catchError(() => of<Eleve[]>([]))),
      sections: this.sectionsApi.getByEcole(this.ecoleId).pipe(catchError(() => of<Section[]>([]))),
    }).pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ eleves, sections }) => {
          this.eleves.set(eleves);
          this.sections.set(sections);
          if (eleves.length === 1) {
            this.selectedEleve.set(eleves[0]._id);
            this.loadBulletin();
          }
        },
        error: () => this.error.set('Impossible de charger les références.'),
      });
  }

  selectEleve(eleveId: string): void {
    this.selectedEleve.set(eleveId);
    this.bulletin.set(null);
    this.loadBulletin();
  }

  onTrimestreChange(t: Trimestre): void {
    this.selectedTrimestre.set(t);
    if (this.selectedEleve()) this.loadBulletin();
  }

  loadBulletin(): void {
    const eleveId = this.selectedEleve();
    if (!eleveId) return;
    this.loading.set(true);
    this.error.set(null);
    this.api.getBulletin(eleveId, this.anneeScol(), this.selectedTrimestre())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next:  (b) => this.bulletin.set(b),
        error: () => this.error.set('Impossible de charger le bulletin.'),
      });
  }

  eleveLabel(eleveId: string): string {
    const e = this.eleves().find((x) => x._id === eleveId);
    return e ? `${e.prenom} ${e.nom}` : eleveId;
  }

  sectionLabel(eleveId: string): string {
    const e = this.eleves().find((x) => x._id === eleveId);
    if (!e?.sectionId) return '—';
    const s = this.sections().find((sec) => sec._id === e.sectionId);
    return s ? `${s.nom} (${s.niveau})` : '—';
  }

  /** Lance l'impression navigateur (raccourci rapide). */
  imprimer(): void {
    window.print();
  }

  /**
   * Télécharge le bulletin au format PDF officiel (style DECO),
   * généré côté serveur — utilisable pour archivage et signature.
   */
  telechargerPdf(): void {
    const eleveId = this.selectedEleve();
    if (!eleveId) return;
    this.loading.set(true);
    this.error.set(null);
    this.api.getBulletinPdf(eleveId, this.anneeScol(), this.selectedTrimestre())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (blob) => {
          const eleve = this.eleves().find((e) => e._id === eleveId);
          const nomFichier = eleve
            ? `Bulletin-${this.selectedTrimestre()}-${eleve.nom}-${eleve.prenom}.pdf`
            : `bulletin-${this.selectedTrimestre()}.pdf`;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = nomFichier;
          a.click();
          URL.revokeObjectURL(url);
        },
        error: () => this.error.set('Impossible de générer le PDF officiel.'),
      });
  }
}
