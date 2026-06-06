import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { ResultatsPresencesBuilder } from './resultats-presences.builder';
import { Presence, StatutPresence } from '../../presences/presence.schema';
import { Acquis } from '../../acquis/acquis.schema';
import { Section } from '../../sections/section.schema';

const ecoleId = new Types.ObjectId().toString();
const anneeScol = '2025-2026';

const sections = [
  { _id: 'sec-a', nom: 'GS-A', niveau: 'GS' },
  { _id: 'sec-b', nom: 'PS-B', niveau: 'PS' },
];

// Agrégations de présence par section (clé = sectionId).
const presenceAggBySection: Record<
  string,
  Array<{ _id: string; count: number }>
> = {
  'sec-a': [
    { _id: StatutPresence.PRESENT, count: 7 },
    { _id: StatutPresence.CANTINE, count: 1 },
    { _id: StatutPresence.ABSENT, count: 2 },
  ], // total 10, présents 8 → 80 %, absents 20 %
  'sec-b': [], // aucune saisie → taux 0
};

const acquisAgg = [
  { _id: 'Langage', acquis: 6, enCours: 3, nonEvalue: 1 }, // total 10 → 60 %
  { _id: 'Vide', acquis: 0, enCours: 0, nonEvalue: 0 }, // total 0 → 0 %
];

describe('ResultatsPresencesBuilder', () => {
  let builder: ResultatsPresencesBuilder;
  let mockPresenceModel: { aggregate: jest.Mock };
  let mockAcquisModel: { aggregate: jest.Mock };
  let mockSectionModel: { find: jest.Mock };

  beforeEach(async () => {
    mockPresenceModel = {
      aggregate: jest
        .fn()
        .mockImplementation(
          (pipeline: Array<{ $match?: { sectionId: unknown } }>) => {
            const sid = String(pipeline[0].$match?.sectionId);
            return Promise.resolve(presenceAggBySection[sid] ?? []);
          },
        ),
    };
    mockAcquisModel = { aggregate: jest.fn().mockResolvedValue(acquisAgg) };
    mockSectionModel = {
      find: jest.fn().mockReturnValue({
        select: () => ({
          lean: () => ({ exec: () => Promise.resolve(sections) }),
        }),
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultatsPresencesBuilder,
        { provide: getModelToken(Presence.name), useValue: mockPresenceModel },
        { provide: getModelToken(Acquis.name), useValue: mockAcquisModel },
        { provide: getModelToken(Section.name), useValue: mockSectionModel },
      ],
    }).compile();

    builder = module.get<ResultatsPresencesBuilder>(ResultatsPresencesBuilder);
  });

  it('déduit la période scolaire des bornes de l’année', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(res.periodeDebut).toBe('2025-09-01');
    expect(res.periodeFin).toBe('2026-07-31');
  });

  it('compte présents = PRESENT + CANTINE et calcule les taux arrondis', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const a = res.presencesParSection.find((p) => p.sectionNom === 'GS-A')!;
    expect(a).toMatchObject({
      totalSaisies: 10,
      tauxPresence: 80,
      tauxAbsence: 20,
    });
  });

  it('renvoie des taux nuls pour une section sans saisie', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const b = res.presencesParSection.find((p) => p.sectionNom === 'PS-B')!;
    expect(b).toMatchObject({
      totalSaisies: 0,
      tauxPresence: 0,
      tauxAbsence: 0,
    });
  });

  it('pondère le taux de présence global par le volume de saisies', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    // GS-A : 80 % sur 10 saisies ; PS-B : 0 sur 0 → global = 80.
    expect(res.tauxPresenceGlobal).toBe(80);
  });

  it('calcule le taux d’acquisition par domaine', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const langage = res.acquisParDomaine.find((d) => d.domaine === 'Langage')!;
    expect(langage).toMatchObject({
      acquis: 6,
      enCours: 3,
      nonEvalue: 1,
      tauxAcquisition: 60,
    });
  });

  it('évite la division par zéro pour un domaine sans évaluation', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(
      res.acquisParDomaine.find((d) => d.domaine === 'Vide')!.tauxAcquisition,
    ).toBe(0);
  });

  it('renvoie un taux global nul en l’absence de section', async () => {
    mockSectionModel.find.mockReturnValue({
      select: () => ({ lean: () => ({ exec: () => Promise.resolve([]) }) }),
    });
    const res = await builder.build(ecoleId, anneeScol);
    expect(res.presencesParSection).toEqual([]);
    expect(res.tauxPresenceGlobal).toBe(0);
  });
});
