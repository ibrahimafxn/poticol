import { Controller, Get, Param, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { PilotageTerritorialService } from './pilotage-territorial.service';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

/**
 * Endpoints d'agrégation multi-écoles pour les autorités de tutelle :
 *  - IEPP (Inspection Préscolaire/Primaire) — échelle locale
 *  - DRENA (Direction Régionale) — échelle régionale
 *
 * Par construction multi-école : pas de TenantGuard. L'isolation se
 * fait via `scopeIepp` / `scopeRegion` sur le user authentifié (vérifié
 * par le service).
 */
@Controller(['api/v1/pilotage-territorial', 'api/v2/pilotage-territorial'])
@UseGuards(JwtAuthGuard, RolesGuard)
export class PilotageTerritorialController {
  constructor(private readonly service: PilotageTerritorialService) {}

  @Get('iepp/:codeIepp')
  @Roles(Role.SUPERVISEUR_IEPP, Role.SUPER_ADMIN)
  getByIepp(@Param('codeIepp') codeIepp: string, @Request() req: AuthRequest) {
    return this.service.consolidationParIepp(codeIepp, req.user.userId);
  }

  @Get('drena/:region')
  @Roles(Role.SUPERVISEUR_DRENA, Role.DREN, Role.SUPER_ADMIN)
  getByDrena(@Param('region') region: string, @Request() req: AuthRequest) {
    return this.service.consolidationParDrena(region, req.user.userId);
  }

  /** Liste des codes IEPP référencés — admin uniquement. */
  @Get('referentiel/iepps')
  @Roles(Role.SUPER_ADMIN)
  listIepps() {
    return this.service.listIepps();
  }

  /** Liste des régions DRENA référencées — admin uniquement. */
  @Get('referentiel/regions')
  @Roles(Role.SUPER_ADMIN)
  listRegions() {
    return this.service.listRegions();
  }
}
