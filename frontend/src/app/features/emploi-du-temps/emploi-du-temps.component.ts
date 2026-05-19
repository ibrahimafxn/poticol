import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { EmploiDuTempsApiService, Creneau, CreateCreneauDto } from '../../core/services/emploi-du-temps-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { TranslationService } from '../../core/services/translation.service';

const JOURS_KEYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'];

const MATIERES_COULEURS: Record<string, string> = {
  'Langage':             '#1565c0',
  'Mathématiques':       '#2e7d32',
  'Arts plastiques':     '#ad1457',
  'Éducation physique':  '#e65100',
  'Découverte du monde': '#00838f',
  'Musique':             '#6a1b9a',
  'Vie de classe':       '#546e7a',
  'Autre':               '#757575',
};

// Créneaux de 30 min de 7h30 à 17h30
const SLOTS: string[] = [];
for (let h = 7; h < 18; h++) {
  SLOTS.push(`${String(h).padStart(2,'0')}:00`);
  SLOTS.push(`${String(h).padStart(2,'0')}:30`);
}
SLOTS.push('18:00');

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

@Component({
  selector: 'app-emploi-du-temps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './emploi-du-temps.component.html',
  styleUrl: './emploi-du-temps.component.scss',
})
export class EmploiDuTempsComponent implements OnInit {
  private edtApi    = inject(EmploiDuTempsApiService);
  private sectionsApi = inject(SectionsApiService);
  readonly auth     = inject(AuthService);
  private confirmSvc = inject(ConfirmService);
  readonly ts       = inject(TranslationService);

  readonly ecoleId   = this.auth.currentUser()?.ecoleId ?? '';
  readonly isEditor  = computed(() =>
    this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN') || this.auth.hasRole('ENSEIGNANT')
  );

  readonly JOURS_KEYS = JOURS_KEYS;
  readonly SLOTS   = SLOTS;
  readonly MATIERES = Object.keys(MATIERES_COULEURS);

  sections       = signal<Section[]>([]);
  selectedSection = signal<Section | null>(null);
  creneaux       = signal<Creneau[]>([]);
  loading        = signal(false);
  saving         = signal(false);
  error          = signal<string | null>(null);

  showForm   = signal(false);
  editingId  = signal<string | null>(null);
  formJour   = signal(0);
  formDebut  = signal('08:00');
  formFin    = signal('09:00');
  formMatiere = signal('Langage');
  formDesc   = signal('');
  formCouleur = signal('#1565c0');

  // Grille: creneaux[jour][slot_index] → créneaux actifs à ce slot
  grille = computed((): Record<number, Record<string, Creneau[] | undefined>> => {
    const grid: Record<number, Record<string, Creneau[] | undefined>> = {};
    for (let j = 0; j < 5; j++) grid[j] = {};
    for (const c of this.creneaux()) {
      const startMin = timeToMinutes(c.heureDebut);
      const endMin   = timeToMinutes(c.heureFin);
      for (const slot of SLOTS) {
        const slotMin = timeToMinutes(slot);
        if (slotMin >= startMin && slotMin < endMin) {
          if (!grid[c.jour][slot]) grid[c.jour][slot] = [];
          grid[c.jour][slot]!.push(c);
        }
      }
    }
    return grid;
  });

  isFirstSlot(jour: number, slot: string, creneau: Creneau): boolean {
    return slot === creneau.heureDebut ||
      !SLOTS.includes(creneau.heureDebut) ||
      timeToMinutes(slot) === Math.max(
        timeToMinutes(SLOTS[0]),
        timeToMinutes(creneau.heureDebut)
      );
  }

  ngOnInit(): void {
    this.loadSections();
  }

  loadSections(): void {
    this.sectionsApi.getByEcole(this.ecoleId).subscribe({
      next: (sections) => {
        this.sections.set(sections);
        if (sections.length) this.selectSection(sections[0]);
      },
    });
  }

  selectSection(s: Section): void {
    this.selectedSection.set(s);
    this.loadCreneaux(s._id);
  }

  loadCreneaux(sectionId: string): void {
    this.loading.set(true);
    this.edtApi.getBySection(this.ecoleId, sectionId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.creneaux.set(data),
        error: () => this.error.set(this.ts.t('emploiDuTemps.erreurChargement')),
      });
  }

  openForm(jour = 0): void {
    this.editingId.set(null);
    this.formJour.set(jour);
    this.formDebut.set('08:00');
    this.formFin.set('09:00');
    this.formMatiere.set('Langage');
    this.formDesc.set('');
    this.formCouleur.set(MATIERES_COULEURS['Langage']);
    this.showForm.set(true);
  }

  startEdit(c: Creneau): void {
    this.editingId.set(c._id);
    this.formJour.set(c.jour);
    this.formDebut.set(c.heureDebut);
    this.formFin.set(c.heureFin);
    this.formMatiere.set(c.matiere);
    this.formDesc.set(c.description ?? '');
    this.formCouleur.set(c.couleur);
    this.showForm.set(true);
  }

  onMatiereChange(matiere: string): void {
    this.formMatiere.set(matiere);
    if (MATIERES_COULEURS[matiere]) this.formCouleur.set(MATIERES_COULEURS[matiere]);
  }

  async saveCreneau(): Promise<void> {
    const section = this.selectedSection();
    if (!section || !this.formDebut() || !this.formFin() || !this.formMatiere()) return;

    const dto: CreateCreneauDto = {
      ecoleId:    this.ecoleId,
      sectionId:  section._id,
      jour:       this.formJour(),
      heureDebut: this.formDebut(),
      heureFin:   this.formFin(),
      matiere:    this.formMatiere(),
      description: this.formDesc() || undefined,
      couleur:    this.formCouleur(),
    };

    this.saving.set(true);
    const editId = this.editingId();

    const obs = editId
      ? this.edtApi.update(editId, dto)
      : this.edtApi.create(dto);

    obs.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (saved) => {
        if (editId) {
          this.creneaux.update((list) => list.map((c) => c._id === editId ? saved : c));
        } else {
          this.creneaux.update((list) => [...list, saved]);
        }
        this.showForm.set(false);
        this.editingId.set(null);
      },
      error: () => this.error.set(this.ts.t('emploiDuTemps.erreurSauvegarde')),
    });
  }

  async deleteCreneau(c: Creneau): Promise<void> {
    const jourLabel = this.ts.t(`emploiDuTemps.${JOURS_KEYS[c.jour]}`);
    const ok = await this.confirmSvc.confirm({
      title: this.ts.t('emploiDuTemps.supprimerCreneau'),
      message: `${this.ts.t('common.delete')} "${c.matiere}" (${jourLabel} ${c.heureDebut}–${c.heureFin}) ?`,
      confirmLabel: this.ts.t('common.delete'),
      type: 'danger',
    });
    if (!ok) return;
    this.edtApi.delete(c._id).subscribe({
      next: () => this.creneaux.update((list) => list.filter((x) => x._id !== c._id)),
    });
  }
}
