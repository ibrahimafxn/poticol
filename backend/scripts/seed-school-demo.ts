/**
 * Seed cible pour une ecole existante.
 *
 * Usage:
 *   npx ts-node -r tsconfig-paths/register scripts/seed-school-demo.ts <ecoleId>
 *
 * Le script nettoie uniquement les donnees rattachees a cette ecole et
 * conserve les comptes de direction deja crees.
 */
import 'dotenv/config';
import mongoose, { Types } from 'mongoose';
import { hash } from 'bcryptjs';
import * as crypto from 'crypto';

if (process.env.NODE_ENV === 'production') {
  console.error('Refus d execution: NODE_ENV=production.');
  process.exit(1);
}

const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/doniso';
const ecoleIdArg = process.argv[2];

if (!ecoleIdArg || !Types.ObjectId.isValid(ecoleIdArg)) {
  console.error('Usage: npx ts-node -r tsconfig-paths/register scripts/seed-school-demo.ts <ecoleId>');
  process.exit(1);
}

const anneeScol = '2025-2026';
const ECOLE_ID = new Types.ObjectId(ecoleIdArg);

const School = mongoose.model('TargetSeedSchool', new mongoose.Schema({}, { collection: 'schools', strict: false }));
const User = mongoose.model('TargetSeedUser', new mongoose.Schema({}, { collection: 'users', strict: false }));
const Section = mongoose.model('TargetSeedSection', new mongoose.Schema({}, { collection: 'sections', strict: false }));
const Eleve = mongoose.model('TargetSeedEleve', new mongoose.Schema({}, { collection: 'eleves', strict: false }));
const Facility = mongoose.model('TargetSeedFacility', new mongoose.Schema({}, { collection: 'facilities', strict: false }));
const TeacherProfile = mongoose.model('TargetSeedTeacherProfile', new mongoose.Schema({}, { collection: 'teacher_profiles', strict: false }));
const Presence = mongoose.model('TargetSeedPresence', new mongoose.Schema({}, { collection: 'presences', strict: false }));
const Evaluation = mongoose.model('TargetSeedEvaluation', new mongoose.Schema({}, { collection: 'evaluations', strict: false }));
const EmploiDuTemps = mongoose.model('TargetSeedEmploiDuTemps', new mongoose.Schema({}, { collection: 'emploi_du_temps', strict: false }));
const EcoleProgramme = mongoose.model('TargetSeedEcoleProgramme', new mongoose.Schema({}, { collection: 'ecole_programmes', strict: false }));
const Frais = mongoose.model('TargetSeedFrais', new mongoose.Schema({}, { collection: 'frais', strict: false }));
const Paiement = mongoose.model('TargetSeedPaiement', new mongoose.Schema({}, { collection: 'paiements', strict: false }));
const PortfolioItem = mongoose.model('TargetSeedPortfolioItem', new mongoose.Schema({}, { collection: 'portfolio_items', strict: false }));
const Message = mongoose.model('TargetSeedMessage', new mongoose.Schema({}, { collection: 'messages', strict: false }));

const PRENOMS_F = ['Awa', 'Mariam', 'Fatou', 'Aminata', 'Sarah', 'Bintou', 'Kadiatou', 'Rokia', 'Yasmine', 'Assita'];
const PRENOMS_M = ['Adama', 'Ibrahim', 'Mamadou', 'Souleymane', 'Yao', 'Kouame', 'Moussa', 'Bakary', 'Brahima', 'Konan'];
const NOMS = ['Coulibaly', 'Diallo', 'Kone', 'Traore', 'Bamba', 'Toure', 'Ouattara', 'Camara', 'Fofana', 'Kouassi'];
const MATIERES = [
  { code: 'FR', libelle: 'Francais', coefficient: 3, horaireHebdo: 5 },
  { code: 'MATH', libelle: 'Mathematiques', coefficient: 5, horaireHebdo: 6 },
  { code: 'PC', libelle: 'Physique-Chimie', coefficient: 4, horaireHebdo: 4 },
  { code: 'SVT', libelle: 'SVT', coefficient: 3, horaireHebdo: 3 },
  { code: 'ANG', libelle: 'Anglais', coefficient: 2, horaireHebdo: 3 },
  { code: 'HG', libelle: 'Histoire-Geographie', coefficient: 2, horaireHebdo: 3 },
  { code: 'PHILO', libelle: 'Philosophie', coefficient: 2, horaireHebdo: 2 },
];
const MATIERES_A2 = [
  { code: 'FR', libelle: 'Francais', coefficient: 4, horaireHebdo: 6 },
  { code: 'PHILO', libelle: 'Philosophie', coefficient: 4, horaireHebdo: 5 },
  { code: 'ANG', libelle: 'Anglais', coefficient: 4, horaireHebdo: 4 },
  { code: 'HG', libelle: 'Histoire-Geographie', coefficient: 3, horaireHebdo: 4 },
  { code: 'MATH', libelle: 'Mathematiques', coefficient: 2, horaireHebdo: 3 },
  { code: 'EPS', libelle: 'Education physique et sportive', coefficient: 1, horaireHebdo: 2 },
];
const MATIERES_D = [
  { code: 'MATH', libelle: 'Mathematiques', coefficient: 5, horaireHebdo: 6 },
  { code: 'PC', libelle: 'Physique-Chimie', coefficient: 5, horaireHebdo: 5 },
  { code: 'SVT', libelle: 'SVT', coefficient: 5, horaireHebdo: 5 },
  { code: 'FR', libelle: 'Francais', coefficient: 3, horaireHebdo: 4 },
  { code: 'ANG', libelle: 'Anglais', coefficient: 2, horaireHebdo: 3 },
  { code: 'PHILO', libelle: 'Philosophie', coefficient: 2, horaireHebdo: 3 },
  { code: 'EPS', libelle: 'Education physique et sportive', coefficient: 1, horaireHebdo: 2 },
];
const TIMETABLE_COLORS: Record<string, string> = {
  Francais: '#1d4ed8',
  Mathematiques: '#7c3aed',
  'Physique-Chimie': '#ea580c',
  SVT: '#16a34a',
  Anglais: '#0891b2',
  'Histoire-Geographie': '#ca8a04',
  Philosophie: '#9333ea',
  'Education physique et sportive': '#dc2626',
  'Vie de classe': '#475569',
};

type SectionDoc = { _id: Types.ObjectId; nom: string; niveau: string; serie: string | null; enseignantId: Types.ObjectId };
type EleveDoc = {
  _id: Types.ObjectId;
  sectionId: Types.ObjectId;
  niveau: string;
  parentId: Types.ObjectId;
  enseignantId: Types.ObjectId;
  prenom: string;
  nom: string;
};

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function range(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function birthDateForLevel(niveau: string): Date {
  const ageByLevel: Record<string, number> = { '2nde': 16, '1ere': 17, Tle: 18 };
  const year = new Date().getFullYear() - (ageByLevel[niveau] ?? 16);
  return new Date(year, range(0, 11), range(1, 28));
}

function recentSchoolDays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.length < count) {
    if (![0, 6].includes(cursor.getDay())) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() - 1);
  }
  return days.reverse();
}

function presenceStatus(): string {
  const r = Math.random();
  if (r < 0.84) return 'present';
  if (r < 0.92) return 'absent';
  if (r < 0.97) return 'justifie';
  return 'cantine';
}

function note(base: number): number {
  const value = base + (Math.random() - 0.5) * 7;
  return Math.round(Math.max(3, Math.min(19, value)) * 100) / 100;
}

function matieresForSection(section: SectionDoc): typeof MATIERES {
  if (section.serie === 'A2') return MATIERES_A2;
  if (section.serie === 'D') return MATIERES_D;
  return MATIERES;
}

function buildTimetable(section: SectionDoc): Record<string, unknown>[] {
  const slots = [
    ['07:30', '08:25'],
    ['08:30', '09:25'],
    ['09:40', '10:35'],
    ['10:40', '11:35'],
    ['14:30', '15:25'],
    ['15:30', '16:25'],
  ];
  const matieres = matieresForSection(section);
  const docs: Record<string, unknown>[] = [];
  for (let jour = 0; jour < 5; jour++) {
    for (let slotIndex = 0; slotIndex < slots.length; slotIndex++) {
      const matiere = slotIndex === 5 && jour === 4
        ? { libelle: 'Vie de classe', code: 'VIE', coefficient: 1, horaireHebdo: 1 }
        : matieres[(jour + slotIndex) % matieres.length];
      docs.push({
        ecoleId: ECOLE_ID,
        sectionId: section._id,
        jour,
        heureDebut: slots[slotIndex][0],
        heureFin: slots[slotIndex][1],
        matiere: matiere.libelle,
        description: slotIndex < 4 ? `Cours ${matiere.libelle} - ${section.nom}` : `Travaux diriges / approfondissement - ${section.nom}`,
        couleur: TIMETABLE_COLORS[matiere.libelle] ?? '#1565c0',
      });
    }
  }
  return docs;
}

function encrypt(value: string | null): string | null {
  if (!value) return null;
  const raw = process.env.ENCRYPTION_KEY;
  if (!raw || !/^[0-9a-fA-F]{64}$/.test(raw)) {
    throw new Error('ENCRYPTION_KEY invalide ou absente: chiffrement seed impossible.');
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(raw, 'hex'), iv, { authTagLength: 16 });
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString('hex'), tag.toString('hex'), encrypted.toString('hex')].join(':');
}

function santePaiForStudent(): { sante: Record<string, unknown> | null; hasPai: boolean } {
  const r = Math.random();
  if (r > 0.32) return { sante: null, hasPai: false };

  const scenarios = [
    {
      allergies: 'Arachide - eviter tout aliment contenant des traces.',
      pathologies: 'Allergie alimentaire avec risque de reaction rapide.',
      traitements: 'Antihistaminique disponible au bureau de la vie scolaire. Appeler le parent si symptomes.',
      medecinContact: 'Dr Koffi, Centre medical Danane, +225 07 11 22 33 44',
    },
    {
      allergies: null,
      pathologies: 'Asthme intermittent.',
      traitements: 'Ventoline selon protocole PAI, eviter effort intense en cas de crise.',
      medecinContact: 'Dr Traore, CHR Man, +225 05 22 33 44 55',
    },
    {
      allergies: null,
      pathologies: 'Epilepsie stabilisee.',
      traitements: 'Surveillance adulte en EPS, protocole urgence transmis a la direction.',
      medecinContact: 'Dr Bamba, Clinique Sainte-Marie, +225 01 45 67 89 10',
    },
    {
      allergies: 'Poussiere et pollen.',
      pathologies: 'Rhinite allergique saisonniere.',
      traitements: 'Traitement oral le matin a domicile. Informer parent si crise persistante.',
      medecinContact: 'Dr Camara, Cabinet Medical Danane, +225 07 40 41 42 43',
    },
  ];
  const selected = pick(scenarios);
  return {
    hasPai: true,
    sante: {
      allergies: encrypt(selected.allergies),
      pathologies: encrypt(selected.pathologies),
      traitements: encrypt(selected.traitements),
      medecinContact: encrypt(selected.medecinContact),
      updatedAt: new Date(),
    },
  };
}

async function cleanTargetSchool(): Promise<void> {
  await Promise.all([
    Section.deleteMany({ ecoleId: ECOLE_ID }),
    Eleve.deleteMany({ ecoleId: ECOLE_ID }),
    Facility.deleteMany({ ecoleId: ECOLE_ID }),
    TeacherProfile.deleteMany({ ecoleId: ECOLE_ID }),
    Presence.deleteMany({ ecoleId: ECOLE_ID }),
    Evaluation.deleteMany({ ecoleId: ECOLE_ID }),
    EmploiDuTemps.deleteMany({ ecoleId: ECOLE_ID }),
    EcoleProgramme.deleteMany({ ecoleId: ECOLE_ID }),
    Frais.deleteMany({ ecoleId: ECOLE_ID }),
    Paiement.deleteMany({ ecoleId: ECOLE_ID }),
    PortfolioItem.deleteMany({ ecoleId: ECOLE_ID }),
    Message.deleteMany({ ecoleId: ECOLE_ID }),
    User.deleteMany({ ecoleId: ecoleIdArg, roles: { $in: ['ENSEIGNANT', 'PARENT'] } }),
  ]);
}

async function main(): Promise<void> {
  await mongoose.connect(MONGO_URI);

  const school = await School.findById(ECOLE_ID).lean() as Record<string, unknown> | null;
  if (!school) {
    throw new Error(`Ecole introuvable: ${ecoleIdArg}`);
  }

  await cleanTargetSchool();

  const passwordHash = await hash('Doniso2026!', 10);
  const schoolName = String(school.nom ?? 'Ecole cible');

  const sectionDefs = [
    { niveau: '2nde', serie: null, count: 2 },
    { niveau: '1ere', serie: 'A2', count: 1 },
    { niveau: '1ere', serie: 'D', count: 1 },
    { niveau: 'Tle', serie: 'A2', count: 1 },
    { niveau: 'Tle', serie: 'D', count: 1 },
  ];

  const sections: SectionDoc[] = [];
  const teacherDocs: Record<string, unknown>[] = [];

  for (const def of sectionDefs) {
    for (let i = 0; i < def.count; i++) {
      const teacherId = new Types.ObjectId();
      const teacherName = `${def.niveau}${def.serie ? '-' + def.serie : ''}-${String.fromCharCode(65 + i)}`;
      teacherDocs.push({
        _id: teacherId,
        email: `ens.${teacherName.toLowerCase()}@demo-doniso.ci`,
        passwordHash,
        roles: ['ENSEIGNANT'],
        ecoleId: ecoleIdArg,
        prenom: pick([...PRENOMS_F, ...PRENOMS_M]),
        nom: pick(NOMS),
        mfaSecret: null,
        smsOptIn: true,
      });
      sections.push({
        _id: new Types.ObjectId(),
        nom: `${def.niveau}${def.serie ? ' ' + def.serie : ''} ${String.fromCharCode(65 + i)}`,
        niveau: def.niveau,
        serie: def.serie,
        enseignantId: teacherId,
      });
    }
  }

  await User.insertMany(teacherDocs);
  await Section.insertMany(sections.map((s) => ({
    _id: s._id,
    ecoleId: ECOLE_ID,
    nom: s.nom,
    niveau: s.niveau,
    serie: s.serie,
    enseignantId: s.enseignantId,
    capacite: 45,
    anneeScol,
    active: true,
  })));

  const programmeKeys = new Map<string, { niveau: string; serie: string | null; matieres: typeof MATIERES }>();
  for (const section of sections) {
    programmeKeys.set(`${section.niveau}:${section.serie ?? ''}`, {
      niveau: section.niveau,
      serie: section.serie,
      matieres: matieresForSection(section),
    });
  }
  const programmeDocs = [...programmeKeys.values()].map((program) => ({
    ecoleId: ECOLE_ID,
    niveau: program.niveau,
    serie: program.serie,
    matieres: program.matieres.map((m) => ({
      code: m.code,
      libelle: m.libelle,
      coefficient: m.coefficient,
      horaireHebdo: m.horaireHebdo,
      obligatoire: true,
    })),
    domaines: [],
    customise: true,
  }));
  await EcoleProgramme.insertMany(programmeDocs);

  const timetableBatch = sections.flatMap((section) => buildTimetable(section));
  await EmploiDuTemps.insertMany(timetableBatch);

  await TeacherProfile.insertMany(sections.map((s) => ({
    ecoleId: ECOLE_ID,
    enseignantId: s.enseignantId,
    statutEmploi: pick(['CDI', 'CDD', 'contractuel']),
    diplomes: [{ niveau: pick(['licence', 'master', 'CAPES']), institution: 'ENS Abidjan', anneeObtention: range(2012, 2024), intitule: 'Sciences de l education' }],
    specialisation: pick(MATIERES).libelle,
    anneeExperience: range(2, 18),
    dateEmbauche: new Date(range(2014, 2025), range(0, 8), range(1, 28)),
    diplomePrincipal: pick(['licence', 'master', 'CAPES']),
  })));

  await Facility.insertMany([
    ...sections.map((s) => ({
      ecoleId: ECOLE_ID,
      nom: `Salle ${s.nom}`,
      type: 'salle_classe',
      superficie: range(45, 75),
      capacite: 45,
      etat: pick(['bon', 'bon', 'acceptable']),
      equipements: ['tableau', 'tables-bancs', 'ventilateur'],
      actif: true,
    })),
    { ecoleId: ECOLE_ID, nom: 'Bureau direction', type: 'bureau', superficie: 24, capacite: 4, etat: 'bon', equipements: ['ordinateur', 'armoire'], actif: true },
    { ecoleId: ECOLE_ID, nom: 'Bibliotheque', type: 'bibliotheque', superficie: 60, capacite: 35, etat: 'bon', equipements: ['rayonnages', 'coin lecture'], actif: true },
    { ecoleId: ECOLE_ID, nom: 'Bloc sanitaire eleves', type: 'bloc_sanitaire', superficie: 42, capacite: null, etat: 'acceptable', equipements: ['lavabos'], actif: true },
  ]);

  const eleves: EleveDoc[] = [];
  const parentDocs: Record<string, unknown>[] = [];
  const eleveDocs: Record<string, unknown>[] = [];

  for (const section of sections) {
    const effectif = range(24, 32);
    for (let i = 0; i < effectif; i++) {
      const isGirl = Math.random() < 0.48;
      const parentId = new Types.ObjectId();
      const eleveId = new Types.ObjectId();
      const prenomParent = pick(isGirl ? PRENOMS_F : PRENOMS_M);
      const nom = pick(NOMS);
      const prenomEleve = isGirl ? pick(PRENOMS_F) : pick(PRENOMS_M);
      const health = santePaiForStudent();

      parentDocs.push({
        _id: parentId,
        email: `parent.${eleveId.toString().slice(-8)}@demo-doniso.ci`,
        passwordHash,
        roles: ['PARENT'],
        ecoleId: ecoleIdArg,
        prenom: prenomParent,
        nom,
        telephone: `+225 07 ${range(10, 99)} ${range(10, 99)} ${range(10, 99)} ${range(10, 99)}`,
        mfaSecret: null,
        smsOptIn: true,
      });

      eleveDocs.push({
        _id: eleveId,
        ecoleId: ECOLE_ID,
        sectionId: section._id,
        parentIds: [parentId],
        prenom: prenomEleve,
        nom,
        dateNaissance: birthDateForLevel(section.niveau),
        genre: isGirl ? 'Fille' : 'Garçon',
        actif: true,
        inscritCantine: Math.random() < 0.35,
        nationalite: Math.random() < 0.92 ? 'CI' : pick(['ML', 'BF', 'GN']),
        responsablesLegaux: [{
          type: 'pere',
          prenom: prenomParent,
          nom,
          telephone: `+225 07 ${range(10, 99)} ${range(10, 99)} ${range(10, 99)} ${range(10, 99)}`,
          email: `parent.${eleveId.toString().slice(-8)}@demo-doniso.ci`,
          adresse: 'Danane',
          situationFamiliale: null,
          autoriteParentale: true,
        }],
        consentementImage: { accord: Math.random() < 0.7, dateSignature: new Date(), dateRetrait: null },
        sante: health.sante,
        vulnerabilite: {
          situationHandicap: health.hasPai ? Math.random() < 0.15 : Math.random() < 0.02,
          typeHandicap: null,
          amenagementRequis: health.hasPai,
          orphelin: Math.random() < 0.08 ? 'partiel' : 'non',
          deplaceInterne: Math.random() < 0.04,
          enfantRefugie: Math.random() < 0.02,
          risqueDecrochage: Math.random() < 0.08 ? 'surveille' : 'aucun',
          priseEnChargeSociale: Math.random() < 0.12,
          observations: null,
          miseAJour: new Date(),
        },
      });
      eleves.push({
        _id: eleveId,
        sectionId: section._id,
        niveau: section.niveau,
        parentId,
        enseignantId: section.enseignantId,
        prenom: prenomEleve,
        nom,
      });
    }
  }

  await User.insertMany(parentDocs);
  await Eleve.insertMany(eleveDocs);

  const presenceDates = recentSchoolDays(10);
  const presenceBatch: Record<string, unknown>[] = [];
  for (const eleve of eleves) {
    for (const date of presenceDates) {
      for (const session of ['matin', 'apres_midi']) {
        const statut = presenceStatus();
        presenceBatch.push({
          ecoleId: ECOLE_ID,
          eleveId: eleve._id,
          sectionId: eleve.sectionId,
          date,
          session,
          statut,
          note: statut === 'absent'
            ? pick(['Absence non signalee par la famille', 'Absence a verifier', 'Parent a contacter'])
            : (statut === 'justifie' ? pick(['Certificat medical recu', 'Mot du parent recu', 'Rendez-vous familial signale']) : null),
          saisiPar: eleve.enseignantId.toString(),
        });
      }
    }
  }
  await Presence.insertMany(presenceBatch);

  const paiEleves = eleveDocs.filter((e) => e.sante).length;
  const absentEvents = presenceBatch.filter((p) => p.statut === 'absent').length;
  const justifiedEvents = presenceBatch.filter((p) => p.statut === 'justifie').length;

  const messageBatch: Record<string, unknown>[] = [];
  const expireAt = new Date(Date.now() + 365 * 24 * 3600 * 1000);
  for (const eleve of eleves.slice(0, Math.min(70, eleves.length))) {
    const createdAt = new Date(Date.now() - range(1, 20) * 24 * 3600 * 1000);
    const hasHealth = eleveDocs.some((doc) => String(doc._id) === eleve._id.toString() && doc.sante);
    const parentToTeacher = hasHealth
      ? `Bonjour, je confirme que le PAI de ${eleve.prenom} est a jour. Merci de me prevenir en cas de symptomes.`
      : pick([
          `Bonjour, ${eleve.prenom} sera absent ce matin pour rendez-vous familial.`,
          `Bonjour, pouvez-vous me confirmer la reception du justificatif d absence de ${eleve.prenom} ?`,
          `Bonjour, ${eleve.prenom} a oublie son cahier de liaison. Je le remettrai demain.`,
          `Bonjour, merci pour le suivi. Pouvez-vous me dire comment se passe la participation de ${eleve.prenom} ?`,
        ]);
    messageBatch.push({
      ecoleId: ECOLE_ID,
      expediteurId: eleve.parentId,
      destinataireId: eleve.enseignantId,
      sujet: hasHealth ? `PAI - ${eleve.prenom} ${eleve.nom}` : pick(['Absence a justifier', 'Suivi scolaire', 'Information parent']),
      corps: encrypt(parentToTeacher),
      lu: Math.random() < 0.72,
      expireAt,
      createdAt,
    });

    messageBatch.push({
      ecoleId: ECOLE_ID,
      expediteurId: eleve.enseignantId,
      destinataireId: eleve.parentId,
      sujet: pick(['Reponse suivi absence', 'Information vie scolaire', 'Point hebdomadaire']),
      corps: encrypt(pick([
        `Bonjour, nous avons bien note l information concernant ${eleve.prenom}.`,
        `Bonjour, ${eleve.prenom} a repris les cours normalement. Merci pour votre retour.`,
        `Bonjour, merci de fournir le justificatif d absence au plus tard demain matin.`,
        `Bonjour, ${eleve.prenom} progresse bien. Nous restons attentifs a son assiduite.`,
      ])),
      lu: Math.random() < 0.55,
      expireAt,
      createdAt: new Date(createdAt.getTime() + range(1, 7) * 3600 * 1000),
    });
  }
  await Message.insertMany(messageBatch);

  const evalBatch: Record<string, unknown>[] = [];
  for (const eleve of eleves) {
    const base = eleve.niveau === 'Tle' ? 11.5 : 12.5;
    const section = sections.find((item) => item._id.equals(eleve.sectionId));
    const matieres = section ? matieresForSection(section) : MATIERES;
    for (const trimestre of ['T1', 'T2']) {
      for (const matiere of matieres) {
        evalBatch.push({
          ecoleId: ECOLE_ID,
          eleveId: eleve._id,
          sectionId: eleve.sectionId,
          matiere: matiere.libelle,
          type: 'devoir',
          note: note(base),
          bareme: 20,
          coefficient: matiere.coefficient,
          trimestre,
          anneeScol,
          dateEval: new Date(2025, trimestre === 'T1' ? 10 : 1, range(1, 28)),
          commentaire: null,
          saisiPar: sections[0].enseignantId,
        });
      }
    }
  }
  await Evaluation.insertMany(evalBatch);

  const fraisBatch: Record<string, unknown>[] = [];
  const paiementBatch: Record<string, unknown>[] = [];
  let receipt = 0;
  for (const eleve of eleves) {
    for (const item of [
      { libelle: 'Inscription annuelle', type: 'INSCRIPTION', montantDu: 50000 },
      { libelle: 'Mensualite Mai', type: 'MENSUALITE', montantDu: 30000 },
      { libelle: 'Fournitures pedagogiques', type: 'MATERIEL', montantDu: 15000 },
    ]) {
      const fraisId = new Types.ObjectId();
      const payState = Math.random();
      const montantPaye = payState < 0.58 ? item.montantDu : (payState < 0.78 ? Math.floor(item.montantDu / 2) : 0);
      const statut = montantPaye === 0 ? 'IMPAYE' : (montantPaye < item.montantDu ? 'PARTIEL' : 'SOLDE');
      fraisBatch.push({
        _id: fraisId,
        ecoleId: ECOLE_ID,
        eleveId: eleve._id,
        ...item,
        montantPaye,
        statut,
        anneeScol,
        dateEcheance: new Date(2026, 4, range(1, 28)),
      });
      if (montantPaye > 0) {
        receipt++;
        paiementBatch.push({
          ecoleId: ECOLE_ID,
          fraisId,
          eleveId: eleve._id,
          montant: montantPaye,
          modePaiement: Math.random() < 0.45 ? 'MOBILE_MONEY' : 'ESPECES',
          reference: `DEMO-${ecoleIdArg.slice(-6)}-${receipt}`,
          saisiPar: sections[0].enseignantId.toString(),
          numeroRecu: `DAN-${ecoleIdArg.slice(-6)}-2026-${String(receipt).padStart(5, '0')}`,
          date: new Date(2026, 4, range(1, 20)),
        });
      }
    }
  }
  await Frais.insertMany(fraisBatch);
  await Paiement.insertMany(paiementBatch);

  await School.updateOne(
    { _id: ECOLE_ID },
    {
      $set: {
        typeEtablissement: 'lycee',
        statut: 'active',
        adminCompteActif: true,
        pays: school.pays ?? 'CI',
        devise: school.devise ?? 'XOF',
        regionDrena: school.regionDrena ?? 'Man',
        codeIepp: school.codeIepp ?? 'IEPP-MAN-01',
      },
    },
  );

  console.log(`Seed termine pour ${schoolName} (${ecoleIdArg})`);
  console.log(`Sections: ${sections.length}`);
  console.log(`Enseignants: ${teacherDocs.length}`);
  console.log(`Parents: ${parentDocs.length}`);
  console.log(`Eleves: ${eleves.length}`);
  console.log(`Presences: ${presenceBatch.length}`);
  console.log(`Absences non justifiees: ${absentEvents}`);
  console.log(`Absences justifiees: ${justifiedEvents}`);
  console.log(`Fiches sante/PAI: ${paiEleves}`);
  console.log(`Messages parent-ecole: ${messageBatch.length}`);
  console.log(`Programmes cours: ${programmeDocs.length}`);
  console.log(`Creneaux emploi du temps: ${timetableBatch.length}`);
  console.log(`Evaluations: ${evalBatch.length}`);
  console.log(`Frais: ${fraisBatch.length}`);
  console.log(`Paiements: ${paiementBatch.length}`);
  console.log('Mot de passe des comptes demo enseignants/parents: Doniso2026!');

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error('Seed echoue:', error);
  await mongoose.disconnect();
  process.exit(1);
});
