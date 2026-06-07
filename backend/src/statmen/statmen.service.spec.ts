import { StatmenService } from './statmen.service';

const ECOLE = 'ecole-1';
const ANNEE = '2025-2026';

/** Fiche signalétique complète (aucun champ manquant). */
const ficheComplete = {
  numeroAgrement: 'AG-123',
  codeIepp: 'IEPP-07',
  regionDrena: 'DRENA Man',
  commune: 'Danané',
  sousPrefecture: null,
  latitude: 7.26,
  longitude: -8.15,
};

function makeBuilder(value: unknown) {
  return { build: jest.fn().mockResolvedValue(value) };
}

function makeService(
  over: {
    fiche?: unknown;
    effectifs?: unknown;
    personnel?: unknown;
    locaux?: unknown;
    resultats?: unknown;
  } = {},
) {
  const fiche = makeBuilder(over.fiche ?? ficheComplete);
  const effectifs = makeBuilder(over.effectifs ?? { totalEleves: 120 });
  const personnel = makeBuilder(over.personnel ?? { sansProfil: 0 });
  const locaux = makeBuilder(over.locaux ?? { totalLocaux: 6 });
  const resultats = makeBuilder(over.resultats ?? { tauxReussite: 0.8 });
  const formatter = {
    format: jest.fn().mockResolvedValue(Buffer.from('XLSX')),
    formatSigeLocaux: jest.fn().mockResolvedValue(Buffer.from('SIGE')),
  };
  const service = new StatmenService(
    fiche as never,
    effectifs as never,
    personnel as never,
    locaux as never,
    resultats as never,
    formatter as never,
  );
  return { service, fiche, effectifs, personnel, locaux, resultats, formatter };
}

describe('StatmenService', () => {
  describe('exportXlsx', () => {
    it('agrège les 5 sections et délègue au formatter', async () => {
      const { service, formatter, locaux } = makeService();
      const buf = await service.exportXlsx(ECOLE, ANNEE);
      expect(Buffer.isBuffer(buf)).toBe(true);
      expect(buf.toString()).toBe('XLSX');
      expect(locaux.build).toHaveBeenCalledWith(ECOLE); // locaux: pas d'année
      expect(formatter.format).toHaveBeenCalledTimes(1);
      // 5 sections passées dans l'ordre attendu
      expect(formatter.format).toHaveBeenCalledWith(
        ficheComplete,
        { totalEleves: 120 },
        { sansProfil: 0 },
        { totalLocaux: 6 },
        { tauxReussite: 0.8 },
      );
    });
  });

  describe('exportSigeLocauxXlsx', () => {
    it('passe le total élèves au formatter SIGE locaux', async () => {
      const { service, formatter } = makeService({
        effectifs: { totalEleves: 87 },
        locaux: { totalLocaux: 4 },
      });
      const buf = await service.exportSigeLocauxXlsx(ECOLE, ANNEE);
      expect(buf.toString()).toBe('SIGE');
      expect(formatter.formatSigeLocaux).toHaveBeenCalledWith(
        { totalLocaux: 4 },
        87,
      );
    });
  });

  describe('preview', () => {
    it('retourne les sections et un score de complétude de 100 quand tout est rempli', async () => {
      const { service } = makeService();
      const res = await service.preview(ECOLE, ANNEE);
      expect(res).toMatchObject({
        fiche: ficheComplete,
        effectifs: { totalEleves: 120 },
        personnel: { sansProfil: 0 },
        locaux: { totalLocaux: 6 },
        resultats: { tauxReussite: 0.8 },
      });
      expect(res.completionRate).toEqual({ score: 100, manquants: [] });
    });

    it('liste les champs manquants et calcule un score partiel', async () => {
      const { service } = makeService({
        fiche: {
          numeroAgrement: null,
          codeIepp: null,
          regionDrena: 'DRENA Man',
          commune: null,
          sousPrefecture: null,
          latitude: null,
          longitude: 1.2,
        },
        effectifs: { totalEleves: 0 },
        personnel: { sansProfil: 3 },
        locaux: { totalLocaux: 0 },
      });
      const res = await service.preview(ECOLE, ANNEE);
      const { score, manquants } = res.completionRate;
      // 8 critères, seul DRENA satisfait → 7 manquants → round(1/8·100) = 13
      expect(score).toBe(13);
      expect(manquants).toHaveLength(7);
      expect(manquants).toEqual(
        expect.arrayContaining([
          'N° agrément école',
          'Code IEPP',
          'Commune ou sous-préfecture',
          'Coordonnées GPS',
          'Effectifs élèves',
          '3 enseignant(s) sans profil',
          'Inventaire des locaux',
        ]),
      );
      // DRENA est renseigné → pas dans la liste
      expect(manquants).not.toContain('DRENA');
    });

    it('accepte la sous-préfecture comme alternative à la commune', async () => {
      const { service } = makeService({
        fiche: {
          ...ficheComplete,
          commune: null,
          sousPrefecture: 'Zouan-Hounien',
        },
      });
      const res = await service.preview(ECOLE, ANNEE);
      expect(res.completionRate.manquants).not.toContain(
        'Commune ou sous-préfecture',
      );
      expect(res.completionRate.score).toBe(100);
    });
  });
});
