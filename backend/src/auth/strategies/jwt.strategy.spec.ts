import { JwtStrategy } from './jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';

const mockConfig = {
  getOrThrow: (key: string) =>
    key === 'JWT_SECRET' ? 'test-secret' : '',
};

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(() => {
    strategy = new JwtStrategy(mockConfig as ConfigService);
  });

  describe('validate', () => {
    it('retourne l\'objet user si payload valide', () => {
      const payload = {
        sub: 'user-id',
        email: 'test@test.com',
        realm_access: { roles: ['DIRECTEUR'] },
        mfa_verified: true,
      };

      const result = strategy.validate(payload);
      expect(result).toEqual({
        userId:     'user-id',
        email:      'test@test.com',
        roles:      ['DIRECTEUR'],
        mfaVerified: true,
        prenom:     null,
        nom:        null,
        ecoleId:    undefined,
      });
    });

    it('retourne des rôles vides si realm_access absent', () => {
      const payload = { sub: 'uid', email: 'test@test.com' };
      const result = strategy.validate(payload);
      expect(result.roles).toEqual([]);
    });

    it('retourne mfaVerified false si absent', () => {
      const payload = { sub: 'uid', email: 'test@test.com' };
      const result = strategy.validate(payload);
      expect(result.mfaVerified).toBe(false);
    });

    it('lève UnauthorizedException si sub absent', () => {
      expect(() => strategy.validate({ sub: '', email: 'test@test.com' })).toThrow(
        UnauthorizedException,
      );
    });

    it('retourne mfaVerified true si présent dans le payload', () => {
      const payload = { sub: 'uid', email: 'test@test.com', mfa_verified: true };
      const result = strategy.validate(payload);
      expect(result.mfaVerified).toBe(true);
    });
  });
});
