import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /** GET /compteurs — élèves actifs, messages non lus */
  @Get('compteurs')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  getCompteurs(@Query('ecoleId') ecoleId: string) {
    return this.dashboardService.getCompteurs(ecoleId);
  }

  /** GET /presences — taux de présence pour une date */
  @Get('presences')
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  getPresencesJour(
    @Query('ecoleId') ecoleId: string,
    @Query('date') date: string,
  ) {
    return this.dashboardService.getPresencesJour(ecoleId, date);
  }

  /** GET /acquis — synthèse acquis école */
  @Get('acquis')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  getSyntheseAcquis(
    @Query('ecoleId') ecoleId: string,
    @Query('periode') periode: string,
  ) {
    return this.dashboardService.getSyntheseAcquis(ecoleId, periode);
  }

  /** GET /vue-ensemble — tableau de bord directeur */
  @Get('vue-ensemble')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  getVueEnsemble(
    @Query('ecoleId') ecoleId: string,
    @Query('periode') periode: string,
  ) {
    return this.dashboardService.getVueEnsemble(ecoleId, periode);
  }
}
