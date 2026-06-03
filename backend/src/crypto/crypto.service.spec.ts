import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { CryptoService } from './crypto.service';

const VALID_KEY = 'a'.repeat(64); // 64 hex chars = 256 bits

function buildService(key = VALID_KEY): CryptoService {
  const config = {
    getOrThrow: jest.fn().mockReturnValue(key),
  } as unknown as ConfigService;
  return new CryptoService(config);
}

describe('CryptoService', () => {
  let service: CryptoService;

  beforeEach(() => {
    service = buildService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('encrypt / decrypt', () => {
    it('chiffre puis déchiffre correctement', () => {
      const original = 'Allergie aux arachides';
      const encrypted = service.encrypt(original);
      expect(encrypted).not.toBe(original);
      expect(service.decrypt(encrypted)).toBe(original);
    });

    it('produit un résultat différent à chaque appel (IV aléatoire)', () => {
      const text = 'même texte';
      const c1 = service.encrypt(text);
      const c2 = service.encrypt(text);
      expect(c1).not.toBe(c2);
    });

    it('le format contient 3 segments séparés par ":"', () => {
      const parts = service.encrypt('test').split(':');
      expect(parts).toHaveLength(3);
    });

    it('lève une erreur si le format est invalide', () => {
      expect(() => service.decrypt('invalide')).toThrow();
    });

    it('lève une erreur si le tag est altéré (intégrité)', () => {
      const encrypted = service.encrypt('donnée sensible');
      const [iv, tag, data] = encrypted.split(':');
      const tamperedTag = tag.replace(/.$/, tag.endsWith('0') ? '1' : '0');
      expect(() => service.decrypt(`${iv}:${tamperedTag}:${data}`)).toThrow();
    });
  });

  describe('encryptIfPresent / decryptIfPresent', () => {
    it('retourne null si la valeur est null', () => {
      expect(service.encryptIfPresent(null)).toBeNull();
      expect(service.decryptIfPresent(null)).toBeNull();
    });

    it('retourne null si la valeur est undefined', () => {
      expect(service.encryptIfPresent(undefined)).toBeNull();
      expect(service.decryptIfPresent(undefined)).toBeNull();
    });

    it('retourne null si la valeur est une chaîne vide', () => {
      expect(service.encryptIfPresent('')).toBeNull();
    });

    it('chiffre et déchiffre si la valeur est présente', () => {
      const val = 'traitement quotidien';
      const enc = service.encryptIfPresent(val)!;
      expect(service.decryptIfPresent(enc)).toBe(val);
    });
  });

  describe('construction', () => {
    it('lève une erreur si ENCRYPTION_KEY est invalide', () => {
      expect(() => buildService('cle_trop_courte')).toThrow(
        'ENCRYPTION_KEY must be a 64-char hex string (256 bits)',
      );
    });

    it('lève une erreur si ENCRYPTION_KEY contient des caractères non-hex', () => {
      expect(() => buildService('z'.repeat(64))).toThrow(
        'ENCRYPTION_KEY must be a 64-char hex string (256 bits)',
      );
    });
  });
});
