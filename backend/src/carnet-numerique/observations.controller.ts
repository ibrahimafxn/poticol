import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { ObservationsService } from './observations.service';
import { CarnetService } from './carnet.service';
import { CarnetPdfService } from './carnet-pdf.service';
import { CreateObservationDto } from './dto/create-observation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

/**
 * Observations enseignant du carnet numérique (V2-22). Base v2-only :
 * fonctionnalité nouvelle sans équivalent v1 (cf. docs/API_VERSIONING.md).
 */
@Controller('api/v2/carnet-numerique')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class ObservationsController {
  constructor(
    private readonly observations: ObservationsService,
    private readonly carnet: CarnetService,
    private readonly carnetPdf: CarnetPdfService,
  ) {}

  /** GET /eleve/:eleveId/dossier — dossier longitudinal unifié (V2-22-02). */
  @Get('eleve/:eleveId/dossier')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  getDossier(
    @Param('eleveId', ParseObjectIdPipe) eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.carnet.getDossier(eleveId, ecoleId, req.user);
  }

  /** GET /eleve/:eleveId/dossier/pdf — carnet officiel PDF (V2-22-03). */
  @Get('eleve/:eleveId/dossier/pdf')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  async getDossierPdf(
    @Param('eleveId', ParseObjectIdPipe) eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
    @Res() res: Response,
  ): Promise<void> {
    const pdf = await this.carnetPdf.generateDossierPdf(
      eleveId,
      ecoleId,
      req.user,
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="carnet-${eleveId}.pdf"`,
    );
    res.setHeader('Content-Length', pdf.length);
    res.end(pdf);
  }

  /** POST /observations — saisie par l'enseignant (non visible parent tant que non validée). */
  @Post('observations')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateObservationDto,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.observations.create(dto, ecoleId, req.user);
  }

  /** PATCH /observations/:id/validation — validation direction → visible parent. */
  @Patch('observations/:id/validation')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  validate(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.observations.validate(id, ecoleId, req.user);
  }

  /** GET /observations/:eleveId — parent (validées uniquement), enseignant (ses sections), direction. */
  @Get('observations/:eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  findByEleve(
    @Param('eleveId', ParseObjectIdPipe) eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.observations.findByEleve(eleveId, ecoleId, req.user);
  }

  /** DELETE /observations/:id — direction uniquement. */
  @Delete('observations/:id')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.observations.remove(id, ecoleId, req.user);
  }
}
