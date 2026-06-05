import { Role } from '../common/enums/roles.enum';

export type InstitutionalDomain =
  | 'rh'
  | 'finances_patrimoine'
  | 'statistiques_planification'
  | 'pedagogie'
  | 'examens'
  | 'etablissements'
  | 'orientation_bourses'
  | 'sante_social_inclusion'
  | 'vie_scolaire'
  | 'systemes_information'
  | 'pilotage_regional';

export interface InstitutionalProfile {
  code: string;
  role: Role;
  nom: string;
  type: 'central' | 'regional' | 'transversal';
  missionSynthese: string;
  domaines: InstitutionalDomain[];
  emailDemo: string;
  sourceUrl: string;
  defaultRoute: string;
  widgets: string[];
  permissions: string[];
}

const DIRECTIONS_SOURCE =
  'https://www.education.gouv.ci/index.php/Direction/directions';
const DREN_SOURCE =
  'https://www.education.gouv.ci/index.php/Direction/regionale';
const DRH_SOURCE =
  'https://www.education.gouv.ci/index.php/Direction/details/7';

export const INSTITUTIONAL_PROFILES: readonly InstitutionalProfile[] = [
  {
    code: 'DRH',
    role: Role.DRH,
    nom: 'Direction des Ressources Humaines',
    type: 'central',
    missionSynthese:
      'Suit les effectifs personnels, les postes, les besoins RH, la formation, les mouvements administratifs et la déontologie.',
    domaines: ['rh', 'statistiques_planification'],
    emailDemo: 'drh@doniso.demo',
    sourceUrl: DRH_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'effectifs_personnels',
      'besoins_rh',
      'formations',
      'mouvements_agents',
    ],
    permissions: ['institutionnel.read', 'rh.read', 'stats.aggregate.read'],
  },
  {
    code: 'DAFP',
    role: Role.DAFP,
    nom: 'Direction des Affaires Financières et du Patrimoine',
    type: 'central',
    missionSynthese:
      'Suit le budget, le patrimoine scolaire, les équipements, les infrastructures et les acquisitions.',
    domaines: ['finances_patrimoine', 'etablissements'],
    emailDemo: 'dafp@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'budget_ecoles',
      'patrimoine',
      'equipements',
      'infrastructures_critiques',
    ],
    permissions: [
      'institutionnel.read',
      'finance.aggregate.read',
      'patrimoine.read',
    ],
  },
  {
    code: 'DESPS',
    role: Role.DESPS,
    nom: 'Direction des Études, des Stratégies, de la Planification et des Statistiques',
    type: 'central',
    missionSynthese:
      'Pilote la carte scolaire, les statistiques sectorielles, la planification, les indicateurs nationaux et les projections.',
    domaines: ['statistiques_planification', 'pilotage_regional'],
    emailDemo: 'desps@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'kpi_nationaux',
      'carte_scolaire',
      'projections_effectifs',
      'qualite_donnees',
    ],
    permissions: [
      'institutionnel.read',
      'stats.aggregate.read',
      'planning.read',
      'export.aggregate',
    ],
  },
  {
    code: 'DPFC',
    role: Role.DPFC,
    nom: 'Direction de la Pédagogie et de la Formation Continue',
    type: 'central',
    missionSynthese:
      "Suit les référentiels pédagogiques, la qualité de l'enseignement, la formation continue et les guides pédagogiques.",
    domaines: ['pedagogie', 'rh'],
    emailDemo: 'dpfc@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'referentiels',
      'acquis_par_cycle',
      'guides_maison',
      'formation_continue',
    ],
    permissions: [
      'institutionnel.read',
      'pedagogie.aggregate.read',
      'guides.validate',
    ],
  },
  {
    code: 'DECO',
    role: Role.DECO,
    nom: 'Direction des Examens et Concours',
    type: 'central',
    missionSynthese:
      "Suit les examens, concours, bulletins, référentiels d'évaluation et la conformité des résultats.",
    domaines: ['examens', 'statistiques_planification'],
    emailDemo: 'deco@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'examens',
      'resultats_agreges',
      'bulletins',
      'conformite_evaluations',
    ],
    permissions: [
      'institutionnel.read',
      'examens.aggregate.read',
      'bulletins.aggregate.read',
    ],
  },
  {
    code: 'DELC',
    role: Role.DELC,
    nom: 'Direction des Écoles, Lycées et Collèges',
    type: 'central',
    missionSynthese:
      "Suit l'administration et l'encadrement pédagogique des établissements, projets d'établissement et remontées terrain.",
    domaines: ['etablissements', 'pilotage_regional', 'pedagogie'],
    emailDemo: 'delc@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'etablissements',
      'projets_ecole',
      'alertes_etablissements',
      'encadrement',
    ],
    permissions: [
      'institutionnel.read',
      'schools.aggregate.read',
      'alerts.read',
    ],
  },
  {
    code: 'DOB',
    role: Role.DOB,
    nom: "Direction de l'Orientation et des Bourses",
    type: 'central',
    missionSynthese:
      "Suit l'orientation, les affectations, les bourses, les parcours élèves et les transitions entre cycles.",
    domaines: ['orientation_bourses', 'statistiques_planification'],
    emailDemo: 'dob@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'orientation',
      'bourses',
      'transitions_cycles',
      'parcours_eleves_agreges',
    ],
    permissions: [
      'institutionnel.read',
      'orientation.aggregate.read',
      'bourses.aggregate.read',
    ],
  },
  {
    code: 'DMOSS',
    role: Role.DMOSS,
    nom: 'Direction de la Mutualité et des Œuvres Sociales en milieu scolaire',
    type: 'central',
    missionSynthese:
      "Suit la santé scolaire, les actions sociales, les élèves vulnérables, l'inclusion et les appuis aux élèves en difficulté.",
    domaines: ['sante_social_inclusion'],
    emailDemo: 'dmoss@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'inclusion',
      'vulnerabilites_agregees',
      'sante_scolaire_agregee',
      'actions_sociales',
    ],
    permissions: [
      'institutionnel.read',
      'inclusion.aggregate.read',
      'sante.aggregate.read',
    ],
  },
  {
    code: 'DVS',
    role: Role.DVS,
    nom: 'Direction de la Vie Scolaire',
    type: 'central',
    missionSynthese:
      'Suit la vie scolaire, les activités éducatives, culturelles, sociales, sportives et les coopératives.',
    domaines: ['vie_scolaire'],
    emailDemo: 'dvs@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'vie_scolaire',
      'activites_educatives',
      'incidents_agreges',
      'agenda_scolaire',
    ],
    permissions: ['institutionnel.read', 'vie_scolaire.aggregate.read'],
  },
  {
    code: 'DTSI',
    role: Role.DTSI,
    nom: "Direction des Technologies et des Systèmes d'Information",
    type: 'central',
    missionSynthese:
      "Suit les systèmes d'information, la sécurité, l'interopérabilité, les référentiels, la supervision technique et l'audit des flux.",
    domaines: ['systemes_information'],
    emailDemo: 'dtsi@doniso.demo',
    sourceUrl: DIRECTIONS_SOURCE,
    defaultRoute: '/institutionnel',
    widgets: [
      'sante_si',
      'connecteur_sige',
      'audit_flux',
      'qualite_referentiels',
    ],
    permissions: [
      'institutionnel.read',
      'system.read',
      'audit.read',
      'sige.admin',
    ],
  },
  {
    code: 'DREN',
    role: Role.DREN,
    nom: "Direction Régionale de l'Éducation Nationale",
    type: 'regional',
    missionSynthese:
      'Pilote les écoles de son périmètre régional, les statistiques, les alertes, les inspections et les remontées terrain.',
    domaines: [
      'pilotage_regional',
      'etablissements',
      'statistiques_planification',
    ],
    emailDemo: 'dren.{region}@doniso.demo',
    sourceUrl: DREN_SOURCE,
    defaultRoute: '/pilotage-territorial',
    widgets: [
      'ecoles_region',
      'presences_region',
      'alertes_region',
      'infrastructures_region',
    ],
    permissions: [
      'institutionnel.read',
      'territory.read',
      'schools.aggregate.read',
      'alerts.read',
    ],
  },
];

export const INSTITUTIONAL_ROLES = INSTITUTIONAL_PROFILES.map((p) => p.role);

export function profileForRoles(roles: string[]): InstitutionalProfile | null {
  return (
    INSTITUTIONAL_PROFILES.find((profile) => roles.includes(profile.role)) ??
    null
  );
}
