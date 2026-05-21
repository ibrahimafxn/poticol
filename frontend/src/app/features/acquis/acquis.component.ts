import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, finalize, forkJoin, map, of, switchMap } from 'rxjs';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { smartFilter, paginate } from '../../shared/utils/smart-filter';
import { AcquisApiService, Acquis, NiveauMaitrise, SyntheseSection, SyntheseEleveRow } from '../../core/services/acquis-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { ReferentielApiService, NiveauSection, CompetenceRef } from '../../core/services/referentiel-api.service';
import { NIVEAU_TO_CYCLE, SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { TranslationService } from '../../core/services/translation.service';
import { currentSchoolYear } from '../../shared/utils/school-year';

export interface ChildCard {
  eleve: Eleve;
  section: Section | null;
  acquisList: Acquis[];
  competences: CompetenceRef[];     // filtrées par niveau (pour stats)
  allCompetences: CompetenceRef[];  // toutes (pour lookup photo)
  photoMap: Record<string, string>; // minioPath → signed URL
  expanded: boolean;
}

@Component({
  selector: 'app-acquis',
  standalone: true,
  imports: [CommonModule, DecimalPipe, RouterLink, PaginationComponent],
  templateUrl: './acquis.component.html',
  styleUrls: ['./acquis.component.scss'],
})
export class AcquisComponent implements OnInit {
  private acquisApi      = inject(AcquisApiService);
  readonly auth          = inject(AuthService);
  readonly ts            = inject(TranslationService);
  private confirmSvc     = inject(ConfirmService);
  private elevesApi      = inject(ElevesApiService);
  private referentielApi = inject(ReferentielApiService);
  private sectionsApi    = inject(SectionsApiService);

  readonly ecoleId      = this.auth.currentUser()?.ecoleId ?? '';
  readonly currentUserId = this.auth.currentUser()?.userId ?? '';
  readonly isParent = computed(() =>
    this.auth.hasRole('PARENT') && !this.auth.hasRole('ENSEIGNANT') && !this.auth.hasRole('DIRECTEUR')
  );
  readonly isEnseignantOnly = computed(() =>
    this.auth.hasRole('ENSEIGNANT') && !this.auth.hasRole('DIRECTEUR') && !this.auth.hasRole('ADMIN')
  );

  // Vue staff
  selectedEleveId    = signal('');
  eleves             = signal<Eleve[]>([]);
  sections           = signal<Section[]>([]);
  acquisList         = signal<Acquis[]>([]);
  sectionCompetences    = signal<CompetenceRef[]>([]);
  allCompetencesStaff   = signal<CompetenceRef[]>([]); // toutes niveaux, pour photos

  // Vue parent
  childCards = signal<ChildCard[]>([]);

  statsSection = computed(() => {
    const referentiel = this.sectionCompetences();
    const acquis      = this.acquisList();
    if (referentiel.length === 0) return null;
    return this.computeStats(acquis, referentiel);
  });
  selectedEleve = computed(() => this.eleves().find((e) => e._id === this.selectedEleveId()) ?? null);
  selectedSection = computed(() => {
    const eleve = this.selectedEleve();
    return eleve?.sectionId ? (this.sections().find((s) => s._id === eleve.sectionId) ?? null) : null;
  });
  isSelectedSecondary = computed(() => this.isSecondarySection(this.selectedSection()));

  photoUrls    = signal<Record<string, string>>({});
  lightboxUrl  = signal<string | null>(null);

  newPeriode   = signal(currentSchoolYear());
  loading      = signal(false);
  exportingPdf   = signal(false);
  exportingPdfId = signal<string | null>(null);
  error        = signal<string | null>(null);
  success      = signal<string | null>(null);
  editingId    = signal<string | null>(null);
  refNiveau    = signal<NiveauSection>('PS');
  applyLoading = signal(false);

  // Recherche + pagination sur la liste des acquis (vue staff)
  searchAcquis    = signal('');
  filterNiveauAcquis = signal<NiveauMaitrise | ''>('');
  acquisPage      = signal(1);
  readonly ACQUIS_PAGE_SIZE = 15;

  acquisFiltered = computed(() => {
    const n = this.filterNiveauAcquis();
    const byNiveau = n ? this.acquisList().filter(a => a.niveau === n) : this.acquisList();
    return smartFilter(byNiveau, this.searchAcquis(), ['competence']);
  });
  acquisPaged = computed(() => paginate(this.acquisFiltered(), this.acquisPage(), this.ACQUIS_PAGE_SIZE));

  onSearchAcquis(q: string): void    { this.searchAcquis.set(q); this.acquisPage.set(1); }
  onNiveauFilter(n: string): void    { this.filterNiveauAcquis.set(n as NiveauMaitrise | ''); this.acquisPage.set(1); }

  // Onglet synthèse
  activeTab         = signal<'eleve' | 'synthese'>('eleve');
  synthSection      = signal<SyntheseSection | null>(null);
  synthSectionId    = signal('');
  synthPeriode      = signal(currentSchoolYear());
  synthLoading      = signal(false);
  synthSortField    = signal<keyof SyntheseEleveRow>('nom');
  synthSortAsc      = signal(true);

  synthRows = computed(() => {
    const rows = [...(this.synthSection()?.eleves ?? [])];
    const field = this.synthSortField();
    const asc   = this.synthSortAsc() ? 1 : -1;
    return rows.sort((a, b) => {
      const va = a[field] ?? 0;
      const vb = b[field] ?? 0;
      if (typeof va === 'string') return (va as string).localeCompare(vb as string) * asc;
      return ((va as number) - (vb as number)) * asc;
    });
  });

  readonly niveauxSection: NiveauSection[] = ['TPS', 'PS', 'MS', 'GS'];
  readonly niveauOptions: NiveauMaitrise[]  = ['non_evalue', 'en_cours', 'acquis'];
  readonly niveauLabels: Record<NiveauMaitrise, string> = {
    non_evalue: 'Non évalué', en_cours: "En cours d'acquisition", acquis: 'Acquis',
  };

  readonly AVATAR_COLORS = ['#1565c0','#2e7d32','#6a1b9a','#e65100','#00838f','#c62828'];

  ngOnInit(): void {
    this.loadEleves();
  }

  loadEleves(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      eleves:   this.elevesApi.getEleves(this.ecoleId),
      sections: this.sectionsApi.getByEcole(this.ecoleId).pipe(catchError(() => of<Section[]>([]))),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ eleves, sections }) => {
          // Un enseignant ne voit que sa section et ses élèves
          if (this.isEnseignantOnly()) {
            const mySections = sections.filter((s) => s.enseignantId === this.currentUserId);
            const mySectionIds = new Set(mySections.map((s) => s._id));
            this.sections.set(mySections);
            this.eleves.set(eleves.filter((e) => e.sectionId && mySectionIds.has(e.sectionId)));
            if (mySections.length > 0) {
              this.synthSectionId.set(mySections[0]._id);
            }
          } else {
            this.eleves.set(eleves);
            this.sections.set(sections);
          }
          if (this.isParent()) {
            this.loadChildCards(eleves, sections);
          }
        },
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  private loadChildCards(eleves: Eleve[], sections: Section[]): void {
    if (eleves.length === 0) return;
    this.loading.set(true);

    // 1. Charger toutes les compétences (tous niveaux) pour matcher les photos
    this.referentielApi.getAll(this.ecoleId).pipe(
      catchError(() => of<CompetenceRef[]>([])),
      switchMap((allCompetences) => {
        // 2. Résoudre les URLs de toutes les photos avant de créer les cards
        const photoEntries = allCompetences.flatMap((c) =>
          (c.photos ?? []).map((p) => ({ refId: c._id, path: p }))
        );
        const urlRequests$ = photoEntries.length > 0
          ? forkJoin(photoEntries.map(({ refId, path }) =>
              this.referentielApi.getPhotoUrl(refId, path).pipe(
                map((r) => ({ path, url: r.url })),
                catchError(() => of({ path, url: '' })),
              )
            ))
          : of<Array<{ path: string; url: string }>>([]);

        return urlRequests$.pipe(
          switchMap((urlResults) => {
            // 3. Construire photoMap : minioPath → URL
            const photoMap: Record<string, string> = {};
            for (const { path, url } of urlResults) {
              if (url) photoMap[path] = url;
            }
            // 4. Charger les acquis de chaque enfant et créer les cards
            const cardRequests = eleves.map((eleve) => {
              const section = eleve.sectionId
                ? (sections.find((s) => s._id === eleve.sectionId) ?? null)
                : null;
              return this.acquisApi.getByEleve(eleve._id).pipe(
                catchError(() => of<Acquis[]>([])),
                map((acquisList): ChildCard => ({
                  eleve, section, acquisList,
                  competences: section
                    ? allCompetences.filter(c => c.niveau === section.niveau)
                    : allCompetences,
                  allCompetences,
                  photoMap,
                  expanded: eleves.length === 1,
                })),
              );
            });
            return forkJoin(cardRequests);
          }),
        );
      }),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next:  (cards) => this.childCards.set(cards),
      error: () => this.error.set('Impossible de charger les données.'),
    });
  }

  computeStats(acquis: Acquis[], competences: CompetenceRef[]) {
    const total        = competences.length;
    const acquisCount  = acquis.filter((a) => a.niveau === 'acquis').length;
    const enCoursCount = acquis.filter((a) => a.niveau === 'en_cours').length;
    const nonEvalue    = acquis.filter((a) => a.niveau === 'non_evalue').length;
    const nonSaisi     = Math.max(0, total - acquis.length);
    const pct          = total > 0 ? Math.round((acquisCount / total) * 100) : 0;
    return { total, acquis: acquisCount, enCours: enCoursCount, nonEvalue, nonSaisi, pct };
  }

  /** Résout les URLs des photos de compétences depuis MinIO/R2 */
  private resolvePhotos(competences: CompetenceRef[]): void {
    for (const c of competences) {
      for (const p of (c.photos ?? [])) {
        if (this.photoUrls()[p]) continue;
        this.referentielApi.getPhotoUrl(c._id, p).subscribe((res) => {
          this.photoUrls.update((m) => ({ ...m, [p]: res.url }));
        });
      }
    }
  }

  /** Retourne les URLs résolues des photos d'une compétence (par libelle) */
  competencePhotos(competences: CompetenceRef[], libelle: string, photoMap: Record<string, string>): string[] {
    // Chercher dans toutes les compétences passées (évite les exclusions par niveau)
    const ref = competences.find((c) => c.libelle === libelle);
    return (ref?.photos ?? []).map((p) => photoMap[p]).filter(Boolean) as string[];
  }

  toggleCard(index: number): void {
    this.childCards.update((cards) =>
      cards.map((c, i) => i === index ? { ...c, expanded: !c.expanded } : c)
    );
  }

  avatarColor(eleve: Eleve): string {
    return this.AVATAR_COLORS[(eleve.prenom.charCodeAt(0) ?? 0) % this.AVATAR_COLORS.length];
  }

  initiales(eleve: Eleve): string {
    return (eleve.prenom[0] ?? '') + (eleve.nom[0] ?? '');
  }

  age(dateNaissance: string): string {
    const diff = Date.now() - new Date(dateNaissance).getTime();
    const ans  = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
    return `${ans} ans`;
  }

  sectionLabel(eleve: Eleve): string {
    if (!eleve.sectionId) return '';
    const s = this.sections().find((sec) => sec._id === eleve.sectionId);
    return s ? s.nom : '';
  }

  cycleLabel(section: Section | null): string {
    if (!section) return 'Cycle non défini';
    const cycle = NIVEAU_TO_CYCLE[section.niveau];
    if (cycle === 'lycee') return 'Lycée';
    if (cycle === 'college') return 'Collège';
    if (cycle === 'primaire') return 'Primaire';
    return 'Maternelle';
  }

  isSecondarySection(section: Section | null): boolean {
    if (!section) return false;
    const cycle = NIVEAU_TO_CYCLE[section.niveau];
    return cycle === 'college' || cycle === 'lycee';
  }

  loadAcquis(): void {
    const id = this.selectedEleveId();
    if (!id) return;
    this.loading.set(true);
    this.error.set(null);
    const periode = this.newPeriode() || undefined;
    this.acquisApi.getByEleve(id, periode).pipe(finalize(() => this.loading.set(false))).subscribe({
      next:  (data) => this.acquisList.set(data),
      error: () => this.error.set('Impossible de charger les acquis.'),
    });
  }

  selectEleve(eleveId: string): void {
    this.selectedEleveId.set(eleveId);
    this.sectionCompetences.set([]);
    this.loadAcquis();
    // Charger toutes les compétences (tous niveaux) pour les photos
    this.referentielApi.getAll(this.ecoleId).subscribe({
      next: (comps) => {
        const eleve   = this.eleves().find((e) => e._id === eleveId);
        const section = eleve?.sectionId ? this.sections().find((s) => s._id === eleve.sectionId) : null;
        const filtered = section ? comps.filter(c => c.niveau === section.niveau) : comps;
        this.sectionCompetences.set(filtered);
        this.allCompetencesStaff.set(comps);
        this.resolvePhotos(comps);
      },
      error: () => {},
    });
  }

  loadSynthese(): void {
    this.synthLoading.set(true);
    this.synthSection.set(null);
    this.acquisApi.getSyntheseSection(
      this.ecoleId,
      this.synthPeriode(),
      this.synthSectionId() || undefined,
    ).pipe(finalize(() => this.synthLoading.set(false))).subscribe({
      next:  (data) => this.synthSection.set(data),
      error: () => this.error.set('Impossible de charger la synthèse.'),
    });
  }

  sortSynthese(field: keyof SyntheseEleveRow): void {
    if (this.synthSortField() === field) {
      this.synthSortAsc.update((v) => !v);
    } else {
      this.synthSortField.set(field);
      this.synthSortAsc.set(true);
    }
  }

  sectionNom(sectionId: string | null): string {
    if (!sectionId) return '—';
    return this.sections().find((s) => s._id === sectionId)?.nom ?? '—';
  }

  startEditNiveau(acquis: Acquis): void { this.editingId.set(acquis._id); }

  async saveNiveau(acquis: Acquis, niveau: NiveauMaitrise): Promise<void> {
    if (niveau === acquis.niveau) { this.editingId.set(null); return; }
    const ok = await this.confirmSvc.confirm({
      title: 'Modifier le niveau',
      message: `Passer "${acquis.competence}" de ${this.niveauLabels[acquis.niveau]} à ${this.niveauLabels[niveau]} ?`,
    });
    if (!ok) return;
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.acquisApi
      .upsert({ eleveId: this.selectedEleveId(), competence: acquis.competence, domaine: acquis.domaine ?? undefined, niveau, periode: acquis.periode, ecoleId: this.ecoleId })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => { this.editingId.set(null); this.success.set('Niveau mis à jour.'); this.loadAcquis(); },
        error: () => this.error.set('Impossible de modifier le niveau.'),
      });
  }

  async deleteAcquis(acquis: Acquis): Promise<void> {
    const eleve = this.eleves().find(e => e._id === this.selectedEleveId());
    const ok = await this.confirmSvc.confirm({
      title: this.ts.t('acquis.supprimerTitre'),
      message: `Supprimer "${acquis.competence}" du dossier de ${eleve?.prenom ?? ''} ?`,
      confirmLabel: this.ts.t('common.supprimer'),
      type: 'danger',
    });
    if (!ok) return;
    this.loading.set(true);
    this.error.set(null);
    this.acquisApi.delete(acquis._id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next:  () => { this.success.set(this.ts.t('acquis.supprime')); this.loadAcquis(); },
        error: () => this.error.set(this.ts.t('acquis.erreurSuppression')),
      });
  }

  async applyReferentiel(): Promise<void> {
    const eleveId = this.selectedEleveId();
    if (!eleveId) return;
    const niveau = this.refNiveau();
    const eleve  = this.eleves().find((e) => e._id === eleveId);
    const nom    = eleve ? `${eleve.prenom} ${eleve.nom}` : eleveId;
    const ok = await this.confirmSvc.confirm({
      title: 'Appliquer le référentiel',
      message: `Ajouter toutes les compétences ${niveau} au dossier de ${nom} pour la période ${this.newPeriode()} ?`,
    });
    if (!ok) return;
    this.applyLoading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.referentielApi
      .apply({ ecoleId: this.ecoleId, eleveId, niveau, periode: this.newPeriode() })
      .pipe(finalize(() => this.applyLoading.set(false)))
      .subscribe({
        next:  (res) => { this.success.set(`${res.inserted} compétence(s) ajoutée(s) sur ${res.total}.`); this.loadAcquis(); },
        error: () => this.error.set("Impossible d'appliquer le référentiel."),
      });
  }

  exportAcquisPdfParent(eleveId: string, prenom: string, nom: string): void {
    this.exportingPdfId.set(eleveId);
    this.elevesApi.exportAcquisPdf(eleveId)
      .pipe(finalize(() => this.exportingPdfId.set(null)))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob as Blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `acquis-${prenom}-${nom}.pdf`;
          a.click();
          URL.revokeObjectURL(url);
        },
        error: () => this.error.set(this.ts.t('acquis.erreurExport')),
      });
  }

  exportAcquisPdf(): void {
    const eleveId = this.selectedEleveId();
    if (!eleveId) return;
    this.exportingPdf.set(true);
    const eleve = this.eleves().find(e => e._id === eleveId);
    this.elevesApi.exportAcquisPdf(eleveId, this.newPeriode() || undefined)
      .pipe(finalize(() => this.exportingPdf.set(false)))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob as Blob);
          const a = document.createElement('a');
          a.href = url;
          const name = eleve ? `${eleve.prenom}-${eleve.nom}` : eleveId;
          a.download = `acquis-${name}-${this.newPeriode() || 'tous'}.pdf`;
          a.click();
          URL.revokeObjectURL(url);
        },
        error: () => this.error.set(this.ts.t('acquis.erreurExport')),
      });
  }
}
