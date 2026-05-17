import { ConfigService } from '@nestjs/config';
import { TokenBlocklistService } from './token-blocklist.service';

/** ConfigService minimal qui n'expose jamais REDIS_URL → force le fallback mémoire. */
function makeConfig(values: Record<string, string | undefined> = {}): ConfigService {
  return {
    get:        (k: string, d?: string) => values[k] ?? d,
    getOrThrow: (k: string) => values[k] ?? '',
  } as unknown as ConfigService;
}

describe('TokenBlocklistService — fallback mémoire (SEC-09)', () => {
  let svc: TokenBlocklistService;

  beforeEach(async () => {
    svc = new TokenBlocklistService(makeConfig({}), null);
    await svc.onModuleInit();
  });

  afterEach(async () => {
    await svc.onModuleDestroy();
  });

  it('isRevoked() est faux pour un JTI inconnu', async () => {
    expect(await svc.isRevoked('jti-inconnu')).toBe(false);
  });

  it('revoke() puis isRevoked() renvoie true', async () => {
    await svc.revoke('jti-1', 60);
    expect(await svc.isRevoked('jti-1')).toBe(true);
  });

  it('revoke() avec TTL ≤ 0 est un no-op', async () => {
    await svc.revoke('jti-2', 0);
    expect(await svc.isRevoked('jti-2')).toBe(false);
  });

  it('le JTI expire après son TTL', async () => {
    await svc.revoke('jti-3', 1); // 1 s
    expect(await svc.isRevoked('jti-3')).toBe(true);
    // Avance manuelle de la date pour éviter d'attendre 1 s
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 1500);
    expect(await svc.isRevoked('jti-3')).toBe(false);
  });

  it('revokeAllForUser() pose un cutoff > 0', async () => {
    const before = Date.now();
    await svc.revokeAllForUser('user-42');
    const cutoff = await svc.getUserRevocationCutoff('user-42');
    expect(cutoff).toBeGreaterThanOrEqual(before);
  });

  it('getUserRevocationCutoff() vaut 0 pour un user jamais révoqué', async () => {
    expect(await svc.getUserRevocationCutoff('user-jamais')).toBe(0);
  });
});
