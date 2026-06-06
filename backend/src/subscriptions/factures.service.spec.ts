import { Test, TestingModule } from '@nestjs/testing';
import { FacturesService } from './factures.service';
import { UploadService } from '../upload/upload.service';
import type { SchoolDocument } from '../schools/school.schema';
import type { SubscriptionDocument } from './subscription.schema';

const school = {
  _id: { toString: () => 'ecole-123' },
  nom: 'École Les Coccinelles',
  ville: 'Abidjan',
  pays: 'CI',
  adminEmail: 'admin@coccinelles.ci',
} as unknown as SchoolDocument;

function makeSub(over: Partial<Record<string, unknown>> = {}) {
  return {
    _id: { toString: () => 'sub-1' },
    plan: 'standard',
    montant: 15000,
    dateDebut: new Date('2026-01-01'),
    dateFin: new Date('2026-02-01'),
    ...over,
  } as unknown as SubscriptionDocument & { _id: { toString(): string } };
}

describe('FacturesService', () => {
  let service: FacturesService;
  let upload: { uploadFile: jest.Mock };

  beforeEach(async () => {
    upload = { uploadFile: jest.fn().mockResolvedValue(undefined) };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FacturesService,
        { provide: UploadService, useValue: upload },
      ],
    }).compile();
    service = module.get<FacturesService>(FacturesService);
  });

  it('génère un PDF non vide et le stocke au bon chemin', async () => {
    const path = await service.genererEtStocker(
      school,
      makeSub(),
      'FAC-2026-001',
    );

    expect(path).toBe('ecole-123/factures/FAC-2026-001.pdf');
    expect(upload.uploadFile).toHaveBeenCalledTimes(1);
    const [objectPath, buffer, contentType] = upload.uploadFile.mock.calls[0];
    expect(objectPath).toBe('ecole-123/factures/FAC-2026-001.pdf');
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect((buffer as Buffer).length).toBeGreaterThan(0);
    expect(contentType).toBe('application/pdf');
  });

  it('gère le plan premium', async () => {
    const path = await service.genererEtStocker(
      school,
      makeSub({ plan: 'premium', montant: 25000 }),
      'FAC-2026-002',
    );
    expect(path).toBe('ecole-123/factures/FAC-2026-002.pdf');
    expect(upload.uploadFile).toHaveBeenCalled();
  });

  it('génère la facture même sans période (dateDebut/dateFin absentes)', async () => {
    const path = await service.genererEtStocker(
      school,
      makeSub({ dateDebut: null, dateFin: null }),
      'FAC-2026-003',
    );
    expect(path).toBe('ecole-123/factures/FAC-2026-003.pdf');
    const buffer = upload.uploadFile.mock.calls[0][1] as Buffer;
    expect(buffer.length).toBeGreaterThan(0);
  });

  it('renvoie le chemin même si l’upload échoue (tolérance)', async () => {
    upload.uploadFile.mockRejectedValueOnce(new Error('MinIO indisponible'));
    const path = await service.genererEtStocker(
      school,
      makeSub(),
      'FAC-2026-004',
    );
    expect(path).toBe('ecole-123/factures/FAC-2026-004.pdf');
  });
});
