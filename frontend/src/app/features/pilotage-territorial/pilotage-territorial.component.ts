import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, of } from 'rxjs';
import {
  ConsolidationTerritoriale,
  EcoleAggregee,
  PilotageTerritorialApiService,
} from '../../core/services/pilotage-territorial-api.service';
import {
  AdministrativeGeometry,
  AdministrativeRegionsGeoJson,
  GeoJsonPosition,
  PilotageNationalApiService,
} from '../../core/services/pilotage-national-api.service';
import { AuthService } from '../../core/auth/auth.service';

const CYCLE_LABEL: Record<string, string> = {
  maternelle: 'Préscolaire / Maternelle',
  maternelle_primaire: 'Maternelle + primaire',
  primaire: 'Primaire',
  college: 'Collège',
  lycee: 'Lycée',
};

const VIEW_W = 800;
const VIEW_H = 900;
const LAT_MIN = 4.360553222000021;
const LAT_MAX = 10.745650689000058;
const LNG_MIN = -8.584146518999944;
const LNG_MAX = -2.492308867999952;
const REFERENCE_LAT = (LAT_MIN + LAT_MAX) / 2;
const LONGITUDE_CORRECTION = Math.cos((REFERENCE_LAT * Math.PI) / 180);
const MAP_PADDING_X = 56;
const MAP_PADDING_Y = 58;
const PROJECTION_SCALE = Math.min(
  (VIEW_W - MAP_PADDING_X * 2) / ((LNG_MAX - LNG_MIN) * LONGITUDE_CORRECTION),
  (VIEW_H - MAP_PADDING_Y * 2) / (LAT_MAX - LAT_MIN),
);
const MAP_OFFSET_X = (VIEW_W - (LNG_MAX - LNG_MIN) * LONGITUDE_CORRECTION * PROJECTION_SCALE) / 2;
const MAP_OFFSET_Y = (VIEW_H - (LAT_MAX - LAT_MIN) * PROJECTION_SCALE) / 2;

interface MapBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

interface PrioriteTerritoriale {
  ecole: EcoleAggregee;
  niveau: 'critique' | 'attention' | 'suivi';
  libelle: string;
  valeur: string;
}

interface RegionAdministrativeCarte {
  id: string;
  name: string;
  path: string;
  labelX: number;
  labelY: number;
  active: boolean;
  hovered: boolean;
  muted: boolean;
  bounds: MapBounds;
  stats: {
    nbEcoles: number;
    nbEleves: number;
    nbAlertes: number;
  };
}

interface PointEcoleCarte {
  ecole: EcoleAggregee;
  cx: number;
  cy: number;
  r: number;
  color: string;
}

@Component({
  selector: 'app-pilotage-territorial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pilotage-territorial.component.html',
  styleUrls: ['./pilotage-territorial.component.scss'],
})
export class PilotageTerritorialComponent implements OnInit {
  private api = inject(PilotageTerritorialApiService);
  private mapApi = inject(PilotageNationalApiService);
  readonly auth = inject(AuthService);

  readonly cycleLabel = CYCLE_LABEL;
  readonly mapViewBox = `0 0 ${VIEW_W} ${VIEW_H}`;

  typeEtablissementLabel(type: string): string {
    const labels: Record<string, string> = {
      prescolaire: 'Préscolaire',
      maternelle: 'Maternelle',
      maternelle_primaire: 'Maternelle + primaire',
      primaire: 'Primaire',
      college: 'Collège',
      lycee: 'Lycée',
      mixte: 'Mixte',
    };
    return labels[type] ?? type;
  }

  readonly isAdmin = computed(() => this.auth.hasRole('ADMIN') || this.auth.hasRole('SUPER_ADMIN'));
  readonly isIepp = computed(() => this.auth.hasRole('SUPERVISEUR_IEPP'));
  readonly isDrena = computed(
    () => this.auth.hasRole('SUPERVISEUR_DRENA') || this.auth.hasRole('DREN'),
  );
  readonly perimetreVerrouille = computed(
    () => !this.isAdmin() && (this.isIepp() || this.isDrena()),
  );
  readonly userDisplayName = computed(() => {
    const user = this.auth.currentUser();
    return [user?.prenom, user?.nom].filter(Boolean).join(' ') || user?.email || 'Utilisateur';
  });
  readonly interfaceTitle = computed(() =>
    this.modeScope() === 'drena' ? 'Console régionale DRENA' : 'Console territoriale IEPP',
  );
  readonly interfaceSubtitle = computed(() =>
    this.modeScope() === 'drena'
      ? 'Vue régionale consolidée pour suivre les établissements, les effectifs et les priorités de pilotage.'
      : 'Vue locale consolidée pour suivre les écoles rattachées à une inspection.',
  );
  readonly scopeLabel = computed(() =>
    this.modeScope() === 'drena' ? 'Périmètre DRENA' : 'Périmètre IEPP',
  );

  /** Pour ADMIN : choix libre. Pour superviseur : verrouillé sur son scope. */
  modeScope = signal<'iepp' | 'drena'>('iepp');
  saisie = signal('');
  rechercheEcole = signal('');

  iepps = signal<string[]>([]);
  regions = signal<string[]>([]);

  consolidation = signal<ConsolidationTerritoriale | null>(null);
  carteAdministrative = signal<AdministrativeRegionsGeoJson | null>(null);
  selectionEcoleCarte = signal<EcoleAggregee | null>(null);
  survolRegionAdministrativeId = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  /** Pourcentage filles (parité — indicateur clé MENA-CI). */
  pctFilles = computed(() => {
    const c = this.consolidation();
    if (!c || c.totalEleves === 0) return 0;
    return Math.round((c.totalFilles / c.totalEleves) * 1000) / 10;
  });

  /** Ratio élèves / enseignant (indicateur encadrement). */
  ratioElevesParEnseignant = computed(() => {
    const c = this.consolidation();
    if (!c || c.totalEnseignants === 0) return null;
    return Math.round((c.totalEleves / c.totalEnseignants) * 10) / 10;
  });
  readonly villesCouvertes = computed(() => {
    const c = this.consolidation();
    if (!c) return 0;
    return new Set(c.ecoles.map((ecole) => ecole.ville).filter(Boolean)).size;
  });
  readonly ieppsCouvertes = computed(() => {
    const c = this.consolidation();
    if (!c) return 0;
    return new Set(c.ecoles.map((ecole) => ecole.codeIepp).filter(Boolean)).size;
  });
  readonly cyclesActifs = computed(() => {
    const c = this.consolidation();
    return c?.parCycle.filter((cycle) => cycle.nbEleves > 0) ?? [];
  });
  readonly ecolesFiltrees = computed(() => {
    const c = this.consolidation();
    if (!c) return [];
    const q = this.rechercheEcole().trim().toLowerCase();
    if (!q) return c.ecoles;

    return c.ecoles.filter((ecole) =>
      [
        ecole.nom,
        ecole.ville,
        ecole.codeIepp ?? '',
        ecole.regionDrena ?? '',
        this.typeEtablissementLabel(ecole.typeEtablissement),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  });
  readonly ecolesGeolocalisees = computed(() => {
    const c = this.consolidation();
    return (c?.ecoles ?? []).filter((ecole) => this.hasCoords(ecole));
  });
  readonly carteStats = computed(() => {
    const ecoles = this.consolidation()?.ecoles ?? [];
    const geolocalisees = ecoles.filter((ecole) => this.hasCoords(ecole));
    return {
      total: ecoles.length,
      geolocalisees: geolocalisees.length,
      sansGps: ecoles.length - geolocalisees.length,
      aValider: geolocalisees.filter((ecole) => ecole.localisation.statut !== 'validee').length,
      alertes: ecoles.reduce((sum, ecole) => sum + ecole.alertes.length, 0),
    };
  });
  readonly pointsEcolesCarte = computed<PointEcoleCarte[]>(() =>
    this.ecolesGeolocalisees().map((ecole) => {
      const { x, y } = this.project(ecole.localisation.latitude!, ecole.localisation.longitude!);
      return {
        ecole,
        cx: x,
        cy: y,
        r: ecole.alertes.length > 0 ? 9 : 7,
        color: this.pointColor(ecole),
      };
    }),
  );
  readonly regionsCarte = computed<RegionAdministrativeCarte[]>(() => {
    const features = this.carteAdministrative()?.features ?? [];
    const ecoles = this.ecolesGeolocalisees();
    const hoveredId = this.survolRegionAdministrativeId();

    return features.map((feature) => {
      const ecolesRegion = ecoles.filter((ecole) =>
        this.geometryContains(
          feature.geometry,
          ecole.localisation.latitude!,
          ecole.localisation.longitude!,
        ),
      );
      const label = this.labelPointFor(feature.geometry);
      const active = ecolesRegion.length > 0;
      return {
        id: feature.properties.shapeID,
        name: this.administrativeRegionLabel(feature.properties.shapeName),
        path: this.buildAdministrativePath(feature.geometry),
        labelX: label.x,
        labelY: label.y,
        active,
        hovered: feature.properties.shapeID === hoveredId,
        muted: ecoles.length > 0 && !active,
        bounds: this.boundsForGeometry(feature.geometry),
        stats: {
          nbEcoles: ecolesRegion.length,
          nbEleves: ecolesRegion.reduce((sum, ecole) => sum + ecole.nbEleves, 0),
          nbAlertes: ecolesRegion.reduce((sum, ecole) => sum + ecole.alertes.length, 0),
        },
      };
    });
  });
  readonly regionSurvolee = computed(
    () =>
      this.regionsCarte().find((region) => region.id === this.survolRegionAdministrativeId()) ??
      null,
  );
  readonly carteRegionaleViewBox = computed(() => {
    const activeBounds = this.regionsCarte()
      .filter((region) => region.active)
      .map((region) => region.bounds);
    if (activeBounds.length > 0) {
      return this.formatBounds(this.expandBounds(this.mergeBounds(activeBounds), 58));
    }

    const points = this.pointsEcolesCarte();
    if (points.length > 0) {
      return this.formatBounds(
        this.expandBounds(
          this.mergeBounds(points.map((point) => this.pointBounds(point.cx, point.cy))),
          90,
        ),
      );
    }

    return this.mapViewBox;
  });
  readonly priorites = computed<PrioriteTerritoriale[]>(() => {
    const c = this.consolidation();
    if (!c) return [];
    const priorites: PrioriteTerritoriale[] = [];

    for (const ecole of c.ecoles) {
      if (ecole.nbEleves > 0 && ecole.nbEnseignants === 0) {
        priorites.push({
          ecole,
          niveau: 'critique',
          libelle: 'Aucun enseignant rattaché',
          valeur: `${ecole.nbEleves} élèves`,
        });
        continue;
      }

      const ratio =
        ecole.nbEnseignants > 0 ? Math.round((ecole.nbEleves / ecole.nbEnseignants) * 10) / 10 : 0;
      if (ratio >= 55) {
        priorites.push({
          ecole,
          niveau: 'attention',
          libelle: 'Encadrement sous tension',
          valeur: `${ratio} élèves / enseignant`,
        });
      } else if (ecole.nbEleves === 0) {
        priorites.push({
          ecole,
          niveau: 'suivi',
          libelle: 'Effectif à confirmer',
          valeur: '0 élève actif',
        });
      }
    }

    return priorites.sort((a, b) => this.scorePriorite(b) - this.scorePriorite(a)).slice(0, 5);
  });

  ngOnInit(): void {
    this.chargerFondCartographique();

    if (this.isAdmin()) {
      this.api.listIepps().subscribe({ next: (l) => this.iepps.set(l), error: () => {} });
      this.api.listRegions().subscribe({ next: (l) => this.regions.set(l), error: () => {} });
    } else if (this.isIepp()) {
      this.modeScope.set('iepp');
      this.saisie.set(this.auth.currentUser()?.scopeIepp ?? '');
      this.chargerPerimetreUtilisateur();
    } else if (this.isDrena()) {
      this.modeScope.set('drena');
      this.saisie.set(this.auth.currentUser()?.scopeRegion ?? '');
      this.chargerPerimetreUtilisateur();
    }
  }

  changerMode(mode: 'iepp' | 'drena'): void {
    this.modeScope.set(mode);
    this.saisie.set('');
    this.rechercheEcole.set('');
    this.consolidation.set(null);
    this.selectionEcoleCarte.set(null);
    this.survolRegionAdministrativeId.set(null);
    this.error.set(null);
  }

  charger(): void {
    const val = this.saisie().trim();
    if (!val) {
      this.error.set(
        this.modeScope() === 'drena'
          ? 'Veuillez préciser la région DRENA.'
          : 'Veuillez préciser le code IEPP.',
      );
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    const obs = this.modeScope() === 'iepp' ? this.api.getByIepp(val) : this.api.getByDrena(val);
    obs.pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (data) => {
        this.consolidation.set(data);
        this.selectionEcoleCarte.set(
          data.ecoles.find((ecole) => ecole.alertes.length > 0 && this.hasCoords(ecole)) ??
            data.ecoles.find((ecole) => this.hasCoords(ecole)) ??
            data.ecoles[0] ??
            null,
        );
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Impossible de charger la vue consolidée.';
        this.error.set(msg);
        this.consolidation.set(null);
        this.selectionEcoleCarte.set(null);
      },
    });
  }

  selectionnerEcoleCarte(ecole: EcoleAggregee | null): void {
    this.selectionEcoleCarte.set(ecole);
  }

  survolerRegionAdministrative(regionId: string | null): void {
    this.survolRegionAdministrativeId.set(regionId);
  }

  alerteEcoleLibelle(alerte: string): string {
    return (
      (
        {
          GEOLOCALISATION_A_VALIDER: 'Géolocalisation à valider',
          ENSEIGNANT_MANQUANT: 'Aucun enseignant rattaché',
          SUREFFECTIF: 'Encadrement sous tension',
          EFFECTIF_A_CONFIRMER: 'Effectif à confirmer',
        } as Record<string, string>
      )[alerte] ?? alerte.replaceAll('_', ' ').toLowerCase()
    );
  }

  localisationLabel(ecole: EcoleAggregee): string {
    return ecole.localisation.statut === 'validee'
      ? 'GPS validé'
      : ecole.localisation.statut === 'a_valider'
        ? 'GPS à valider'
        : ecole.localisation.statut === 'a_verifier'
          ? 'GPS à vérifier'
          : 'GPS non renseigné';
  }

  sourceLabel(ecole: EcoleAggregee): string {
    const source = ecole.localisation.source;
    if (!source) return 'Source non renseignée';
    if (source.startsWith('demo_estimee')) return 'Position estimée pour démonstration';
    if (source === 'gps_navigateur') return 'Relevé GPS école';
    if (source === 'gps_navigateur_supervision') return 'Relevé GPS supervision';
    if (source === 'seed_demo_mena') return 'Donnée de démonstration';
    return source.replaceAll('_', ' ');
  }

  hasCoords(ecole: EcoleAggregee): boolean {
    return ecole.localisation.latitude !== null && ecole.localisation.longitude !== null;
  }

  private chargerFondCartographique(): void {
    this.mapApi
      .getCarteAdministrative()
      .pipe(catchError(() => of(null)))
      .subscribe((fond) => this.carteAdministrative.set(fond));
  }

  private pointColor(ecole: EcoleAggregee): string {
    if (ecole.alertes.includes('ENSEIGNANT_MANQUANT')) return '#dc2626';
    if (ecole.alertes.includes('SUREFFECTIF')) return '#ef8f18';
    if (ecole.localisation.statut !== 'validee') return '#d97706';
    return '#0f6b3f';
  }

  private project(lat: number, lng: number): { x: number; y: number } {
    return {
      x: MAP_OFFSET_X + (lng - LNG_MIN) * LONGITUDE_CORRECTION * PROJECTION_SCALE,
      y: MAP_OFFSET_Y + (LAT_MAX - lat) * PROJECTION_SCALE,
    };
  }

  private buildAdministrativePath(geometry: AdministrativeGeometry): string {
    return this.polygonsFor(geometry)
      .flatMap((polygon) => polygon.map((ring) => this.buildRingPath(ring)))
      .join(' ');
  }

  private buildRingPath(ring: GeoJsonPosition[]): string {
    return (
      ring
        .map(([lng, lat], index) => {
          const p = this.project(lat, lng);
          return `${index === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ') + ' Z'
    );
  }

  private labelPointFor(geometry: AdministrativeGeometry): { x: number; y: number } {
    const outerRings = this.polygonsFor(geometry).map((polygon) => polygon[0]);
    const largestRing = outerRings.reduce((largest, ring) =>
      Math.abs(this.ringArea(ring)) > Math.abs(this.ringArea(largest)) ? ring : largest,
    );
    const centroid = this.ringCentroid(largestRing);
    return this.project(centroid.lat, centroid.lng);
  }

  private polygonsFor(geometry: AdministrativeGeometry): GeoJsonPosition[][][] {
    return geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  }

  private ringArea(ring: GeoJsonPosition[]): number {
    return (
      ring.reduce((area, [x1, y1], index) => {
        const [x2, y2] = ring[(index + 1) % ring.length];
        return area + x1 * y2 - x2 * y1;
      }, 0) / 2
    );
  }

  private ringCentroid(ring: GeoJsonPosition[]): { lng: number; lat: number } {
    const area = this.ringArea(ring);
    if (Math.abs(area) < Number.EPSILON) {
      const [lng, lat] = ring[0];
      return { lng, lat };
    }

    const centroid = ring.reduce(
      (sum, [x1, y1], index) => {
        const [x2, y2] = ring[(index + 1) % ring.length];
        const factor = x1 * y2 - x2 * y1;
        return {
          lng: sum.lng + (x1 + x2) * factor,
          lat: sum.lat + (y1 + y2) * factor,
        };
      },
      { lng: 0, lat: 0 },
    );

    return {
      lng: centroid.lng / (6 * area),
      lat: centroid.lat / (6 * area),
    };
  }

  private administrativeRegionLabel(name: string): string {
    return (
      (
        {
          'Agneby-Tiassa': 'Agnéby-Tiassa',
          Bagoue: 'Bagoué',
          Belier: 'Bélier',
          Bere: 'Béré',
          "District Autonome D'Abidjan": 'Abidjan',
          'District Autonome De Yamoussoukro': 'Yamoussoukro',
          Gbeke: 'Gbêkê',
          Gbokle: 'Gbôklé',
          Goh: 'Gôh',
          'Grands Ponts': 'Grands-Ponts',
          Guemon: 'Guémon',
          'Indenie-Djuablin': 'Indénié-Djuablin',
          'Loh-Djiboua': 'Lôh-Djiboua',
          Me: 'La Mé',
          'San Pedro': 'San-Pédro',
          'Sud-Comoe': 'Sud-Comoé',
        } as Record<string, string | undefined>
      )[name] ?? name
    );
  }

  private geometryContains(geometry: AdministrativeGeometry, lat: number, lng: number): boolean {
    return this.polygonsFor(geometry).some((polygon) => {
      const [outerRing, ...holes] = polygon;
      return (
        this.ringContains(outerRing, lat, lng) &&
        !holes.some((hole) => this.ringContains(hole, lat, lng))
      );
    });
  }

  private ringContains(ring: GeoJsonPosition[], lat: number, lng: number): boolean {
    let inside = false;
    for (let current = 0, previous = ring.length - 1; current < ring.length; previous = current++) {
      const [currentLng, currentLat] = ring[current];
      const [previousLng, previousLat] = ring[previous];
      const intersects =
        currentLat > lat !== previousLat > lat &&
        lng <
          ((previousLng - currentLng) * (lat - currentLat)) / (previousLat - currentLat) +
            currentLng;
      if (intersects) inside = !inside;
    }
    return inside;
  }

  private boundsForGeometry(geometry: AdministrativeGeometry): MapBounds {
    const points = this.polygonsFor(geometry)
      .flatMap((polygon) => polygon)
      .flatMap((ring) => ring)
      .map(([lng, lat]) => this.project(lat, lng));
    return this.mergeBounds(points.map((point) => this.pointBounds(point.x, point.y)));
  }

  private pointBounds(x: number, y: number): MapBounds {
    return { minX: x, minY: y, maxX: x, maxY: y };
  }

  private mergeBounds(bounds: MapBounds[]): MapBounds {
    return bounds.reduce(
      (merged, current) => ({
        minX: Math.min(merged.minX, current.minX),
        minY: Math.min(merged.minY, current.minY),
        maxX: Math.max(merged.maxX, current.maxX),
        maxY: Math.max(merged.maxY, current.maxY),
      }),
      { minX: VIEW_W, minY: VIEW_H, maxX: 0, maxY: 0 },
    );
  }

  private expandBounds(bounds: MapBounds, padding: number): MapBounds {
    return {
      minX: Math.max(0, bounds.minX - padding),
      minY: Math.max(0, bounds.minY - padding),
      maxX: Math.min(VIEW_W, bounds.maxX + padding),
      maxY: Math.min(VIEW_H, bounds.maxY + padding),
    };
  }

  private formatBounds(bounds: MapBounds): string {
    const width = Math.max(180, bounds.maxX - bounds.minX);
    const height = Math.max(180, bounds.maxY - bounds.minY);
    return `${bounds.minX.toFixed(1)} ${bounds.minY.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`;
  }

  private chargerPerimetreUtilisateur(): void {
    if (this.saisie().trim()) {
      this.charger();
      return;
    }

    this.error.set(
      this.modeScope() === 'drena'
        ? 'Aucun périmètre DRENA n’est associé à ce compte. Vérifiez le champ scopeRegion de l’utilisateur.'
        : 'Aucun périmètre IEPP n’est associé à ce compte. Vérifiez le champ scopeIepp de l’utilisateur.',
    );
  }

  private scorePriorite(priorite: PrioriteTerritoriale): number {
    const base = priorite.niveau === 'critique' ? 300 : priorite.niveau === 'attention' ? 200 : 100;
    return base + priorite.ecole.nbEleves;
  }
}
