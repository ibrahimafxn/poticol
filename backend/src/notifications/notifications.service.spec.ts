import { NotificationsService } from './notifications.service';
import { TypeNotification } from './notification.schema';
import { Types } from 'mongoose';

const ECOLE_ID = new Types.ObjectId();
const USER_ID  = new Types.ObjectId();

function makeFcm() {
  return { send: jest.fn().mockResolvedValue(undefined) };
}

function makeModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
    findOne: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue({ _id: new Types.ObjectId() }) }),
    findByIdAndUpdate: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    countDocuments: jest.fn().mockResolvedValue(0),
    updateMany: jest.fn().mockResolvedValue({ modifiedCount: 0 }),
    create: jest.fn().mockResolvedValue({ _id: new Types.ObjectId(), type: TypeNotification.NOUVEAU_MESSAGE }),
    ...overrides,
  };
}

const baseDto = {
  ecoleId:        ECOLE_ID.toHexString(),
  destinataireId: USER_ID.toHexString(),
  type:           TypeNotification.NOUVEAU_MESSAGE,
  titre:          'Nouveau message',
  corps:          'Vous avez reçu un message.',
};

describe('NotificationsService', () => {
  describe('create', () => {
    it('crée une notification avec TTL', async () => {
      const model = makeModel();
      const service = new NotificationsService(model as never, makeFcm() as never);
      await service.create(baseDto);
      const arg = model.create.mock.calls[0][0] as { expireAt: Date; lue: boolean };
      expect(arg.lue).toBe(false);
      expect(arg.expireAt.getTime()).toBeGreaterThan(Date.now());
    });

    it('accepte une ressourceId optionnelle', async () => {
      const model = makeModel();
      const service = new NotificationsService(model as never, makeFcm() as never);
      const ressourceId = new Types.ObjectId().toHexString();
      await service.create({ ...baseDto, ressourceId });
      const arg = model.create.mock.calls[0][0] as { ressourceId: Types.ObjectId };
      expect(arg.ressourceId.toHexString()).toBe(ressourceId);
    });
  });

  describe('findByUser', () => {
    it('retourne une page vide si aucune notification', async () => {
      const service = new NotificationsService(makeModel() as never, makeFcm() as never);
      const result = await service.findByUser(ECOLE_ID.toHexString(), USER_ID.toHexString());
      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('retourne les notifications avec pagination', async () => {
      const notifs = [{ type: TypeNotification.ABSENCE_ENREGISTREE, lue: false }];
      const model = makeModel({
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnThis(),
          skip: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(notifs),
        }),
        countDocuments: jest.fn().mockResolvedValue(1),
      });
      const service = new NotificationsService(model as never, makeFcm() as never);
      const result = await service.findByUser(ECOLE_ID.toHexString(), USER_ID.toHexString());
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('countUnread', () => {
    it('retourne le nombre de non-lues', async () => {
      const model = makeModel({ countDocuments: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(5) }) });
      const service = new NotificationsService(model as never, makeFcm() as never);
      const result = await service.countUnread(ECOLE_ID.toHexString(), USER_ID.toHexString());
      expect(result.nonLues).toBe(5);
    });
  });

  describe('markAsRead', () => {
    it('appelle findByIdAndUpdate', async () => {
      const model = makeModel();
      const service = new NotificationsService(model as never, makeFcm() as never);
      const result = await service.markAsRead(new Types.ObjectId().toHexString(), USER_ID.toHexString());
      expect(model.findByIdAndUpdate).toHaveBeenCalled();
      expect(result.message).toBeDefined();
    });
  });

  describe('markAllAsRead', () => {
    it('met à jour toutes les non-lues', async () => {
      const model = makeModel({ updateMany: jest.fn().mockResolvedValue({ modifiedCount: 7 }) });
      const service = new NotificationsService(model as never, makeFcm() as never);
      const result = await service.markAllAsRead(ECOLE_ID.toHexString(), USER_ID.toHexString());
      expect(result.updated).toBe(7);
    });
  });
});
