/**
 * Catalogue officiel des programmes scolaires de Côte d'Ivoire (MENA-CI / DPFC).
 *
 * Source : Ministère de l'Éducation Nationale et de l'Alphabétisation
 * (https://www.education.gouv.ci/) — programmes APC en vigueur.
 *
 * Ce fichier est la SOURCE UNIQUE DE VÉRITÉ pour le pré-remplissage des
 * programmes d'école. Chaque école pourra ensuite customiser librement
 * (coefficients, horaires, ajout/retrait de matières) — voir EcoleProgramme.
 *
 * Convention :
 *  - préscolaire / primaire / collège : programme par `niveau` uniquement
 *  - 2nde : tronc commun (un seul programme)
 *  - 1ère / Tle : programme par `(niveau, série)` car les coefficients
 *    et matières diffèrent par série (A1/A2/C/D/E/T/Pro)
 */

import { NiveauSection, SerieLycee } from '../sections/section.schema';

export { SerieLycee };

/** Label humain pour chaque série. */
export const SERIE_LABELS: Record<SerieLycee, string> = {
  [SerieLycee.A1]: 'A1 — Lettres-Maths',
  [SerieLycee.A2]: 'A2 — Lettres-Langues',
  [SerieLycee.C]: 'C — Maths-Physique',
  [SerieLycee.D]: 'D — Sciences Expérimentales',
  [SerieLycee.E]: 'E — Maths-Technique',
  [SerieLycee.TI]: 'T — Industriel',
  [SerieLycee.TG]: 'T — Gestion',
  [SerieLycee.PRO_COMPTA]: 'Pro — Comptabilité',
  [SerieLycee.PRO_COMMERCE]: 'Pro — Commerce',
  [SerieLycee.PRO_SECRETARIAT]: 'Pro — Secrétariat',
  [SerieLycee.PRO_INDUSTRIEL]: 'Pro — Industriel',
};

/** Définition d'une matière dans un programme officiel. */
export interface MatiereProgramme {
  /** Code court stable (utilisé pour stocker dans Evaluation.matiere). */
  code: string;
  /** Libellé affiché à l'utilisateur. */
  libelle: string;
  /** Coefficient officiel (valeur indicative, l'école peut customiser). */
  coefficient: number;
  /** Horaire hebdomadaire indicatif (en heures). */
  horaireHebdo?: number;
  /** Matière obligatoire (true) ou optionnelle (false). */
  obligatoire: boolean;
}

/** Programme officiel pour un (niveau, série?). */
export interface ProgrammeOfficiel {
  niveau: NiveauSection;
  /** Série uniquement pour 1ère/Tle. null/undefined pour les autres. */
  serie?: SerieLycee | null;
  /** Domaines / thèmes pour le préscolaire (pas de matières au sens strict). */
  domaines?: string[];
  matieres: MatiereProgramme[];
}

// ═══════════════════════════════════════════════════════════════════════════
//  PRÉSCOLAIRE (TPS / PS / MS / GS) — Approche par domaines
// ═══════════════════════════════════════════════════════════════════════════
//  Pas de notation chiffrée au préscolaire. On garde 4 domaines APC officiels
//  pour permettre le rattachement des compétences (référentiel existant).
// ═══════════════════════════════════════════════════════════════════════════

const DOMAINES_PRESCOLAIRE = [
  'Langage',
  'Mathématiques',
  'Éducation sensorielle et motrice',
  'Éducation artistique',
  'Découverte du monde',
];

const PROGRAMME_PRESCOLAIRE_VIDE: MatiereProgramme[] = [];

// ═══════════════════════════════════════════════════════════════════════════
//  PRIMAIRE (CP1 → CM2)
// ═══════════════════════════════════════════════════════════════════════════
//  Matières communes ; coefficients indicatifs DPFC (CEPE en CM2).
// ═══════════════════════════════════════════════════════════════════════════

const MATIERES_PRIMAIRE_CP: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 12,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 3,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'EMU',
    libelle: 'Éveil au milieu',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'AEC',
    libelle: "Activités d'Expression et de Création",
    coefficient: 1,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'Éducation Physique et Sportive',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_PRIMAIRE_CE: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 10,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 3,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'SCI',
    libelle: 'Sciences et Technologie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: "Éducation aux Droits de l'Homme et à la Citoyenneté",
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'AEC',
    libelle: "Activités d'Expression et de Création",
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'Éducation Physique et Sportive',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: false,
  },
];

const MATIERES_PRIMAIRE_CM: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 10,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 4,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'SCI',
    libelle: 'Sciences et Technologie',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: "Éducation aux Droits de l'Homme et à la Citoyenneté",
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'AEC',
    libelle: "Activités d'Expression et de Création",
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'Éducation Physique et Sportive',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: false,
  },
];

// ═══════════════════════════════════════════════════════════════════════════
//  COLLÈGE (6e → 3e) — Préparation au BEPC en 3e
// ═══════════════════════════════════════════════════════════════════════════

const MATIERES_COLLEGE_6_5: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'SVT',
    libelle: 'Sciences de la Vie et de la Terre',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: "Éducation aux Droits de l'Homme et à la Citoyenneté",
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'Éducation Physique et Sportive',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ARTS',
    libelle: 'Arts Plastiques / Musique',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: false,
  },
];

const MATIERES_COLLEGE_4_3: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'LV2',
    libelle: 'Langue Vivante 2 (Espagnol/Allemand)',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'SVT',
    libelle: 'Sciences de la Vie et de la Terre',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: "Éducation aux Droits de l'Homme et à la Citoyenneté",
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'Éducation Physique et Sportive',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ARTS',
    libelle: 'Arts Plastiques / Musique',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: false,
  },
];

// ═══════════════════════════════════════════════════════════════════════════
//  LYCÉE — 2nde (tronc commun pré-orientation A/C/D)
// ═══════════════════════════════════════════════════════════════════════════

const MATIERES_SECONDE: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'LV2',
    libelle: 'Langue Vivante 2',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'SVT',
    libelle: 'Sciences de la Vie et de la Terre',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: "Éducation aux Droits de l'Homme et à la Citoyenneté",
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'Éducation Physique et Sportive',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

// ═══════════════════════════════════════════════════════════════════════════
//  LYCÉE — 1ère / Tle par série
//  Coefficients alignés sur le BAC ivoirien (DECO / MEN).
// ═══════════════════════════════════════════════════════════════════════════

const MATIERES_LYCEE_A1: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 4,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'LV2',
    libelle: 'Langue Vivante 2',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_A2: MatiereProgramme[] = [
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 4,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'LV2',
    libelle: 'Langue Vivante 2',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_C: MatiereProgramme[] = [
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 6,
    horaireHebdo: 8,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 5,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'SVT',
    libelle: 'Sciences de la Vie et de la Terre',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'LV2',
    libelle: 'Langue Vivante 2',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: false,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_D: MatiereProgramme[] = [
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'SVT',
    libelle: 'Sciences de la Vie et de la Terre',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'LV2',
    libelle: 'Langue Vivante 2',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: false,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_E: MatiereProgramme[] = [
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 5,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'TECH',
    libelle: 'Technologie / Construction',
    coefficient: 5,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais (LV1)',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'HG',
    libelle: 'Histoire-Géographie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_TI: MatiereProgramme[] = [
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 4,
    horaireHebdo: 5,
    obligatoire: true,
  },
  {
    code: 'TECH',
    libelle: 'Technologie industrielle',
    coefficient: 5,
    horaireHebdo: 8,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'DESS',
    libelle: 'Dessin technique',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_TG: MatiereProgramme[] = [
  {
    code: 'COMPTA',
    libelle: 'Comptabilité',
    coefficient: 5,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'ECO',
    libelle: 'Économie',
    coefficient: 4,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'DROIT',
    libelle: 'Droit',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PHIL',
    libelle: 'Philosophie',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais commercial',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'INFO',
    libelle: 'Informatique de gestion',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_PRO_COMPTA: MatiereProgramme[] = [
  {
    code: 'COMPTA',
    libelle: 'Comptabilité',
    coefficient: 5,
    horaireHebdo: 7,
    obligatoire: true,
  },
  {
    code: 'ECO',
    libelle: "Économie d'entreprise",
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'DROIT',
    libelle: 'Droit',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques appliquées',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'INFO',
    libelle: 'Informatique',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_PRO_COMMERCE: MatiereProgramme[] = [
  {
    code: 'COMM',
    libelle: 'Techniques commerciales',
    coefficient: 5,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'COMPTA',
    libelle: 'Comptabilité',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'ECO',
    libelle: "Économie d'entreprise",
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'DROIT',
    libelle: 'Droit',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'INFO',
    libelle: 'Informatique',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais commercial',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_PRO_SECRETARIAT: MatiereProgramme[] = [
  {
    code: 'BUR',
    libelle: 'Techniques bureautiques',
    coefficient: 5,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'COMM',
    libelle: 'Communication écrite et orale',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'COMPTA',
    libelle: 'Comptabilité de base',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'INFO',
    libelle: 'Informatique',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'DROIT',
    libelle: 'Droit',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

const MATIERES_LYCEE_PRO_INDUSTRIEL: MatiereProgramme[] = [
  {
    code: 'TECH',
    libelle: 'Technologie professionnelle',
    coefficient: 5,
    horaireHebdo: 8,
    obligatoire: true,
  },
  {
    code: 'ATEL',
    libelle: 'Atelier / Travaux pratiques',
    coefficient: 4,
    horaireHebdo: 6,
    obligatoire: true,
  },
  {
    code: 'DESS',
    libelle: 'Dessin technique',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'PC',
    libelle: 'Physique-Chimie appliquée',
    coefficient: 3,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'MATH',
    libelle: 'Mathématiques',
    coefficient: 3,
    horaireHebdo: 4,
    obligatoire: true,
  },
  {
    code: 'FR',
    libelle: 'Français',
    coefficient: 2,
    horaireHebdo: 3,
    obligatoire: true,
  },
  {
    code: 'ANG',
    libelle: 'Anglais technique',
    coefficient: 2,
    horaireHebdo: 2,
    obligatoire: true,
  },
  {
    code: 'EDHC',
    libelle: 'EDHC',
    coefficient: 1,
    horaireHebdo: 1,
    obligatoire: true,
  },
  {
    code: 'EPS',
    libelle: 'EPS',
    coefficient: 1,
    horaireHebdo: 2,
    obligatoire: true,
  },
];

// ═══════════════════════════════════════════════════════════════════════════
//  CATALOGUE — exposition d'un tableau unique de programmes officiels
// ═══════════════════════════════════════════════════════════════════════════

export const CATALOGUE_PROGRAMMES_CI: ProgrammeOfficiel[] = [
  // Préscolaire : domaines uniquement, pas de matières notées
  {
    niveau: NiveauSection.TPS,
    domaines: DOMAINES_PRESCOLAIRE,
    matieres: PROGRAMME_PRESCOLAIRE_VIDE,
  },
  {
    niveau: NiveauSection.PS,
    domaines: DOMAINES_PRESCOLAIRE,
    matieres: PROGRAMME_PRESCOLAIRE_VIDE,
  },
  {
    niveau: NiveauSection.MS,
    domaines: DOMAINES_PRESCOLAIRE,
    matieres: PROGRAMME_PRESCOLAIRE_VIDE,
  },
  {
    niveau: NiveauSection.GS,
    domaines: DOMAINES_PRESCOLAIRE,
    matieres: PROGRAMME_PRESCOLAIRE_VIDE,
  },

  // Primaire
  { niveau: NiveauSection.CP1, matieres: MATIERES_PRIMAIRE_CP },
  { niveau: NiveauSection.CP2, matieres: MATIERES_PRIMAIRE_CP },
  { niveau: NiveauSection.CE1, matieres: MATIERES_PRIMAIRE_CE },
  { niveau: NiveauSection.CE2, matieres: MATIERES_PRIMAIRE_CE },
  { niveau: NiveauSection.CM1, matieres: MATIERES_PRIMAIRE_CM },
  { niveau: NiveauSection.CM2, matieres: MATIERES_PRIMAIRE_CM },

  // Collège
  { niveau: NiveauSection.SIXIEME, matieres: MATIERES_COLLEGE_6_5 },
  { niveau: NiveauSection.CINQUIEME, matieres: MATIERES_COLLEGE_6_5 },
  { niveau: NiveauSection.QUATRIEME, matieres: MATIERES_COLLEGE_4_3 },
  { niveau: NiveauSection.TROISIEME, matieres: MATIERES_COLLEGE_4_3 },

  // Lycée — 2nde (tronc commun, pas de série)
  { niveau: NiveauSection.SECONDE, matieres: MATIERES_SECONDE },

  // Lycée — 1ère par série
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.A1,
    matieres: MATIERES_LYCEE_A1,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.A2,
    matieres: MATIERES_LYCEE_A2,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.C,
    matieres: MATIERES_LYCEE_C,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.D,
    matieres: MATIERES_LYCEE_D,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.E,
    matieres: MATIERES_LYCEE_E,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.TI,
    matieres: MATIERES_LYCEE_TI,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.TG,
    matieres: MATIERES_LYCEE_TG,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.PRO_COMPTA,
    matieres: MATIERES_LYCEE_PRO_COMPTA,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.PRO_COMMERCE,
    matieres: MATIERES_LYCEE_PRO_COMMERCE,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.PRO_SECRETARIAT,
    matieres: MATIERES_LYCEE_PRO_SECRETARIAT,
  },
  {
    niveau: NiveauSection.PREMIERE,
    serie: SerieLycee.PRO_INDUSTRIEL,
    matieres: MATIERES_LYCEE_PRO_INDUSTRIEL,
  },

  // Lycée — Tle par série (mêmes coefficients que 1ère par défaut)
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.A1,
    matieres: MATIERES_LYCEE_A1,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.A2,
    matieres: MATIERES_LYCEE_A2,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.C,
    matieres: MATIERES_LYCEE_C,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.D,
    matieres: MATIERES_LYCEE_D,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.E,
    matieres: MATIERES_LYCEE_E,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.TI,
    matieres: MATIERES_LYCEE_TI,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.TG,
    matieres: MATIERES_LYCEE_TG,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.PRO_COMPTA,
    matieres: MATIERES_LYCEE_PRO_COMPTA,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.PRO_COMMERCE,
    matieres: MATIERES_LYCEE_PRO_COMMERCE,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.PRO_SECRETARIAT,
    matieres: MATIERES_LYCEE_PRO_SECRETARIAT,
  },
  {
    niveau: NiveauSection.TERMINALE,
    serie: SerieLycee.PRO_INDUSTRIEL,
    matieres: MATIERES_LYCEE_PRO_INDUSTRIEL,
  },
];

/**
 * Helper : retrouve le programme officiel pour un (niveau, série?).
 * Renvoie `null` si aucun programme n'est défini (ex: série passée pour un niveau hors lycée).
 */
export function findProgrammeOfficiel(
  niveau: NiveauSection,
  serie?: SerieLycee | null,
): ProgrammeOfficiel | null {
  return (
    CATALOGUE_PROGRAMMES_CI.find(
      (p) => p.niveau === niveau && (p.serie ?? null) === (serie ?? null),
    ) ?? null
  );
}

/**
 * Helper : liste des séries disponibles pour un niveau donné (vide si pas de série).
 */
export function getSeriesForNiveau(niveau: NiveauSection): SerieLycee[] {
  if (niveau !== NiveauSection.PREMIERE && niveau !== NiveauSection.TERMINALE) {
    return [];
  }
  return CATALOGUE_PROGRAMMES_CI.filter(
    (p) => p.niveau === niveau && p.serie,
  ).map((p) => p.serie as SerieLycee);
}
