import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { VieQuotidienneService } from './vie-quotidienne.service';
import { UpsertVqDto } from './dto/upsert-vq.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { SectionAccessService } from '../sections/section-access.service';

@Controller('api/v1/vie-quotidienne')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class VieQuotidienneController {
  constructor(
    private readonly service: VieQuotidienneService,
    private readonly sectionAccess: SectionAccessService,
  ) {}

  /** POST — saisie/maj compte rendu (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  upsert(@Body() dto: UpsertVqDto, @Request() req: AuthRequest) {
    return this.service.upsert(dto, req.user.userId);
  }

  /** GET /ecole?ecoleId=&date= — toute l'école pour une date (STAFF).
   *  ENSEIGNANT/ATSEM : automatiquement filtré sur leur section. */
  @Get('ecole')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  async getByEcoleDate(
    @CurrentEcole() ecoleId: string,
    @Query('date')   date: string,
    @Request()       req: AuthRequest,
  ) {
    const sectionId = await this.sectionAccess.resolveAllowed(
      req.user.userId, req.user.roles, ecoleId,
    );
    return this.service.getByEcoleDate(ecoleId, date, sectionId);
  }

  /** GET /historique — historique complet par période, restreint à la section de l'enseignant si besoin. */
  @Get('historique')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  async getHistorique(
    @CurrentEcole() ecoleId: string,
    @Query('dateDebut') dateDebut: string | undefined,
    @Query('dateFin') dateFin: string | undefined,
    @Query('sectionId') sectionId: string | undefined,
    @Request() req: AuthRequest,
  ) {
    const allowedSectionIds = await this.sectionAccess.getSectionIdsForUser(
      req.user.userId,
      req.user.roles,
      ecoleId,
    );

    return this.service.getHistorique(ecoleId, {
      dateDebut,
      dateFin,
      sectionId,
      allowedSectionIds,
    });
  }

  /** GET /:eleveId?date= — pour un élève à une date (tous) */
  @Get(':eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  getByEleveDate(
    @Param('eleveId') eleveId: string,
    @Query('date')    date?: string,
  ) {
    if (date) return this.service.getByEleveDate(eleveId, date);
    return this.service.getByEleve(eleveId);
  }
}
