import { Test, TestingModule } from '@nestjs/testing';
import { UploadController, photoFileFilter } from './upload.controller';
import { UploadService } from './upload.service';
import { ElevesService } from '../eleves/eleves.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { getModelToken } from '@nestjs/mongoose';
import { Eleve } from '../eleves/eleve.schema';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';

const mockUploadService = {
  uploadPhoto: jest.fn(),
  getSignedUrl: jest.fn(),
};

const mockElevesService = {};

const mockEcoleId = new Types.ObjectId().toString();
const mockEleveDoc = {
  _id: new Types.ObjectId().toString(),
  ecoleId: new Types.ObjectId(mockEcoleId),
  prenom: 'Test',
};

const mockEleveModel = {
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};

describe('UploadController', () => {
  let controller: UploadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UploadController],
      providers: [
        { provide: UploadService, useValue: mockUploadService },
        { provide: ElevesService, useValue: mockElevesService },
        { provide: getModelToken(Eleve.name), useValue: mockEleveModel },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UploadController>(UploadController);
    jest.clearAllMocks();
  });

  describe('photoFileFilter', () => {
    it('accepte les images JPEG, PNG, WebP', () => {
      const cb = jest.fn();
      ['image/jpeg', 'image/png', 'image/webp'].forEach((mimetype) => {
        photoFileFilter(null, { mimetype }, cb);
        expect(cb).toHaveBeenLastCalledWith(null, true);
      });
    });

    it('rejette les types non autorisés', () => {
      const cb = jest.fn();
      photoFileFilter(null, { mimetype: 'application/pdf' }, cb);
      expect(cb).toHaveBeenCalledWith(expect.any(BadRequestException), false);
    });
  });

  describe('uploadPhoto', () => {
    const mockFile: Express.Multer.File = {
      fieldname: 'photo',
      originalname: 'photo.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      buffer: Buffer.from('fake-image'),
      size: 10,
      stream: null as unknown as NodeJS.ReadableStream,
      destination: '',
      filename: '',
      path: '',
    };

    it("upload une photo et retourne l'URL signée", async () => {
      mockEleveModel.findById.mockReturnValue({
        exec: () => Promise.resolve(mockEleveDoc),
      });
      mockUploadService.uploadPhoto.mockResolvedValueOnce(
        'ecole1/eleve1/photo.jpeg',
      );
      mockEleveModel.findByIdAndUpdate.mockReturnValue({
        exec: () => Promise.resolve({}),
      });
      mockUploadService.getSignedUrl.mockResolvedValueOnce(
        'https://minio/signed-url',
      );

      const result = await controller.uploadPhoto(mockEleveDoc._id, mockFile);
      expect(result).toEqual({ photoUrl: 'https://minio/signed-url' });
    });

    it('lève BadRequestException si aucun fichier', async () => {
      await expect(
        controller.uploadPhoto('id1', null as unknown as Express.Multer.File),
      ).rejects.toThrow(BadRequestException);
    });

    it('lève BadRequestException si élève introuvable', async () => {
      mockEleveModel.findById.mockReturnValue({
        exec: () => Promise.resolve(null),
      });
      await expect(controller.uploadPhoto('id1', mockFile)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
