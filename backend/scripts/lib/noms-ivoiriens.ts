/**
 * Pool de prénoms et noms ivoiriens — équilibré par groupe ethnique.
 *
 * Pourquoi : les premiers seeds donnaient ~95 % de patronymes mandé du Nord
 * (Dioula/Malinké). Une démo qui n'illustre qu'un seul groupe est à la fois
 * irréaliste pour la Côte d'Ivoire et porteuse d'un signal discriminatoire
 * involontaire. Ce module fournit des sous-pools de taille égale par grand
 * groupe ethnoculturel pour que toute pioche uniforme produise une parité.
 *
 * Groupes représentés (taille identique → tirage uniforme = parité) :
 *   - Akan        (Baoulé, Agni, Attié, Abron)
 *   - Krou        (Bété, Wê, Dida, Guéré)
 *   - Mandé Nord  (Dioula, Malinké)
 *   - Mandé Sud   (Yacouba/Dan, Gouro)
 *   - Voltaïque   (Sénoufo, Lobi)
 *   - Lagunaire   (Ebrié, Adjoukrou, Avikam, Alladian)
 *
 * Convention : 6 prénoms M, 6 prénoms F, 10 noms par groupe.
 *   → pools agrégés : 36 prénoms M, 36 prénoms F, 60 noms
 *   → chaque groupe pèse ≈ 16,7 %.
 */

// ─── Akan (Baoulé / Agni / Attié / Abron) ──────────────────────────────
export const AKAN_PRENOMS_M = [
  'Kouassi', 'Kouadio', 'Konan', 'Kouakou', 'Yao', 'Koffi',
];
export const AKAN_PRENOMS_F = [
  'Akissi', 'Adjoua', 'Amlan', 'Amoin', 'Aya', 'Affoué',
];
export const AKAN_NOMS = [
  'Kouassi', 'Kouadio', 'Konan', "N'Guessan", "N'Dri", "N'Goran",
  'Brou', 'Yapi', 'Yebouet', 'Adingra',
];

// ─── Krou (Bété / Wê / Dida / Guéré) ───────────────────────────────────
export const KROU_PRENOMS_M = [
  'Zadi', 'Gnagne', 'Goh', 'Digbeu', 'Dago', 'Djédjé',
];
export const KROU_PRENOMS_F = [
  'Sahi', 'Gnabro', 'Tatie', 'Dahi', 'Trazié', 'Logbo',
];
export const KROU_NOMS = [
  'Gbagbo', 'Zadi', 'Goh', 'Digbeu', 'Dago', 'Djédjé',
  'Zogbo', 'Trazié', 'Gnaoré', 'Béhi',
];

// ─── Mandé Nord (Dioula / Malinké) ─────────────────────────────────────
export const MANDE_NORD_PRENOMS_M = [
  'Adama', 'Ibrahim', 'Mamadou', 'Souleymane', 'Moussa', 'Bakary',
];
export const MANDE_NORD_PRENOMS_F = [
  'Mariam', 'Fatou', 'Aminata', 'Bintou', 'Kadiatou', 'Rokia',
];
export const MANDE_NORD_NOMS = [
  'Coulibaly', 'Diallo', 'Koné', 'Traoré', 'Bamba', 'Touré',
  'Camara', 'Fofana', 'Sangaré', 'Doumbia',
];

// ─── Mandé Sud (Yacouba/Dan / Gouro) ───────────────────────────────────
export const MANDE_SUD_PRENOMS_M = [
  'Gueu', 'Loua', 'Tia', 'Mahan', 'Goué', 'Zoumana',
];
export const MANDE_SUD_PRENOMS_F = [
  'Loh', 'Goh', 'Mahan', 'Lou', 'Bléou', 'Voa',
];
export const MANDE_SUD_NOMS = [
  'Diomandé', 'Gueu', 'Loua', 'Mahan', 'Zoumana', 'Glah',
  'Voa', 'Goré', 'Tia', 'Bléou',
];

// ─── Voltaïque (Sénoufo / Lobi) ────────────────────────────────────────
export const VOLTAIQUE_PRENOMS_M = [
  'Yéo', 'Soro', 'Silué', 'Tuo', 'Tchimou', 'Sékongo',
];
export const VOLTAIQUE_PRENOMS_F = [
  'Massandjé', 'Niouma', 'Pélagie', 'Tènè', 'Mawa', 'Awo',
];
export const VOLTAIQUE_NOMS = [
  'Yéo', 'Soro', 'Silué', 'Tuo', 'Karamoko', 'Tchimou',
  'Dosso', 'Sékongo', 'Ouattara', 'Coulibaly',
];

// ─── Lagunaire (Ebrié / Adjoukrou / Avikam / Alladian) ─────────────────
export const LAGUNAIRE_PRENOMS_M = [
  'Adjé', 'Akpess', 'Niangoran', 'Akpa', 'Lobognon', 'Anet',
];
export const LAGUNAIRE_PRENOMS_F = [
  'Akpé', 'Atta', 'Aké', 'Adjo', 'Nanou', 'Ebrottié',
];
export const LAGUNAIRE_NOMS = [
  'Anoma', 'Anouman', 'Anet', 'Acka', 'Achi', 'Niangoran',
  'Boni', 'Lobognon', 'Edou', 'Aka',
];

// ─── Pools agrégés (compat. avec les seeds existants) ───────────────────

export const PRENOMS_M = [
  ...AKAN_PRENOMS_M,
  ...KROU_PRENOMS_M,
  ...MANDE_NORD_PRENOMS_M,
  ...MANDE_SUD_PRENOMS_M,
  ...VOLTAIQUE_PRENOMS_M,
  ...LAGUNAIRE_PRENOMS_M,
];

export const PRENOMS_F = [
  ...AKAN_PRENOMS_F,
  ...KROU_PRENOMS_F,
  ...MANDE_NORD_PRENOMS_F,
  ...MANDE_SUD_PRENOMS_F,
  ...VOLTAIQUE_PRENOMS_F,
  ...LAGUNAIRE_PRENOMS_F,
];

export const NOMS = [
  ...AKAN_NOMS,
  ...KROU_NOMS,
  ...MANDE_NORD_NOMS,
  ...MANDE_SUD_NOMS,
  ...VOLTAIQUE_NOMS,
  ...LAGUNAIRE_NOMS,
];

// ─── Helper : identité cohérente par groupe ─────────────────────────────

export const GROUPES_ETHNIQUES = [
  'akan', 'krou', 'mandeNord', 'mandeSud', 'voltaique', 'lagunaire',
] as const;
export type GroupeEthnique = (typeof GROUPES_ETHNIQUES)[number];

const POOL: Record<GroupeEthnique, { f: string[]; m: string[]; n: string[] }> = {
  akan:      { f: AKAN_PRENOMS_F,       m: AKAN_PRENOMS_M,       n: AKAN_NOMS },
  krou:      { f: KROU_PRENOMS_F,       m: KROU_PRENOMS_M,       n: KROU_NOMS },
  mandeNord: { f: MANDE_NORD_PRENOMS_F, m: MANDE_NORD_PRENOMS_M, n: MANDE_NORD_NOMS },
  mandeSud:  { f: MANDE_SUD_PRENOMS_F,  m: MANDE_SUD_PRENOMS_M,  n: MANDE_SUD_NOMS },
  voltaique: { f: VOLTAIQUE_PRENOMS_F,  m: VOLTAIQUE_PRENOMS_M,  n: VOLTAIQUE_NOMS },
  lagunaire: { f: LAGUNAIRE_PRENOMS_F,  m: LAGUNAIRE_PRENOMS_M,  n: LAGUNAIRE_NOMS },
};

function pickFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Tire une identité (prénom + nom) en choisissant d'abord un groupe ethnique
 * uniformément, puis un prénom et un nom dans ce groupe. Garantit une parité
 * stricte entre groupes et une cohérence ethnique au sein de chaque identité.
 *
 * Pour conserver la possibilité d'unions inter-ethniques (réaliste en CI),
 * utiliser plutôt `pickFrom(PRENOMS_*)` et `pickFrom(NOMS)` indépendamment.
 */
export function pickIdentite(sexe: 'F' | 'M'): {
  prenom: string;
  nom: string;
  groupe: GroupeEthnique;
} {
  const groupe = GROUPES_ETHNIQUES[Math.floor(Math.random() * GROUPES_ETHNIQUES.length)];
  const pool = POOL[groupe];
  return {
    prenom: pickFrom(sexe === 'F' ? pool.f : pool.m),
    nom: pickFrom(pool.n),
    groupe,
  };
}

/** Tire un nom dans un groupe ethnique donné (déterminisme partiel). */
export function pickNomGroupe(groupe: GroupeEthnique): string {
  return pickFrom(POOL[groupe].n);
}

/** Tire un prénom dans un groupe ethnique donné. */
export function pickPrenomGroupe(groupe: GroupeEthnique, sexe: 'F' | 'M'): string {
  const pool = POOL[groupe];
  return pickFrom(sexe === 'F' ? pool.f : pool.m);
}
