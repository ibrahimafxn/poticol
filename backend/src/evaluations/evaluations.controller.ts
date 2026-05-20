import {
  Controller, Get, Post, Put, Delete,
  Body, Param, Query, UseGuards, Request, Res,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { EvaluationsService } from './evaluations.service';
import { BulletinPdfService } from './bulletin-pdf.service';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { Trimestre } from './evaluation.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

@Controller('api/v1/evaluations')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class EvaluationsController {
  constructor(
    private readonly evalService: EvaluationsService,
    private readonly bulletinPdf: BulletinPdfService,
  ) {}

  /** POST — Saisir une note (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateEvaluationDto,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.evalService.create(ecoleId, req.user.userId, dto);
  }

  /** PUT /:id — Corriger une note (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Put(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEvaluationDto,
    @CurrentEcole() ecoleId: string,
  ) {
    return this.evalService.update(id, ecoleId, dto);
  }

  /** DELETE /:id (DIRECTEUR, ADMIN seulement — audit) */
  @Delete(':id')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string, @CurrentEcole() ecoleId: string) {
    return this.evalService.remove(id, ecoleId);
  }

  /** GET /eleve/:eleveId — Liste des évaluations d'un élève */
  @Get('eleve/:eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  findByEleve(
    @Param('eleveId') eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
    @Query('anneeScol') anneeScol: string,
    @Query('trimestre') trimestre?: Trimestre,
  ) {
    const isParent = req.user.roles.includes(Role.PARENT);
    return this.evalService.findByEleve(
      eleveId, ecoleId, anneeScol, trimestre, isParent ? req.user.userId : undefined,
    );
  }

  /** GET /bulletin/:eleveId — Bulletin trimestriel d'un élève */
  @Get('bulletin/:eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  getBulletin(
    @Param('eleveId') eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
    @Query('anneeScol') anneeScol: string,
    @Query('trimestre') trimestre: Trimestre,
  ) {
    const isParent = req.user.roles.includes(Role.PARENT);
    return this.evalService.getBulletinTrimestre(
      eleveId, ecoleId, anneeScol, trimestre, true, isParent ? req.user.userId : undefined,
    );
  }

  /**
   * GET /bulletin/:eleveId/pdf — Génère le bulletin trimestriel au format
   * PDF officiel (style République de Côte d'Ivoire, conforme DECO).
   * Accessible aux parents (uniquement pour leur enfant) et au personnel école.
   */
  @Get('bulletin/:eleveId/pdf')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  async getBulletinPdf(
    @Param('eleveId') eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
    @Query('anneeScol') anneeScol: string,
    @Query('trimestre') trimestre: Trimestre,
    @Res() res: Response,
  ): Promise<void> {
    const isParent = req.user.roles.includes(Role.PARENT);
    const pdf = await this.bulletinPdf.generateBulletinPdf(
      eleveId, ecoleId, anneeScol, trimestre, isParent ? req.user.userId : undefined,
    );
    const filename = `bulletin-${trimestre}-${anneeScol}-${eleveId}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Content-Length', pdf.length);
    res.end(pdf);
  }

  /** GET /classement/:sectionId — Classement d'une classe (réservé personnel école) */
  @Get('classement/:sectionId')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  classement(
    @Param('sectionId') sectionId: string,
    @CurrentEcole() ecoleId: string,
    @Query('anneeScol') anneeScol: string,
    @Query('trimestre') trimestre: Trimestre,
  ) {
    return this.evalService.classementSection(sectionId, ecoleId, anneeScol, trimestre);
  }
}
