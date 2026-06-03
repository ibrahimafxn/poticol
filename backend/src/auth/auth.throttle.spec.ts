import 'reflect-metadata';
import { AuthController } from './auth.controller';

/**
 * Vérifie que le rate-limit dédié anti-brute-force (SEC-10) est bien
 * appliqué via `@Throttle` sur les routes sensibles.
 *
 * @nestjs/throttler v6 stocke ses métadonnées avec des clés concaténées
 * `THROTTLER:LIMIT<name>` et `THROTTLER:TTL<name>` (cf.
 * node_modules/@nestjs/throttler/dist/throttler.decorator.js).
 */
const KEY_LIMIT = 'THROTTLER:LIMIT';
const KEY_TTL = 'THROTTLER:TTL';
const KEY_SKIP = 'THROTTLER:SKIP';

describe('AuthController — rate limits (SEC-10)', () => {
  function lireThrottle(
    method: string,
    name: string,
  ): { limit: number; ttl: number } {
    const proto = AuthController.prototype as unknown as Record<
      string,
      unknown
    >;
    const handler = proto[method] as object | undefined;
    expect(handler).toBeDefined();
    const limit = Reflect.getMetadata(KEY_LIMIT + name, handler!) as
      | number
      | (() => number)
      | undefined;
    const ttl = Reflect.getMetadata(KEY_TTL + name, handler!) as
      | number
      | (() => number)
      | undefined;
    return {
      limit: typeof limit === 'function' ? limit() : (limit ?? -1),
      ttl: typeof ttl === 'function' ? ttl() : (ttl ?? -1),
    };
  }

  it('POST /login : 5 tentatives / 60 s (throttler login)', () => {
    expect(lireThrottle('login', 'login')).toEqual({ limit: 5, ttl: 60_000 });
  });

  it('POST /mfa/verify : 5 tentatives / 60 s (anti-brute-force TOTP)', () => {
    expect(lireThrottle('verifyMfa', 'login')).toEqual({
      limit: 5,
      ttl: 60_000,
    });
  });

  it('POST /refresh : 20 requêtes / 60 s (légitime mais limité)', () => {
    expect(lireThrottle('refresh', 'default')).toEqual({
      limit: 20,
      ttl: 60_000,
    });
  });

  it('POST /logout : @SkipThrottle (route bénigne, JWT-gated)', () => {
    const proto = AuthController.prototype as unknown as Record<
      string,
      unknown
    >;
    const handler = proto['logout'] as object;
    const skip = Reflect.getMetadata(KEY_SKIP + 'default', handler);
    expect(skip).toBe(true);
  });
});
