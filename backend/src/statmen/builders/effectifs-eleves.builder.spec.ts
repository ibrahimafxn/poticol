import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { EffectifsElevesBuilder } from './effectifs-eleves.builder';
import { Eleve } from '../../eleves/eleve.schema';
import { Section } from '../../sections/section.schema';

const ecoleId = new Types.ObjectId().toString();
const anneeScol = '2025-2026';

// Sections volontairement dans le désordre (GS avant TPS) pour vérifier le tri.
const sections = [
  { _id: 'sec-gs', nom: 'GS-A', niveau: 'GS', capacite: 30 },
  { _id: 'sec-ps', nom: 'PS-B', niveau: 'PS', capacite: undefined },
  { _id: 'sec-zero', nom: 'MS-D', niveau: 'MS', capacite: 0 },
  { _id: 'sec-tps', nom: 'TPS-C', niveau: 'TPS', capacite: 10 },
];

const elevesBySection: Record<
  string,
  Array<{ genre: string; nationalite: string }>
> = {
  'sec-gs': [
    { genre: 'Garçon', nationalite: 'CI' },
    { genre: 'Garçon', nationalite: 'CI' },
    { genre: 'Fille', nationalite: 'ML' },
  ],
  'sec-ps': [
    { genre: 'Garçon', nationalite: 'CI' },
    { genre: 'Fille', nationalite: 'ML' },
  ],
  'sec-zero': [{ genre: 'Garçon', nationalite: 'CI' }],
  'sec-tps': [],
};

describe('EffectifsElevesBuilder', () => {
  let builder: EffectifsElevesBuilder;
  let mockSectionModel: { find: jest.Mock };
  let mockEleveModel: { find: jest.Mock };

  beforeEach(async () => {
    mockSectionModel = { find: jest.fn() };
    mockEleveModel = { find: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EffectifsElevesBuilder,
        { provide: getModelToken(Section.name), useValue: mockSectionModel },
        { provide: getModelToken(Eleve.name), useValue: mockEleveModel },
      ],
    }).compile();

    builder = module.get<EffectifsElevesBuilder>(EffectifsElevesBuilder);

    mockSectionModel.find.mockReturnValue({
      lean: () => ({ exec: () => Promise.resolve(sections) }),
    });
    mockEleveModel.find.mockImplementation((filter: { sectionId: unknown }) => {
      const data = elevesBySection[String(filter.sectionId)] ?? [];
      return {
        select: () => ({ lean: () => ({ exec: () => Promise.resolve(data) }) }),
      };
    });
  });

  it('trie les lignes par ordre de niveau (TPS < PS < MS < GS)', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(res.lignes.map((l) => l.niveau)).toEqual(['TPS', 'PS', 'MS', 'GS']);
  });

  it('ventile garçons / filles et nationalité par section', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const gs = res.lignes.find((l) => l.sectionNom === 'GS-A')!;
    expect(gs).toMatchObject({
      garcons: 2,
      filles: 1,
      total: 3,
      ivoiriens: 2,
      etrangers: 1,
    });
  });

  it('calcule le taux de remplissage arrondi (3/30 → 10 %)', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(
      res.lignes.find((l) => l.sectionNom === 'GS-A')!.tauxRemplissage,
    ).toBe(10);
  });

  it('applique la capacité par défaut de 25 quand elle est absente', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const ps = res.lignes.find((l) => l.sectionNom === 'PS-B')!;
    expect(ps.capacite).toBe(25);
    expect(ps.tauxRemplissage).toBe(8); // 2/25 = 8 %
  });

  it('renvoie un taux de 0 quand la capacité est nulle (pas de division par zéro)', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(
      res.lignes.find((l) => l.sectionNom === 'MS-D')!.tauxRemplissage,
    ).toBe(0);
  });

  it('gère une section sans élève (tout à zéro)', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    const tps = res.lignes.find((l) => l.sectionNom === 'TPS-C')!;
    expect(tps).toMatchObject({
      garcons: 0,
      filles: 0,
      total: 0,
      ivoiriens: 0,
      etrangers: 0,
    });
  });

  it('agrège les totaux sur toutes les sections', async () => {
    const res = await builder.build(ecoleId, anneeScol);
    expect(res).toMatchObject({
      totalGarcons: 4,
      totalFilles: 2,
      totalEleves: 6,
      totalIvoiriens: 4,
      totalEtrangers: 2,
    });
  });

  it('renvoie des totaux nuls et aucune ligne sans section', async () => {
    mockSectionModel.find.mockReturnValue({
      lean: () => ({ exec: () => Promise.resolve([]) }),
    });
    const res = await builder.build(ecoleId, anneeScol);
    expect(res.lignes).toEqual([]);
    expect(res.totalEleves).toBe(0);
  });
});
