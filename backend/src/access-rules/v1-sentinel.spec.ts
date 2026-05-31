import 'reflect-metadata';
import { PATH_METADATA } from '@nestjs/common/constants';
import { AcquisController } from '../acquis/acquis.controller';
import { AlertingController } from '../alerting/alerting.controller';
import { ConnecteurSigeController } from '../connecteur-sige/connecteur-sige.controller';
import { ConsentsController } from '../consentements/consentements.controller';
import { DashboardController } from '../dashboard/dashboard.controller';
import { ElevesController } from '../eleves/eleves.controller';
import { EvaluationsController } from '../evaluations/evaluations.controller';
import { FacilityController } from '../facility/facility.controller';
import { LogsController } from '../logs/logs.controller';
import { MessagesController } from '../messages/messages.controller';
import { NotificationsController } from '../notifications/notifications.controller';
import { PilotageNationalController } from '../pilotage-national/pilotage-national.controller';
import { PilotageTerritorialController } from '../pilotage-territorial/pilotage-territorial.controller';
import { PortfolioController } from '../portfolio/portfolio.controller';
import { PresencesController } from '../presences/presences.controller';
import { ReferentielTerritorialController } from '../referentiel-territorial/referentiel-territorial.controller';
import { RgpdController } from '../rgpd/rgpd.controller';
import { SchoolsController } from '../schools/schools.controller';
import { SectionsController } from '../sections/sections.controller';
import { StatmenController } from '../statmen/statmen.controller';

type ControllerClass = { prototype: Record<string, unknown> };

function controllerPaths(controller: ControllerClass): string[] {
  const raw = Reflect.getMetadata(PATH_METADATA, controller) as string | string[] | undefined;
  return Array.isArray(raw) ? raw : raw ? [raw] : [];
}

/**
 * Sentinelle V2-S1-03 — chaque contrôleur exposant aujourd'hui une route
 * `api/v1/*` doit la conserver tant que la politique de versioning
 * (`docs/API_VERSIONING.md`) n'a pas explicitement programmé sa dépréciation.
 * Empêche toute disparition silencieuse d'un endpoint v1 lors d'un refactor v2.
 *
 * Pour planifier une dépréciation : éditer ce spec ET la politique versioning
 * en parallèle, puis suivre la fenêtre de dépréciation documentée (cohabitation
 * v1+v2 minimum 2 sprints + warning HTTP `Deprecation:` documenté).
 */
const V1_LEGACY_CONTROLLERS: Array<{ name: string; ctrl: ControllerClass; v1Path: string }> = [
  { name: 'AcquisController',                 ctrl: AcquisController,                 v1Path: 'api/v1/acquis' },
  { name: 'AlertingController',               ctrl: AlertingController,               v1Path: 'api/v1/alerting' },
  { name: 'ConnecteurSigeController',         ctrl: ConnecteurSigeController,         v1Path: 'api/v1/connecteur-sige' },
  { name: 'ConsentsController',               ctrl: ConsentsController,               v1Path: 'api/v1/consentements' },
  { name: 'DashboardController',              ctrl: DashboardController,              v1Path: 'api/v1/dashboard' },
  { name: 'ElevesController',                 ctrl: ElevesController,                 v1Path: 'api/v1/eleves' },
  { name: 'EvaluationsController',            ctrl: EvaluationsController,            v1Path: 'api/v1/evaluations' },
  { name: 'FacilityController',               ctrl: FacilityController,               v1Path: 'api/v1/facilities' },
  { name: 'LogsController',                   ctrl: LogsController,                   v1Path: 'api/v1/logs' },
  { name: 'MessagesController',               ctrl: MessagesController,               v1Path: 'api/v1/messages' },
  { name: 'NotificationsController',          ctrl: NotificationsController,          v1Path: 'api/v1/notifications' },
  { name: 'PilotageNationalController',       ctrl: PilotageNationalController,       v1Path: 'api/v1/pilotage-national' },
  { name: 'PilotageTerritorialController',    ctrl: PilotageTerritorialController,    v1Path: 'api/v1/pilotage-territorial' },
  { name: 'PortfolioController',              ctrl: PortfolioController,              v1Path: 'api/v1/portfolio' },
  { name: 'PresencesController',              ctrl: PresencesController,              v1Path: 'api/v1/presences' },
  { name: 'ReferentielTerritorialController', ctrl: ReferentielTerritorialController, v1Path: 'api/v1/referentiel-territorial' },
  { name: 'RgpdController',                   ctrl: RgpdController,                   v1Path: 'api/v1/rgpd' },
  { name: 'SchoolsController',                ctrl: SchoolsController,                v1Path: 'api/v1/schools' },
  { name: 'SectionsController',               ctrl: SectionsController,               v1Path: 'api/v1/sections' },
  { name: 'StatmenController',                ctrl: StatmenController,                v1Path: 'api/v1/statmen' },
];

describe('API v1 sentinel — non-régression des routes legacy', () => {
  for (const { name, ctrl, v1Path } of V1_LEGACY_CONTROLLERS) {
    it(`${name} conserve son path ${v1Path}`, () => {
      expect(controllerPaths(ctrl)).toContain(v1Path);
    });
  }

  it('aucun contrôleur n\'expose un path "api/v1/*" sans son équivalent "api/v2/*"', () => {
    // Toute route v1 listée ci-dessus doit avoir un alias v2 explicite. Force
    // la double exposition tant que la fenêtre de cohabitation est ouverte.
    for (const { name, ctrl, v1Path } of V1_LEGACY_CONTROLLERS) {
      const paths = controllerPaths(ctrl);
      const v2Equivalent = v1Path.replace('api/v1/', 'api/v2/');
      expect(paths).toContain(v2Equivalent);
      expect(name).toBeTruthy();
    }
  });
});
