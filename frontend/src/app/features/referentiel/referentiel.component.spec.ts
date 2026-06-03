import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReferentielComponent } from './referentiel.component';
import { ReferentielApiService, CompetenceRef } from '../../core/services/referentiel-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { TranslationService } from '../../core/services/translation.service';

const COMPETENCES: CompetenceRef[] = [
  { _id: 'c1', ecoleId: 'e1', domaine: 'Langage', libelle: "S'exprimer", niveau: 'PS', ordre: 1 },
  {
    _id: 'c2',
    ecoleId: 'e1',
    domaine: 'Mathématiques',
    libelle: 'Compter',
    niveau: 'MS',
    ordre: 1,
  },
  { _id: 'c3', ecoleId: 'e1', domaine: 'Langage', libelle: 'Lire', niveau: 'GS', ordre: 2 },
];

describe('ReferentielComponent', () => {
  let referentielApi: {
    getAll: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    remove: jest.Mock;
    seed: jest.Mock;
    repair: jest.Mock;
  };
  let authService: Partial<AuthService>;

  beforeEach(async () => {
    referentielApi = {
      getAll: jest.fn().mockReturnValue(of([])),
      create: jest.fn().mockReturnValue(of({})),
      update: jest.fn().mockReturnValue(of({})),
      remove: jest.fn().mockReturnValue(of({})),
      seed: jest.fn().mockReturnValue(of([])),
      repair: jest.fn().mockReturnValue(of([])),
    };
    authService = {
      currentUser: jest.fn().mockReturnValue({ ecoleId: 'e1', userId: 'u1', roles: ['DIRECTEUR'] }),
      hasRole: jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [ReferentielComponent],
      providers: [
        provideRouter([]),
        { provide: ReferentielApiService, useValue: referentielApi },
        { provide: AuthService, useValue: authService },
        { provide: ConfirmService, useValue: { confirm: jest.fn().mockResolvedValue(true) } },
        { provide: TranslationService, useValue: { t: (k: string) => k } },
      ],
    }).compileComponents();
  });

  it('crée le composant', () => {
    const fixture = TestBed.createComponent(ReferentielComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('charge les compétences au démarrage', () => {
    referentielApi.getAll.mockReturnValue(of(COMPETENCES));
    const fixture = TestBed.createComponent(ReferentielComponent);
    fixture.detectChanges();

    expect(referentielApi.getAll).toHaveBeenCalledWith('e1');
    expect(fixture.componentInstance.competences()).toEqual(COMPETENCES);
  });

  it('filtered filtre par niveau', () => {
    referentielApi.getAll.mockReturnValue(of(COMPETENCES));
    const fixture = TestBed.createComponent(ReferentielComponent);
    fixture.detectChanges();

    fixture.componentInstance.filterNiveau.set('PS');
    const result = fixture.componentInstance.filtered();
    expect(result.every((c) => c.niveau === 'PS')).toBe(true);
  });

  it('filtered filtre par texte', () => {
    referentielApi.getAll.mockReturnValue(of(COMPETENCES));
    const fixture = TestBed.createComponent(ReferentielComponent);
    fixture.detectChanges();

    fixture.componentInstance.searchQuery.set('Compter');
    const result = fixture.componentInstance.filtered();
    expect(result).toHaveLength(1);
    expect(result[0].libelle).toBe('Compter');
  });

  it('grouped regroupe par domaine', () => {
    referentielApi.getAll.mockReturnValue(of(COMPETENCES));
    const fixture = TestBed.createComponent(ReferentielComponent);
    fixture.detectChanges();

    const groups = fixture.componentInstance.grouped();
    expect(Object.keys(groups).length).toBeGreaterThan(0);
  });

  it('affiche une erreur si le chargement échoue', () => {
    referentielApi.getAll.mockReturnValue(throwError(() => new Error('500')));
    const fixture = TestBed.createComponent(ReferentielComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error()).toBe('Impossible de charger le référentiel.');
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
