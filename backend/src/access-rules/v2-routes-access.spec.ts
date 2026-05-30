import 'reflect-metadata';
import { GUARDS_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { PilotageNationalController } from '../pilotage-national/pilotage-national.controller';
import { PilotageTerritorialController } from '../pilotage-territorial/pilotage-territorial.controller';
import { ConnecteurSigeController } from '../connecteur-sige/connecteur-sige.controller';
import { LogsController } from '../logs/logs.controller';
import { PresencesController } from '../presences/presences.controller';
import { FacilityController } from '../facility/facility.controller';
import { SchoolsController } from '../schools/schools.controller';
import { ReferentielCiController } from '../referentiel-ci/referentiel-ci.controller';
import { UsersListController } from '../famille/famille.controller';
import { AuthController } from '../auth/auth.controller';

type ControllerClass = { prototype: Record<string, unknown> };

function controllerPaths(controller: ControllerClass): string[] {
  const raw = Reflect.getMetadata(PATH_METADATA, controller) as string | string[] | undefined;
  return Array.isArray(raw) ? raw : raw ? [raw] : [];
}

function guardNames(controller: ControllerClass): string[] {
  const guards = (Reflect.getMetadata(GUARDS_METADATA, controller) ?? []) as Array<Function>;
  return guards.map((guard) => guard.name);
}

function classRoles(controller: ControllerClass): Role[] {
  return (Reflect.getMetadata(ROLES_KEY, controller) ?? []) as Role[];
}

function methodRoles(controller: ControllerClass, methodName: string): Role[] {
  return (Reflect.getMetadata(ROLES_KEY, controller.prototype[methodName]) ?? []) as Role[];
}

function expectRoles(actual: Role[], expected: Role[]) {
  expect(actual).toEqual(expect.arrayContaining(expected));
}

function expectNoRoles(actual: Role[], denied: Role[]) {
  for (const role of denied) {
    expect(actual).not.toContain(role);
  }
}

describe('V2 route access rules', () => {
  it('expose le pilotage national en API v2 et le réserve aux rôles nationaux', () => {
    expect(controllerPaths(PilotageNationalController)).toContain('api/v2/pilotage-national');
    expect(guardNames(PilotageNationalController)).toEqual(expect.arrayContaining(['JwtAuthGuard', 'RolesGuard']));

    const roles = classRoles(PilotageNationalController);
    expectRoles(roles, [
      Role.SUPER_ADMIN,
      Role.SUPERVISEUR_MENA,
      Role.MINISTRE,
      Role.DGPE,
      Role.DPS,
      Role.DISI,
    ]);
    expectNoRoles(roles, [Role.DREN, Role.DIRECTEUR, Role.ADMIN, Role.ENSEIGNANT, Role.PARENT]);
  });

  it('réserve le pilotage territorial DRENA aux rôles régionaux', () => {
    expect(controllerPaths(PilotageTerritorialController)).toContain('api/v2/pilotage-territorial');
    expect(guardNames(PilotageTerritorialController)).toEqual(expect.arrayContaining(['JwtAuthGuard', 'RolesGuard']));

    const drenaRoles = methodRoles(PilotageTerritorialController, 'getByDrena');
    expectRoles(drenaRoles, [Role.SUPER_ADMIN, Role.SUPERVISEUR_DRENA, Role.DREN]);
    expectNoRoles(drenaRoles, [Role.MINISTRE, Role.DGPE, Role.DPS, Role.DISI, Role.PARENT]);

    const ieppRoles = methodRoles(PilotageTerritorialController, 'getByIepp');
    expectRoles(ieppRoles, [Role.SUPER_ADMIN, Role.SUPERVISEUR_IEPP]);
    expectNoRoles(ieppRoles, [Role.DREN, Role.PARENT, Role.ENSEIGNANT]);
  });

  it('réserve les exports SIGE aux rôles nationaux DISI/DPS/DGPE/Ministère', () => {
    expect(controllerPaths(ConnecteurSigeController)).toContain('api/v2/connecteur-sige');
    expect(guardNames(ConnecteurSigeController)).toEqual(expect.arrayContaining(['JwtAuthGuard', 'RolesGuard']));

    const roles = classRoles(ConnecteurSigeController);
    expectRoles(roles, [
      Role.SUPER_ADMIN,
      Role.SUPERVISEUR_MENA,
      Role.MINISTRE,
      Role.DGPE,
      Role.DPS,
      Role.DISI,
    ]);
    expectNoRoles(roles, [Role.DREN, Role.DIRECTEUR, Role.ADMIN, Role.PARENT]);
  });

  it('réserve l’export audit DISI aux rôles ministériels autorisés', () => {
    expect(controllerPaths(LogsController)).toContain('api/v2/logs');
    expect(guardNames(LogsController)).toEqual(expect.arrayContaining(['JwtAuthGuard', 'RolesGuard']));

    const roles = methodRoles(LogsController, 'exportDisi');
    expectRoles(roles, [
      Role.SUPER_ADMIN,
      Role.SUPERVISEUR_MENA,
      Role.MINISTRE,
      Role.DGPE,
      Role.DPS,
      Role.DISI,
    ]);
    expectNoRoles(roles, [Role.DREN, Role.DIRECTEUR, Role.ADMIN, Role.PARENT]);
  });

  it('réserve la vérification d’intégrité de la chaîne d’audit aux rôles DISI (V2-S1-01)', () => {
    const roles = methodRoles(LogsController, 'verifyChain');
    expectRoles(roles, [
      Role.SUPER_ADMIN,
      Role.SUPERVISEUR_MENA,
      Role.MINISTRE,
      Role.DGPE,
      Role.DPS,
      Role.DISI,
    ]);
    expectNoRoles(roles, [Role.DREN, Role.DIRECTEUR, Role.ADMIN, Role.PARENT, Role.ENSEIGNANT]);
  });

  it('protège les présences QR par rôle école et tenant', () => {
    expect(controllerPaths(PresencesController)).toContain('api/v2/presences');
    expect(guardNames(PresencesController)).toEqual(
      expect.arrayContaining(['JwtAuthGuard', 'RolesGuard', 'TenantGuard']),
    );

    for (const method of ['generateQr', 'scanQr']) {
      const roles = methodRoles(PresencesController, method);
      expectRoles(roles, [Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN]);
      expectNoRoles(roles, [
        Role.PARENT,
        Role.MINISTRE,
        Role.DGPE,
        Role.DPS,
        Role.DISI,
        Role.DREN,
        Role.SUPERVISEUR_MENA,
      ]);
    }
  });

  it('sépare la synthèse infrastructures tutelle des mutations école', () => {
    expect(controllerPaths(FacilityController)).toEqual(
      expect.arrayContaining(['api/v2/infrastructures', 'api/v2/facilities']),
    );
    expect(guardNames(FacilityController)).toEqual(expect.arrayContaining(['JwtAuthGuard', 'RolesGuard']));

    for (const method of ['getNationalSummary', 'getDrenSummary']) {
      const roles = methodRoles(FacilityController, method);
      expectRoles(roles, [
        Role.SUPER_ADMIN,
        Role.SUPERVISEUR_MENA,
        Role.MINISTRE,
        Role.DGPE,
        Role.DPS,
        Role.DISI,
        Role.SUPERVISEUR_DRENA,
        Role.DREN,
      ]);
      expectNoRoles(roles, [Role.PARENT, Role.ENSEIGNANT, Role.ADMIN, Role.DIRECTEUR]);
    }

    for (const method of ['create', 'update', 'remove']) {
      const roles = methodRoles(FacilityController, method);
      expect(roles).toEqual([Role.DIRECTEUR, Role.ADMIN]);
    }
  });

  it('réserve les pages de configuration école aux directeurs et admins', () => {
    expectRoles(methodRoles(SchoolsController, 'getMonEcole'), [Role.DIRECTEUR, Role.ADMIN]);
    expectRoles(methodRoles(SchoolsController, 'updateMonEcole'), [Role.DIRECTEUR, Role.ADMIN]);
    expectRoles(methodRoles(SchoolsController, 'uploadMonEcoleLogo'), [Role.DIRECTEUR, Role.ADMIN]);
    expectRoles(methodRoles(SchoolsController, 'uploadMonEcoleLoginVisual'), [Role.DIRECTEUR, Role.ADMIN]);

    expectRoles(methodRoles(ReferentielCiController, 'upsert'), [Role.DIRECTEUR, Role.ADMIN]);
    expectRoles(methodRoles(ReferentielCiController, 'bootstrap'), [Role.DIRECTEUR, Role.ADMIN]);
    expectRoles(methodRoles(ReferentielCiController, 'remove'), [Role.DIRECTEUR, Role.ADMIN]);
  });

  it('réserve les mutations utilisateurs aux administrateurs autorisés', () => {
    expectRoles(methodRoles(AuthController, 'register'), [Role.ADMIN, Role.DIRECTEUR, Role.SUPER_ADMIN]);
    expectRoles(methodRoles(UsersListController, 'resetPassword'), [Role.DIRECTEUR, Role.ADMIN, Role.SUPER_ADMIN]);
    expectRoles(methodRoles(UsersListController, 'updateUser'), [Role.DIRECTEUR, Role.ADMIN, Role.SUPER_ADMIN]);
    expectRoles(methodRoles(UsersListController, 'deleteUser'), [Role.DIRECTEUR, Role.ADMIN, Role.SUPER_ADMIN]);

    expectNoRoles(methodRoles(UsersListController, 'updateUser'), [Role.ENSEIGNANT, Role.ATSEM, Role.PARENT]);
    expectNoRoles(methodRoles(UsersListController, 'deleteUser'), [Role.ENSEIGNANT, Role.ATSEM, Role.PARENT]);
  });
});
