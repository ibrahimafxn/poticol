import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ElevesApiService, Eleve, CreateElevePayload } from './eleves-api.service';

const MOCK_ELEVE: Eleve = {
  _id: 'id1',
  ecoleId: 'ecole1',
  prenom: 'Awa',
  nom: 'Diallo',
  dateNaissance: '2020-01-01',
  actif: true,
};

describe('ElevesApiService', () => {
  let service: ElevesApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ElevesApiService,
      ],
    });
    service = TestBed.inject(ElevesApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getEleves retourne la liste par ecoleId', () => {
    let result: Eleve[] | undefined;
    service.getEleves('ecole1').subscribe((d) => (result = d));

    const req = httpMock.expectOne((r) => r.url.includes('/eleves') && r.params.get('ecoleId') === 'ecole1');
    expect(req.request.method).toBe('GET');
    req.flush([MOCK_ELEVE]);

    expect(result).toEqual([MOCK_ELEVE]);
  });

  it('getEleve retourne un élève par id', () => {
    let result: Eleve | undefined;
    service.getEleve('id1').subscribe((d) => (result = d));

    const req = httpMock.expectOne((r) => r.url.endsWith('/eleves/id1'));
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_ELEVE);

    expect(result).toEqual(MOCK_ELEVE);
  });

  it('createEleve envoie un POST et retourne l\'élève créé', () => {
    const payload: CreateElevePayload = {
      ecoleId: 'ecole1',
      prenom: 'Awa',
      nom: 'Diallo',
      dateNaissance: '2020-01-01',
    };
    let result: Eleve | undefined;
    service.createEleve(payload).subscribe((d) => (result = d));

    const req = httpMock.expectOne((r) => r.url.includes('/eleves') && !r.url.includes('/eleves/'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(MOCK_ELEVE);

    expect(result).toEqual(MOCK_ELEVE);
  });

  it('updateEleve envoie un PUT et retourne l\'élève mis à jour', () => {
    let result: Eleve | undefined;
    service.updateEleve('id1', { prenom: 'Awa2' }).subscribe((d) => (result = d));

    const req = httpMock.expectOne((r) => r.url.endsWith('/eleves/id1'));
    expect(req.request.method).toBe('PUT');
    req.flush({ ...MOCK_ELEVE, prenom: 'Awa2' });

    expect(result?.prenom).toBe('Awa2');
  });

  it('archiveEleve envoie un DELETE', () => {
    service.archiveEleve('id1').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/eleves/id1'));
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
