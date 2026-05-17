export enum Role {
  PARENT = 'PARENT',
  ENSEIGNANT = 'ENSEIGNANT',
  ATSEM = 'ATSEM',
  DIRECTEUR = 'DIRECTEUR',
  ADMIN = 'ADMIN',

  // Autorités de tutelle (CI) — accès consolidé multi-écoles, lecture seule.
  // SUPERVISEUR_IEPP   : Inspecteur de l'Enseignement Préscolaire et Primaire (échelle locale)
  // SUPERVISEUR_DRENA  : Direction Régionale de l'Éducation Nationale et de l'Alphabétisation
  SUPERVISEUR_IEPP  = 'SUPERVISEUR_IEPP',
  SUPERVISEUR_DRENA = 'SUPERVISEUR_DRENA',
}
