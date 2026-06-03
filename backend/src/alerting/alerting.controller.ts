import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { AlertingService, StatutTraitement } from './alerting.service';

interface AuthReq {
  user: { sub?: string; userId?: string; email?: string };
}

/**
 * Centre de veille — détection d'anomalies transverses et suivi de leur
 * traitement. Accessible au concepteur SaaS (SUPER_ADMIN) et au Cabinet
 * (SUPERVISEUR_MENA). Pas de TenantGuard : analyse multi-école.
 */
@Controller(['api/v1/alerting', 'api/v2/alerting'])
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(
  Role.SUPER_ADMIN,
  Role.SUPERVISEUR_MENA,
  Role.MINISTRE,
  Role.DGPE,
  Role.DPS,
  Role.DISI,
  Role.DREN,
  Role.SUPERVISEUR_DRENA,
)
export class AlertingController {
  constructor(private readonly service: AlertingService) {}

  @Get('anomalies')
  getAnomalies(@Query('anneeScol') anneeScol: string) {
    return this.service.detecterAnomalies(anneeScol || '2025-2026');
  }

  /** POST /traitement — acquitte / résout / ignore une anomalie. */
  @Post('traitement')
  traiter(
    @Body()
    body: {
      anomalieId: string;
      statut: StatutTraitement;
      note?: string;
      description: string;
    },
    @Request() req: AuthReq,
  ) {
    return this.service.traiter({
      anomalieId: body.anomalieId,
      statut: body.statut,
      note: body.note,
      description: body.description,
      acteurEmail: req.user.email ?? 'inconnu',
      acteurId: req.user.sub ?? req.user.userId ?? 'inconnu',
    });
  }

  /** POST /traitement/reouvrir — annule la décision, l'anomalie redevient active. */
  @Post('traitement/reouvrir')
  reouvrir(@Body() body: { anomalieId: string }) {
    return this.service.reouvrir(body.anomalieId);
  }
}
