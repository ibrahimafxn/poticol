import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize, forkJoin } from 'rxjs';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { smartFilter, paginate } from '../../shared/utils/smart-filter';
import {
  AgendaApiService, Evenement, CreateEvenementDto,
  TypeEvenement, Destinataires, TYPE_LABELS, DESTINATAIRES_LABELS,
} from '../../core/services/agenda-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { AgendaBadgeService } from '../../core/services/agenda-badge.service';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [CommonModule, PaginationComponent],
  templateUrl: './agenda.component.html',
  styleUrls: ['./agenda.component.scss'],
})
export class AgendaComponent implements OnInit {
  private agendaApi    = inject(AgendaApiService);
  private sectionsApi  = inject(SectionsApiService);
  readonly auth        = inject(AuthService);
  private confirmSvc   = inject(ConfirmService);
  private agendaBadge  = inject(AgendaBadgeService);
  readonly ts          = inject(TranslationService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  evenements = signal<Evenement[]>([]);
  sections   = signal<Section[]>([]);
  showForm   = signal(false);
  editingId  = signal<string | null>(null);

  titre          = signal('');
  description    = signal('');
  dateDebut      = signal('');
  dateFin        = signal('');
  type           = signal<TypeEvenement>('ACTIVITE');
  destinataires  = signal<Destinataires>('ecole');
  sectionId      = signal('');
  visibleParents = signal(true);

  loading = signal(false);
  error   = signal<string | null>(null);
  success = signal<string | null>(null);

  searchQuery = signal('');
  filterType  = signal<TypeEvenement | ''>('');
  agendaPage  = signal(1);
  readonly PAGE_SIZE = 8;

  readonly typeOptions: TypeEvenement[] = ['ACTIVITE', 'SORTIE', 'REUNION', 'RAPPEL', 'CONGE', 'INTERVENANT', 'RYTHME', 'AUTRE'];
  readonly destOptions: Destinataires[] = ['ecole', 'section', 'familles'];
  readonly typeLabels  = TYPE_LABELS;
  readonly destLabels  = DESTINATAIRES_LABELS;

  get agendaTotal(): number {
    return (this.searchQuery() || this.filterType()) ? this.evenementsFiltres().length : this.evenements().length;
  }

  onSearch(q: string): void     { this.searchQuery.set(q); this.agendaPage.set(1); }
  onTypeFilter(t: string): void { this.filterType.set(t as TypeEvenement | ''); this.agendaPage.set(1); }

  evenementsFiltres = computed(() => {
    const t = this.filterType();
    const byType = t ? this.evenements().filter((e) => e.type === t) : this.evenements();
    return smartFilter(byType, this.searchQuery(), ['titre', 'description']);
  });

  evenementsParSemaine = computed(() => {
    const groups = new Map<string, { label: string; items: Evenement[] }>();
    const items = this.searchQuery() || this.filterType()
      ? this.evenementsFiltres()
      : this.evenements();
    const start = (this.agendaPage() - 1) * this.PAGE_SIZE;
    const paged = items.slice(start, start + this.PAGE_SIZE);
    for (const ev of paged) {
      const d = new Date(ev.dateDebut);
      const monday = new Date(d);
      monday.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const key = monday.toISOString().slice(0, 10);
      const label = `Semaine du ${monday.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`;
      if (!groups.has(key)) groups.set(key, { label, items: [] });
      groups.get(key)!.items.push(ev);
    }
    return [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      evenements: this.agendaApi.getByEcole(this.ecoleId),
      sections:   this.sectionsApi.getByEcole(this.ecoleId),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ evenements, sections }) => {
          this.evenements.set(evenements);
          this.sections.set(sections);
          if (this.auth.hasRole('PARENT')) this.agendaBadge.markAllAsSeen(evenements);
        },
        error: () => this.error.set("Impossible de charger l'agenda."),
      });
  }

  openForm(): void {
    this.editingId.set(null);
    this.resetForm();
    this.showForm.set(true);
  }

  startEdit(ev: Evenement): void {
    this.editingId.set(ev._id);
    this.titre.set(ev.titre);
    this.description.set(ev.description ?? '');
    this.dateDebut.set(ev.dateDebut.slice(0, 16));
    this.dateFin.set(ev.dateFin.slice(0, 16));
    this.type.set(ev.type);
    this.destinataires.set(ev.destinataires ?? 'ecole');
    this.sectionId.set(ev.sectionId ?? '');
    this.visibleParents.set(ev.visibleParents);
    this.showForm.set(true);
  }

  resetForm(): void {
    this.titre.set('');
    this.description.set('');
    this.dateDebut.set('');
    this.dateFin.set('');
    this.type.set('ACTIVITE');
    this.destinataires.set('ecole');
    this.sectionId.set('');
    this.visibleParents.set(true);
  }

  buildDto(): CreateEvenementDto {
    return {
      ecoleId:       this.ecoleId,
      titre:         this.titre(),
      description:   this.description() || undefined,
      dateDebut:     this.dateDebut(),
      dateFin:       this.dateFin(),
      type:          this.type(),
      destinataires: this.destinataires(),
      sectionId:     this.sectionId() || undefined,
      visibleParents: this.visibleParents(),
    };
  }

  async saveEvenement(): Promise<void> {
    if (!this.titre() || !this.dateDebut() || !this.dateFin()) return;
    const isEdit = !!this.editingId();
    const ok = await this.confirmSvc.confirm({
      title:   isEdit ? "Modifier l'événement" : "Créer l'événement",
      message: `${isEdit ? 'Modifier' : 'Créer'} "${this.titre()}" ?`,
    });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const obs = isEdit
      ? this.agendaApi.update(this.editingId()!, this.buildDto())
      : this.agendaApi.create(this.buildDto());

    obs.pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => {
        this.success.set(isEdit ? 'Événement modifié.' : 'Événement créé.');
        this.showForm.set(false);
        this.resetForm();
        this.load();
      },
      error: () => this.error.set("Impossible d'enregistrer l'événement."),
    });
  }

  async removeEvenement(id: string, titre: string): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title:        "Supprimer l'événement",
      message:      `Supprimer "${titre}" ?`,
      confirmLabel: 'Supprimer',
      type:         'danger',
    });
    if (!ok) return;
    this.agendaApi.remove(id).subscribe({
      next: () => this.evenements.update((evs) => evs.filter((e) => e._id !== id)),
      error: () => this.error.set("Impossible de supprimer l'événement."),
    });
  }

  sectionNom(id: string | null | undefined): string {
    if (!id) return '';
    return this.sections().find((s) => s._id === id)?.nom ?? '';
  }
}
