/**
 * Seed de démo MENA-CI — peuple la base avec un jeu de données réaliste
 * pour la présentation au ministre de l'Éducation Nationale de Côte d'Ivoire.
 *
 * Usage :
 *   npx ts-node -r tsconfig-paths/register scripts/seed-demo-mena.ts
 *   npx ts-node -r tsconfig-paths/register scripts/seed-demo-mena.ts --no-clean
 *
 * Le seed efface TOUJOURS les collections concernées avant de regénérer
 * (un jeu de démo doit pouvoir être relancé sans collision d'index unique).
 * Le flag --no-clean désactive ce nettoyage — à réserver à une base vide.
 * À NE JAMAIS lancer en production. Vérifiez votre MONGO_URI avant exécution.
 */
import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import { hash } from 'bcryptjs';

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/doniso';
const CLEAN     = !process.argv.includes('--no-clean');

if (process.env.NODE_ENV === 'production') {
  console.error('⛔  Refus d\'exécution : NODE_ENV=production. Ce script écrit des données fictives.');
  process.exit(1);
}

// ═════════════════════════════════════════════════════════════════════════════
//  Référentiels CI
// ═════════════════════════════════════════════════════════════════════════════

interface DrenaRef {
  region:  string;
  iepps:   string[];
  villes:  string[];
}

const DRENAS: DrenaRef[] = [
  { region: 'Abidjan 1',     iepps: ['IEPP-ABJ-01-A', 'IEPP-ABJ-01-B'], villes: ['Plateau', 'Treichville', 'Marcory'] },
  { region: 'Abidjan 2',     iepps: ['IEPP-ABJ-02-A', 'IEPP-ABJ-02-B'], villes: ['Yopougon', 'Songon', 'Anyama'] },
  { region: 'Abidjan 3',     iepps: ['IEPP-ABJ-03-A'],                  villes: ['Cocody', 'Abobo'] },
  { region: 'Abidjan 4',     iepps: ['IEPP-ABJ-04-A'],                  villes: ['Port-Bouët', 'Koumassi', 'Bingerville'] },
  { region: 'Bouaké',        iepps: ['IEPP-BKE-01', 'IEPP-BKE-02'],     villes: ['Bouaké', 'Sakassou'] },
  { region: 'Korhogo',       iepps: ['IEPP-KOR-01'],                    villes: ['Korhogo', 'Ferkessédougou'] },
  { region: 'San-Pédro',     iepps: ['IEPP-SP-01'],                     villes: ['San-Pédro', 'Tabou'] },
  { region: 'Yamoussoukro',  iepps: ['IEPP-YKR-01'],                    villes: ['Yamoussoukro', 'Toumodi'] },
  { region: 'Daloa',         iepps: ['IEPP-DLA-01'],                    villes: ['Daloa', 'Vavoua'] },
  { region: 'Gagnoa',        iepps: ['IEPP-GGN-01'],                    villes: ['Gagnoa', 'Oumé'] },
  { region: 'Man',           iepps: ['IEPP-MAN-01'],                    villes: ['Man', 'Danané'] },
  { region: 'Bondoukou',     iepps: ['IEPP-BDK-01'],                    villes: ['Bondoukou', 'Tanda'] },
];

const PRENOMS_F = [
  'Aya', 'Akissi', 'Mariam', 'Awa', 'Adjoua', 'Sarah', 'Fatima', 'Akoua',
  'Aminata', 'Affoué', 'Bintou', 'Coumba', 'Rokia', 'Salimata', 'Yasmine',
  'Kadiatou', 'Mawusi', 'Edwige', 'Christelle', 'Cécile',
];
const PRENOMS_M = [
  'Kouamé', 'Mamadou', 'Ibrahim', 'Yao', 'Adama', 'Souleymane', 'Aboubacar',
  'Kouassi', 'Kofi', 'Konan', 'Cheick', 'Lassina', 'Moussa', 'Bakary',
  'Sékou', 'Brahima', 'Tidjane', 'Vakaba', 'Eric', 'Patrick',
];
const NOMS = [
  'Diallo', 'Koné', 'Kouassi', 'Traoré', 'Yao', 'Konan', 'Bamba', 'Touré',
  'Coulibaly', 'Ouattara', 'Sangaré', 'Doumbia', 'Camara', 'Kanté', 'Cissé',
  'N\'Guessan', 'Kouadio', 'Diomandé', 'Soumahoro', 'Fofana', 'Adou', 'Sylla',
];

const MATIERES_PRIMAIRE = [
  { code: 'FR',    libelle: 'Français',           coef: 4 },
  { code: 'MATH',  libelle: 'Mathématiques',      coef: 4 },
  { code: 'SCI',   libelle: 'Sciences',           coef: 2 },
  { code: 'HG',    libelle: 'Histoire-Géo',       coef: 2 },
  { code: 'EDHC',  libelle: 'EDHC',               coef: 1 },
];
const MATIERES_COLLEGE = [
  { code: 'FR',    libelle: 'Français',           coef: 4 },
  { code: 'MATH',  libelle: 'Mathématiques',      coef: 4 },
  { code: 'ANG',   libelle: 'Anglais',            coef: 3 },
  { code: 'SVT',   libelle: 'SVT',                coef: 2 },
  { code: 'PC',    libelle: 'Physique-Chimie',    coef: 2 },
  { code: 'HG',    libelle: 'Histoire-Géo',       coef: 2 },
];
const MATIERES_LYCEE = [
  { code: 'FR',    libelle: 'Français',           coef: 3 },
  { code: 'MATH',  libelle: 'Mathématiques',      coef: 5 },
  { code: 'PHIL',  libelle: 'Philosophie',        coef: 3 },
  { code: 'PC',    libelle: 'Physique-Chimie',    coef: 4 },
  { code: 'SVT',   libelle: 'Sciences',           coef: 3 },
  { code: 'ANG',   libelle: 'Anglais',            coef: 2 },
];

const NIVEAUX_MATERNELLE = ['TPS', 'PS', 'MS', 'GS'];
const NIVEAUX_PRIMAIRE   = ['CP1', 'CP2', 'CE1', 'CE2', 'CM1', 'CM2'];
const NIVEAUX_COLLEGE    = ['6e', '5e', '4e', '3e'];
const NIVEAUX_LYCEE      = ['2nde', '1ere', 'Tle'];

const TYPES_ETAB = [
  { type: 'mixte',     poids: 6 },  // les groupes scolaires multi-cycles sont fréquents en CI
  { type: 'primaire',  poids: 3 },
  { type: 'lycee',     poids: 3 },
  { type: 'college',   poids: 2 },
  { type: 'maternelle', poids: 1 },
];

// ═════════════════════════════════════════════════════════════════════════════
//  Schemas mongoose (lite, alignés sur la prod)
// ═════════════════════════════════════════════════════════════════════════════

const SchoolSchema = new mongoose.Schema({
  nom: String, ville: String, pays: { type: String, default: 'CI' },
  typeEtablissement: String, adminEmail: String,
  statut: { type: String, default: 'active' },
  trialEndsAt: Date, devise: { type: String, default: 'XOF' },
  telephone: String, adresse: String,
  typeGestion: String, numeroAgrement: String, codeIepp: String, regionDrena: String,
  adminCompteActif: { type: Boolean, default: true },
}, { timestamps: true, collection: 'schools' });

const SectionSchema = new mongoose.Schema({
  ecoleId: mongoose.Schema.Types.ObjectId, nom: String, niveau: String, serie: String,
  enseignantId: mongoose.Schema.Types.ObjectId, capacite: Number, anneeScol: String,
  active: { type: Boolean, default: true },
}, { timestamps: true, collection: 'sections' });

const EleveSchema = new mongoose.Schema({
  ecoleId: mongoose.Schema.Types.ObjectId, sectionId: mongoose.Schema.Types.ObjectId,
  parentIds: [mongoose.Schema.Types.ObjectId],
  nom: String, prenom: String, dateNaissance: Date, genre: String,
  actif: { type: Boolean, default: true },
  responsablesLegaux: { type: Array, default: [] },
  consentementImage: { type: Object, default: { accord: false } },
  vulnerabilite: { type: Object, default: null },
}, { timestamps: true, collection: 'eleves' });

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true }, passwordHash: String,
  roles: [String], ecoleId: String, nom: String, prenom: String,
  mfaSecret: { type: String, default: null }, telephone: String,
  smsOptIn: { type: Boolean, default: true },
  scopeIepp: { type: String, default: null }, scopeRegion: { type: String, default: null },
}, { timestamps: true, collection: 'users' });

const EvaluationSchema = new mongoose.Schema({
  ecoleId: mongoose.Schema.Types.ObjectId, eleveId: mongoose.Schema.Types.ObjectId,
  sectionId: mongoose.Schema.Types.ObjectId,
  matiere: String, type: String, note: Number, bareme: { type: Number, default: 20 },
  coefficient: { type: Number, default: 1 }, trimestre: String, anneeScol: String,
  dateEval: Date, commentaire: String, saisiPar: mongoose.Schema.Types.ObjectId,
}, { timestamps: true, collection: 'evaluations' });

const FraisSchema = new mongoose.Schema({
  ecoleId: mongoose.Schema.Types.ObjectId, eleveId: mongoose.Schema.Types.ObjectId,
  libelle: String, type: String, montantDu: Number, montantPaye: { type: Number, default: 0 },
  statut: { type: String, default: 'IMPAYE' }, anneeScol: String, dateEcheance: Date,
}, { timestamps: true, collection: 'frais' });

const PaiementSchema = new mongoose.Schema({
  ecoleId: mongoose.Schema.Types.ObjectId, fraisId: mongoose.Schema.Types.ObjectId,
  eleveId: mongoose.Schema.Types.ObjectId, montant: Number, modePaiement: String,
  reference: String, saisiPar: String, numeroRecu: { type: String, unique: true },
  date: Date,
}, { timestamps: { createdAt: 'date', updatedAt: false }, collection: 'paiements' });

const School      = mongoose.model('SeedSchool',      SchoolSchema);
const Section     = mongoose.model('SeedSection',     SectionSchema);
const Eleve       = mongoose.model('SeedEleve',       EleveSchema);
const User        = mongoose.model('SeedUser',        UserSchema);
const Evaluation  = mongoose.model('SeedEvaluation',  EvaluationSchema);
const Frais       = mongoose.model('SeedFrais',       FraisSchema);
const Paiement    = mongoose.model('SeedPaiement',    PaiementSchema);

// ═════════════════════════════════════════════════════════════════════════════
//  Helpers
// ═════════════════════════════════════════════════════════════════════════════

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function range(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pickWeighted<T extends { poids: number }>(arr: T[]): T {
  const total = arr.reduce((s, x) => s + x.poids, 0);
  let r = Math.random() * total;
  for (const x of arr) { r -= x.poids; if (r <= 0) return x; }
  return arr[arr.length - 1];
}
/** Box-Muller pour générer des notes plausibles (queue bien dessinée). */
function gaussian(mean: number, std: number): number {
  const u = Math.random() || 0.0001;
  const v = Math.random() || 0.0001;
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * std + mean;
}
function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function niveauxPourType(type: string): string[] {
  if (type === 'maternelle') return NIVEAUX_MATERNELLE;
  if (type === 'primaire')   return NIVEAUX_PRIMAIRE;
  if (type === 'college')    return NIVEAUX_COLLEGE;
  if (type === 'lycee')      return NIVEAUX_LYCEE;
  // mixte : préscolaire + primaire dans 60% des cas, sinon mix collège+lycée
  return Math.random() < 0.6
    ? [...NIVEAUX_MATERNELLE.slice(2), ...NIVEAUX_PRIMAIRE]
    : [...NIVEAUX_COLLEGE, ...NIVEAUX_LYCEE.slice(0, 2)];
}

function matieresPourNiveau(niveau: string): typeof MATIERES_PRIMAIRE {
  if (NIVEAUX_PRIMAIRE.includes(niveau))   return MATIERES_PRIMAIRE;
  if (NIVEAUX_COLLEGE.includes(niveau))    return MATIERES_COLLEGE;
  if (NIVEAUX_LYCEE.includes(niveau))      return MATIERES_LYCEE;
  return MATIERES_PRIMAIRE;
}

function dateNaissancePourNiveau(niveau: string): Date {
  // Calage approximatif sur les âges typiques CI
  const ageMap: Record<string, number> = {
    TPS: 3, PS: 4, MS: 5, GS: 6,
    CP1: 7, CP2: 8, CE1: 9, CE2: 10, CM1: 11, CM2: 12,
    '6e': 13, '5e': 14, '4e': 15, '3e': 16,
    '2nde': 17, '1ere': 18, 'Tle': 19,
  };
  const age = ageMap[niveau] ?? 10;
  const annee = new Date().getFullYear() - age;
  const mois = range(1, 12);
  const jour = range(1, 28);
  return new Date(`${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`);
}

/**
 * DRENA proches des frontières Nord / Est (Burkina, Mali, Ghana) — zones
 * où la part d'élèves déplacés internes et réfugiés est sensiblement
 * plus élevée. Sert à donner une distribution réaliste à la démo.
 */
const REGIONS_FRONTALIERES = new Set(['Korhogo', 'Bondoukou', 'Man']);

/**
 * Génère des marqueurs d'inclusion / vulnérabilité réalistes pour un
 * élève, avec un biais régional sur le déplacement. Distributions
 * calées sur les ordres de grandeur du système éducatif ivoirien.
 */
function genererVulnerabilite(region: string): Record<string, unknown> {
  const frontaliere = REGIONS_FRONTALIERES.has(region);
  const r = Math.random;

  // Handicap ~2,5 % des élèves
  const situationHandicap = r() < 0.025;
  let typeHandicap: string | null = null;
  let amenagementRequis = false;
  if (situationHandicap) {
    typeHandicap = pick([
      'moteur', 'moteur', 'moteur', 'visuel', 'visuel', 'auditif',
      'auditif', 'intellectuel', 'intellectuel', 'langage', 'multiple', 'autre',
    ]);
    amenagementRequis = r() < 0.6;
  }

  // Orphelins ~9 % (dont ~2 % orphelins totaux)
  const o = r();
  const orphelin = o < 0.02 ? 'total' : (o < 0.09 ? 'partiel' : 'non');

  // Déplacement — fortement biaisé vers les régions frontalières
  const deplaceInterne = r() < (frontaliere ? 0.06 : 0.006);
  const enfantRefugie  = r() < (frontaliere ? 0.025 : 0.003);

  // Risque de décrochage ~8 %
  const d = r();
  const risqueDecrochage = d < 0.025 ? 'eleve' : (d < 0.08 ? 'surveille' : 'aucun');

  // Prise en charge sociale — corrélée à la vulnérabilité globale
  const vulnerable = situationHandicap || orphelin !== 'non' || deplaceInterne || enfantRefugie;
  const priseEnChargeSociale = r() < (vulnerable ? 0.45 : 0.08);

  return {
    situationHandicap, typeHandicap, amenagementRequis,
    orphelin, deplaceInterne, enfantRefugie, risqueDecrochage,
    priseEnChargeSociale, observations: null, miseAJour: new Date(),
  };
}

function nomEcole(type: string, ville: string, idx: number): string {
  const prefixesPrive = [
    'Groupe Scolaire', 'Institut', 'Cours', 'École Internationale',
    'Lycée Pilote', 'Collège Pilote',
  ];
  const prefixesConfess = ['Sainte-Marie', 'Saint-Joseph', 'Notre-Dame', 'Cours Mahdi'];
  const prefixesPublic = ['EPP', 'Lycée Moderne', 'Collège Moderne', 'CAFOP'];

  const noms = ['Pilote', 'Excellence', 'des Lagunes', 'Houphouët-Boigny', 'des Palmiers',
    'Bouna', 'Treichville', 'des Élites', 'du Savoir', 'Sankoré'];

  const cat = Math.random();
  if (cat < 0.45) return `${pick(prefixesPrive)} ${pick(noms)} ${ville}`;
  if (cat < 0.65) return `${pick(prefixesConfess)} de ${ville}`;
  return `${pick(prefixesPublic)} ${ville} ${idx + 1}`;
}

// ═════════════════════════════════════════════════════════════════════════════
//  Seed
// ═════════════════════════════════════════════════════════════════════════════

interface Progress {
  schools: number; sections: number; eleves: number; users: number;
  evaluations: number; frais: number; paiements: number;
}

async function seed(): Promise<void> {
  await mongoose.connect(MONGO_URI);
  console.log(`Connecté à ${MONGO_URI}`);

  if (CLEAN) {
    console.log('🧹  Nettoyage des collections…');
    await Promise.all([
      mongoose.connection.db?.collection('schools').deleteMany({}),
      mongoose.connection.db?.collection('sections').deleteMany({}),
      mongoose.connection.db?.collection('eleves').deleteMany({}),
      // On préserve les comptes SUPER_ADMIN (concepteur) — ils ne font pas
      // partie du jeu de démo et doivent survivre à un re-seed.
      mongoose.connection.db?.collection('users').deleteMany({ roles: { $ne: 'SUPER_ADMIN' } }),
      mongoose.connection.db?.collection('evaluations').deleteMany({}),
      mongoose.connection.db?.collection('frais').deleteMany({}),
      mongoose.connection.db?.collection('paiements').deleteMany({}),
    ]);
  }

  const progress: Progress = {
    schools: 0, sections: 0, eleves: 0, users: 0,
    evaluations: 0, frais: 0, paiements: 0,
  };

  const anneeScol = '2025-2026';
  let recuCounter = 0;

  // 30 écoles réparties sur les DRENAS — distribution biaisée vers Abidjan (réaliste)
  const nbEcolesParDrena = [4, 4, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1]; // total 30
  let ecoleGlobalIdx = 0;

  // Pour les top écoles, on veut une variance des moyennes — chaque école
  // se voit assigner un coefficient de "performance" entre 8 et 16.
  for (let d = 0; d < DRENAS.length; d++) {
    const drena = DRENAS[d];
    const nbEcoles = nbEcolesParDrena[d];

    for (let e = 0; e < nbEcoles; e++) {
      const type = pickWeighted(TYPES_ETAB).type;
      const ville = pick(drena.villes);
      const nom = nomEcole(type, ville, ecoleGlobalIdx);
      const codeIepp = pick(drena.iepps);
      ecoleGlobalIdx++;

      const ecoleId = new Types.ObjectId();
      const school = {
        _id: ecoleId, nom, ville, pays: 'CI',
        typeEtablissement: type,
        adminEmail: `admin${ecoleGlobalIdx}@${nom.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12)}.ci`,
        statut: Math.random() < 0.85 ? 'active' : (Math.random() < 0.7 ? 'trial' : 'suspended'),
        trialEndsAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        devise: 'XOF',
        telephone: `+225 ${range(1, 9)}${range(10, 99)} ${range(100, 999)} ${range(100, 999)}`,
        adresse: `Quartier ${pick(['Centre','Plateau','Belleville','Yopougon-Selmer','Akéikoi'])}, ${ville}`,
        typeGestion: pick(['prive_laic', 'prive_catholique', 'prive_protestant', 'prive_musulman', 'public']),
        numeroAgrement: `AG-${range(2010, 2024)}-${String(range(1, 9999)).padStart(4, '0')}`,
        codeIepp, regionDrena: drena.region,
        adminCompteActif: Math.random() < 0.9,
        // createdAt étalé sur les 18 derniers mois pour faire vivre la courbe d'adoption
        createdAt: new Date(Date.now() - range(0, 18) * 30 * 24 * 60 * 60 * 1000),
      };
      await School.create(school);
      progress.schools++;

      const performance = 9 + Math.random() * 7; // moyenne base [9-16]
      const niveaux = niveauxPourType(type);

      // Sections : 1-3 par niveau
      const sectionDocs: Array<{ _id: Types.ObjectId; nom: string; niveau: string }> = [];
      for (const niveau of niveaux) {
        const nbClasses = range(1, 3);
        for (let c = 0; c < nbClasses; c++) {
          const sectionId = new Types.ObjectId();
          sectionDocs.push({ _id: sectionId, nom: `${niveau}-${String.fromCharCode(65 + c)}`, niveau });
          await Section.create({
            _id: sectionId,
            ecoleId, nom: `${niveau}-${String.fromCharCode(65 + c)}`,
            niveau, capacite: range(25, 45), anneeScol, active: true,
          });
          progress.sections++;
        }
      }

      // Enseignants — 1 par section + 1-2 polyvalents
      const enseignantIds: Types.ObjectId[] = [];
      const nbEns = sectionDocs.length + range(1, 3);
      const ensDocs: Array<Record<string, unknown>> = [];
      const pwd = await hash('Doniso2026!', 10);
      for (let i = 0; i < nbEns; i++) {
        const ensId = new Types.ObjectId();
        enseignantIds.push(ensId);
        ensDocs.push({
          _id: ensId,
          email: `ens${i}.${ecoleGlobalIdx}@${nom.toLowerCase().replace(/[^a-z]/g, '').slice(0, 8)}.ci`,
          passwordHash: pwd, roles: ['ENSEIGNANT'], ecoleId: ecoleId.toString(),
          prenom: pick([...PRENOMS_F, ...PRENOMS_M]),
          nom: pick(NOMS), mfaSecret: null, smsOptIn: true,
        });
        progress.users++;
      }
      await User.insertMany(ensDocs);

      // Affecte un enseignant à chaque section
      for (let i = 0; i < sectionDocs.length; i++) {
        await Section.updateOne(
          { _id: sectionDocs[i]._id },
          { $set: { enseignantId: enseignantIds[i % enseignantIds.length] } },
        );
      }

      // Élèves — répartition par section + parité ~50/50
      const eleveDocs: Array<{ _id: Types.ObjectId; sectionId: Types.ObjectId; niveau: string }> = [];
      for (const section of sectionDocs) {
        const effectif = range(20, 38);
        const batch: Array<Record<string, unknown>> = [];
        for (let s = 0; s < effectif; s++) {
          const isFille = Math.random() < 0.49; // léger biais — réaliste sur certains cycles
          const eleveId = new Types.ObjectId();
          batch.push({
            _id: eleveId, ecoleId, sectionId: section._id, parentIds: [],
            nom: pick(NOMS),
            prenom: isFille ? pick(PRENOMS_F) : pick(PRENOMS_M),
            dateNaissance: dateNaissancePourNiveau(section.niveau),
            genre: isFille ? 'Fille' : 'Garçon',
            actif: true, responsablesLegaux: [], consentementImage: { accord: false },
            vulnerabilite: genererVulnerabilite(drena.region),
          });
          eleveDocs.push({ _id: eleveId, sectionId: section._id, niveau: section.niveau });
        }
        await Eleve.insertMany(batch);
        progress.eleves += batch.length;
      }

      // Évaluations — uniquement pour primaire/collège/lycée
      const eleveEvaluables = eleveDocs.filter(
        (e) => !NIVEAUX_MATERNELLE.includes(e.niveau),
      );
      const evalBatch: Array<Record<string, unknown>> = [];
      for (const eleve of eleveEvaluables) {
        const matieres = matieresPourNiveau(eleve.niveau);
        // 2 trimestres T1 + T2 (laisse T3 vide pour l'effet "année en cours")
        for (const trimestre of ['T1', 'T2']) {
          for (const m of matieres) {
            // Note centrée sur la performance de l'école, écart-type 2
            const note = clamp(gaussian(performance, 2.3), 0, 20);
            evalBatch.push({
              ecoleId, eleveId: eleve._id, sectionId: eleve.sectionId,
              matiere: m.libelle, type: 'devoir',
              note: Math.round(note * 100) / 100, bareme: 20, coefficient: m.coef,
              trimestre, anneeScol,
              dateEval: new Date(2025, trimestre === 'T1' ? 10 : 1, range(1, 28)),
              saisiPar: enseignantIds[0], commentaire: null,
            });
          }
        }
      }
      // Bulk insert pour la perf
      if (evalBatch.length > 0) {
        for (let i = 0; i < evalBatch.length; i += 500) {
          await Evaluation.insertMany(evalBatch.slice(i, i + 500));
        }
        progress.evaluations += evalBatch.length;
      }

      // Frais : 1-3 par élève, 60-90% au moins partiellement payés
      const fraisBatch: Array<Record<string, unknown>> = [];
      const paiementBatch: Array<Record<string, unknown>> = [];
      const tauxRecouvrementEcole = 0.55 + Math.random() * 0.35; // école entre 55 et 90%

      for (const eleve of eleveDocs) {
        const nbFrais = range(1, 3);
        const montantUnit = pick([20_000, 25_000, 30_000, 50_000, 75_000]);
        for (let f = 0; f < nbFrais; f++) {
          const fraisId = new Types.ObjectId();
          const montantDu = montantUnit;
          const paye = Math.random() < tauxRecouvrementEcole;
          const paiementPartiel = paye && Math.random() < 0.2;
          const montantPaye = paye ? (paiementPartiel ? Math.floor(montantDu * 0.5) : montantDu) : 0;
          const statut = montantPaye === 0 ? 'IMPAYE'
                       : montantPaye < montantDu ? 'PARTIEL' : 'SOLDE';

          fraisBatch.push({
            _id: fraisId, ecoleId, eleveId: eleve._id,
            libelle: pick(['Inscription', 'Mensualité Octobre', 'Mensualité Novembre',
                           'Mensualité Décembre', 'Cantine', 'Sortie scolaire']),
            type: pick(['INSCRIPTION', 'MENSUALITE', 'CANTINE', 'SORTIE']),
            montantDu, montantPaye, statut, anneeScol,
            dateEcheance: new Date(2025, range(8, 11), range(1, 28)),
          });
          progress.frais++;

          if (paye) {
            recuCounter++;
            const isMobileMoney = Math.random() < 0.45;
            paiementBatch.push({
              ecoleId, fraisId, eleveId: eleve._id, montant: montantPaye,
              modePaiement: isMobileMoney ? 'MOBILE_MONEY' : pick(['ESPECES', 'ESPECES', 'CHEQUE']),
              reference: isMobileMoney ? `DON-${Date.now()}-${recuCounter}` : null,
              saisiPar: enseignantIds[0].toString(),
              numeroRecu: `REC-2025-${String(recuCounter).padStart(6, '0')}`,
              date: new Date(2025, range(8, 11), range(1, 28)),
            });
            progress.paiements++;
          }
        }
      }
      for (let i = 0; i < fraisBatch.length; i += 500) await Frais.insertMany(fraisBatch.slice(i, i + 500));
      for (let i = 0; i < paiementBatch.length; i += 500) await Paiement.insertMany(paiementBatch.slice(i, i + 500));

      console.log(`  ✓ [${ecoleGlobalIdx}/30] ${nom} — ${eleveDocs.length} élèves, ${enseignantIds.length} ens., perf ≈ ${performance.toFixed(1)}/20`);
    }
  }

  // ── Compte démo ministre ────────────────────────────────────────────────
  const pwdAdmin = await hash('MENA-CI-2026!', 10);
  await User.deleteMany({ email: { $in: ['ministre@mena.ci', 'inspecteur@iepp.ci', 'dren@drena.ci'] } });
  await User.insertMany([
    {
      email: 'ministre@mena.ci', passwordHash: pwdAdmin,
      roles: ['SUPERVISEUR_MENA'], ecoleId: 'mena-national',
      prenom: 'Cabinet', nom: 'Ministériel',
      telephone: '+225 27 20 21 00 00', smsOptIn: false,
      mfaSecret: null, scopeIepp: null, scopeRegion: null,
    },
    {
      email: 'dren-bouake@drena.ci', passwordHash: pwdAdmin,
      roles: ['SUPERVISEUR_DRENA'], ecoleId: 'drena-bouake',
      prenom: 'Direction', nom: 'Régionale',
      smsOptIn: false, mfaSecret: null, scopeRegion: 'Bouaké',
    },
    {
      email: 'iepp-abidjan@iepp.ci', passwordHash: pwdAdmin,
      roles: ['SUPERVISEUR_IEPP'], ecoleId: 'iepp-abj-01-a',
      prenom: 'Inspection', nom: 'Préscolaire-Primaire',
      smsOptIn: false, mfaSecret: null, scopeIepp: 'IEPP-ABJ-01-A',
    },
  ]);
  progress.users += 3;

  console.log('\n════════════════════════════════════════════════════════════════');
  console.log('✅  Seed démo MENA-CI terminé');
  console.log('════════════════════════════════════════════════════════════════');
  console.log(`   Écoles       : ${progress.schools}`);
  console.log(`   Sections     : ${progress.sections}`);
  console.log(`   Élèves       : ${progress.eleves.toLocaleString('fr-FR')}`);
  console.log(`   Enseignants  : ${progress.users - 3}`);
  console.log(`   Évaluations  : ${progress.evaluations.toLocaleString('fr-FR')}`);
  console.log(`   Frais        : ${progress.frais.toLocaleString('fr-FR')}`);
  console.log(`   Paiements    : ${progress.paiements.toLocaleString('fr-FR')}`);
  console.log('\n🔐  Comptes démo créés (mot de passe : MENA-CI-2026!) :');
  console.log('   ▸ ministre@mena.ci         — vue Pilotage National');
  console.log('   ▸ dren-bouake@drena.ci     — vue Pilotage DRENA Bouaké');
  console.log('   ▸ iepp-abidjan@iepp.ci     — vue Pilotage IEPP-ABJ-01-A');

  await mongoose.disconnect();
}

seed().catch((err) => { console.error('❌  Seed échoué :', err); void mongoose.disconnect(); process.exit(1); });
