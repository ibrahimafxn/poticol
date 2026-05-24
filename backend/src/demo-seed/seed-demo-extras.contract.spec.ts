import * as fs from 'fs';
import * as path from 'path';

describe('seed-demo-extras contract', () => {
  const script = fs.readFileSync(
    path.resolve(__dirname, '../../scripts/seed-demo-extras.cjs'),
    'utf8',
  );

  const enrichments = [
    'profile_photos',
    'bulletins_realistes',
    'justificatifs_absence',
    'consentements_image',
    'orientation_lycee',
    'annuaire_enrichi',
    'inscriptions_transferts',
    'pilotage_statistiques',
    'documents_ecole',
    'vie_scolaire_secondaire',
  ];

  it('déclare les 10 blocs de présentation Danané', () => {
    for (const id of enrichments) {
      expect(script).toContain(`id: '${id}'`);
    }
    expect(script.match(/id: '/g)).toHaveLength(10);
  });

  it('alimente les collections nécessaires aux écrans de démonstration', () => {
    for (const collection of [
      'galerie_photos',
      'evenements',
      'notifications',
      'appreciations',
      'evaluations',
      'portfolio_items',
      'pointages',
      'sms_logs',
      'ecole_documents',
      'orientation_suivis',
      'vie_scolaire_incidents',
      'pilotage_snapshots',
      'inscription_dossiers',
      'justificatifs_absence',
    ]) {
      expect(script).toContain(collection);
    }
  });

  it('affiche un récapitulatif pour chaque enrichissement demandé', () => {
    for (const label of [
      'Photos profils',
      'Bulletins réalistes',
      'Justificatifs',
      'Consentements',
      'Orientation',
      'Annuaire',
      'Inscriptions',
      'Pilotage',
      'Documents école',
      'Vie scolaire',
    ]) {
      expect(script).toContain(label);
    }
  });
});
