import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [TokenStorageService] });
    service = TestBed.inject(TokenStorageService);
    service.clearTokens();
  });

  afterEach(() => service.clearTokens());

  it('stocke et récupère les tokens', () => {
    service.setTokens('acc', 'ref');
    expect(service.getAccessToken()).toBe('acc');
    expect(service.getRefreshToken()).toBe('ref');
  });

  it('efface les tokens', () => {
    service.setTokens('acc', 'ref');
    service.clearTokens();
    expect(service.getAccessToken()).toBeNull();
    expect(service.getRefreshToken()).toBeNull();
  });

  it('hasAccessToken retourne true si token présent', () => {
    service.setTokens('acc', 'ref');
    expect(service.hasAccessToken()).toBe(true);
  });

  it('hasAccessToken retourne false si token absent', () => {
    expect(service.hasAccessToken()).toBe(false);
  });
});
