import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PortfolioService } from './portfolio.service';
import { TypeFichier } from './portfolio-item.schema';
import { Types } from 'mongoose';

const ELEVE_ID = new Types.ObjectId().toString();
const ECOLE_ID = new Types.ObjectId().toString();

function makeUpload(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    uploadFile:  jest.fn().mockResolvedValue('portfolio/path.jpg'),
    deletePhoto: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

function makeModel(overrides: Partial<Record<string, jest.Mock>> = {}) {
  return {
    find:             jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue([]) }) }),
    create:           jest.fn().mockResolvedValue({ _id: 'new-id', titre: 'Test' }),
    findById:         jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    findByIdAndDelete: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) }),
    ...overrides,
  };
}

const fakeFile = (mimetype = 'image/jpeg'): Express.Multer.File => ({
  fieldname: 'fichier', originalname: 'test.jpg', encoding: '7bit',
  mimetype, size: 100, buffer: Buffer.from('fake'),
  destination: '', filename: '', path: '', stream: null as never,
});

describe('PortfolioService', () => {
  describe('findByEleve', () => {
    it('retourne les items d\'un élève', async () => {
      const docs = [{ titre: 'Dessin', typeFichier: TypeFichier.IMAGE }];
      const model = makeModel({ find: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(docs) }) }) });
      const service = new PortfolioService(model as never, makeUpload() as never);
      const result = await service.findByEleve(ELEVE_ID);
      expect(result).toHaveLength(1);
    });
  });

  describe('addItem', () => {
    it('rejette les types MIME non autorisés', async () => {
      const service = new PortfolioService(makeModel() as never, makeUpload() as never);
      await expect(service.addItem(
        { eleveId: ELEVE_ID, ecoleId: ECOLE_ID, titre: 'Test', typeFichier: TypeFichier.DOCUMENT },
        fakeFile('application/exe'),
        'user-1',
      )).rejects.toThrow(BadRequestException);
    });

    it('upload et crée l\'item pour un MIME autorisé', async () => {
      const upload = makeUpload();
      const model = makeModel({ create: jest.fn().mockResolvedValue({ _id: 'new', titre: 'Dessin' }) });
      const service = new PortfolioService(model as never, upload as never);
      const result = await service.addItem(
        { eleveId: ELEVE_ID, ecoleId: ECOLE_ID, titre: 'Dessin', typeFichier: TypeFichier.IMAGE },
        fakeFile('image/jpeg'),
        'user-1',
      );
      expect(upload.uploadFile).toHaveBeenCalled();
      expect(result.titre).toBe('Dessin');
    });

    it('accepte les PDF', async () => {
      const service = new PortfolioService(makeModel() as never, makeUpload() as never);
      await expect(service.addItem(
        { eleveId: ELEVE_ID, ecoleId: ECOLE_ID, titre: 'Rapport', typeFichier: TypeFichier.DOCUMENT },
        fakeFile('application/pdf'),
        'user-1',
      )).resolves.toBeDefined();
    });
  });

  describe('deleteItem', () => {
    it('lève NotFoundException si item inexistant', async () => {
      const service = new PortfolioService(makeModel() as never, makeUpload() as never);
      await expect(service.deleteItem('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('supprime le fichier MinIO et l\'item', async () => {
      const upload = makeUpload();
      const doc = { _id: '1', minioPath: 'portfolio/test.jpg' };
      const model = makeModel({
        findById:          jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) }),
        findByIdAndDelete: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) }),
      });
      const service = new PortfolioService(model as never, upload as never);
      const result = await service.deleteItem('1');
      expect(upload.deletePhoto).toHaveBeenCalledWith('portfolio/test.jpg');
      expect(result.message).toBe('Fichier supprimé');
    });

    it('supprime l\'item même si MinIO échoue', async () => {
      const upload = makeUpload({ deletePhoto: jest.fn().mockRejectedValue(new Error('MinIO down')) });
      const doc = { _id: '1', minioPath: 'portfolio/test.jpg' };
      const model = makeModel({
        findById:          jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) }),
        findByIdAndDelete: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(doc) }),
      });
      const service = new PortfolioService(model as never, upload as never);
      await expect(service.deleteItem('1')).resolves.toEqual({ message: 'Fichier supprimé' });
    });
  });
});
