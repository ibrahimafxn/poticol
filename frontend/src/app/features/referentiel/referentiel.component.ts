import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { ReferentielApiService, CompetenceRef, NiveauSection } from '../../core/services/referentiel-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-referentiel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './referentiel.component.html',
})
export class ReferentielComponent implements OnInit {
  private api = inject(ReferentielApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  readonly niveaux: NiveauSection[] = ['TPS', 'PS', 'MS', 'GS'];
  filterNiveau = signal<NiveauSection | ''>('');

  competences = signal<CompetenceRef[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  // Form création
  newNiveau = signal<NiveauSection>('PS');
  newDomaine = signal('');
  newLibelle = signal('');
  newOrdre = signal(0);

  // Edition
  editId = signal<string | null>(null);
  editLibelle = signal('');
  editDomaine = signal('');
  editOrdre = signal(0);

  filtered = computed(() => {
    const n = this.filterNiveau();
    return n ? this.competences().filter((c) => c.niveau === n) : this.competences();
  });

  grouped = computed(() => {
    const map: Record<string, CompetenceRef[]> = {};
    for (const c of this.filtered()) {
      const key = `${c.niveau} — ${c.domaine ?? 'Général'}`;
      if (!map[key]) map[key] = [];
      map[key].push(c);
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getAll(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.competences.set(data),
        error: () => this.error.set('Impossible de charger le référentiel.'),
      });
  }

  async create(): Promise<void> {
    if (!this.newLibelle().trim()) return;
    const ok = await this.confirmSvc.confirm({
      title: 'Ajouter une compétence',
      message: `Ajouter "${this.newLibelle()}" (${this.newNiveau()}) ?`,
    });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.api
      .create({
        ecoleId: this.ecoleId,
        niveau: this.newNiveau(),
        domaine: this.newDomaine().trim() || undefined,
        libelle: this.newLibelle().trim(),
        ordre: this.newOrdre(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Compétence ajoutée.');
          this.newLibelle.set('');
          this.newDomaine.set('');
          this.newOrdre.set(0);
          this.load();
        },
        error: () => this.error.set("Impossible d'ajouter la compétence."),
      });
  }

  startEdit(c: CompetenceRef): void {
    this.editId.set(c._id);
    this.editLibelle.set(c.libelle);
    this.editDomaine.set(c.domaine ?? '');
    this.editOrdre.set(c.ordre);
  }

  cancelEdit(): void {
    this.editId.set(null);
  }

  async saveEdit(): Promise<void> {
    const id = this.editId();
    if (!id) return;
    const ok = await this.confirmSvc.confirm({ title: 'Modifier la compétence', message: 'Enregistrer les modifications ?' });
    if (!ok) return;

    this.loading.set(true);
    this.api
      .update(id, {
        libelle: this.editLibelle().trim(),
        domaine: this.editDomaine().trim() || undefined,
        ordre: this.editOrdre(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.editId.set(null);
          this.success.set('Compétence modifiée.');
          this.load();
        },
        error: () => this.error.set('Impossible de modifier la compétence.'),
      });
  }

  async remove(c: CompetenceRef): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title: 'Supprimer la compétence',
      message: `Supprimer "${c.libelle}" ?`,
      confirmLabel: 'Supprimer',
      type: 'danger',
    });
    if (!ok) return;

    this.loading.set(true);
    this.api
      .remove(c._id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Compétence supprimée.');
          this.load();
        },
        error: () => this.error.set('Impossible de supprimer la compétence.'),
      });
  }
}
