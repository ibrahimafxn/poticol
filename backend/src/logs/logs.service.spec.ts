import { LogsService } from './logs.service';
import { ActionLog } from './journal-acces.schema';
import { Types } from 'mongoose';

const ECOLE_ID = new Types.ObjectId().toString();
const USER_ID = 'user-abc';

function makeModel() {
  const docs: unknown[] = [];
  return {
    create: jest.fn().mockImplementation((doc: unknown) => {
      docs.push(doc);
      return Promise.resolve(doc);
    }),
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
    countDocuments: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue(0) }),
    _docs: docs,
  };
}

describe('LogsService', () => {
  describe('log', () => {
    it('crée un document JournalAcces', async () => {
      const model = makeModel();
      const service = new LogsService(model as never);
      await service.log(ActionLog.ACCESS_SANTE, 'eleve:123', {
        userId: USER_ID,
        ecoleId: ECOLE_ID,
        ipAddress: '127.0.0.1',
        userAgent: 'jest-test',
      });
      expect(model.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: USER_ID,
          action: ActionLog.ACCESS_SANTE,
          ressource: 'eleve:123',
          ipAddress: '127.0.0.1',
          userAgent: 'jest-test',
        }),
      );
    });

    it('stocke null pour ipAddress et userAgent absents', async () => {
      const model = makeModel();
      const service = new LogsService(model as never);
      await service.log(ActionLog.UPDATE_SANTE, 'eleve:456', {
        userId: USER_ID,
        ecoleId: ECOLE_ID,
      });
      expect(model.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ipAddress: null,
          userAgent: null,
        }),
      );
    });
  });

  describe('findByEcole', () => {
    it('retourne items, total, page, limit', async () => {
      const model = makeModel();
      model.countDocuments.mockReturnValue({
        exec: jest.fn().mockResolvedValue(42),
      });
      model.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([{ action: ActionLog.LOGIN }]),
      });
      const service = new LogsService(model as never);
      const result = await service.findByEcole(ECOLE_ID, 1, 50);
      expect(result.total).toBe(42);
      expect(result.items).toHaveLength(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(50);
    });
  });

  describe('findByUser', () => {
    it('filtre par userId', async () => {
      const model = makeModel();
      model.countDocuments.mockReturnValue({
        exec: jest.fn().mockResolvedValue(5),
      });
      const service = new LogsService(model as never);
      await service.findByUser(ECOLE_ID, USER_ID, 1, 20);
      expect(model.countDocuments).toHaveBeenCalledWith(
        expect.objectContaining({ userId: USER_ID }),
      );
    });
  });
});
