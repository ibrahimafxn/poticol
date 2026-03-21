import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { AcquisApiService, Acquis } from '../../core/services/acquis-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';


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

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';

  selectedEleveId = signal('');
  eleves = signal<Eleve[]>([]);
  acquisList = signal<Acquis[]>([]);

  newCompetence = signal('');
  newNiveau = signal<'NON_ACQUIS' | 'EN_COURS' | 'ACQUIS' | 'DEPASSE'>('EN_COURS');
  newPeriode = signal('2025-2026');

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  readonly niveauOptions: Array<'NON_ACQUIS' | 'EN_COURS' | 'ACQUIS' | 'DEPASSE'> = [
    'NON_ACQUIS',
    'EN_COURS',
    'ACQUIS',
    'DEPASSE',
  ];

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

  async submitAcquis(): Promise<void> {
    const eleveId = this.selectedEleveId();
    if (!eleveId || !this.newCompetence()) return;
    const ok = await this.confirmSvc.confirm({ title: 'Enregistrer l'acquis', message: `Enregistrer "${this.newCompetence()}" — niveau ${this.newNiveau()} ?` });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.acquisApi
      .upsert({
        eleveId,
        competence: this.newCompetence(),
        niveau: this.newNiveau(),
        periode: this.newPeriode(),
        ecoleId: this.ecoleId,
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Acquis enregistré.');
          this.newCompetence.set('');
          this.loadAcquis();
        },
        error: () => this.error.set("Impossible d'enregistrer l'acquis."),
      });
  }
}
