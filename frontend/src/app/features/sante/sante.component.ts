import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { SanteApiService, SanteDto } from '../../core/services/sante-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';


import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { TranslationService } from '../../core/services/translation.service';
@Component({
  selector: 'app-sante',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sante.component.html',
  styleUrls: ['./sante.component.scss'],
})
export class SanteComponent implements OnInit {
  private santeApi = inject(SanteApiService);
  readonly auth = inject(AuthService);
  private confirmSvc = inject(ConfirmService);
  private elevesApi = inject(ElevesApiService);
  readonly ts       = inject(TranslationService);

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  eleves = signal<Eleve[]>([]);
  selectedEleveId = signal('');
  sante = signal<SanteDto | null>(null);
  editMode = signal(false);

  allergies = signal('');
  pathologies = signal('');
  traitements = signal('');
  medecinContact = signal('');

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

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

  selectEleve(eleveId: string): void {
    this.selectedEleveId.set(eleveId);
    this.sante.set(null);
    this.editMode.set(false);
    if (eleveId) {
      this.loadSante();
    }
  }

  loadSante(): void {
    const id = this.selectedEleveId();
    if (!id) return;

    this.loading.set(true);
    this.error.set(null);

    this.santeApi
      .getSante(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.sante.set(data);
          this.populateForm(data);
        },
        error: () => {
          this.sante.set(null);
          this.populateForm({ allergies: '', pathologies: '', traitements: '', medecinContact: '' });
        },
      });
  }

  private populateForm(data: SanteDto): void {
    this.allergies.set(data.allergies);
    this.pathologies.set(data.pathologies);
    this.traitements.set(data.traitements);
    this.medecinContact.set(data.medecinContact);
  }

  async saveSante(): Promise<void> {
    const eleveId = this.selectedEleveId();
    if (!eleveId) return;
    const ok = await this.confirmSvc.confirm({ title: 'Sauvegarder la santé', message: 'Sauvegarder les informations de santé de cet élève ?' });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const dto: SanteDto = {
      allergies: this.allergies(),
      pathologies: this.pathologies(),
      traitements: this.traitements(),
      medecinContact: this.medecinContact(),
    };

    this.santeApi
      .updateSante(eleveId, dto)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.sante.set(data);
          this.success.set('Informations de santé sauvegardées.');
          this.editMode.set(false);
        },
        error: () => this.error.set("Impossible de sauvegarder les informations de santé."),
      });
  }

  enableEdit(): void {
    const current = this.sante();
    if (current) {
      this.populateForm(current);
    }
    this.editMode.set(true);
  }
}
