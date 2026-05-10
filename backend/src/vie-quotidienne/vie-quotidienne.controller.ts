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

@Controller('api/v1/vie-quotidienne')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class VieQuotidienneController {
  constructor(private readonly service: VieQuotidienneService) {}

  /** POST — saisie/maj compte rendu (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  upsert(@Body() dto: UpsertVqDto, @Request() req: AuthRequest) {
    return this.service.upsert(dto, req.user.userId);
  }

  /** GET /ecole?ecoleId=&date= — toute l'école pour une date (STAFF) */
  @Get('ecole')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  getByEcoleDate(
    @CurrentEcole() ecoleId: string,
    @Query('date')    date: string,
  ) {
    return this.service.getByEcoleDate(ecoleId, date);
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
