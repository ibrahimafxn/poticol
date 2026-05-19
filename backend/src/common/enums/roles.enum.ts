export enum Role {
  PARENT = 'PARENT',
  ENSEIGNANT = 'ENSEIGNANT',
  ATSEM = 'ATSEM',
  DIRECTEUR = 'DIRECTEUR',
  ADMIN = 'ADMIN',

  // Concepteur / éditeur SaaS Doniso — accès console multi-écoles, gestion
  // abonnements, création/suspension d'écoles, audit de la plateforme.
  // Distinct de Role.ADMIN (qui n'est que l'administrateur d'UNE école).
  SUPER_ADMIN = 'SUPER_ADMIN',

  // Autorités de tutelle (CI) — accès consolidé multi-écoles, lecture seule.
  // SUPERVISEUR_IEPP   : Inspecteur de l'Enseignement Préscolaire et Primaire (échelle locale)
  // SUPERVISEUR_DRENA  : Direction Régionale de l'Éducation Nationale et de l'Alphabétisation
  // SUPERVISEUR_MENA   : Cabinet Ministériel / Cellule de Pilotage National (échelle nationale)
  //                      → accès Pilotage National (toutes les écoles, lecture seule)
  SUPERVISEUR_IEPP  = 'SUPERVISEUR_IEPP',
  SUPERVISEUR_DRENA = 'SUPERVISEUR_DRENA',
  SUPERVISEUR_MENA  = 'SUPERVISEUR_MENA',
}
