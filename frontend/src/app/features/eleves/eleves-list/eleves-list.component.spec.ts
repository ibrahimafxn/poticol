import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ElevesListComponent } from './eleves-list.component';
import { ElevesApiService, Eleve } from '../../../core/services/eleves-api.service';
import { SectionsApiService } from '../../../core/services/sections-api.service';
import { AuthService } from '../../../core/auth/auth.service';

const ELEVES: Eleve[] = [
  {
    _id: '1',
    ecoleId: 'e1',
    prenom: 'Awa',
    nom: 'Diallo',
    dateNaissance: '2020-01-01',
    genre: 'Fille',
    actif: true,
    photoUrl: 'https://cdn.example.test/awa.png',
  },
  {
    _id: '2',
    ecoleId: 'e1',
    prenom: 'Moussa',
    nom: 'Keita',
    dateNaissance: '2021-03-15',
    actif: false,
  },
];

describe('ElevesListComponent', () => {
  let elevesApi: { getEleves: jest.Mock };
  let sectionsApi: { getByEcole: jest.Mock };
  let authService: Partial<AuthService>;

  beforeEach(async () => {
    elevesApi = { getEleves: jest.fn().mockReturnValue(of([])) };
    sectionsApi = { getByEcole: jest.fn().mockReturnValue(of([])) };
    authService = {
      currentUser: jest.fn().mockReturnValue({ ecoleId: 'e1', userId: 'u1', roles: ['DIRECTEUR'] }),
      hasRole: jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [ElevesListComponent],
      providers: [
        provideRouter([]),
        { provide: ElevesApiService, useValue: elevesApi },
        { provide: SectionsApiService, useValue: sectionsApi },
        { provide: AuthService, useValue: authService },
      ],
    }).compileComponents();
  });

  it('crée le composant', () => {
    const fixture = TestBed.createComponent(ElevesListComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('charge les élèves au démarrage', () => {
    elevesApi.getEleves.mockReturnValue(of(ELEVES));
    const fixture = TestBed.createComponent(ElevesListComponent);
    fixture.detectChanges();

    expect(elevesApi.getEleves).toHaveBeenCalled();
    expect(fixture.componentInstance.eleves()).toEqual(ELEVES);
  });

  it('elevesActifs ne retourne que les élèves actifs', () => {
    elevesApi.getEleves.mockReturnValue(of(ELEVES));
    const fixture = TestBed.createComponent(ElevesListComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.elevesActifs()).toHaveLength(1);
    expect(fixture.componentInstance.elevesActifs()[0].prenom).toBe('Awa');
  });

  it('affiche la photo de profil quand photoUrl est présent', () => {
    elevesApi.getEleves.mockReturnValue(of(ELEVES));
    const fixture = TestBed.createComponent(ElevesListComponent);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img.ec-photo') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('https://cdn.example.test/awa.png');
  });

  it('retombe sur les initiales si la photo ne charge pas', () => {
    elevesApi.getEleves.mockReturnValue(of(ELEVES));
    const fixture = TestBed.createComponent(ElevesListComponent);
    fixture.detectChanges();

    fixture.componentInstance.markPhotoError(ELEVES[0]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img.ec-photo')).toBeNull();
    expect(fixture.nativeElement.querySelector('.ec-initiales')?.textContent.trim()).toBe('AD');
  });

  it('affiche une erreur si le chargement échoue', () => {
    elevesApi.getEleves.mockReturnValue(throwError(() => new Error('500')));
    const fixture = TestBed.createComponent(ElevesListComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error()).toBe('Impossible de charger la liste des élèves.');
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it('garde la liste utilisable si les sections échouent', () => {
    elevesApi.getEleves.mockReturnValue(of(ELEVES));
    sectionsApi.getByEcole.mockReturnValue(throwError(() => new Error('504')));
    const fixture = TestBed.createComponent(ElevesListComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.eleves()).toEqual(ELEVES);
    expect(fixture.componentInstance.sections()).toEqual([]);
    expect(fixture.componentInstance.error()).toBe(
      'Impossible de charger les sections. La liste des élèves reste disponible.',
    );
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
