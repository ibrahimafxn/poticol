import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  AdministrativeRegionsGeoJson,
  CarteScolaire,
  CartographieEcoles,
  PilotageNationalApiService,
} from '../../../core/services/pilotage-national-api.service';
import { CarteScolaireComponent } from './carte-scolaire.component';

const carte: CarteScolaire = {
  anneeScol: '2025-2026',
  regions: [
    {
      region: 'Bouaké',
      nbEcoles: 1,
      types: ['primaire'],
      nbEleves: 120,
      nbFilles: 62,
      tauxFilles: 51.7,
      nbEnseignants: 4,
      ratioElevesEnseignant: 30,
      moyenneAcademique: 13,
      tauxRecouvrement: 80,
      alertes: [],
    },
  ],
  totaux: { nbEcoles: 2, nbEleves: 190, nbEnseignants: 6, nbAlertes: 0 },
};

const cartographie: CartographieEcoles = {
  generatedAt: '2026-05-31T10:00:00.000Z',
  totaux: { ecoles: 2, geolocalisees: 2, alertes: 1 },
  ecoles: [
    {
      ecoleId: 'school-1',
      nom: 'École des Lagunes',
      ville: 'Abidjan',
      regionDrena: 'Abidjan 1',
      codeIepp: 'IEPP-ABJ-01',
      typeEtablissement: 'primaire',
      statut: 'active',
      localisation: {
        latitude: 5.34,
        longitude: -4.02,
        statut: 'a_verifier',
        source: 'demo_estimee_ville',
      },
      indicateurs: {
        nbEleves: 70,
        nbEnseignants: 2,
        ratioElevesEnseignant: 35,
        totalLocaux: 4,
        locauxDegrades: 0,
        besoinsUrgents: 0,
        capaciteClasses: 80,
      },
      alertes: ['GEOLOCALISATION_A_VALIDER'],
    },
    {
      ecoleId: 'school-2',
      nom: 'EPP Belleville',
      ville: 'Bouaké',
      regionDrena: 'Bouaké',
      codeIepp: 'IEPP-BKE-01',
      typeEtablissement: 'primaire',
      statut: 'active',
      localisation: {
        latitude: 7.69,
        longitude: -5.03,
        statut: 'validee',
        source: 'gps_navigateur_supervision',
      },
      indicateurs: {
        nbEleves: 120,
        nbEnseignants: 4,
        ratioElevesEnseignant: 30,
        totalLocaux: 6,
        locauxDegrades: 0,
        besoinsUrgents: 0,
        capaciteClasses: 140,
      },
      alertes: [],
    },
  ],
};

const carteAdministrative: AdministrativeRegionsGeoJson = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        shapeName: 'Gbeke',
        shapeID: 'region-gbeke',
        shapeType: 'ADM2',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-5.6, 7.2],
            [-4.5, 7.2],
            [-4.5, 8.1],
            [-5.6, 8.1],
            [-5.6, 7.2],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: {
        shapeName: "District Autonome D'Abidjan",
        shapeID: 'district-abidjan',
        shapeType: 'ADM2',
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-4.3, 5.1],
            [-3.7, 5.1],
            [-3.7, 5.6],
            [-4.3, 5.6],
            [-4.3, 5.1],
          ],
        ],
      },
    },
  ],
};

describe('CarteScolaireComponent', () => {
  let fixture: ComponentFixture<CarteScolaireComponent>;
  let component: CarteScolaireComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarteScolaireComponent],
      providers: [
        {
          provide: PilotageNationalApiService,
          useValue: {
            getCarteScolaire: jest.fn().mockReturnValue(of(carte)),
            getCartographieEcoles: jest.fn().mockReturnValue(of(cartographie)),
            getCarteAdministrative: jest.fn().mockReturnValue(of(carteAdministrative)),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CarteScolaireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('affiche les écoles géolocalisées par défaut', () => {
    expect(component.vue()).toBe('ecoles');
    expect(component.pointsEcoles()).toHaveLength(2);
    expect(component.ecolesAValider()).toHaveLength(1);
  });

  it('filtre la carte par ville sans tenir compte des accents', () => {
    component.recherche.set('Bouake');

    expect(component.ecolesAffichees().map((ecole) => ecole.ecoleId)).toEqual(['school-2']);
    expect(component.pointsEcoles()).toHaveLength(1);
  });

  it('limite l’explorateur pour éviter le scroll interne', () => {
    const ecoles = Array.from({ length: 8 }, (_, index) => ({
      ...cartographie.ecoles[0],
      ecoleId: `school-extra-${index}`,
      nom: `École test ${index}`,
      alertes: [],
    }));

    component.cartographie.set({ ...cartographie, ecoles });

    expect(component.ecolesExplorer()).toHaveLength(6);
    expect(component.ecolesExplorerRestantes()).toBe(2);
  });

  it('réinitialise la sélection école lors du passage en vue DRENA', () => {
    component.selectionnerEcole(cartographie.ecoles[0]);

    component.changerVue('regions');

    expect(component.selectionEcole()).toBeNull();
    expect(component.vue()).toBe('regions');
  });

  it('projette les véritables polygones administratifs et distingue les districts autonomes', () => {
    expect(component.administrativeRegions()).toHaveLength(2);
    expect(component.administrativeRegions()[0].name).toBe('Gbêkê');
    expect(component.administrativeRegions()[0].path).toContain('M');
    expect(component.administrativeRegions()[0].stats).toMatchObject({
      nbEcoles: 1,
      nbEleves: 120,
      nbEnseignants: 4,
      ratioElevesEnseignant: 30,
    });
    expect(component.administrativeRegions()[1]).toMatchObject({
      name: 'Abidjan',
      autonomous: true,
    });
    expect(component.scaleBarWidth).toBeGreaterThan(90);
  });

  it('superpose les 41 sièges DRENA et rattache les circonscriptions au territoire administratif', () => {
    const gbeke = component.administrativeRegions().find((region) => region.name === 'Gbêkê');
    const bouake1 = component.drenaReferencePoints().find((drena) => drena.nom === 'Bouaké 1');

    expect(component.drenaReferencePoints()).toHaveLength(41);
    expect(bouake1?.raccordee).toBe(true);
    expect(gbeke?.stats.drenas).toEqual(['Bouaké 1', 'Bouaké 2']);
    expect(gbeke?.stats.drenasRaccordees).toEqual(['Bouaké']);
  });

  it('affiche une infobulle au survol et ouvre la synthèse régionale au clic', () => {
    component.selectionnerEcole(cartographie.ecoles[0]);

    component.survolerRegionAdministrative('region-gbeke');
    expect(component.survolRegionAdministrative()?.name).toBe('Gbêkê');

    component.selectionnerRegionAdministrative('region-gbeke');
    expect(component.selectionRegionAdministrative()?.name).toBe('Gbêkê');
    expect(component.selectionEcole()).toBeNull();

    component.survolerRegionAdministrative(null);
    expect(component.survolRegionAdministrative()).toBeNull();
  });
});
