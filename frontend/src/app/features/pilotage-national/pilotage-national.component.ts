import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import {
  PilotageNationalApiService,
  SyntheseNationale,
} from '../../core/services/pilotage-national-api.service';
import { currentSchoolYear } from '../../shared/utils/school-year';
import { CarteScolaireComponent } from './carte-scolaire/carte-scolaire.component';
import { InclusionNationalComponent } from './inclusion-national/inclusion-national.component';

// Les Records sont typés `string | undefined` parce que les clés (mode de
// paiement, type d'établissement, etc.) viennent de données dynamiques :
// si une valeur inattendue apparaît, l'indexation renvoie undefined et le
// fallback `?? value` reste légitime.
const CYCLE_LABEL: Record<string, string | undefined> = {
  maternelle: 'Préscolaire / Maternelle',
  primaire: 'Primaire',
  college: 'Collège',
  lycee: 'Lycée',
};

const STATUT_LABEL: Record<string, string | undefined> = {
  active: 'Actives',
  trial: 'Prévalidation',
  suspended: 'Suspendues',
};

const MODE_LABEL: Record<string, string | undefined> = {
  ESPECES: 'Espèces',
  MOBILE_MONEY: 'Mobile Money',
  CHEQUE: 'Chèque',
  VIREMENT: 'Virement',
};

const TYPE_LABEL: Record<string, string | undefined> = {
  prescolaire: 'Préscolaire',
  maternelle: 'Préscolaire',
  maternelle_primaire: 'Maternelle + primaire',
  primaire: 'Primaire',
  college: 'Secondaire 1er cycle',
  lycee: 'Secondaire 2nd cycle',
  mixte: 'Mixte',
};

/**
 * Pilotage National (MENA-CI) — vue d'ensemble du système éducatif
 * pour le cabinet ministériel et le ministère.
 * Lecture seule, accessible aux rôles SUPERVISEUR_MENA et ADMIN.
 */
@Component({
  selector: 'app-pilotage-national',
  standalone: true,
  imports: [CommonModule, FormsModule, CarteScolaireComponent, InclusionNationalComponent],
  templateUrl: './pilotage-national.component.html',
  styleUrls: ['./pilotage-national.component.scss'],
})
export class PilotageNationalComponent implements OnInit {
  private api = inject(PilotageNationalApiService);
  readonly auth = inject(AuthService);

  readonly cycleLabel = CYCLE_LABEL;
  readonly statutLabel = STATUT_LABEL;
  readonly modeLabel = MODE_LABEL;
  readonly typeLabel = TYPE_LABEL;

  anneeScol = signal(currentSchoolYear());
  synthese = signal<SyntheseNationale | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  /** Vue active : tableau de bord ou bilan sectoriel structuré (DESPS). */
  vue = signal<'dashboard' | 'bilan'>('dashboard');
  /** Période du bilan (intitulé documentaire PND/PIP). */
  periode = signal<'annuel' | 'semestre_1' | 'semestre_2'>('annuel');
  exportEnCours = signal(false);
  bilanGenereLe = signal<Date>(new Date());

  readonly periodeLabel = computed(() =>
    this.periode() === 'annuel'
      ? 'Bilan annuel'
      : this.periode() === 'semestre_1'
        ? 'Bilan semestriel — 1er semestre'
        : 'Bilan semestriel — 2nd semestre',
  );

  /** Effectif maximum pour normaliser les barres de répartition. */
  maxParRegion = computed(() => {
    const s = this.synthese();
    if (!s) return 1;
    return Math.max(1, ...s.couverture.parRegion.map((r) => r.count));
  });

  maxAdoption = computed(() => {
    const s = this.synthese();
    if (!s) return 1;
    return Math.max(1, ...s.couverture.adoption.map((a) => a.count));
  });

  maxMatiere = computed(() => {
    const s = this.synthese();
    if (!s) return 20;
    return Math.max(20, ...s.resultats.parMatiere.map((m) => m.moyenne));
  });

  /** Total des mentions pour calculer les pourcentages. */
  totalMentions = computed(() => {
    const s = this.synthese();
    if (!s) return 1;
    return Math.max(
      1,
      s.resultats.distribution.reduce((sum, d) => sum + d.count, 0),
    );
  });

  maxVolumeMobile = computed(() => {
    const s = this.synthese();
    if (!s) return 1;
    return Math.max(1, ...s.financier.volumeMobileMoney.map((v) => v.total));
  });

  ngOnInit(): void {
    this.charger();
  }

  scrollToSection(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  ouvrirBilan(): void {
    this.bilanGenereLe.set(new Date());
    this.vue.set('bilan');
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  imprimerBilan(): void {
    this.bilanGenereLe.set(new Date());
    this.vue.set('bilan');
    setTimeout(() => window.print(), 200);
  }

  exporterBilan(): void {
    if (this.exportEnCours()) return;
    this.exportEnCours.set(true);
    this.api
      .bilanXlsx(this.anneeScol(), this.periode())
      .pipe(finalize(() => this.exportEnCours.set(false)))
      .subscribe({
        next: (blob) =>
          this.telechargerBlob(blob, `Bilan_national_${this.periode()}_${this.anneeScol()}.xlsx`),
        error: () => this.error.set('Export du bilan impossible. Réessayez plus tard.'),
      });
  }

  private telechargerBlob(blob: Blob, nomFichier: string): void {
    const url = URL.createObjectURL(blob);
    const lien = document.createElement('a');
    lien.href = url;
    lien.download = nomFichier.replace(/[^A-Za-z0-9_.-]+/g, '_');
    lien.click();
    URL.revokeObjectURL(url);
  }

  /** Total des élèves (normalisation des parts par cycle dans le bilan). */
  totalElevesBilan(): number {
    return this.synthese()?.demographie.totalEleves ?? 0;
  }

  charger(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getSynthese(this.anneeScol())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.synthese.set(data),
        error: (err) => {
          this.error.set(err?.error?.message ?? 'Impossible de charger les indicateurs nationaux.');
          this.synthese.set(null);
        },
      });
  }

  /** Format compact d'un nombre (1 234 567 → "1,2 M"). */
  formatCompact(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')} M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace('.', ',')} k`;
    return n.toString();
  }

  /** Format FCFA français. */
  formatFcfa(n: number): string {
    return `${n.toLocaleString('fr-FR')} FCFA`;
  }

  /** Pourcentage d'une mention par rapport au total. */
  pctMention(count: number): number {
    return Math.round((count / this.totalMentions()) * 1000) / 10;
  }

  /** Format mois "2026-05" → "Mai 2026". */
  formatMois(s: string): string {
    const [y, m] = s.split('-');
    const moisNames = [
      'Janv.',
      'Févr.',
      'Mars',
      'Avr.',
      'Mai',
      'Juin',
      'Juil.',
      'Août',
      'Sept.',
      'Oct.',
      'Nov.',
      'Déc.',
    ];
    return `${moisNames[+m - 1] ?? m} ${y}`;
  }

  /** Couleur de mention. */
  mentionColor(mention: string): string {
    return mention === 'Très Bien'
      ? '#1b5e20'
      : mention === 'Bien'
        ? '#2e7d32'
        : mention === 'Assez Bien'
          ? '#558b2f'
          : mention === 'Passable'
            ? '#f9a825'
            : mention === 'Insuffisant'
              ? '#e65100'
              : '#c62828';
  }
}
