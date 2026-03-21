export interface DomaineOption {
  value: string;
  label: string;
  color: string;
}

export const DOMAINES_MATERNELLE: DomaineOption[] = [
  { value: 'Langage',                    label: 'Langage',                    color: '#1565c0' },
  { value: 'Mathématiques',              label: 'Mathématiques',              color: '#e65100' },
  { value: 'Activités artistiques',      label: 'Activités artistiques',      color: '#6a1b9a' },
  { value: 'Éducation physique',         label: 'Éducation physique',         color: '#2e7d32' },
  { value: 'Découverte du monde',        label: 'Découverte du monde',        color: '#00838f' },
  { value: 'Comportement / Vie de classe', label: 'Comportement / Vie de classe', color: '#c62828' },
];
