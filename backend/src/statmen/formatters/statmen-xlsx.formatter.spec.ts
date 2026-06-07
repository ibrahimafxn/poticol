import * as ExcelJS from 'exceljs';
import { StatmenXlsxFormatter } from './statmen-xlsx.formatter';
import { FicheSignaletique } from '../builders/fiche-signaletique.builder';
import { EffectifsEleves } from '../builders/effectifs-eleves.builder';
import { PersonnelEnseignant } from '../builders/personnel-enseignant.builder';
import {
  InventaireLocaux,
  LigneLocal,
} from '../builders/inventaire-locaux.builder';
import { ResultatsPresences } from '../builders/resultats-presences.builder';

// On pilote le vrai ExcelJS (tourne en node, sans infra) puis on relit le
// classeur produit pour valider la structure réellement écrite.

const fiche: FicheSignaletique = {
  nomEtablissement: 'EPP Danané Centre',
  typeEtablissement: 'primaire',
  typeGestion: 'public',
  ville: 'Danané',
  adresse: null,
  telephone: null,
  emailEtablissement: null,
  siteWeb: null,
  codeEtablissementMinisteriel: null,
  codeStatmen: null,
  numeroAgrement: 'AG-001',
  dateOuverture: null,
  regime: 'externat',
  codeIepp: 'IEPP-18',
  regionDrena: 'DRENA Man',
  departement: 'Danané',
  sousPrefecture: null,
  commune: 'Danané',
  quartier: null,
  zoneImplantation: 'urbaine',
  latitude: 7.26,
  longitude: -8.15,
  directeurNom: 'M. Koné',
  directeurTelephone: null,
  directeurEmail: null,
  anneeScol: '2025-2026',
};

const effectifs: EffectifsEleves = {
  lignes: [
    {
      sectionNom: 'CP1 A',
      niveau: 'CP1',
      garcons: 18,
      filles: 17,
      total: 35,
      ivoiriens: 30,
      etrangers: 5,
      capacite: 40,
      tauxRemplissage: 88,
    },
  ],
  totalGarcons: 18,
  totalFilles: 17,
  totalEleves: 35,
  totalIvoiriens: 30,
  totalEtrangers: 5,
};

const personnel: PersonnelEnseignant = {
  lignes: [
    {
      nom: 'Traoré',
      prenom: 'Awa',
      email: 'awa@epp.ci',
      classesAssignees: ['CP1 A'],
      statutEmploi: 'fonctionnaire',
      diplomePrincipal: 'CEAP',
      anneeExperience: 6,
    },
    {
      // profil incomplet → branche de surlignage + valeurs par défaut
      nom: 'Bamba',
      prenom: 'Sékou',
      email: 'sekou@epp.ci',
      classesAssignees: [],
      statutEmploi: 'non renseigné',
      diplomePrincipal: null,
      anneeExperience: null,
    },
  ],
  totalEnseignants: 2,
  avecProfil: 1,
  sansProfil: 1,
};

/** Locaux variés : couvre les mappers, le surlignage « degrade » et la détection d'infra. */
function locauxFixture(): InventaireLocaux {
  const lignes: LigneLocal[] = [
    {
      idLocal: '001',
      nom: 'Salle CP1',
      type: 'salle_classe',
      sousType: 'dur',
      usage: 'pedagogique',
      superficie: 48,
      capacite: 40,
      etat: 'bon',
      equipements: ['Tableau', 'Ordinateur', 'Point eau'],
      equipementsDetails: [
        { nom: 'Tableau', quantite: 1, etat: 'bon' },
        { nom: 'Ordinateur', quantite: 2, etat: 'acceptable' },
      ],
      site: 'Principal',
      commentaires: 'Connexion internet disponible',
    },
    {
      idLocal: '002',
      nom: 'Bloc sanitaire',
      type: 'bloc_sanitaire',
      sousType: 'semi_dur',
      usage: 'sanitaire',
      superficie: null,
      capacite: null,
      etat: 'degrade',
      equipements: [],
      equipementsDetails: [],
      site: null,
      commentaires: null,
    },
    {
      idLocal: '003',
      nom: 'Cour de récréation',
      type: 'cour',
      sousType: 'inconnu', // → fallback 'Dur'
      usage: 'autre',
      superficie: 200,
      capacite: null,
      etat: 'acceptable',
      equipements: ['Clôture'],
      equipementsDetails: [{ nom: 'But', quantite: 2, etat: 'inconnu' }],
      site: 'Principal',
      commentaires: null,
    },
  ];
  return {
    lignes,
    sallesClasse: 1,
    autresLocaux: 2,
    totalLocaux: 3,
    alertesDegradees: ['Bloc sanitaire'],
  };
}

const resultats: ResultatsPresences = {
  presencesParSection: [
    {
      sectionNom: 'CP1 A',
      niveau: 'CP1',
      totalSaisies: 120,
      tauxPresence: 92,
      tauxAbsence: 8,
    },
  ],
  tauxPresenceGlobal: 92,
  acquisParDomaine: [
    {
      domaine: 'Langage',
      acquis: 20,
      enCours: 10,
      nonEvalue: 5,
      tauxAcquisition: 57,
    },
  ],
  periodeDebut: '2025-09-01',
  periodeFin: '2026-06-30',
};

async function reload(buf: Buffer): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ExcelJS.Buffer);
  return wb;
}

describe('StatmenXlsxFormatter', () => {
  let formatter: StatmenXlsxFormatter;

  beforeEach(() => {
    formatter = new StatmenXlsxFormatter();
  });

  describe('format', () => {
    it('produit un classeur MENA avec les 5 onglets attendus', async () => {
      const buf = await formatter.format(
        fiche,
        effectifs,
        personnel,
        locauxFixture(),
        resultats,
      );
      expect(Buffer.isBuffer(buf)).toBe(true);
      expect(buf.length).toBeGreaterThan(1000);

      const wb = await reload(buf);
      expect(wb.worksheets.map((w) => w.name)).toEqual([
        'A - Fiche signalétique',
        'B - Effectifs élèves',
        'C - Personnel enseignant',
        'D - Inventaire locaux',
        'E - Présences & acquis',
      ]);
      expect(wb.creator).toBe('DoniSô');

      // Onglet A : le nom d'établissement figure bien
      const wsA = wb.getWorksheet('A - Fiche signalétique')!;
      const valeursA = wsA.getColumn(2).values.map((v) => String(v));
      expect(valeursA).toContain('EPP Danané Centre');
      // Champ vide → « Non renseigné »
      expect(valeursA).toContain('Non renseigné');

      // Onglet B : ligne TOTAL présente
      const wsB = wb.getWorksheet('B - Effectifs élèves')!;
      const colB = wsB.getColumn(1).values.map((v) => String(v));
      expect(colB).toContain('TOTAL');
    });
  });

  describe('formatSigeLocaux', () => {
    it('produit les 4 onglets SIGE avec la synthèse calculée', async () => {
      const buf = await formatter.formatSigeLocaux(locauxFixture(), 35);
      const wb = await reload(buf);
      expect(wb.worksheets.map((w) => w.name)).toEqual([
        'Liste des locaux',
        'Équipements par local',
        'Infrastructures générales',
        'Synthèse SIGE',
      ]);

      // Liste des locaux : mappers appliqués (Classe / Sanitaire / Infrastructure)
      const wsListe = wb.getWorksheet('Liste des locaux')!;
      const typesLocaux = wsListe.getColumn(3).values.map((v) => String(v));
      expect(typesLocaux).toContain('Classe');
      expect(typesLocaux).toContain('Sanitaire');
      expect(typesLocaux).toContain('Infrastructure');

      // Synthèse : ratio élèves/salle = 35/1 = 35, conforme (≤45, bon état ≥70 ? 1/3=33% → Non)
      const wsSynth = wb.getWorksheet('Synthèse SIGE')!;
      const indicateurs = wsSynth.getColumn(1).values.map((v) => String(v));
      expect(indicateurs).toContain('Ratio_élèves_par_salle');
      expect(indicateurs).toContain('Conformité_normes');
    });

    it('gère un inventaire vide sans planter (ratio/conformité par défaut)', async () => {
      const vide: InventaireLocaux = {
        lignes: [],
        sallesClasse: 0,
        autresLocaux: 0,
        totalLocaux: 0,
        alertesDegradees: [],
      };
      const buf = await formatter.formatSigeLocaux(vide, 0);
      const wb = await reload(buf);
      expect(wb.getWorksheet('Synthèse SIGE')).toBeDefined();
      // Aucune ligne local → uniquement l'en-tête sur la liste
      expect(wb.getWorksheet('Liste des locaux')!.rowCount).toBe(1);
    });
  });
});
