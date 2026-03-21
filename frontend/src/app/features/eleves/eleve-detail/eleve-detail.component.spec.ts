import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { EleveDetailComponent } from './eleve-detail.component';
import { ElevesApiService, Eleve } from '../../../core/services/eleves-api.service';

const MOCK_ELEVE: Eleve = {
  _id: 'id1',
  ecoleId: 'ecole1',
  prenom: 'Awa',
  nom: 'Diallo',
  dateNaissance: '2020-01-01',
  actif: true,
};

describe('EleveDetailComponent', () => {
  let elevesApi: { getEleve: jest.Mock };

  beforeEach(async () => {
    elevesApi = { getEleve: jest.fn().mockReturnValue(of(MOCK_ELEVE)) };

    await TestBed.configureTestingModule({
      imports: [EleveDetailComponent],
      providers: [
        provideRouter([]),
        { provide: ElevesApiService, useValue: elevesApi },
      ],
    }).compileComponents();
  });

  it('crée le composant', () => {
    const fixture = TestBed.createComponent(EleveDetailComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('charge l\'élève au démarrage si un id est fourni', () => {
    const fixture = TestBed.createComponent(EleveDetailComponent);
    fixture.componentInstance.id = 'id1';
    fixture.detectChanges();

    expect(elevesApi.getEleve).toHaveBeenCalledWith('id1');
    expect(fixture.componentInstance.eleve()).toEqual(MOCK_ELEVE);
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it('ne fait pas de requête si id est absent', () => {
    const fixture = TestBed.createComponent(EleveDetailComponent);
    fixture.componentInstance.id = '';
    fixture.detectChanges();

    expect(elevesApi.getEleve).not.toHaveBeenCalled();
  });

  it('affiche une erreur si le chargement échoue', () => {
    elevesApi.getEleve.mockReturnValue(throwError(() => new Error('404')));
    const fixture = TestBed.createComponent(EleveDetailComponent);
    fixture.componentInstance.id = 'id1';
    fixture.detectChanges();

    expect(fixture.componentInstance.error()).toBe('Impossible de charger le dossier de cet élève.');
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
