import { NotFoundException } from '@nestjs/common';
import { PresencesService } from './presences.service';
import { StatutPresence } from './presence.schema';
import { Types } from 'mongoose';

const ECOLE_ID = new Types.ObjectId().toString();
const ELEVE_ID = new Types.ObjectId().toString();
const USER_ID  = 'user-abc';

function makeModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    find: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue([]) }) }),
    findByIdAndUpdate: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(null) }) }),
    bulkWrite: jest.fn().mockResolvedValue({ upsertedCount: 1, modifiedCount: 0 }),
    aggregate: jest.fn().mockResolvedValue([]),
    ...overrides,
  };
}

describe('PresencesService', () => {
  describe('findByClasseAndDate', () => {
    it('retourne les présences pour une école et une date', async () => {
      const docs = [{ eleveId: ELEVE_ID, statut: StatutPresence.PRESENT }];
      const model = makeModel({
        find: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(docs) }) }),
      });
      const service = new PresencesService(model as never);
      const result = await service.findByClasseAndDate(ECOLE_ID, '2026-03-21');
      expect(result).toHaveLength(1);
      expect(result[0].statut).toBe(StatutPresence.PRESENT);
    });

    it('filtre par sectionId si fourni', async () => {
      const model = makeModel();
      const service = new PresencesService(model as never);
      await service.findByClasseAndDate(ECOLE_ID, '2026-03-21', new Types.ObjectId().toString());
      expect(model.find).toHaveBeenCalledWith(expect.objectContaining({ sectionId: expect.any(Types.ObjectId) }));
    });

    it('n\'inclut pas sectionId dans le filtre si absent', async () => {
      const model = makeModel();
      const service = new PresencesService(model as never);
      await service.findByClasseAndDate(ECOLE_ID, '2026-03-21');
      const filterArg = model.find.mock.calls[0][0] as Record<string, unknown>;
      expect(filterArg.sectionId).toBeUndefined();
    });
  });

  describe('bulkUpsert', () => {
    it('retourne upserted, modified, total', async () => {
      const model = makeModel({
        bulkWrite: jest.fn().mockResolvedValue({ upsertedCount: 2, modifiedCount: 1 }),
      });
      const service = new PresencesService(model as never);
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
      const model = makeModel();
      const service = new PresencesService(model as never);
      await service.bulkUpsert({ ecoleId: ECOLE_ID, date: '2026-03-21', presences: [{ eleveId: ELEVE_ID, statut: StatutPresence.PRESENT }] }, USER_ID);
      const ops = model.bulkWrite.mock.calls[0][0] as Array<{ updateOne: { update: { $set: { saisiPar: string } } } }>;
      expect(ops[0].updateOne.update.$set.saisiPar).toBe(USER_ID);
    });

    it('utilise upsert: true pour créer si inexistant', async () => {
      const model = makeModel();
      const service = new PresencesService(model as never);
      await service.bulkUpsert({ ecoleId: ECOLE_ID, date: '2026-03-21', presences: [{ eleveId: ELEVE_ID, statut: StatutPresence.ABSENT }] }, USER_ID);
      const ops = model.bulkWrite.mock.calls[0][0] as Array<{ updateOne: { upsert: boolean } }>;
      expect(ops[0].updateOne.upsert).toBe(true);
    });
  });

  describe('update', () => {
    it('retourne la présence mise à jour', async () => {
      const updated = { _id: '1', statut: StatutPresence.JUSTIFIE };
      const model = makeModel({
        findByIdAndUpdate: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(updated) }) }),
      });
      const service = new PresencesService(model as never);
      const result = await service.update('1', { statut: StatutPresence.JUSTIFIE });
      expect(result.statut).toBe(StatutPresence.JUSTIFIE);
    });

    it('lève NotFoundException si présence inexistante', async () => {
      const service = new PresencesService(makeModel() as never);
      await expect(service.update('nonexistent', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('getStats', () => {
    it('retourne des zéros si aucune présence', async () => {
      const service = new PresencesService(makeModel() as never);
      const result = await service.getStats(ECOLE_ID, '2026-03-01', '2026-03-31');
      expect(result.present).toBe(0);
      expect(result.absent).toBe(0);
      expect(result.cantine).toBe(0);
      expect(result.total).toBe(0);
    });

    it('agrège correctement les statuts', async () => {
      const model = makeModel({
        aggregate: jest.fn().mockResolvedValue([
          { _id: 'present', count: 15 },
          { _id: 'absent', count: 3 },
          { _id: 'cantine', count: 8 },
        ]),
      });
      const service = new PresencesService(model as never);
      const result = await service.getStats(ECOLE_ID, '2026-03-01', '2026-03-31');
      expect(result.present).toBe(15);
      expect(result.absent).toBe(3);
      expect(result.cantine).toBe(8);
      expect(result.total).toBe(26);
    });
  });
});
