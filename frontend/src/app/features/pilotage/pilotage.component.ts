import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import {
  SchoolsApiService,
  SchoolProfile,
  TypeEtablissement,
} from '../../core/services/schools-api.service';
import {
  StatmenApiService,
  StatmenPreview,
  StatmenLigneLocal,
} from '../../core/services/statmen-api.service';
import { currentSchoolYear } from '../../shared/utils/school-year';

@Component({
  selector: 'app-pilotage',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pilotage.component.html',
  styleUrls: ['./pilotage.component.scss'],
})
export class PilotageComponent implements OnInit {
  private schoolsApi = inject(SchoolsApiService);
  private statmenApi = inject(StatmenApiService);

  readonly anneeScol = signal(currentSchoolYear());

  readonly school = signal<SchoolProfile | null>(null);
  readonly statmen = signal<StatmenPreview | null>(null);
  readonly loading = signal(false);
  readonly exporting = signal(false);
  readonly exportingSigeLocaux = signal(false);
  readonly error = signal<string | null>(null);
  readonly exportError = signal<string | null>(null);
  readonly exportSuccess = signal<string | null>(null);

  readonly scoreTone = computed(() => {
    const score = this.statmen()?.completionRate.score ?? 0;
    if (score >= 80) return 'good';
    if (score >= 50) return 'warn';
    return 'risk';
  });

  readonly effectifTotal = computed(() => this.statmen()?.effectifs.totalEleves ?? 0);
  readonly personnelTotal = computed(() => this.statmen()?.personnel.totalEnseignants ?? 0);
  readonly locauxTotal = computed(() => this.statmen()?.locaux.totalLocaux ?? 0);

  readonly degradedLocaux = computed(() =>
    (this.statmen()?.locaux.lignes ?? []).filter((local) => local.etat === 'degrade'),
  );

  ngOnInit(): void {
    this.loadConsole();
  }

  loadConsole(): void {
    this.loading.set(true);
    this.error.set(null);
    this.exportError.set(null);
    this.exportSuccess.set(null);

    let pending = 2;
    const done = () => {
      pending -= 1;
      if (pending === 0) this.loading.set(false);
    };

    this.schoolsApi.getMonEcole().subscribe({
      next: (school) => {
        this.school.set(school);
        done();
      },
      error: () => {
        this.error.set('Impossible de charger la fiche établissement.');
        done();
      },
    });

    this.statmenApi.preview(this.anneeScol()).subscribe({
      next: (preview) => {
        this.statmen.set(preview);
        done();
      },
      error: () => {
        this.error.set("Impossible de charger l'aperçu STATMEN.");
        done();
      },
    });
  }

  reloadWithCurrentYear(): void {
    this.anneeScol.set(currentSchoolYear());
    this.loadConsole();
  }

  previousSchoolYear(): void {
    const value = this.anneeScol();
    const [from, to] = value.split('-').map(Number);
    if (!Number.isFinite(from) || !Number.isFinite(to)) return;
    this.anneeScol.set(`${from - 1}-${to - 1}`);
    this.loadConsole();
  }

  nextSchoolYear(): void {
    const value = this.anneeScol();
    const [from, to] = value.split('-').map(Number);
    if (!Number.isFinite(from) || !Number.isFinite(to)) return;
    this.anneeScol.set(`${from + 1}-${to + 1}`);
    this.loadConsole();
  }

  exportStatmen(): void {
    this.exporting.set(true);
    this.exportError.set(null);
    this.exportSuccess.set(null);

    this.statmenApi
      .export(this.anneeScol())
      .pipe(finalize(() => this.exporting.set(false)))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `STATMEN_${this.anneeScol()}.xlsx`;
          a.click();
          URL.revokeObjectURL(url);
          this.exportSuccess.set('Export STATMEN généré.');
        },
        error: () => this.exportError.set("Impossible d'exporter le fichier STATMEN."),
      });
  }

  exportSigeLocaux(): void {
    this.exportingSigeLocaux.set(true);
    this.exportError.set(null);
    this.exportSuccess.set(null);

    this.statmenApi
      .exportSigeLocaux(this.anneeScol())
      .pipe(finalize(() => this.exportingSigeLocaux.set(false)))
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `SIGE_Locaux_Infrastructures_${this.anneeScol()}.xlsx`;
          a.click();
          URL.revokeObjectURL(url);
          this.exportSuccess.set('Export SIGE Locaux & Infrastructures généré.');
        },
        error: () =>
          this.exportError.set("Impossible d'exporter le fichier SIGE Locaux & Infrastructures."),
      });
  }

  schoolTypeLabel(type?: TypeEtablissement | string): string {
    const labels: Record<string, string> = {
      prescolaire: 'Préscolaire',
      maternelle: 'Maternelle',
      maternelle_primaire: 'Maternelle + primaire',
      primaire: 'Primaire',
      college: 'Collège',
      lycee: 'Lycée',
      mixte: 'Établissement mixte',
    };
    return type ? (labels[type] ?? type) : 'Non renseigné';
  }

  managementTypeLabel(type?: string | null): string {
    const labels: Record<string, string> = {
      prive_laic: 'Privé laïc',
      prive_catholique: 'Privé catholique',
      prive_protestant: 'Privé protestant',
      prive_musulman: 'Privé musulman',
      public: 'Public',
      communautaire: 'Communautaire',
    };
    return type ? (labels[type] ?? type) : 'Non renseigné';
  }

  schoolStatusLabel(status?: string): string {
    const labels: Record<string, string> = {
      trial: 'Prévalidation',
      active: 'Actif',
      suspended: 'Suspendu',
    };
    return status ? (labels[status] ?? status) : 'Non renseigné';
  }

  schoolStatusClass(status?: string): string {
    const map: Record<string, string> = {
      trial: 'status-trial',
      active: 'status-active',
      suspended: 'status-suspended',
    };
    return status ? (map[status] ?? '') : '';
  }

  localTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      salle_classe: 'Salle de classe',
      bureau: 'Bureau',
      cantine: 'Cantine',
      infirmerie: 'Infirmerie',
      salle_repos: 'Salle de repos',
      bloc_sanitaire: 'Bloc sanitaire',
      cour: 'Cour',
      bibliotheque: 'Bibliothèque',
      salle_sport: 'Salle de sport',
      autre: 'Autre',
    };
    return labels[type] ?? type;
  }

  localStateLabel(state: string): string {
    const labels: Record<string, string> = {
      bon: 'Bon',
      acceptable: 'Acceptable',
      degrade: 'Dégradé',
    };
    return labels[state] ?? state;
  }

  localStateClass(state: string): string {
    const map: Record<string, string> = {
      bon: 'state-good',
      acceptable: 'state-warn',
      degrade: 'state-risk',
    };
    return map[state] ?? '';
  }

  hasEquipment(local: StatmenLigneLocal): boolean {
    return local.equipements.length > 0;
  }
}
