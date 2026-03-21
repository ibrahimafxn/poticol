import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock otplib pour éviter les problèmes ESM dans Jest
jest.mock('otplib', () => ({
  verifySync: jest.fn(),
  generateSync: jest.fn(),
  generateSecret: jest.fn(),
}));
import { verifySync as totpVerify, generateSync as totpGenerate, generateSecret } from 'otplib';
const mockedVerify = totpVerify as jest.MockedFunction<typeof totpVerify>;
const mockedGenerate = totpGenerate as jest.MockedFunction<typeof totpGenerate>;
const mockedGenerateSecret = generateSecret as jest.MockedFunction<typeof generateSecret>;

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: (key: string) => {
              const config: Record<string, string> = {
                KEYCLOAK_AUTH_SERVER_URL: 'http://localhost:8080',
                KEYCLOAK_REALM: 'ent-maternelle',
                KEYCLOAK_CLIENT_ID: 'ent-backend',
                KEYCLOAK_CLIENT_SECRET: 'test-secret',
                JWT_SECRET: 'test-jwt-secret',
              };
              return config[key] ?? '';
            },
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn(), verify: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    it('retourne les tokens sur login réussi', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          access_token: 'acc-token',
          refresh_token: 'ref-token',
          expires_in: 28800,
        },
      });

      const result = await service.login({ email: 'test@test.com', password: 'pass' });
      expect(result.access_token).toBe('acc-token');
      expect(result.refresh_token).toBe('ref-token');
    });

    it('lève UnauthorizedException si Keycloak rejette', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('401'));
      await expect(
        service.login({ email: 'bad@test.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('refresh', () => {
    it('retourne un nouveau token sur refresh valide', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          access_token: 'new-acc',
          refresh_token: 'new-ref',
          expires_in: 28800,
        },
      });

      const result = await service.refresh({ refresh_token: 'old-ref' });
      expect(result.access_token).toBe('new-acc');
    });

    it('lève UnauthorizedException si refresh token invalide', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('401'));
      await expect(
        service.refresh({ refresh_token: 'invalid' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('ne lève pas d\'erreur si Keycloak répond', async () => {
      mockedAxios.post.mockResolvedValueOnce({ status: 204 });
      await expect(service.logout('ref-token')).resolves.not.toThrow();
    });

    it('ne lève pas d\'erreur si Keycloak est injoignable (déconnexion locale)', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('network'));
      await expect(service.logout('ref-token')).resolves.not.toThrow();
    });
  });

  describe('verifyTotp', () => {
    it('retourne true si le code TOTP est valide', () => {
      mockedVerify.mockReturnValueOnce({ valid: true, delta: 0 } as ReturnType<typeof totpVerify>);
      const result = service.verifyTotp({ totp_code: '123456', user_id: 'uid' }, 'SECRET');
      expect(result).toBe(true);
    });

    it('lève BadRequestException si le code est invalide', () => {
      mockedVerify.mockReturnValueOnce({ valid: false, delta: null } as ReturnType<typeof totpVerify>);
      expect(() =>
        service.verifyTotp({ totp_code: '000000', user_id: 'uid' }, 'SECRET'),
      ).toThrow(BadRequestException);
    });
  });

  describe('generateTotpSecret', () => {
    it('retourne un secret et une URL otpauth', () => {
      mockedGenerateSecret.mockReturnValueOnce('MOCKSECRET');
      const { secret, otpauthUrl } = service.generateTotpSecret();
      expect(secret).toBe('MOCKSECRET');
      expect(otpauthUrl).toContain('otpauth://totp/');
    });
  });
});
