import * as fs from 'fs';
import * as path from 'path';

describe('seed-danane-longitudinal contract', () => {
  const script = fs.readFileSync(
    path.resolve(__dirname, '../../scripts/seed-danane-longitudinal.ts'),
    'utf8',
  );

  it('couvre la periode officielle de rentree a mai 2026', () => {
    for (const expected of [
      '2025-09-08',
      '2025-11-28',
      '2026-02-27',
      '2026-05-08',
      '2026-05-23',
      'danane-longitudinal-2025-2026',
    ]) {
      expect(script).toContain(expected);
    }
  });

  it('modele les conges scolaires qui doivent neutraliser les statistiques', () => {
    for (const holiday of [
      'Conge de Toussaint',
      'Conges de Noel et du Nouvel An',
      'Conges de fevrier',
      'Conges de Paques',
    ]) {
      expect(script).toContain(holiday);
    }
  });

  it('alimente les domaines necessaires a une demonstration longue duree', () => {
    for (const collection of [
      'presences',
      'vie_quotidienne',
      'cantine_menus',
      'evaluations',
      'emploi_du_temps',
      'evenements',
      'messages',
      'notifications',
      'frais',
      'paiements',
      'justificatifs_absence',
      'pilotage_snapshots',
      'teacher_profiles',
    ]) {
      expect(script).toContain(collection);
    }
  });

  it('rend l historique cantine exploitable par les parents', () => {
    for (const field of [
      'menuCantine',
      'platPrincipal',
      'accompagnement',
      'dessert',
      'boisson',
      'Repas bien pris',
    ]) {
      expect(script).toContain(field);
    }
  });

  it('reste relancable sans doublonner les donnees de presentation', () => {
    expect(script).toContain('--dry-run');
    expect(script).toContain('cleanMarkerData');
    expect(script).toContain('bulkUpsert');
    expect(script).toContain('sourceDemo: MARKER');
  });
});
