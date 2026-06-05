import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { PilotageTerritorialService } from './pilotage-territorial.service';
import { Role } from '../common/enums/roles.enum';

const ECOLE_1 = new Types.ObjectId();
const ECOLE_2 = new Types.ObjectId();

function makeSchoolModel(ecoles: unknown[]) {
  return {
    find: jest.fn().mockReturnValue({
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(ecoles),
    }),
    distinct: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
  };
}

function makeEleveModel() {
  return {
    aggregate: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
  };
}

function makeSectionModel() {
  return {
    aggregate: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
  };
}

function makeRapportFormatter() {
  return { format: jest.fn().mockResolvedValue(Buffer.from('')) };
}

function makeUserModel(
  user: {
    _id: Types.ObjectId;
    roles: Role[];
    scopeIepp?: string;
    scopeRegion?: string;
  } | null,
) {
  return {
    findById: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnThis(),
      lean: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue(user),
    }),
    aggregate: jest
      .fn()
      .mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
  };
}

describe('PilotageTerritorialService', () => {
  it("refuse si le user n'a pas le rôle SUPERVISEUR_IEPP", async () => {
    const userId = new Types.ObjectId();
    const service = new PilotageTerritorialService(
      makeSchoolModel([]) as never,
      makeEleveModel() as never,
      makeSectionModel() as never,
      makeUserModel({ _id: userId, roles: [Role.PARENT] }) as never,
      makeRapportFormatter() as never,
    );
    await expect(
      service.consolidationParIepp('IEPP-22', userId.toString()),
    ).rejects.toThrow(ForbiddenException);
  });

  it('refuse si scopeIepp ne correspond pas au paramètre demandé', async () => {
    const userId = new Types.ObjectId();
    const service = new PilotageTerritorialService(
      makeSchoolModel([]) as never,
      makeEleveModel() as never,
      makeSectionModel() as never,
      makeUserModel({
        _id: userId,
        roles: [Role.SUPERVISEUR_IEPP],
        scopeIepp: 'IEPP-99',
      }) as never,
      makeRapportFormatter() as never,
    );
    await expect(
      service.consolidationParIepp('IEPP-22', userId.toString()),
    ).rejects.toThrow(/hors périmètre IEPP/);
  });

  it('autorise un ADMIN sans scope défini', async () => {
    const userId = new Types.ObjectId();
    const service = new PilotageTerritorialService(
      makeSchoolModel([
        {
          _id: ECOLE_1,
          nom: 'École A',
          ville: 'Abidjan',
          codeIepp: 'IEPP-22',
          regionDrena: 'Abidjan 1',
          typeEtablissement: 'mixte',
          statut: 'active',
        },
      ]) as never,
      makeEleveModel() as never,
      makeSectionModel() as never,
      makeUserModel({ _id: userId, roles: [Role.ADMIN] }) as never,
      makeRapportFormatter() as never,
    );
    const result = await service.consolidationParIepp(
      'IEPP-22',
      userId.toString(),
    );
    expect(result.nbEcoles).toBe(1);
    expect(result.scope).toEqual({ type: 'iepp', value: 'IEPP-22' });
  });

  it("lève NotFoundException si aucune école rattachée à l'IEPP", async () => {
    const userId = new Types.ObjectId();
    const service = new PilotageTerritorialService(
      makeSchoolModel([]) as never,
      makeEleveModel() as never,
      makeSectionModel() as never,
      makeUserModel({ _id: userId, roles: [Role.ADMIN] }) as never,
      makeRapportFormatter() as never,
    );
    await expect(
      service.consolidationParIepp('IEPP-NOPE', userId.toString()),
    ).rejects.toThrow(NotFoundException);
  });

  it("agrège correctement plusieurs écoles d'une DRENA", async () => {
    const userId = new Types.ObjectId();
    const ecoles = [
      {
        _id: ECOLE_1,
        nom: 'École A',
        ville: 'Bouaké',
        codeIepp: 'IEPP-10',
        regionDrena: 'Bouaké',
        typeEtablissement: 'primaire',
        statut: 'active',
        latitude: 7.6905,
        longitude: -5.03,
        statutGeolocalisation: 'validee',
        sourceGeolocalisation: 'gps_navigateur_supervision',
      },
      {
        _id: ECOLE_2,
        nom: 'École B',
        ville: 'Bouaké',
        codeIepp: 'IEPP-11',
        regionDrena: 'Bouaké',
        typeEtablissement: 'lycee',
        statut: 'active',
      },
    ];
    const eleveModel = {
      aggregate: jest.fn().mockImplementation((pipeline: unknown[]) => {
        // Distinguer agg par cycle (lookup) vs agg par genre vs eleves/école
        const hasLookup = (pipeline as Array<Record<string, unknown>>).some(
          (p) => '$lookup' in p,
        );
        if (hasLookup) {
          return {
            exec: jest.fn().mockResolvedValue([
              { _id: { niveau: 'CP1', genre: 'Garçon' }, count: 12 },
              { _id: { niveau: 'CP1', genre: 'Fille' }, count: 10 },
              { _id: { niveau: '2nde', genre: 'Garçon' }, count: 5 },
            ]),
          };
        }
        const group = (pipeline as Array<Record<string, unknown>>).find(
          (p) => '$group' in p,
        );
        const id = (group?.['$group'] as { _id: unknown })?._id;
        if (id === '$genre') {
          return {
            exec: jest.fn().mockResolvedValue([
              { _id: 'Garçon', count: 17 },
              { _id: 'Fille', count: 10 },
            ]),
          };
        }
        return {
          exec: jest.fn().mockResolvedValue([
            { _id: ECOLE_1, count: 22 },
            { _id: ECOLE_2, count: 5 },
          ]),
        };
      }),
    };
    const service = new PilotageTerritorialService(
      makeSchoolModel(ecoles) as never,
      eleveModel as never,
      makeSectionModel() as never,
      makeUserModel({ _id: userId, roles: [Role.ADMIN] }) as never,
      makeRapportFormatter() as never,
    );

    const result = await service.consolidationParDrena(
      'Bouaké',
      userId.toString(),
    );
    expect(result.nbEcoles).toBe(2);
    expect(result.totalEleves).toBe(27);
    expect(result.totalGarcons).toBe(17);
    expect(result.totalFilles).toBe(10);
    expect(result.parCycle.find((c) => c.cycle === 'primaire')?.nbEleves).toBe(
      22,
    );
    expect(result.parCycle.find((c) => c.cycle === 'lycee')?.nbEleves).toBe(5);
    // Tri décroissant par effectif
    expect(result.ecoles[0].ecoleId).toBe(ECOLE_1.toString());
    expect(result.ecoles[0].localisation).toEqual({
      latitude: 7.6905,
      longitude: -5.03,
      statut: 'validee',
      source: 'gps_navigateur_supervision',
    });
    expect(result.ecoles[0].alertes).not.toContain('GEOLOCALISATION_A_VALIDER');
  });

  it('restreint la consolidation DRENA à une IEPP (drill-down)', async () => {
    const userId = new Types.ObjectId();
    const schoolModel = makeSchoolModel([
      {
        _id: ECOLE_1,
        nom: 'École A',
        ville: 'Bouaké',
        codeIepp: 'IEPP-10',
        regionDrena: 'Bouaké',
        typeEtablissement: 'primaire',
        statut: 'active',
      },
    ]);
    const service = new PilotageTerritorialService(
      schoolModel as never,
      makeEleveModel() as never,
      makeSectionModel() as never,
      makeUserModel({ _id: userId, roles: [Role.ADMIN] }) as never,
      makeRapportFormatter() as never,
    );

    const result = await service.consolidationParDrena(
      'Bouaké',
      userId.toString(),
      'IEPP-10',
    );

    // Le code IEPP doit être injecté dans la requête Mongo.
    expect(schoolModel.find).toHaveBeenCalledWith(
      expect.objectContaining({ regionDrena: 'Bouaké', codeIepp: 'IEPP-10' }),
    );
    expect(result.filtreIepp).toBe('IEPP-10');
  });
});
