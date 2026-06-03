/** Normalise une chaîne : minuscules + suppression des accents */
function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Filtre un tableau en cherchant `query` dans les champs `fields` de chaque élément.
 * Insensible à la casse et aux accents.
 */
export function smartFilter<T>(items: T[], query: string, fields: (keyof T)[]): T[] {
  if (!query.trim()) return items;
  const q = normalize(query);
  return items.filter((item) =>
    fields.some((field) => {
      const val = item[field];
      return typeof val === 'string' && normalize(val).includes(q);
    }),
  );
}

/** Découpe un tableau en page */
export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize);
}
