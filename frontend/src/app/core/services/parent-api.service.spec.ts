import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ParentApiService } from './parent-api.service';

describe('ParentApiService', () => {
  let service: ParentApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ParentApiService,
      ],
    });
    service = TestBed.inject(ParentApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('charge le résumé parent pour un enfant et une période', () => {
    service.getSummary('child-1', 2026, 5).subscribe();

    const req = httpMock.expectOne((r) =>
      r.url.endsWith('/parent/summary/child-1') &&
      r.params.get('annee') === '2026' &&
      r.params.get('mois') === '5',
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      eleve: { _id: 'child-1' },
      child: { _id: 'child-1' },
      responsables: [],
      acquis: [],
      presences: [],
      presenceStats: { present: 0, absent: 0, justifie: 0, total: 0, tauxPresent: 0 },
      acquisSummary: { total: 0, acquis: 0, enCours: 0, nonEvalue: 0 },
      todayPresence: { status: 'unknown', records: [], updatedAt: null },
      latestPhotos: [],
      latestMessages: [],
      nextEvent: null,
      todayActivities: [],
      alerts: [],
      unreadMessages: 0,
      notificationCount: 0,
      generatedAt: new Date().toISOString(),
    });
  });
});
