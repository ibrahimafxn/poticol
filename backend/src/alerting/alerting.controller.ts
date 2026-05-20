import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { AlertingService } from './alerting.service';

/**
 * Centre de veille — détection d'anomalies transverses.
 * Accessible au concepteur SaaS (SUPER_ADMIN) et au Cabinet (SUPERVISEUR_MENA).
 * Pas de TenantGuard : analyse multi-école par construction.
 */
@Controller('api/v1/alerting')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN, Role.SUPERVISEUR_MENA)
export class AlertingController {
  constructor(private readonly service: AlertingService) {}

  @Get('anomalies')
  getAnomalies(@Query('anneeScol') anneeScol: string) {
    return this.service.detecterAnomalies(anneeScol || '2025-2026');
  }
}
