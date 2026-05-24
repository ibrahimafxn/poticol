import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Creneau, EmploiDuTempsApiService } from './emploi-du-temps-api.service';

const CRENEAU: Creneau = {
  _id:          'c1',
  ecoleId:      'e1',
  sectionId:    's1',
  jour:         0,
  heureDebut:   '08:00',
  heureFin:     '09:00',
  matiere:      'Français',
  enseignantId: null,
  salle:        null,
  semaine:      null,
  semainesAnnulees: [],
  description:  null,
  couleur:      '#1565c0',
};

describe('EmploiDuTempsApiService', () => {
  let service: EmploiDuTempsApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        EmploiDuTempsApiService,
      ],
    });
    service = TestBed.inject(EmploiDuTempsApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('mutualise les appels simultanés puis sert le cache court', () => {
    const results: Creneau[][] = [];

    service.getBySection('e1', 's1').subscribe((data) => results.push(data));
    service.getBySection('e1', 's1').subscribe((data) => results.push(data));

    const req = httpMock.expectOne((r) =>
      r.url.endsWith('/emploi-du-temps') &&
      r.params.get('ecoleId') === 'e1' &&
      r.params.get('sectionId') === 's1',
    );
    expect(req.request.method).toBe('GET');
    req.flush([CRENEAU]);

    expect(results).toEqual([[CRENEAU], [CRENEAU]]);

    service.getBySection('e1', 's1').subscribe((data) => results.push(data));
    httpMock.expectNone((r) => r.url.endsWith('/emploi-du-temps'));
    expect(results[2]).toEqual([CRENEAU]);
  });

  it('invalide le cache après création de créneau', () => {
    service.getBySection('e1', 's1').subscribe();
    httpMock.expectOne((r) => r.url.endsWith('/emploi-du-temps')).flush([CRENEAU]);

    service.create({
      ecoleId:      'e1',
      sectionId:    's1',
      jour:         1,
      heureDebut:   '09:00',
      heureFin:     '10:00',
      matiere:      'Mathématiques',
      enseignantId: null,
      couleur:      '#2e7d32',
    }).subscribe();
    httpMock.expectOne((r) => r.url.endsWith('/emploi-du-temps') && r.method === 'POST').flush(CRENEAU);

    service.getBySection('e1', 's1').subscribe();
    httpMock.expectOne((r) => r.url.endsWith('/emploi-du-temps') && r.method === 'GET').flush([CRENEAU]);
  });
});
