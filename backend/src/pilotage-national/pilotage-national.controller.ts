import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { PilotageNationalService } from './pilotage-national.service';

/**
 * Pilotage National MENA-CI — accès en lecture seule réservé :
 *   - SUPERVISEUR_MENA : Cabinet Ministériel (audience principale)
 *   - SUPER_ADMIN      : concepteur SaaS, pour démo et supervision technique
 *
 * L'ADMIN d'établissement n'a PAS accès : cet espace n'apparaît jamais
 * dans l'interface d'un admin d'école.
 *
 * Pas de TenantGuard (multi-école par construction).
 */
@Controller(['api/v1/pilotage-national', 'api/v2/pilotage-national'])
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(
  Role.SUPERVISEUR_MENA,
  Role.MINISTRE,
  Role.DGPE,
  Role.DPS,
  Role.DISI,
  Role.SUPER_ADMIN,
)
export class PilotageNationalController {
  constructor(private readonly service: PilotageNationalService) {}

  /** GET /synthese — tous les panels en un appel (vue ministre). */
  @Get('synthese')
  getSynthese(@Query('anneeScol') anneeScol: string) {
    return this.service.getSynthese(anneeScol);
  }

  @Get('couverture')
  getCouverture() {
    return this.service.getCouverture();
  }

  @Get('demographie')
  getDemographie() {
    return this.service.getDemographie();
  }

  @Get('resultats')
  getResultats(@Query('anneeScol') anneeScol: string) {
    return this.service.getResultats(anneeScol);
  }

  @Get('financier')
  getFinancier(@Query('anneeScol') anneeScol: string) {
    return this.service.getFinancier(anneeScol);
  }

  /** Carte scolaire nationale — agrégation par DRENA pour la vue cartographique. */
  @Get('carte')
  getCarteScolaire(@Query('anneeScol') anneeScol: string) {
    return this.service.getCarteScolaire(anneeScol);
  }

  /** Cartographie écoles — géolocalisation + indicateurs infrastructures. */
  @Get('cartographie/ecoles')
  getCartographieEcoles(@Query('regionDrena') regionDrena?: string) {
    return this.service.getCartographieEcoles(regionDrena);
  }

  /** Tableau de bord national de l'inclusion et de la vulnérabilité. */
  @Get('inclusion')
  getInclusion() {
    return this.service.getInclusion();
  }
}
