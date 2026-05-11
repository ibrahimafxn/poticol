import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { finalize, forkJoin } from 'rxjs';
import { ElevesApiService, Eleve, CreateElevePayload, Genre } from '../../../core/services/eleves-api.service';
import { SectionsApiService, Section } from '../../../core/services/sections-api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { PaginationComponent } from '../../../shared/pagination/pagination.component';
import { smartFilter, paginate } from '../../../shared/utils/smart-filter';
import { exportCsv } from '../../../shared/utils/export-csv';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-eleves-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent],
  templateUrl: './eleves-list.component.html',
  styleUrls: ['./eleves-list.component.scss'],
})
export class ElevesListComponent implements OnInit {
  private elevesApi   = inject(ElevesApiService);
  private sectionsApi = inject(SectionsApiService);
  readonly auth       = inject(AuthService);
  private confirmSvc  = inject(ConfirmService);
  readonly ts         = inject(TranslationService);

  eleves    = signal<Eleve[]>([]);
  sections  = signal<Section[]>([]);
  loading   = signal(false);
  saving    = signal(false);
  error     = signal<string | null>(null);
  showForm  = signal(false);

  readonly isEnseignant = computed(() =>
    this.auth.hasRole('ENSEIGNANT') && !this.auth.hasRole('DIRECTEUR') && !this.auth.hasRole('ADMIN')
  );
  voirTousEleves = signal(false);

  // Champs du formulaire
  prenom        = signal('');
  nom           = signal('');
  dateNaissance = signal('');
  genre         = signal<Genre>('Garçon');

  readonly genreOptions: Genre[] = ['Garçon', 'Fille'];

  searchQuery = signal('');
  page        = signal(1);
  readonly PAGE_SIZE = 12;

  elevesActifs = computed(() => {
    const actifs = this.eleves().filter((e) => e.actif);
    if (!this.isEnseignant() || this.voirTousEleves()) return actifs;
    const userId = this.auth.currentUser()?.userId ?? '';
    const mesSectionIds = new Set(this.sections().filter(s => s.enseignantId === userId).map(s => s._id));
    return actifs.filter(e => e.sectionId && mesSectionIds.has(e.sectionId));
  });

  // Groupement par section (utilisé quand pas de recherche active)
  elevesParSection = computed(() => {
    const sectionMap = new Map(this.sections().map((s) => [s._id, s]));
    const groups = new Map<string, { section: Section | null; eleves: Eleve[] }>();

    for (const eleve of this.elevesActifs()) {
      const key    = eleve.sectionId ?? '__sans_section__';
      const section = eleve.sectionId ? (sectionMap.get(eleve.sectionId) ?? null) : null;
      if (!groups.has(key)) groups.set(key, { section, eleves: [] });
      groups.get(key)!.eleves.push(eleve);
    }

    // Trier : sections actives d'abord (par niveau), puis sans section
    return [...groups.values()].sort((a, b) => {
      if (!a.section) return 1;
      if (!b.section) return -1;
      const ordre = ['TPS', 'PS', 'MS', 'GS'];
      return ordre.indexOf(a.section.niveau) - ordre.indexOf(b.section.niveau);
    });
  });

  filtered = computed(() => smartFilter(this.elevesActifs(), this.searchQuery(), ['prenom', 'nom']));
  paged    = computed(() => paginate(this.filtered(), this.page(), this.PAGE_SIZE));

  onSearch(q: string): void { this.searchQuery.set(q); this.page.set(1); }

  initiales(e: Eleve): string {
    return `${e.prenom[0] ?? ''}${e.nom[0] ?? ''}`.toUpperCase();
  }

  age(e: Eleve): number | null {
    if (!e.dateNaissance) return null;
    const birth = new Date(e.dateNaissance);
    const today = new Date();
    let a = today.getFullYear() - birth.getFullYear();
    if (today < new Date(today.getFullYear(), birth.getMonth(), birth.getDate())) a--;
    return a;
  }

  sectionLabel(e: Eleve): string {
    if (!e.sectionId) return '';
    const s = this.sections().find(sec => sec._id === e.sectionId);
    return s ? s.niveau : '';
  }

  exportEleves(): void {
    const sectionMap = new Map(this.sections().map((s) => [s._id, s.nom]));
    const rows = this.elevesActifs().map((e) => ({
      Prénom:          e.prenom,
      Nom:             e.nom,
      'Date naissance': e.dateNaissance ?? '',
      Genre:           e.genre ?? '',
      Section:         e.sectionId ? (sectionMap.get(e.sectionId) ?? '') : '',
    }));
    exportCsv('eleves.csv', rows);
  }

  ngOnInit() {
    this.loadEleves();
  }

  loadEleves() {
    this.loading.set(true);
    this.error.set(null);
    const ecoleId = this.auth.currentUser()?.ecoleId ?? '';
    forkJoin({
      eleves:   this.elevesApi.getEleves(ecoleId),
      sections: this.sectionsApi.getByEcole(ecoleId),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ eleves, sections }) => {
          this.eleves.set(eleves);
          this.sections.set(sections);
        },
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  openForm() {
    this.prenom.set('');
    this.nom.set('');
    this.dateNaissance.set('');
    this.genre.set('Garçon');
    this.showForm.set(true);
  }

  async createEleve() {
    if (!this.prenom() || !this.nom() || !this.dateNaissance()) return;
    const ok = await this.confirmSvc.confirm({
      title: 'Créer un élève',
      message: `Créer le dossier de ${this.prenom()} ${this.nom()} ?`,
    });
    if (!ok) return;
    this.saving.set(true);
    const payload: CreateElevePayload = {
      ecoleId:       this.auth.currentUser()?.ecoleId ?? '',
      prenom:        this.prenom(),
      nom:           this.nom(),
      dateNaissance: this.dateNaissance(),
      genre:         this.genre(),
    };
    this.elevesApi
      .createEleve(payload)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (eleve) => {
          this.eleves.update((list) => [...list, eleve]);
          this.showForm.set(false);
        },
        error: () => this.error.set('Erreur lors de la création de l\'élève.'),
      });
  }
}
