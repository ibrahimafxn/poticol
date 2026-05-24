import * as fs from 'fs';
import * as path from 'path';

describe('seed-coccinelle-presentation contract', () => {
  const script = fs.readFileSync(
    path.resolve(__dirname, '../../scripts/seed-coccinelle-presentation.ts'),
    'utf8',
  );

  it('couvre une annee scolaire depuis la rentree de septembre', () => {
    for (const expected of [
      '2025-09-08',
      '2025-11-28',
      '2026-02-27',
      '2026-05-23',
      'coccinelle-presentation-2025-2026',
    ]) {
      expect(script).toContain(expected);
    }
  });

  it('sappuie sur le referentiel existant avant de generer les acquis', () => {
    for (const expected of [
      'seed-referentiel.ts',
      '--force',
      'referentiel_competences',
      'maternelle_primaire',
      'acquis',
      'appreciations',
    ]) {
      expect(script).toContain(expected);
    }
  });

  it('alimente les grands parcours de la demo ecole', () => {
    for (const expected of [
      'presences',
      'vie_quotidienne',
      'evenements',
      'messages',
      'notifications',
      'frais',
      'paiements',
      'justificatifs_absence',
      'pilotage_snapshots',
      'cantine_menus',
      'ecole_programmes',
    ]) {
      expect(script).toContain(expected);
    }
  });
});
