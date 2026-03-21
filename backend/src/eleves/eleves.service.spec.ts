import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { ElevesService } from './eleves.service';
import { Eleve } from './eleve.schema';
import { UploadService } from '../upload/upload.service';
import { Role } from '../common/enums/roles.enum';

const mockEleveId = new Types.ObjectId().toString();
const mockEcoleId = new Types.ObjectId().toString();
const mockUserId = new Types.ObjectId().toString();

const mockEleve = {
  _id: mockEleveId,
  ecoleId: new Types.ObjectId(mockEcoleId),
  prenom: 'Aminata',
  nom: 'Diallo',
  dateNaissance: new Date('2021-01-01'),
  actif: true,
  parentIds: [],
  photoMinioPath: null,
};

const mockEleveModel = {
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  save: jest.fn(),
};

const mockUploadService = {
  getSignedUrl: jest.fn().mockResolvedValue('https://minio/signed-url'),
};

describe('ElevesService', () => {
  let service: ElevesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ElevesService,
        { provide: getModelToken(Eleve.name), useValue: mockEleveModel },
        { provide: UploadService, useValue: mockUploadService },
      ],
    }).compile();

    service = module.get<ElevesService>(ElevesService);
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('retourne tous les élèves actifs pour DIRECTEUR', async () => {
      mockEleveModel.find.mockReturnValue({ lean: () => ({ exec: () => [mockEleve] }) });
      const result = await service.findAll(
        { userId: mockUserId, roles: [Role.DIRECTEUR] },
        mockEcoleId,
      );
      expect(result).toHaveLength(1);
      expect(result[0].prenom).toBe('Aminata');
    });

    it('retourne l\'URL signée quand un élève a une photo', async () => {
      const eleveWithPhoto = { ...mockEleve, photoMinioPath: 'ecole/eleve/photo.jpg' };
      mockEleveModel.find.mockReturnValue({ lean: () => ({ exec: () => [eleveWithPhoto] }) });
      const result = await service.findAll(
        { userId: mockUserId, roles: [Role.DIRECTEUR] },
        mockEcoleId,
      );
      expect(result[0].photoUrl).toBe('https://minio/signed-url');
    });

    it('filtre par parentIds pour PARENT', async () => {
      mockEleveModel.find.mockReturnValue({ lean: () => ({ exec: () => [] }) });
      await service.findAll({ userId: mockUserId, roles: [Role.PARENT] }, mockEcoleId);
      expect(mockEleveModel.find).toHaveBeenCalledWith(
        expect.objectContaining({ parentIds: expect.any(Types.ObjectId) }),
      );
    });
  });

  describe('findOne', () => {
    it('retourne un élève pour DIRECTEUR', async () => {
      mockEleveModel.findById.mockReturnValue({ lean: () => ({ exec: () => mockEleve }) });
      const result = await service.findOne(mockEleveId, {
        userId: mockUserId,
        roles: [Role.DIRECTEUR],
      });
      expect(result.prenom).toBe('Aminata');
    });

    it('lève NotFoundException si élève inexistant', async () => {
      mockEleveModel.findById.mockReturnValue({ lean: () => ({ exec: () => null }) });
      await expect(
        service.findOne(mockEleveId, { userId: mockUserId, roles: [Role.DIRECTEUR] }),
      ).rejects.toThrow(NotFoundException);
    });

    it('lève ForbiddenException si PARENT accède à un enfant non lié', async () => {
      const otherParentId = new Types.ObjectId().toString();
      mockEleveModel.findById.mockReturnValue({
        lean: () => ({
          exec: () => ({ ...mockEleve, parentIds: [new Types.ObjectId(otherParentId)] }),
        }),
      });
      await expect(
        service.findOne(mockEleveId, { userId: mockUserId, roles: [Role.PARENT] }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('create', () => {
    const setupModelConstructor = (service: ElevesService, saveResult: unknown) => {
      const mockDocInstance = { save: jest.fn().mockResolvedValue(saveResult) };
      const ModelConstructor = jest.fn().mockImplementation(() => mockDocInstance);
      Object.assign(ModelConstructor, mockEleveModel);
      (service as unknown as { eleveModel: unknown }).eleveModel = ModelConstructor;
    };

    it('crée un élève sans sectionId', async () => {
      const saveResult = { _id: 'new-id', prenom: 'Fatoumata' };
      setupModelConstructor(service, saveResult);
      const dto = { ecoleId: new Types.ObjectId().toString(), prenom: 'Fatoumata', nom: 'Keita', dateNaissance: '2021-01-01' };
      const result = await service.create(dto);
      expect(result.prenom).toBe('Fatoumata');
    });

    it('crée un élève avec sectionId', async () => {
      const sectionId = new Types.ObjectId().toString();
      const saveResult = { _id: 'new-id', prenom: 'Ibrahima', sectionId };
      setupModelConstructor(service, saveResult);
      const dto = { ecoleId: new Types.ObjectId().toString(), prenom: 'Ibrahima', nom: 'Coulibaly', dateNaissance: '2021-01-01', sectionId };
      const result = await service.create(dto);
      expect(result.prenom).toBe('Ibrahima');
    });
  });

  describe('update', () => {
    it('retourne l\'élève mis à jour', async () => {
      const updated = { ...mockEleve, prenom: 'Nouveau' };
      mockEleveModel.findByIdAndUpdate.mockReturnValue({ lean: () => ({ exec: () => updated }) });
      const result = await service.update(mockEleveId, { prenom: 'Nouveau' });
      expect(result.prenom).toBe('Nouveau');
    });

    it('lève NotFoundException si élève inexistant', async () => {
      mockEleveModel.findByIdAndUpdate.mockReturnValue({ lean: () => ({ exec: () => null }) });
      await expect(service.update(mockEleveId, {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('archive', () => {
    it('archive l\'élève (actif = false)', async () => {
      const archived = { ...mockEleve, actif: false };
      mockEleveModel.findByIdAndUpdate.mockReturnValue({
        lean: () => ({ exec: () => archived }),
      });
      const result = await service.archive(mockEleveId);
      expect(result.actif).toBe(false);
    });

    it('lève NotFoundException si élève inexistant', async () => {
      mockEleveModel.findByIdAndUpdate.mockReturnValue({
        lean: () => ({ exec: () => null }),
      });
      await expect(service.archive(mockEleveId)).rejects.toThrow(NotFoundException);
    });
  });
});
