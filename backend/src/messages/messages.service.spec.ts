import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CryptoService } from '../crypto/crypto.service';
import { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';

const VALID_KEY = 'a'.repeat(64);
const ECOLE_ID = new Types.ObjectId();
const USER_A   = new Types.ObjectId(); // expéditeur
const USER_B   = new Types.ObjectId(); // destinataire
const OTHER    = new Types.ObjectId(); // tiers

function makeCrypto(): CryptoService {
  const cfg = { getOrThrow: jest.fn().mockReturnValue(VALID_KEY) } as unknown as ConfigService;
  return new CryptoService(cfg);
}

function makeMsg(overrides: Record<string, unknown> = {}) {
  return {
    _id: new Types.ObjectId(),
    ecoleId: ECOLE_ID,
    expediteurId: USER_A,
    destinataireId: USER_B,
    sujet: 'Test',
    corps: makeCrypto().encrypt('Bonjour'),
    lu: false,
    expireAt: new Date(Date.now() + 86_400_000),
    ...overrides,
  };
}

function makeUserModel() {
  return {
    findById: jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue(null) }),
    find:     jest.fn().mockReturnValue({ select: jest.fn().mockReturnThis(), lean: jest.fn().mockReturnThis(), exec: jest.fn().mockResolvedValue([]) }),
  };
}

function makeEleveModel() {
  return {
    find: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
  };
}

function makeSectionModel() {
  return {
    find: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
  };
}

function makeGateway() {
  return { notifyNewMessage: jest.fn(), notifyMessageRead: jest.fn() };
}

function makeNotifService() {
  return { create: jest.fn().mockResolvedValue(undefined) };
}

function makeModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  const msg = makeMsg();
  return {
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    }),
    findById: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(null),
    }),
    findByIdAndDelete: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    countDocuments: jest.fn().mockResolvedValue(0),
    create: jest.fn().mockResolvedValue({
      ...msg,
      toObject: () => msg,
    }),
    ...overrides,
  };
}

function makeService(model = makeModel(), crypto = makeCrypto()) {
  return new MessagesService(
    model as never,
    makeUserModel() as never,
    makeEleveModel() as never,
    makeSectionModel() as never,
    crypto,
    makeGateway() as never,
    makeNotifService() as never,
  );
}

describe('MessagesService', () => {
  describe('findInbox', () => {
    it('retourne une page vide', async () => {
      const service = makeService();
      const result = await service.findInbox(ECOLE_ID.toHexString(), USER_B.toHexString());
      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('déchiffre le corps des messages', async () => {
      const crypto = makeCrypto();
      const msg = { ...makeMsg(), corps: crypto.encrypt('Contenu secret') };
      const model = makeModel({
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnThis(),
          skip: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue([msg]),
        }),
        countDocuments: jest.fn().mockResolvedValue(1),
      });
      const service = makeService(model, crypto);
      const result = await service.findInbox(ECOLE_ID.toHexString(), USER_B.toHexString());
      expect(result.items[0].corps).toBe('Contenu secret');
    });
  });

  describe('findSent', () => {
    it('retourne les messages envoyés', async () => {
      const service = makeService();
      const result = await service.findSent(ECOLE_ID.toHexString(), USER_A.toHexString());
      expect(Array.isArray(result.items)).toBe(true);
    });
  });

  describe('findById', () => {
    it('lève NotFoundException si message inexistant', async () => {
      const service = makeService();
      await expect(service.findById('nonexistent', USER_A.toHexString())).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si ni expéditeur ni destinataire', async () => {
      const msg = makeMsg();
      const model = makeModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(msg),
        }),
      });
      const service = makeService(model);
      await expect(service.findById(msg._id.toHexString(), OTHER.toHexString())).rejects.toThrow(ForbiddenException);
    });

    it('retourne le message déchiffré pour le destinataire', async () => {
      const crypto = makeCrypto();
      const msg = { ...makeMsg(), corps: crypto.encrypt('Message confidentiel') };
      const model = makeModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(msg),
        }),
      });
      const service = makeService(model, crypto);
      const result = await service.findById(msg._id.toHexString(), USER_B.toHexString());
      expect(result.corps).toBe('Message confidentiel');
    });
  });

  describe('send', () => {
    it('chiffre le corps et crée le message', async () => {
      const model = makeModel();
      const crypto = makeCrypto();
      const service = makeService(model, crypto);
      const result = await service.send({
        ecoleId: ECOLE_ID.toHexString(),
        destinataireId: USER_B.toHexString(),
        sujet: 'Réunion',
        corps: 'Bonjour, réunion vendredi.',
      }, USER_A.toHexString());
      expect(model.create).toHaveBeenCalled();
      const createArg = model.create.mock.calls[0][0] as { corps: string };
      // Le corps persisté doit être chiffré (≠ plaintext)
      expect(createArg.corps).not.toBe('Bonjour, réunion vendredi.');
      // Le résultat renvoyé doit être déchiffré
      expect(result.corps).toBe('Bonjour');
    });
  });

  describe('markAsRead', () => {
    it('lève NotFoundException si message inexistant', async () => {
      const service = makeService();
      await expect(service.markAsRead('nonexistent', USER_B.toHexString())).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si pas le destinataire', async () => {
      const msg = {
        ...makeMsg(),
        save: jest.fn(),
      };
      const model = makeModel({
        findById: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(msg) }),
      });
      const service = makeService(model);
      await expect(service.markAsRead(msg._id.toHexString(), OTHER.toHexString())).rejects.toThrow(ForbiddenException);
    });

    it('marque le message comme lu', async () => {
      const msg = {
        ...makeMsg(),
        lu: false,
        save: jest.fn().mockResolvedValue(undefined),
      };
      const model = makeModel({
        findById: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(msg) }),
      });
      const service = makeService(model);
      await service.markAsRead(msg._id.toHexString(), USER_B.toHexString());
      expect(msg.lu).toBe(true);
      expect(msg.save).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('lève NotFoundException si message inexistant', async () => {
      const service = makeService();
      await expect(service.delete('nonexistent', USER_A.toHexString())).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si tiers', async () => {
      const msg = makeMsg();
      const model = makeModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(msg),
        }),
      });
      const service = makeService(model);
      await expect(service.delete(msg._id.toHexString(), OTHER.toHexString())).rejects.toThrow(ForbiddenException);
    });

    it('supprime le message pour l\'expéditeur', async () => {
      const msg = makeMsg();
      const model = makeModel({
        findById: jest.fn().mockReturnValue({
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn().mockResolvedValue(msg),
        }),
        findByIdAndDelete: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(msg) }),
      });
      const service = makeService(model);
      const result = await service.delete(msg._id.toHexString(), USER_A.toHexString());
      expect(model.findByIdAndDelete).toHaveBeenCalled();
      expect(result.message).toBe('Message supprimé');
    });
  });

  describe('countUnread', () => {
    it('retourne le nombre de messages non lus', async () => {
      const model = makeModel({ countDocuments: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(3) }) });
      const service = makeService(model);
      const result = await service.countUnread(ECOLE_ID.toHexString(), USER_B.toHexString());
      expect(result.nonLus).toBe(3);
    });
  });
});
