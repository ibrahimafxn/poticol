import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { PresencesService } from './presences.service';
import { StatutPresence } from './presence.schema';
import { Types } from 'mongoose';
import { Role } from '../common/enums/roles.enum';

const ECOLE_ID = new Types.ObjectId().toString();
const ELEVE_ID = new Types.ObjectId().toString();
const USER_ID  = new Types.ObjectId().toString();

function makePresenceModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    find: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue([]) }) }),
    findById: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue(null) }),
    findByIdAndUpdate: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(null) }) }),
    bulkWrite: jest.fn().mockResolvedValue({ upsertedCount: 1, modifiedCount: 0 }),
    aggregate: jest.fn().mockResolvedValue([]),
    ...overrides,
  };
}

function makeUserModel() {
  return {
    find: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue([]) }),
  };
}

function makeEleveModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    findById: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue(null) }),
    find: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue([]) }),
    ...overrides,
  };
}

function makeSectionAccess(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    resolveAllowed:        jest.fn().mockResolvedValue(undefined),
    getSectionIdsForUser:  jest.fn().mockResolvedValue(null), // null = pas de restriction
    ...overrides,
  };
}

function makeService(
  presenceOverrides: Partial<Record<string, jest.Mock>> = {},
  eleveOverrides:   Partial<Record<string, jest.Mock>> = {},
  sectionOverrides: Partial<Record<string, jest.Mock>> = {},
) {
  return new PresencesService(
    makePresenceModel(presenceOverrides) as never,
    makeUserModel()                     as never,
    makeEleveModel(eleveOverrides)      as never,
    makeSectionAccess(sectionOverrides) as never,
  );
}

describe('PresencesService', () => {
  describe('findByClasseAndDate', () => {
    it('retourne les présences pour une école et une date', async () => {
      const docs = [{ eleveId: ELEVE_ID, statut: StatutPresence.PRESENT, saisiPar: USER_ID }];
      const service = makeService({
        find: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(docs) }) }),
      });
      const result = await service.findByClasseAndDate(ECOLE_ID, '2026-03-21', USER_ID, [Role.DIRECTEUR]);
      expect(result).toHaveLength(1);
      expect(result[0].statut).toBe(StatutPresence.PRESENT);
    });

    it('passe sectionId au filtre si fourni et résolu', async () => {
      const sectionId = new Types.ObjectId().toString();
      const presenceModel = makePresenceModel();
      const sectionAccess = makeSectionAccess({ resolveAllowed: jest.fn().mockResolvedValue(sectionId) });
      const service = new PresencesService(presenceModel as never, makeUserModel() as never, makeEleveModel() as never, sectionAccess as never);
      await service.findByClasseAndDate(ECOLE_ID, '2026-03-21', USER_ID, [Role.DIRECTEUR], sectionId);
      expect(presenceModel.find).toHaveBeenCalled();
    });

    it('n\'inclut pas sectionId dans le filtre si absent et non résolu', async () => {
      const presenceModel = makePresenceModel();
      const service = new PresencesService(presenceModel as never, makeUserModel() as never, makeEleveModel() as never, makeSectionAccess() as never);
      await service.findByClasseAndDate(ECOLE_ID, '2026-03-21', USER_ID, [Role.DIRECTEUR]);
      const filterArg = presenceModel.find.mock.calls[0][0] as Record<string, unknown>;
      expect(filterArg.sectionId).toBeUndefined();
    });
  });

  describe('bulkUpsert', () => {
    it('retourne upserted, modified, total', async () => {
      const service = makeService({
        bulkWrite: jest.fn().mockResolvedValue({ upsertedCount: 2, modifiedCount: 1 }),
      });
      const result = await service.bulkUpsert({
        ecoleId: ECOLE_ID,
        date: '2026-03-21',
        presences: [
          { eleveId: ELEVE_ID, statut: StatutPresence.PRESENT },
          { eleveId: new Types.ObjectId().toString(), statut: StatutPresence.ABSENT },
          { eleveId: new Types.ObjectId().toString(), statut: StatutPresence.CANTINE },
        ],
      }, USER_ID);
      expect(result.upserted).toBe(2);
      expect(result.modified).toBe(1);
      expect(result.total).toBe(3);
    });

    it('passe saisiPar dans chaque opération', async () => {
      const presenceModel = makePresenceModel();
      const service = new PresencesService(presenceModel as never, makeUserModel() as never, makeEleveModel() as never, makeSectionAccess() as never);
      await service.bulkUpsert(
        { ecoleId: ECOLE_ID, date: '2026-03-21', presences: [{ eleveId: ELEVE_ID, statut: StatutPresence.PRESENT }] },
        USER_ID,
      );
      const ops = presenceModel.bulkWrite.mock.calls[0][0] as Array<{ updateOne: { update: { $set: { saisiPar: string } } } }>;
      expect(ops[0].updateOne.update.$set.saisiPar).toBe(USER_ID);
    });

    it('utilise upsert: true pour créer si inexistant', async () => {
      const presenceModel = makePresenceModel();
      const service = new PresencesService(presenceModel as never, makeUserModel() as never, makeEleveModel() as never, makeSectionAccess() as never);
      await service.bulkUpsert(
        { ecoleId: ECOLE_ID, date: '2026-03-21', presences: [{ eleveId: ELEVE_ID, statut: StatutPresence.ABSENT }] },
        USER_ID,
      );
      const ops = presenceModel.bulkWrite.mock.calls[0][0] as Array<{ updateOne: { upsert: boolean } }>;
      expect(ops[0].updateOne.upsert).toBe(true);
    });
  });

  describe('update', () => {
    it('retourne la présence mise à jour', async () => {
      const existingDoc = { _id: '1', ecoleId: { toString: () => ECOLE_ID }, statut: StatutPresence.PRESENT };
      const updated     = { _id: '1', statut: StatutPresence.JUSTIFIE };
      const service = makeService({
        findById:         jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue(existingDoc) }),
        findByIdAndUpdate: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(updated) }) }),
      });
      const result = await service.update('1', { statut: StatutPresence.JUSTIFIE }, ECOLE_ID);
      expect(result.statut).toBe(StatutPresence.JUSTIFIE);
    });

    it('lève NotFoundException si présence inexistante', async () => {
      const service = makeService();
      await expect(service.update('nonexistent', {}, ECOLE_ID)).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si ecoleId ne correspond pas', async () => {
      const otherEcole = new Types.ObjectId().toString();
      const existingDoc = { _id: '1', ecoleId: { toString: () => otherEcole } };
      const service = makeService({
        findById: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue(existingDoc) }),
      });
      await expect(service.update('1', {}, ECOLE_ID)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getStats', () => {
    it('retourne des zéros si aucune présence', async () => {
      const service = makeService();
      const result = await service.getStats(ECOLE_ID, '2026-03-01', '2026-03-31');
      expect(result.present).toBe(0);
      expect(result.absent).toBe(0);
      expect(result.cantine).toBe(0);
      expect(result.total).toBe(0);
    });

    it('agrège correctement les statuts', async () => {
      const service = makeService({
        aggregate: jest.fn().mockResolvedValue([
          { _id: 'present', count: 15 },
          { _id: 'absent',  count: 3  },
          { _id: 'cantine', count: 8  },
        ]),
      });
      const result = await service.getStats(ECOLE_ID, '2026-03-01', '2026-03-31');
      expect(result.present).toBe(15);
      expect(result.absent).toBe(3);
      expect(result.cantine).toBe(8);
      expect(result.total).toBe(26);
    });
  });
});
