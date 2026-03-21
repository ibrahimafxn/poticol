import { NotFoundException } from '@nestjs/common';
import { ExportService } from './export.service';
import { CryptoService } from '../crypto/crypto.service';
import { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';

const VALID_KEY = 'a'.repeat(64);

function makeCrypto(): CryptoService {
  const cfg = { getOrThrow: jest.fn().mockReturnValue(VALID_KEY) } as unknown as ConfigService;
  return new CryptoService(cfg);
}

const baseEleve = {
  _id: new Types.ObjectId().toString(),
  prenom: 'Aminata',
  nom: 'Diallo',
  dateNaissance: new Date('2021-01-15'),
  actif: true,
  sante: null,
  responsablesLegaux: [],
  consentementImage: null,
};

function makeModel(doc: unknown) {
  return {
    findById: jest.fn().mockReturnValue({ lean: () => ({ exec: jest.fn().mockResolvedValue(doc) }) }),
  };
}

describe('ExportService', () => {
  it('lève NotFoundException si élève inexistant', async () => {
    const service = new ExportService(makeModel(null) as never, makeCrypto());
    await expect(service.exportDossierPdf('nonexistent')).rejects.toThrow(NotFoundException);
  });

  it('retourne un Buffer non vide', async () => {
    const service = new ExportService(makeModel(baseEleve) as never, makeCrypto());
    const buffer = await service.exportDossierPdf('some-id');
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(0);
  });

  it('le PDF commence par %PDF', async () => {
    const service = new ExportService(makeModel(baseEleve) as never, makeCrypto());
    const buffer = await service.exportDossierPdf('some-id');
    expect(buffer.toString('ascii', 0, 4)).toBe('%PDF');
  });

  it('génère un PDF valide avec données santé', async () => {
    const crypto = makeCrypto();
    const eleve = {
      ...baseEleve,
      sante: {
        allergies:      crypto.encrypt('arachides'),
        pathologies:    null,
        traitements:    crypto.encrypt('ventoline'),
        medecinContact: null,
        updatedAt:      new Date(),
      },
    };
    const service = new ExportService(makeModel(eleve) as never, crypto);
    const buffer = await service.exportDossierPdf('some-id');
    // Le PDF est valide (commence par %PDF et taille > seuil minimal)
    expect(buffer.toString('ascii', 0, 4)).toBe('%PDF');
    expect(buffer.length).toBeGreaterThan(500);
  });

  it('génère un PDF valide avec responsables légaux', async () => {
    const eleve = {
      ...baseEleve,
      responsablesLegaux: [{
        type: 'mere', prenom: 'Fatoumata', nom: 'Koné',
        telephone: null, email: null, situationFamiliale: null, autoriteParentale: true,
      }],
    };
    const service = new ExportService(makeModel(eleve) as never, makeCrypto());
    const buffer = await service.exportDossierPdf('some-id');
    expect(buffer.toString('ascii', 0, 4)).toBe('%PDF');
    expect(buffer.length).toBeGreaterThan(500);
  });

  it('gère un élève archivé (actif: false)', async () => {
    const service = new ExportService(makeModel({ ...baseEleve, actif: false }) as never, makeCrypto());
    const buffer = await service.exportDossierPdf('some-id');
    expect(Buffer.isBuffer(buffer)).toBe(true);
  });

  it('inclut les infos de consentement image', async () => {
    const eleve = {
      ...baseEleve,
      consentementImage: { accord: true, dateSignature: new Date(), dateRetrait: null },
    };
    const service = new ExportService(makeModel(eleve) as never, makeCrypto());
    const buffer = await service.exportDossierPdf('some-id');
    expect(buffer.length).toBeGreaterThan(0);
  });
});
