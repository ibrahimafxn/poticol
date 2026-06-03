import { ConnecteurSigeService } from './connecteur-sige.service';

/**
 * validateSchema() est une logique pure : elle compare getSchema() au schéma
 * de référence figé sans accéder à la base. On instancie le service avec des
 * modèles factices (jamais appelés par ce chemin).
 */
function makeService(): ConnecteurSigeService {
  const noop = {} as never;
  return new ConnecteurSigeService(noop, noop, noop, noop, noop, noop);
}

describe('ConnecteurSigeService.validateSchema', () => {
  it('renvoie conforme=true quand le schéma courant == référence', () => {
    const service = makeService();
    const result = service.validateSchema();

    expect(result.conforme).toBe(true);
    expect(result.ecartsDetectes).toEqual([]);
    expect(result.format).toBe('DONISO-SIGE-SCHEMA-VALIDATION-v1');
    expect(result.schemaVersion).toBe('SIGE-MENA-CI v1');
  });

  it('signale le statut document de travail dans les recommandations', () => {
    const service = makeService();
    const result = service.validateSchema();

    expect(result.statut).toBe('document_de_travail_a_valider_DISI_DPS');
    expect(
      result.recommandations.some((r) => /document de travail/i.test(r)),
    ).toBe(true);
  });

  it('détecte un champ manquant par rapport à la référence', () => {
    const service = makeService();
    // Simule un schéma courant amputé d'un champ établissement.
    jest.spyOn(service, 'getSchema').mockReturnValue({
      format: 'SIGE-MENA-CI-v1-pilote',
      statut: 'document_de_travail_a_valider_DISI_DPS',
      objets: {
        etablissement: ['CODE_ETAB', 'NOM_ETAB'],
        indicateurs: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.indicateurs,
        ],
        synchronisation: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.synchronisation,
        ],
      },
      principes: [],
    });

    const result = service.validateSchema();
    expect(result.conforme).toBe(false);
    const ecartEtab = result.ecartsDetectes.find(
      (e) => e.objet === 'etablissement',
    );
    expect(ecartEtab?.champsManquants).toEqual(
      expect.arrayContaining([
        'VILLE',
        'REGION_DRENA',
        'CODE_IEPP',
        'TYPE_GESTION',
        'TYPE_ETAB',
        'STATUT',
      ]),
    );
    expect(
      result.recommandations.some((r) => /aligner les champs/i.test(r)),
    ).toBe(true);
  });

  it('détecte un champ en trop par rapport à la référence', () => {
    const service = makeService();
    jest.spyOn(service, 'getSchema').mockReturnValue({
      format: 'SIGE-MENA-CI-v1-pilote',
      statut: 'document_de_travail_a_valider_DISI_DPS',
      objets: {
        etablissement: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.etablissement,
          'CHAMP_FANTOME',
        ],
        indicateurs: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.indicateurs,
        ],
        synchronisation: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.synchronisation,
        ],
      },
      principes: [],
    });

    const result = service.validateSchema();
    expect(result.conforme).toBe(false);
    const ecartEtab = result.ecartsDetectes.find(
      (e) => e.objet === 'etablissement',
    );
    expect(ecartEtab?.champsEnTrop).toContain('CHAMP_FANTOME');
  });

  it('ne recommande pas le blocage export si statut == valide_DISI_DPS', () => {
    const service = makeService();
    jest.spyOn(service, 'getSchema').mockReturnValue({
      format: 'SIGE-MENA-CI-v1-pilote',
      statut: 'valide_DISI_DPS',
      objets: {
        etablissement: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.etablissement,
        ],
        indicateurs: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.indicateurs,
        ],
        synchronisation: [
          ...ConnecteurSigeService.REFERENCE_SCHEMA.objets.synchronisation,
        ],
      },
      principes: [],
    });

    const result = service.validateSchema();
    expect(result.conforme).toBe(true);
    expect(
      result.recommandations.some((r) => /document de travail/i.test(r)),
    ).toBe(false);
  });
});
