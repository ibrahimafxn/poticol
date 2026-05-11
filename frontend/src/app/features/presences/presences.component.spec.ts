import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PresencesComponent } from './presences.component';
import { PresencesApiService } from '../../core/services/presences-api.service';
import { ElevesApiService, Eleve } from '../../core/services/eleves-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { TranslationService } from '../../core/services/translation.service';

const SECTIONS: Section[] = [
  { _id: 's1', ecoleId: 'e1', nom: 'Petits', niveau: 'PS', anneeScol: '2025-2026', capacite: 20 },
];
const ELEVES: Eleve[] = [
  { _id: 'el1', ecoleId: 'e1', prenom: 'Awa', nom: 'Diallo', dateNaissance: '2020-01-01', actif: true },
];

describe('PresencesComponent', () => {
  let presencesApi: { getByDate: jest.Mock; getStats: jest.Mock; save: jest.Mock; getHistory: jest.Mock; getEleveStats: jest.Mock };
  let elevesApi:   { getEleves: jest.Mock };
  let sectionsApi: { getByEcole: jest.Mock };
  let authService: Partial<AuthService>;

  beforeEach(async () => {
    presencesApi = {
      getByDate:   jest.fn().mockReturnValue(of({})),
      getStats:    jest.fn().mockReturnValue(of(null)),
      save:        jest.fn().mockReturnValue(of({})),
      getHistory:  jest.fn().mockReturnValue(of([])),
      getEleveStats: jest.fn().mockReturnValue(of([])),
    };
    elevesApi   = { getEleves:  jest.fn().mockReturnValue(of(ELEVES)) };
    sectionsApi = { getByEcole: jest.fn().mockReturnValue(of(SECTIONS)) };
    authService = {
      currentUser: jest.fn().mockReturnValue({ ecoleId: 'e1', userId: 'u1', roles: ['ENSEIGNANT'] }),
      hasRole:     jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [PresencesComponent],
      providers: [
        provideRouter([]),
        { provide: PresencesApiService, useValue: presencesApi },
        { provide: ElevesApiService,    useValue: elevesApi },
        { provide: SectionsApiService,  useValue: sectionsApi },
        { provide: AuthService,         useValue: authService },
        { provide: ConfirmService,      useValue: { confirm: jest.fn().mockResolvedValue(true) } },
        { provide: TranslationService,  useValue: { t: (k: string) => k } },
      ],
    }).compileComponents();
  });

  it('crée le composant', () => {
    const fixture = TestBed.createComponent(PresencesComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('charge les sections et les élèves au démarrage', () => {
    const fixture = TestBed.createComponent(PresencesComponent);
    fixture.detectChanges();

    expect(sectionsApi.getByEcole).toHaveBeenCalledWith('e1');
    expect(elevesApi.getEleves).toHaveBeenCalledWith('e1');
    expect(fixture.componentInstance.eleves()).toEqual(ELEVES);
  });

  it('affiche une erreur si le chargement des élèves échoue', () => {
    elevesApi.getEleves.mockReturnValue(throwError(() => new Error('500')));
    const fixture = TestBed.createComponent(PresencesComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error()).toBe('Impossible de charger la liste des élèves.');
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
