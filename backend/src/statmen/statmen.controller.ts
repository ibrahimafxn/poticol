import {
  Controller,
  Get,
  Query,
  Request,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { StatmenService } from './statmen.service';
import { StatmenExportDto } from './dto/statmen-export.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller(['api/v1/statmen', 'api/v2/statmen', 'api/v2/rapports'])
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DIRECTEUR, Role.ADMIN)
export class StatmenController {
  constructor(private readonly service: StatmenService) {}

  /**
   * GET /api/v1/statmen/preview?anneeScol=2025-2026
   * Retourne les données JSON de toutes les sections — pour affichage dashboard.
   */
  @Get('preview')
  @HttpCode(HttpStatus.OK)
  preview(
    @Query() dto: StatmenExportDto,
    @Request() req: { user: { ecoleId: string } },
  ) {
    return this.service.preview(req.user.ecoleId, dto.anneeScol);
  }

  /**
   * GET /api/v1/statmen/export?anneeScol=2025-2026
   * Retourne un fichier Excel STATMEN prêt à soumettre à la DESPS.
   */
  @Get('export')
  async export(
    @Query() dto: StatmenExportDto,
    @Request() req: { user: { ecoleId: string } },
    @Res() res: Response,
  ) {
    const buffer = await this.service.exportXlsx(
      req.user.ecoleId,
      dto.anneeScol,
    );
    const filename = `STATMEN_${req.user.ecoleId}_${dto.anneeScol}.xlsx`;

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }

  /**
   * GET /api/v1/statmen/export-sige-locaux?anneeScol=2025-2026
   * Retourne le modèle SIGE "Locaux & Infrastructures" en 4 feuilles.
   */
  @Get('export-sige-locaux')
  async exportSigeLocaux(
    @Query() dto: StatmenExportDto,
    @Request() req: { user: { ecoleId: string } },
    @Res() res: Response,
  ) {
    const buffer = await this.service.exportSigeLocauxXlsx(
      req.user.ecoleId,
      dto.anneeScol,
    );
    const filename = `SIGE_Locaux_Infrastructures_${req.user.ecoleId}_${dto.anneeScol}.xlsx`;

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
