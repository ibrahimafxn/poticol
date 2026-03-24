export interface DomaineOption {
  value: string;
  label: string;
  color: string;
}

export const DOMAINES_MATERNELLE: DomaineOption[] = [
  { value: 'Langage',                      label: 'Langage',                      color: '#4f46e5' },
  { value: 'Mathématiques',                label: 'Mathématiques',                color: '#f59e0b' },
  { value: 'Activités artistiques',        label: 'Activités artistiques',        color: '#7c3aed' },
  { value: 'Éducation physique',           label: 'Éducation physique',           color: '#10b981' },
  { value: 'Découverte du monde',          label: 'Découverte du monde',          color: '#0891b2' },
  { value: 'Comportement / Vie de classe', label: 'Comportement / Vie de classe', color: '#ef4444' },
];
