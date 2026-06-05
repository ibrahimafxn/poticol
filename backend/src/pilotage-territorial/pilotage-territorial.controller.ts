import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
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
  getByDrena(
    @Param('region') region: string,
    @Request() req: AuthRequest,
    @Query('iepp') iepp?: string,
  ) {
    return this.service.consolidationParDrena(region, req.user.userId, iepp);
  }

  /** Rapport régional structuré (Excel) — échelle IEPP. */
  @Get('iepp/:codeIepp/rapport.xlsx')
  @Roles(Role.SUPERVISEUR_IEPP, Role.SUPER_ADMIN)
  async rapportIepp(
    @Param('codeIepp') codeIepp: string,
    @Request() req: AuthRequest,
    @Res() res: Response,
  ) {
    const buffer = await this.service.rapportXlsxParIepp(
      codeIepp,
      req.user.userId,
    );
    this.envoyerXlsx(res, buffer, `Rapport_IEPP_${codeIepp}`);
  }

  /** Rapport régional structuré (Excel) — échelle DRENA. */
  @Get('drena/:region/rapport.xlsx')
  @Roles(Role.SUPERVISEUR_DRENA, Role.DREN, Role.SUPER_ADMIN)
  async rapportDrena(
    @Param('region') region: string,
    @Request() req: AuthRequest,
    @Res() res: Response,
    @Query('iepp') iepp?: string,
  ) {
    const buffer = await this.service.rapportXlsxParDrena(
      region,
      req.user.userId,
      iepp,
    );
    const suffixe = iepp ? `_${iepp}` : '';
    this.envoyerXlsx(res, buffer, `Rapport_DRENA_${region}${suffixe}`);
  }

  private envoyerXlsx(res: Response, buffer: Buffer, base: string): void {
    const filename = `${base.replace(/[^A-Za-z0-9_-]+/g, '_')}.xlsx`;
    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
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
