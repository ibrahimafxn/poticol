import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { AcquisApiService, Acquis, NiveauMaitrise } from '../../core/services/acquis-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { ReferentielApiService, NiveauSection } from '../../core/services/referentiel-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
@Component({
  selector: 'app-acquis',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './acquis.component.html',
})
export class AcquisComponent implements OnInit {
  private acquisApi = inject(AcquisApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);
  private elevesApi = inject(ElevesApiService);
  private referentielApi = inject(ReferentielApiService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  selectedEleveId = signal('');
  eleves = signal<Eleve[]>([]);
  acquisList = signal<Acquis[]>([]);

  newPeriode = signal('2025-2026');

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  // Edition inline du niveau
  editingId = signal<string | null>(null);

  // Référentiel
  refNiveau = signal<NiveauSection>('PS');
  applyLoading = signal(false);
  readonly niveauxSection: NiveauSection[] = ['TPS', 'PS', 'MS', 'GS'];

  readonly niveauOptions: NiveauMaitrise[] = ['non_acquis', 'en_cours', 'acquis', 'depasse'];

  ngOnInit(): void {
    this.loadEleves();
  }

  loadEleves(): void {
    this.loading.set(true);
    this.error.set(null);

    this.elevesApi
      .getEleves(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.eleves.set(data),
        error: () => this.error.set('Impossible de charger la liste des élèves.'),
      });
  }

  loadAcquis(): void {
    const id = this.selectedEleveId();
    if (!id) return;

    this.loading.set(true);
    this.error.set(null);

    this.acquisApi
      .getByEleve(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.acquisList.set(data),
        error: () => this.error.set('Impossible de charger les acquis.'),
      });
  }

  selectEleve(eleveId: string): void {
    this.selectedEleveId.set(eleveId);
    this.loadAcquis();
  }

  startEditNiveau(acquis: Acquis): void {
    this.editingId.set(acquis._id);
  }

  async saveNiveau(acquis: Acquis, niveau: NiveauMaitrise): Promise<void> {
    if (niveau === acquis.niveau) { this.editingId.set(null); return; }

    const ok = await this.confirmSvc.confirm({
      title: 'Modifier le niveau',
      message: `Passer "${acquis.competence}" de ${acquis.niveau} à ${niveau} ?`,
    });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.acquisApi
      .upsert({
        eleveId: this.selectedEleveId(),
        competence: acquis.competence,
        niveau,
        periode: acquis.periode,
        ecoleId: this.ecoleId,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.editingId.set(null);
          this.success.set('Niveau mis à jour.');
          this.loadAcquis();
        },
        error: () => this.error.set('Impossible de modifier le niveau.'),
      });
  }

  async applyReferentiel(): Promise<void> {
    const eleveId = this.selectedEleveId();
    if (!eleveId) return;
    const niveau = this.refNiveau();
    const eleve = this.eleves().find((e) => e._id === eleveId);
    const nom = eleve ? `${eleve.prenom} ${eleve.nom}` : eleveId;
    const ok = await this.confirmSvc.confirm({
      title: 'Appliquer le référentiel',
      message: `Ajouter toutes les compétences ${niveau} au dossier de ${nom} pour la période ${this.newPeriode()} ? Les acquis déjà saisis ne seront pas modifiés.`,
    });
    if (!ok) return;

    this.applyLoading.set(true);
    this.error.set(null);
    this.success.set(null);
    this.referentielApi
      .apply({ ecoleId: this.ecoleId, eleveId, niveau, periode: this.newPeriode() })
      .pipe(finalize(() => this.applyLoading.set(false)))
      .subscribe({
        next: (res) => {
          this.success.set(`${res.inserted} compétence(s) ajoutée(s) sur ${res.total} dans le référentiel.`);
          this.loadAcquis();
        },
        error: () => this.error.set("Impossible d'appliquer le référentiel."),
      });
  }

}
