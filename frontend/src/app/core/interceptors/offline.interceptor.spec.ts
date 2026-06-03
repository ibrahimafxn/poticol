import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { lastValueFrom } from 'rxjs';
import { TokenStorageService } from '../auth/token-storage.service';
import { OfflineDbService } from '../services/offline-db.service';
import { offlineInterceptor } from './offline.interceptor';

describe('offlineInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let online = true;
  let db: {
    getCachedResponse: jest.Mock;
    putCachedResponse: jest.Mock;
  };

  beforeEach(() => {
    online = true;
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      get: () => online,
    });

    db = {
      getCachedResponse: jest.fn(),
      putCachedResponse: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([offlineInterceptor])),
        provideHttpClientTesting(),
        { provide: TokenStorageService, useValue: { getAccessToken: () => null } },
        { provide: OfflineDbService, useValue: db },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('sert une réponse GET API depuis IndexedDB quand le navigateur est hors-ligne', async () => {
    online = false;
    db.getCachedResponse.mockResolvedValue({
      key: 'anonymous::GET::/api/v1/eleves?ecoleId=e1',
      url: '/api/v1/eleves?ecoleId=e1',
      scope: 'anonymous',
      body: JSON.stringify([{ _id: 'el1', prenom: 'Awa' }]),
      status: 200,
      statusText: 'OK',
      savedAt: Date.now(),
    });

    const result = await lastValueFrom(http.get('/api/v1/eleves?ecoleId=e1'));

    expect(result).toEqual([{ _id: 'el1', prenom: 'Awa' }]);
    expect(db.getCachedResponse).toHaveBeenCalledWith('anonymous::GET::/api/v1/eleves?ecoleId=e1');
    httpMock.expectNone('/api/v1/eleves?ecoleId=e1');
  });

  it('met en cache les réponses GET API reçues en ligne', async () => {
    const request = lastValueFrom(http.get('/api/v1/sections'));

    httpMock.expectOne('/api/v1/sections').flush([{ _id: 'sec1', nom: 'CP1' }]);
    await request;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(db.putCachedResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        key: 'anonymous::GET::/api/v1/sections',
        scope: 'anonymous',
        url: '/api/v1/sections',
        body: JSON.stringify([{ _id: 'sec1', nom: 'CP1' }]),
        status: 200,
        statusText: 'OK',
      }),
    );
  });
});
