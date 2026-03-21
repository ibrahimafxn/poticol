import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ExportService } from './export.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/eleves')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  /**
   * GET /:id/export — Export PDF dossier élève (Art.15 RGPD)
   * Accès : PARENT (son enfant), DIRECTEUR, ADMIN
   */
  @Get(':id/export')
  @Roles(Role.PARENT, Role.DIRECTEUR, Role.ADMIN)
  async exportPdf(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.exportService.exportDossierPdf(id);
    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="dossier-${id}.pdf"`,
      'Content-Length':      buffer.length,
    });
    res.end(buffer);
  }
}
