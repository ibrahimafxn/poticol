import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import {
  CarteScolaire,
  CartographieEcole,
  CartographieEcoles,
  PilotageNationalApiService,
  RegionCarte,
} from '../../../core/services/pilotage-national-api.service';
import { currentSchoolYear } from '../../../shared/utils/school-year';

/**
 * Centres approximatifs des DRENA de Côte d'Ivoire (lat, lng).
 * Permet de projeter chaque agrégat régional sur la carte sans
 * dépendance externe (Leaflet/Mapbox) — suffisant pour la démo
 * ministérielle. Les 4 DRENA d'Abidjan sont écartées artificiellement
 * pour éviter les chevauchements.
 */
const DRENA_COORDS: Record<string, { lat: number; lng: number } | undefined> = {
  'Abidjan 1':       { lat: 5.42, lng: -3.95 },
  'Abidjan 2':       { lat: 5.30, lng: -4.12 },
  'Abidjan 3':       { lat: 5.28, lng: -3.90 },
  'Abidjan 4':       { lat: 5.20, lng: -4.02 },
  'Bouaké':          { lat: 7.69, lng: -5.03 },
  'Korhogo':         { lat: 9.45, lng: -5.63 },
  'San-Pédro':       { lat: 4.85, lng: -6.64 },
  'Yamoussoukro':    { lat: 6.82, lng: -5.27 },
  'Daloa':           { lat: 6.88, lng: -6.45 },
  'Gagnoa':          { lat: 6.13, lng: -5.95 },
  'Man':             { lat: 7.41, lng: -7.55 },
  'Bondoukou':       { lat: 8.04, lng: -2.80 },
  'Abengourou':      { lat: 6.73, lng: -3.49 },
  'Aboisso':         { lat: 5.47, lng: -3.20 },
  'Divo':            { lat: 5.83, lng: -5.36 },
  'Odienné':         { lat: 9.50, lng: -7.56 },
  'Agboville':       { lat: 5.93, lng: -4.21 },
  'Dimbokro':        { lat: 6.65, lng: -4.71 },
  'Adzopé':          { lat: 6.10, lng: -3.86 },
  'Soubré':          { lat: 5.78, lng: -6.59 },
  'Boundiali':       { lat: 9.52, lng: -6.49 },
  'Ferkessédougou':  { lat: 9.59, lng: -5.20 },
  'Séguéla':         { lat: 7.96, lng: -6.67 },
  'Touba':           { lat: 8.28, lng: -7.68 },
  'Bouna':           { lat: 9.27, lng: -3.00 },
  'Bondoukou Est':   { lat: 8.20, lng: -2.65 },
};

// Bounding box de la Côte d'Ivoire (paddings inclus).
const LAT_MIN = 4.20, LAT_MAX = 10.85;
const LNG_MIN = -8.70, LNG_MAX = -2.40;

// Dimensions du viewBox SVG.
const VIEW_W = 800;
const VIEW_H = 900;

/** Contour simplifié de la CI (lng, lat) en sens horaire à partir du Nord-Ouest. */
const CI_OUTLINE: ReadonlyArray<[number, number]> = [
  [-7.99, 10.50], [-6.94, 10.62], [-5.51, 10.43], [-4.27,  9.84],
  [-3.18,  9.50], [-2.76,  8.99], [-2.50,  8.20], [-2.65,  7.34],
  [-2.95,  6.30], [-3.10,  5.77], [-3.13,  5.07], [-3.50,  5.13],
  [-4.05,  5.20], [-4.94,  5.16], [-5.40,  4.95], [-6.16,  4.74],
  [-6.64,  4.74], [-7.38,  4.36], [-7.59,  4.50], [-7.82,  5.50],
  [-8.20,  6.31], [-8.10,  7.13], [-8.49,  7.84], [-8.40,  8.49],
  [-8.20,  9.59], [-7.99, 10.50],
];

export type IndicateurCarte = 'effectifs' | 'performance' | 'ratio' | 'recouvrement' | 'alertes';

interface BulleRegion {
  region: RegionCarte;
  cx: number;
  cy: number;
  r: number;
  color: string;
  label: string;
}

interface PointEcole {
  ecole: CartographieEcole;
  cx: number;
  cy: number;
  r: number;
  color: string;
}

@Component({
  selector: 'app-carte-scolaire',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carte-scolaire.component.html',
  styleUrls: ['./carte-scolaire.component.scss'],
})
export class CarteScolaireComponent implements OnInit {
  private api = inject(PilotageNationalApiService);

  readonly viewBox = `0 0 ${VIEW_W} ${VIEW_H}`;
  readonly outlinePath = this.buildOutlinePath();

  anneeScol  = signal(currentSchoolYear());
  carte      = signal<CarteScolaire | null>(null);
  cartographie = signal<CartographieEcoles | null>(null);
  loading    = signal(false);
  error      = signal<string | null>(null);
  vue        = signal<'regions' | 'ecoles'>('regions');
  indicateur = signal<IndicateurCarte>('effectifs');
  selection  = signal<RegionCarte | null>(null);
  selectionEcole = signal<CartographieEcole | null>(null);

  bulles = computed<BulleRegion[]>(() => {
    const data = this.carte();
    if (!data) return [];
    const ind = this.indicateur();
    const maxEleves = Math.max(1, ...data.regions.map((r) => r.nbEleves));

    return data.regions
      .map((region) => {
        const coords = DRENA_COORDS[region.region];
        if (!coords) return null;
        const { x, y } = this.project(coords.lat, coords.lng);
        // Rayon proportionnel à la racine carrée des effectifs (12 → 48 px)
        const r = 12 + Math.sqrt(region.nbEleves / maxEleves) * 36;
        return {
          region,
          cx: x,
          cy: y,
          r,
          color: this.colorFor(region, ind),
          label: region.region,
        } satisfies BulleRegion;
      })
      .filter((b): b is BulleRegion => b !== null);
  });

  ecolesGeolocalisees = computed(() =>
    (this.cartographie()?.ecoles ?? []).filter((ecole) => this.hasCoords(ecole))
  );

  pointsEcoles = computed<PointEcole[]>(() =>
    this.ecolesGeolocalisees().map((ecole) => {
      const { x, y } = this.project(ecole.localisation.latitude!, ecole.localisation.longitude!);
      return {
        ecole,
        cx: x,
        cy: y,
        r: ecole.alertes.length > 0 ? 7 : 5,
        color: this.colorForEcole(ecole),
      };
    })
  );

  ngOnInit(): void { this.charger(); }

  charger(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      carte: this.api.getCarteScolaire(this.anneeScol()),
      cartographie: this.api.getCartographieEcoles(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ carte, cartographie }) => {
          this.carte.set(carte);
          this.cartographie.set(cartographie);
        },
        error: (err) => {
          this.error.set(err?.error?.message ?? 'Impossible de charger la carte scolaire.');
          this.carte.set(null);
          this.cartographie.set(null);
        },
      });
  }

  selectionner(region: RegionCarte | null): void {
    this.selection.set(region);
    if (region) this.selectionEcole.set(null);
  }

  selectionnerEcole(ecole: CartographieEcole | null): void {
    this.selectionEcole.set(ecole);
    if (ecole) this.selection.set(null);
  }

  // ── Projection lat/lng → coordonnées SVG ───────────────────────────────────
  private project(lat: number, lng: number): { x: number; y: number } {
    const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * VIEW_W;
    const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * VIEW_H;
    return { x, y };
  }

  private buildOutlinePath(): string {
    return CI_OUTLINE
      .map(([lng, lat], i) => {
        const p = this.project(lat, lng);
        return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';
  }

  // ── Coloration selon l'indicateur sélectionné ──────────────────────────────
  private colorFor(region: RegionCarte, ind: IndicateurCarte): string {
    switch (ind) {
      case 'effectifs':
        return '#1565c0'; // bleu institutionnel
      case 'performance':
        return this.heatGreen(region.moyenneAcademique, 8, 16);
      case 'ratio':
        return this.heatRed(region.ratioElevesEnseignant, 30, 60);
      case 'recouvrement':
        return this.heatGreen(region.tauxRecouvrement, 30, 90);
      case 'alertes':
        return region.alertes.length === 0 ? '#43a047'
             : region.alertes.length === 1 ? '#fb8c00'
             : '#d32f2f';
    }
  }

  private colorForEcole(ecole: CartographieEcole): string {
    if (ecole.alertes.includes('BESOINS_URGENTS') || ecole.alertes.includes('BATIMENTS_DEGRADES')) return '#d32f2f';
    if (ecole.alertes.includes('CLASSES_SATUREES') || ecole.alertes.includes('SUREFFECTIF')) return '#fb8c00';
    if (ecole.localisation.statut !== 'validee') return '#6a1b9a';
    return '#1b5e20';
  }

  /** Échelle rouge → orange → vert pour les indicateurs où "haut = bon". */
  private heatGreen(value: number | null, minBad: number, maxGood: number): string {
    if (value === null) return '#bdbdbd';
    if (value <= minBad) return '#d32f2f';
    if (value >= maxGood) return '#1b5e20';
    const t = (value - minBad) / (maxGood - minBad);
    return t < 0.5 ? '#fb8c00' : '#43a047';
  }

  /** Échelle inverse : vert → orange → rouge pour les indicateurs où "haut = mauvais". */
  private heatRed(value: number | null, minGood: number, maxBad: number): string {
    if (value === null) return '#bdbdbd';
    if (value <= minGood) return '#1b5e20';
    if (value >= maxBad) return '#d32f2f';
    const t = (value - minGood) / (maxBad - minGood);
    return t < 0.5 ? '#43a047' : '#fb8c00';
  }

  // ── Helpers UI ─────────────────────────────────────────────────────────────
  alerteLibelle(a: string): string {
    return ({
      SUREFFECTIF:          'Sureffectif (> 50 élèves/maître)',
      PERFORMANCE_FAIBLE:   'Performance académique faible',
      RECOUVREMENT_FAIBLE:  'Recouvrement < 50 %',
      PARITE_FAIBLE:        'Parité filles < 40 %',
      DESERT_SCOLAIRE:      'Désert scolaire (< 2 écoles)',
    } as Record<string, string>)[a] ?? a;
  }

  alerteCouleur(a: string): string {
    return a === 'DESERT_SCOLAIRE'    ? '#6a1b9a'
         : a === 'SUREFFECTIF'         ? '#d32f2f'
         : a === 'PERFORMANCE_FAIBLE'  ? '#e65100'
         : a === 'RECOUVREMENT_FAIBLE' ? '#ad6800'
         : '#f9a825';
  }

  alerteEcoleLibelle(a: string): string {
    return ({
      GEOLOCALISATION_A_VALIDER: 'Géolocalisation à valider',
      CLASSES_SATUREES: 'Classes saturées',
      BATIMENTS_DEGRADES: 'Bâtiments dégradés',
      BESOINS_URGENTS: 'Besoins urgents',
      SUREFFECTIF: 'Sureffectif',
    } as Record<string, string>)[a] ?? a;
  }

  localisationLabel(ecole: CartographieEcole): string {
    return ecole.localisation.statut === 'validee' ? 'Validée'
      : ecole.localisation.statut === 'a_valider' ? 'À valider'
      : ecole.localisation.statut === 'a_verifier' ? 'À vérifier'
      : 'Non renseignée';
  }

  hasCoords(ecole: CartographieEcole): boolean {
    return ecole.localisation.latitude !== null && ecole.localisation.longitude !== null;
  }

  formatCompact(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')} M`;
    if (n >= 1_000)     return `${(n / 1_000).toFixed(1).replace('.', ',')} k`;
    return n.toString();
  }
}
