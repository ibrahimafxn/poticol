import { NotFoundException, BadRequestException } from '@nestjs/common';
import { InscriptionsService } from './inscriptions.service';
import { NiveauSection } from '../sections/section.schema';
import { Types } from 'mongoose';

const ECOLE_ID = new Types.ObjectId();
const ELEVE_ID = new Types.ObjectId();
const SECTION_ID = new Types.ObjectId();

const baseEleve = {
  _id: ELEVE_ID,
  ecoleId: ECOLE_ID,
  prenom: 'Ami',
  nom: 'Koné',
  actif: true,
};
const baseSection = {
  _id: SECTION_ID,
  ecoleId: ECOLE_ID,
  nom: 'PS A',
  niveau: NiveauSection.PS,
  capacite: 25,
  anneeScol: '2025-2026',
  active: true,
};

function makeEleveModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    findById: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    findByIdAndUpdate: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    countDocuments: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(0) }),
    updateMany: jest.fn().mockResolvedValue({ modifiedCount: 0 }),
    ...overrides,
  };
}

function makeSectionModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    findById: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    find: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
    updateMany: jest.fn().mockResolvedValue({ modifiedCount: 0 }),
    ...overrides,
  };
}

describe('InscriptionsService', () => {
  describe('inscrire', () => {
    it('lève NotFoundException si élève inexistant', async () => {
      const sectionModel = makeSectionModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseSection),
        }),
      });
      const service = new InscriptionsService(
        makeEleveModel() as never,
        sectionModel as never,
      );
      await expect(
        service.inscrire({
          eleveId: ELEVE_ID.toHexString(),
          sectionId: SECTION_ID.toHexString(),
          anneeScol: '2025-2026',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('lève NotFoundException si section inexistante', async () => {
      const eleveModel = makeEleveModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEleve),
        }),
      });
      const service = new InscriptionsService(
        eleveModel as never,
        makeSectionModel() as never,
      );
      await expect(
        service.inscrire({
          eleveId: ELEVE_ID.toHexString(),
          sectionId: SECTION_ID.toHexString(),
          anneeScol: '2025-2026',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('lève BadRequestException si annéeScol ne correspond pas', async () => {
      const eleveModel = makeEleveModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEleve),
        }),
      });
      const sectionModel = makeSectionModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseSection),
        }),
      });
      const service = new InscriptionsService(
        eleveModel as never,
        sectionModel as never,
      );
      await expect(
        service.inscrire({
          eleveId: ELEVE_ID.toHexString(),
          sectionId: SECTION_ID.toHexString(),
          anneeScol: '2024-2025',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('lève BadRequestException si section pleine', async () => {
      const eleveModel = makeEleveModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEleve),
        }),
        countDocuments: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(25) }), // capacite = 25
      });
      const sectionModel = makeSectionModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseSection),
        }),
      });
      const service = new InscriptionsService(
        eleveModel as never,
        sectionModel as never,
      );
      await expect(
        service.inscrire({
          eleveId: ELEVE_ID.toHexString(),
          sectionId: SECTION_ID.toHexString(),
          anneeScol: '2025-2026',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it("affecte l'élève à la section", async () => {
      const eleveModel = makeEleveModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEleve),
        }),
        countDocuments: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue(10) }),
      });
      const sectionModel = makeSectionModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseSection),
        }),
      });
      const service = new InscriptionsService(
        eleveModel as never,
        sectionModel as never,
      );
      const result = await service.inscrire({
        eleveId: ELEVE_ID.toHexString(),
        sectionId: SECTION_ID.toHexString(),
        anneeScol: '2025-2026',
      });
      expect(eleveModel.findByIdAndUpdate).toHaveBeenCalled();
      expect(result.message).toContain('PS A');
    });
  });

  describe('changerSection', () => {
    it('lève NotFoundException si élève inexistant', async () => {
      const service = new InscriptionsService(
        makeEleveModel() as never,
        makeSectionModel() as never,
      );
      await expect(
        service.changerSection(
          ELEVE_ID.toHexString(),
          SECTION_ID.toHexString(),
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it("met à jour la section de l'élève", async () => {
      const eleveModel = makeEleveModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseEleve),
        }),
      });
      const sectionModel = makeSectionModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(baseSection),
        }),
      });
      const service = new InscriptionsService(
        eleveModel as never,
        sectionModel as never,
      );
      const result = await service.changerSection(
        ELEVE_ID.toHexString(),
        SECTION_ID.toHexString(),
      );
      expect(eleveModel.findByIdAndUpdate).toHaveBeenCalled();
      expect(result.message).toContain('PS A');
    });
  });

  describe('clotureAnnee', () => {
    it("lève NotFoundException si aucune section pour l'année", async () => {
      const service = new InscriptionsService(
        makeEleveModel() as never,
        makeSectionModel() as never,
      );
      await expect(
        service.clotureAnnee({
          ecoleId: ECOLE_ID.toHexString(),
          anneeScol: '2020-2021',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('désaffecte les élèves et archive les sections', async () => {
      const sections = [baseSection];
      const eleveModel = makeEleveModel({
        updateMany: jest.fn().mockResolvedValue({ modifiedCount: 8 }),
      });
      const sectionModel = makeSectionModel({
        find: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(sections),
        }),
        updateMany: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
      });
      const service = new InscriptionsService(
        eleveModel as never,
        sectionModel as never,
      );
      const result = await service.clotureAnnee({
        ecoleId: ECOLE_ID.toHexString(),
        anneeScol: '2025-2026',
      });
      expect(sectionModel.updateMany).toHaveBeenCalled();
      expect(result.sectionsArchivees).toBe(1);
      expect(result.elevesDesaffectes).toBe(8);
    });
  });
});
