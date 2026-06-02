import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { CarnetApiService, DossierCarnet } from './carnet-api.service';

const MOCK_DOSSIER: DossierCarnet = {
  eleve: { id: 'e1', prenom: 'Aya', nom: 'Kouamé', cycleActuel: 'primaire' },
  parcours: [{ anneeScol: '2025-2026', niveau: 'CE1', cycle: 'primaire', sectionId: 's1' }],
  registreCompetences: { periodes: [] },
  registreNotes: { bulletins: [] },
  observations: [],
  generatedAt: '2026-06-02T00:00:00.000Z',
};

describe('CarnetApiService', () => {
  let service: CarnetApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), CarnetApiService],
    });
    service = TestBed.inject(CarnetApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getDossier cible api/v2/carnet-numerique (fonctionnalité v2-only)', () => {
    let result: DossierCarnet | undefined;
    service.getDossier('e1').subscribe((d) => (result = d));

    const req = httpMock.expectOne((r) => r.url.endsWith('/eleve/e1/dossier'));
    expect(req.request.method).toBe('GET');
    // Ne doit jamais retomber sur la base v1.
    expect(req.request.url).toContain('/api/v2/carnet-numerique');
    expect(req.request.url).not.toContain('/api/v1/');
    req.flush(MOCK_DOSSIER);

    expect(result).toEqual(MOCK_DOSSIER);
  });

  it('getDossierPdf demande un blob sur la route PDF v2', () => {
    service.getDossierPdf('e1').subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/eleve/e1/dossier/pdf'));
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');
    expect(req.request.url).toContain('/api/v2/carnet-numerique');
    req.flush(new Blob(['%PDF-'], { type: 'application/pdf' }));
  });
});
