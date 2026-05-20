export interface DomaineOption {
  value: string;
  label: string;
  color: string;
}

// Domaines du programme officiel MENA Côte d'Ivoire — Éducation Préscolaire
export const DOMAINES_MATERNELLE: DomaineOption[] = [
  { value: 'Développement personnel et social',  label: 'Développement personnel et social',  color: '#f97316' },
  { value: 'Communication et Langage',            label: 'Communication et Langage',            color: '#4f46e5' },
  { value: 'Éveil mathématique et logique',       label: 'Éveil mathématique et logique',       color: '#f59e0b' },
  { value: "Découverte de l'environnement",       label: "Découverte de l'environnement",       color: '#10b981' },
  { value: 'Éducation physique et motricité',     label: 'Éducation physique et motricité',     color: '#0891b2' },
  { value: 'Expression et création artistiques',  label: 'Expression et création artistiques',  color: '#7c3aed' },
];
