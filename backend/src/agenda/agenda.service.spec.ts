import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { AgendaService } from './agenda.service';
import { TypeEvenement } from './evenement.schema';
import { Types } from 'mongoose';

const ECOLE_ID = new Types.ObjectId();
const USER_A = new Types.ObjectId(); // créateur
const USER_B = new Types.ObjectId(); // autre utilisateur
const EV_ID = new Types.ObjectId();

const STAFF = { userId: USER_A.toHexString(), roles: ['DIRECTEUR'] };
const STAFF_B = { userId: USER_B.toHexString(), roles: ['DIRECTEUR'] };
const PARENT_USER = { userId: USER_B.toHexString(), roles: ['PARENT'] };

const baseEv = {
  _id: EV_ID,
  ecoleId: ECOLE_ID,
  titre: 'Réunion parents',
  description: null,
  dateDebut: new Date('2026-04-01T17:00:00Z'),
  dateFin: new Date('2026-04-01T19:00:00Z'),
  type: TypeEvenement.REUNION,
  sectionId: null,
  coverMinioPath: null,
  creePar: USER_A,
  visibleParents: true,
};

/** SectionAccess factice — `null` = aucune restriction de section. */
function makeSectionAccess() {
  return {
    getSectionIdsForUser: jest.fn().mockResolvedValue(null),
    assertSectionAllowed: jest.fn().mockResolvedValue(undefined),
  };
}

function makeUploadService() {
  return {
    getSignedUrl: jest.fn().mockResolvedValue(null),
    uploadFile: jest.fn().mockImplementation(async (path: string) => path),
  };
}

function makeModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
    findById: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    findByIdAndUpdate: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    findByIdAndDelete: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    create: jest.fn().mockResolvedValue(baseEv),
    ...overrides,
  };
}

function makeService(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return new AgendaService(
    makeModel(overrides) as never,
    makeSectionAccess() as never,
    makeUploadService() as never,
  );
}

describe('AgendaService', () => {
  describe('findByEcole', () => {
    it('retourne une liste vide', async () => {
      const service = makeService();
      const result = await service.findByEcole(
        ECOLE_ID.toHexString(),
        undefined,
        undefined,
        STAFF,
      );
      expect(Array.isArray(result)).toBe(true);
    });

    it('filtre visibleParents si pas staff', async () => {
      const model = makeModel();
      const service = new AgendaService(
        model as never,
        makeSectionAccess() as never,
        makeUploadService() as never,
      );
      await service.findByEcole(
        ECOLE_ID.toHexString(),
        undefined,
        undefined,
        PARENT_USER,
      );
      const filter = model.find.mock.calls[0][0] as { visibleParents: boolean };
      expect(filter.visibleParents).toBe(true);
    });

    it('inclut les événements staff pour le personnel école', async () => {
      const model = makeModel();
      const service = new AgendaService(
        model as never,
        makeSectionAccess() as never,
        makeUploadService() as never,
      );
      await service.findByEcole(
        ECOLE_ID.toHexString(),
        undefined,
        undefined,
        STAFF,
      );
      const filter = model.find.mock.calls[0][0] as Record<string, unknown>;
      expect(filter.visibleParents).toBeUndefined();
    });

    it('applique le filtre de dates si fourni', async () => {
      const model = makeModel();
      const service = new AgendaService(
        model as never,
        makeSectionAccess() as never,
        makeUploadService() as never,
      );
      await service.findByEcole(
        ECOLE_ID.toHexString(),
        '2026-04-01',
        '2026-04-30',
        STAFF,
      );
      const filter = model.find.mock.calls[0][0] as {
        dateDebut: Record<string, Date>;
      };
      expect(filter.dateDebut.$gte).toBeInstanceOf(Date);
      expect(filter.dateDebut.$lte).toBeInstanceOf(Date);
    });
  });

  describe('findById', () => {
    it('lève NotFoundException si inexistant', async () => {
      const service = makeService();
      await expect(
        service.findById('nonexistent', ECOLE_ID.toHexString(), STAFF),
      ).rejects.toThrow(NotFoundException);
    });

    it("retourne l'événement si existant", async () => {
      const service = makeService({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEv),
        }),
      });
      const result = await service.findById(
        EV_ID.toHexString(),
        ECOLE_ID.toHexString(),
        STAFF,
      );
      expect(result.titre).toBe('Réunion parents');
    });
  });

  describe('create', () => {
    it("crée l'événement avec les bons champs", async () => {
      const model = makeModel();
      const service = new AgendaService(
        model as never,
        makeSectionAccess() as never,
        makeUploadService() as never,
      );
      await service.create(
        {
          ecoleId: ECOLE_ID.toHexString(),
          titre: 'Sortie zoo',
          dateDebut: '2026-05-10T08:00:00Z',
          dateFin: '2026-05-10T16:00:00Z',
          type: TypeEvenement.SORTIE,
        },
        STAFF,
      );
      const arg = model.create.mock.calls[0][0] as {
        titre: string;
        visibleParents: boolean;
      };
      expect(arg.titre).toBe('Sortie zoo');
      expect(arg.visibleParents).toBe(true);
    });
  });

  describe('update', () => {
    it('lève NotFoundException si événement inexistant', async () => {
      const service = makeService();
      await expect(
        service.update('nonexistent', {}, USER_A.toHexString(), false),
      ).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si ni créateur ni directeur', async () => {
      const service = makeService({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEv),
        }),
      });
      await expect(
        service.update(EV_ID.toHexString(), {}, USER_B.toHexString(), false),
      ).rejects.toThrow(ForbiddenException);
    });

    it('autorise le directeur même non-créateur', async () => {
      const updated = { ...baseEv, titre: 'Réunion modifiée' };
      const service = makeService({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEv),
        }),
        findByIdAndUpdate: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(updated),
        }),
      });
      const result = await service.update(
        EV_ID.toHexString(),
        { titre: 'Réunion modifiée' },
        USER_B.toHexString(),
        true,
      );
      expect(result?.titre).toBe('Réunion modifiée');
    });
  });

  describe('uploadCover', () => {
    it('téléverse une couverture agenda et retourne le chemin signé', async () => {
      const uploadService = {
        getSignedUrl: jest
          .fn()
          .mockResolvedValue('https://cdn.test/agenda-cover.webp'),
        uploadFile: jest.fn().mockResolvedValue('agenda/e1/u1/123-cover.webp'),
      };
      const service = new AgendaService(
        makeModel() as never,
        makeSectionAccess() as never,
        uploadService as never,
      );

      const result = await service.uploadCover(ECOLE_ID.toHexString(), STAFF, {
        buffer: Buffer.from('x'),
        mimetype: 'image/webp',
      } as Express.Multer.File);

      expect(uploadService.uploadFile).toHaveBeenCalled();
      expect(result.coverMinioPath).toContain('agenda/');
      expect(result.coverUrl).toBe('https://cdn.test/agenda-cover.webp');
    });
  });

  describe('remove', () => {
    it('lève NotFoundException si événement inexistant', async () => {
      const service = makeService();
      await expect(
        service.remove('nonexistent', USER_A.toHexString(), false),
      ).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si ni créateur ni directeur', async () => {
      const service = makeService({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEv),
        }),
      });
      await expect(
        service.remove(EV_ID.toHexString(), USER_B.toHexString(), false),
      ).rejects.toThrow(ForbiddenException);
    });

    it('supprime si créateur', async () => {
      const model = makeModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEv),
        }),
        findByIdAndDelete: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(baseEv) }),
      });
      const service = new AgendaService(
        model as never,
        makeSectionAccess() as never,
        makeUploadService() as never,
      );
      const result = await service.remove(
        EV_ID.toHexString(),
        USER_A.toHexString(),
        false,
      );
      expect(model.findByIdAndDelete).toHaveBeenCalled();
      expect(result.message).toBe('Événement supprimé');
    });
  });
});
