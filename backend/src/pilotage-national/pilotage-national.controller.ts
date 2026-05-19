import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { PilotageNationalService } from './pilotage-national.service';

/**
 * Pilotage National MENA-CI — accès en lecture seule pour le cabinet
 * ministériel et l'ADMIN technique. Toutes les écoles, tous les cycles,
 * tous les indicateurs.
 *
 * Pas de TenantGuard (multi-école par construction). Le contrôle d'accès
 * se limite à RolesGuard : SUPERVISEUR_MENA ou ADMIN.
 */
@Controller('api/v1/pilotage-national')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPERVISEUR_MENA, Role.ADMIN)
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
}
