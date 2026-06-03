import { PurgeService } from './purge.service';
import { Types } from 'mongoose';

const ECOLE_ID = new Types.ObjectId();
const ELEVE_ID = new Types.ObjectId();

function makeDeleteMany(count = 0) {
  return jest.fn().mockResolvedValue({ deletedCount: count });
}

function makePresenceModel(count = 0) {
  return { deleteMany: makeDeleteMany(count) };
}

function makeEleveModel(eleves: unknown[] = []) {
  return {
    find: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(eleves),
    }),
    findByIdAndUpdate: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
  };
}

function makePortfolioModel(items: unknown[] = []) {
  return {
    find: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(items),
    }),
    deleteMany: makeDeleteMany(),
  };
}

function makeSimple() {
  return { deleteMany: makeDeleteMany() };
}

function makeJournal() {
  return { create: jest.fn().mockResolvedValue(undefined) };
}

function makeUpload() {
  return { deletePhoto: jest.fn().mockResolvedValue(undefined) };
}

function makeAnimations() {
  return {};
}

function makeService(
  overrides: { presenceCount?: number; eleves?: unknown[] } = {},
) {
  return new PurgeService(
    makeEleveModel(overrides.eleves ?? []) as never,
    makePresenceModel(overrides.presenceCount ?? 0) as never,
    makePortfolioModel() as never,
    makeSimple() as never,
    makeJournal() as never,
    makeUpload() as never,
    makeAnimations() as never,
  );
}

describe('PurgeService', () => {
  describe('runPurgePresencesManuel', () => {
    it('retourne 0 si aucune présence ancienne', async () => {
      const service = makeService({ presenceCount: 0 });
      const result = await service.runPurgePresencesManuel(new Date());
      expect(result.deleted).toBe(0);
    });

    it('retourne le nombre de présences supprimées', async () => {
      const service = makeService({ presenceCount: 42 });
      const result = await service.runPurgePresencesManuel(new Date());
      expect(result.deleted).toBe(42);
    });
  });

  describe('purgeOldPresences', () => {
    it('appelle deleteMany avec une date de coupure à 2 ans', async () => {
      const presenceModel = makePresenceModel(5);
      const service = new PurgeService(
        makeEleveModel() as never,
        presenceModel as never,
        makePortfolioModel() as never,
        makeSimple() as never,
        makeJournal() as never,
        makeUpload() as never,
        makeAnimations() as never,
      );
      await service.purgeOldPresences();
      const arg = presenceModel.deleteMany.mock.calls[0][0] as {
        date: { $lt: Date };
      };
      const cutoff = arg.date.$lt;
      const twoYearsAgo = new Date();
      twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
      // La date de coupure doit être proche de il y a 2 ans (±60s)
      expect(Math.abs(cutoff.getTime() - twoYearsAgo.getTime())).toBeLessThan(
        60_000,
      );
    });
  });

  describe('purgeArchivedEleves', () => {
    it("ne fait rien s'il n'y a pas d'élèves archivés anciens", async () => {
      const eleveModel = makeEleveModel([]);
      const journal = makeJournal();
      const service = new PurgeService(
        eleveModel as never,
        makePresenceModel() as never,
        makePortfolioModel() as never,
        makeSimple() as never,
        journal as never,
        makeUpload() as never,
        makeAnimations() as never,
      );
      await service.purgeArchivedEleves();
      expect(journal.create).not.toHaveBeenCalled();
    });

    it('anonymise et trace chaque élève archivé ancien', async () => {
      const archivedEleve = {
        _id: ELEVE_ID,
        ecoleId: ECOLE_ID,
        prenom: 'Ancien',
        nom: 'Dossier',
        actif: false,
        updatedAt: new Date('2018-01-01'),
      };
      const eleveModel = makeEleveModel([archivedEleve]);
      const journalModel = makeJournal();
      const presenceModel = makePresenceModel();
      const acquisModel = makeSimple();
      const portfolioModel = makePortfolioModel();

      const service = new PurgeService(
        eleveModel as never,
        presenceModel as never,
        portfolioModel as never,
        acquisModel as never,
        journalModel as never,
        makeUpload() as never,
        makeAnimations() as never,
      );

      await service.purgeArchivedEleves();

      expect(eleveModel.findByIdAndUpdate).toHaveBeenCalledWith(
        ELEVE_ID,
        expect.objectContaining({ prenom: 'ARCHIVÉ', nom: 'ARCHIVÉ' }),
      );
      expect(journalModel.create).toHaveBeenCalledTimes(1);
      const logArg = journalModel.create.mock.calls[0][0] as {
        ressource: string;
      };
      expect(logArg.ressource).toContain('purge-annuelle');
    });
  });

  describe('purgeOldAcquis', () => {
    it('appelle deleteMany avec un filtre sur la période', async () => {
      const acquisModel = makeSimple();
      const service = new PurgeService(
        makeEleveModel() as never,
        makePresenceModel() as never,
        makePortfolioModel() as never,
        acquisModel as never,
        makeJournal() as never,
        makeUpload() as never,
        makeAnimations() as never,
      );
      await service.purgeOldAcquis();
      expect(acquisModel.deleteMany).toHaveBeenCalled();
      const arg = acquisModel.deleteMany.mock.calls[0][0] as {
        periode: { $regex: RegExp };
      };
      expect(arg.periode.$regex).toBeInstanceOf(RegExp);
    });
  });
});
