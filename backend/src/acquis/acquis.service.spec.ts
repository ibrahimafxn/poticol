import { AcquisService } from './acquis.service';
import { NiveauMaitrise } from './acquis.schema';
import { Types } from 'mongoose';

const ELEVE_ID = new Types.ObjectId().toString();
const ECOLE_ID = new Types.ObjectId().toString();
const USER = { userId: 'user-1', roles: ['DIRECTEUR'] };

function makeModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
    findOneAndUpdate: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    ...overrides,
  };
}

function makeEleveModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    findById: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue({
        _id: ELEVE_ID,
        ecoleId: new Types.ObjectId(ECOLE_ID),
        parentIds: [],
      }),
    }),
    findOne: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    ...overrides,
  };
}

function makeNotifService() {
  return { create: jest.fn().mockResolvedValue(undefined) };
}

function makeSectionAccess() {
  return { getSectionIdsForUser: jest.fn().mockResolvedValue(null) };
}

describe('AcquisService', () => {
  describe('findByEleve', () => {
    it("retourne les acquis d'un élève", async () => {
      const docs = [
        { competence: 'Lire les lettres', niveau: NiveauMaitrise.ACQUIS },
      ];
      const model = makeModel({
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(docs),
        }),
      });
      const service = new AcquisService(
        model as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      const result = await service.findByEleve(ELEVE_ID, ECOLE_ID, USER);
      expect(result).toHaveLength(1);
    });

    it('filtre par periode si fournie', async () => {
      const model = makeModel();
      const service = new AcquisService(
        model as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      await service.findByEleve(ELEVE_ID, ECOLE_ID, USER, '2026-S1');
      const filter = model.find.mock.calls[0][0] as Record<string, unknown>;
      expect(filter.periode).toBe('2026-S1');
      expect(filter.ecoleId?.toString()).toBe(ECOLE_ID);
    });
  });

  describe('upsert', () => {
    it('crée ou met à jour un acquis', async () => {
      const updated = {
        competence: "Compter jusqu'à 10",
        niveau: NiveauMaitrise.EN_COURS,
      };
      const model = makeModel({
        findOneAndUpdate: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(updated),
        }),
      });
      const service = new AcquisService(
        model as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      const result = await service.upsert(
        {
          ecoleId: ECOLE_ID,
          eleveId: ELEVE_ID,
          competence: "Compter jusqu'à 10",
          niveau: NiveauMaitrise.EN_COURS,
          periode: '2026-S1',
        },
        USER,
      );
      expect(result?.niveau).toBe(NiveauMaitrise.EN_COURS);
    });

    it('passe saisiPar dans le $set', async () => {
      const model = makeModel();
      const service = new AcquisService(
        model as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      await service.upsert(
        {
          ecoleId: ECOLE_ID,
          eleveId: ELEVE_ID,
          competence: 'test',
          niveau: NiveauMaitrise.ACQUIS,
          periode: '2026-S1',
        },
        { userId: 'user-xyz', roles: ['DIRECTEUR'] },
      );
      const updateArg = model.findOneAndUpdate.mock.calls[0][1] as {
        $set: { saisiPar: string };
      };
      expect(updateArg.$set.saisiPar).toBe('user-xyz');
    });
  });

  describe('getSynthese', () => {
    it("retourne zéros si pas d'acquis", async () => {
      const service = new AcquisService(
        makeModel() as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      const result = await service.getSynthese(
        ELEVE_ID,
        '2026-S1',
        ECOLE_ID,
        USER,
      );
      expect(result.total).toBe(0);
      expect(result.parDomaine).toEqual({});
    });

    it("calcule le taux d'acquis par domaine", async () => {
      const items = [
        { domaine: 'Langage', niveau: NiveauMaitrise.ACQUIS },
        { domaine: 'Langage', niveau: NiveauMaitrise.EN_COURS },
        { domaine: 'Maths', niveau: NiveauMaitrise.ACQUIS },
      ];
      const model = makeModel({
        find: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(items),
        }),
      });
      const service = new AcquisService(
        model as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      const result = await service.getSynthese(
        ELEVE_ID,
        '2026-S1',
        ECOLE_ID,
        USER,
      );
      expect(result.total).toBe(3);
      expect(result.parDomaine['Langage'].acquis).toBe(1);
      expect(result.parDomaine['Langage'].total).toBe(2);
      expect(result.parDomaine['Maths'].acquis).toBe(1);
    });

    it('groupe dans "Général" si domaine absent', async () => {
      const items = [{ domaine: null, niveau: NiveauMaitrise.ACQUIS }];
      const model = makeModel({
        find: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(items),
        }),
      });
      const service = new AcquisService(
        model as never,
        makeEleveModel() as never,
        makeNotifService() as never,
        makeSectionAccess() as never,
      );
      const result = await service.getSynthese(
        ELEVE_ID,
        '2026-S1',
        ECOLE_ID,
        USER,
      );
      expect(result.parDomaine['Général']).toBeDefined();
    });
  });
});
