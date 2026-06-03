import { NotFoundException } from '@nestjs/common';
import { FamilleService } from './famille.service';
import { CryptoService } from '../crypto/crypto.service';
import { ConfigService } from '@nestjs/config';
import { TypeResponsable } from '../eleves/eleve.schema';

const VALID_KEY = 'a'.repeat(64);

function makeCrypto(): CryptoService {
  const cfg = {
    getOrThrow: jest.fn().mockReturnValue(VALID_KEY),
  } as unknown as ConfigService;
  return new CryptoService(cfg);
}

const baseResponsable = {
  type: TypeResponsable.MERE,
  prenom: 'Fatoumata',
  nom: 'Diallo',
  telephone: '+223600000000',
  email: 'fatoumata@example.com',
  autoriteParentale: true,
};

describe('FamilleService', () => {
  let crypto: CryptoService;

  beforeEach(() => {
    crypto = makeCrypto();
  });

  describe('getFamille', () => {
    it('lève NotFoundException si élève inexistant', async () => {
      const model = {
        findById: jest.fn().mockReturnValue({
          lean: () => ({ exec: jest.fn().mockResolvedValue(null) }),
        }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );
      await expect(service.getFamille('x')).rejects.toThrow(NotFoundException);
    });

    it('retourne un tableau vide si aucun responsable', async () => {
      const doc = { _id: '1', responsablesLegaux: [] };
      const model = {
        findById: jest.fn().mockReturnValue({
          lean: () => ({ exec: jest.fn().mockResolvedValue(doc) }),
        }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );
      await expect(service.getFamille('1')).resolves.toEqual([]);
    });

    it('déchiffre la situationFamiliale', async () => {
      const situation = crypto.encrypt('divorcés');
      const doc = {
        _id: '1',
        responsablesLegaux: [
          { ...baseResponsable, situationFamiliale: situation },
        ],
      };
      const model = {
        findById: jest.fn().mockReturnValue({
          lean: () => ({ exec: jest.fn().mockResolvedValue(doc) }),
        }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );
      const result = await service.getFamille('1');
      expect(result[0].situationFamiliale).toBe('divorcés');
    });

    it('retourne null pour situationFamiliale absente', async () => {
      const doc = {
        _id: '1',
        responsablesLegaux: [{ ...baseResponsable, situationFamiliale: null }],
      };
      const model = {
        findById: jest.fn().mockReturnValue({
          lean: () => ({ exec: jest.fn().mockResolvedValue(doc) }),
        }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );
      const result = await service.getFamille('1');
      expect(result[0].situationFamiliale).toBeNull();
    });
  });

  describe('updateFamille', () => {
    it('lève NotFoundException si élève inexistant', async () => {
      const model = {
        findById: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );
      await expect(
        service.updateFamille('x', { responsablesLegaux: [] }),
      ).rejects.toThrow(NotFoundException);
    });

    it('chiffre la situationFamiliale avant sauvegarde', async () => {
      const save = jest.fn().mockResolvedValue(undefined);
      const eleveDoc = { _id: '1', responsablesLegaux: [] as unknown[], save };
      const model = {
        findById: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(eleveDoc) }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );

      await service.updateFamille('1', {
        responsablesLegaux: [
          { ...baseResponsable, situationFamiliale: 'mariés' },
        ],
      });

      expect(save).toHaveBeenCalled();
      const stored = eleveDoc.responsablesLegaux[0] as {
        situationFamiliale: string;
      };
      expect(stored.situationFamiliale).not.toBe('mariés');
      expect(crypto.decrypt(stored.situationFamiliale)).toBe('mariés');
    });

    it('retourne les données déchiffrées après update', async () => {
      const save = jest.fn().mockResolvedValue(undefined);
      const eleveDoc = { _id: '1', responsablesLegaux: [] as unknown[], save };
      const model = {
        findById: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(eleveDoc) }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );

      const result = await service.updateFamille('1', {
        responsablesLegaux: [
          { ...baseResponsable, situationFamiliale: 'mariés' },
        ],
      });

      expect(result[0].situationFamiliale).toBe('mariés');
      expect(result[0].prenom).toBe('Fatoumata');
    });

    it('stocke null pour situationFamiliale absente', async () => {
      const save = jest.fn().mockResolvedValue(undefined);
      const eleveDoc = { _id: '1', responsablesLegaux: [] as unknown[], save };
      const model = {
        findById: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(eleveDoc) }),
      };
      const service = new FamilleService(
        model as never,
        {} as never,
        crypto,
        {} as never,
      );

      await service.updateFamille('1', {
        responsablesLegaux: [{ ...baseResponsable }],
      });

      const stored = eleveDoc.responsablesLegaux[0] as {
        situationFamiliale: null;
      };
      expect(stored.situationFamiliale).toBeNull();
    });
  });
});
