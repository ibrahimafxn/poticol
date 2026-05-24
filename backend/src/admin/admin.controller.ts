import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminAuditService } from './admin-audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly auditService: AdminAuditService,
  ) {}

  /**
   * GET /admin/dashboard — vue d'ensemble de la plateforme.
   * Nombre d'écoles par statut, trials expirant, élèves totaux, inscriptions récentes.
   */
  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  /**
   * GET /admin/ecoles?statut= — liste des écoles avec indicateurs.
   * @param statut filtre optionnel : 'trial' | 'active' | 'suspended'
   */
  @Get('ecoles')
  getEcoles(@Query('statut') statut?: string) {
    return this.adminService.getEcoles(statut);
  }

  /**
   * GET /admin/ecoles/:id/kpis — KPI détaillés d'un établissement.
   */
  @Get('ecoles/:id/kpis')
  getSchoolKpis(
    @Param('id') id: string,
    @Query('anneeScol') anneeScol?: string,
  ) {
    return this.adminService.getSchoolKpis(id, anneeScol);
  }

  /**
   * GET /admin/audit — journal d'audit des actions sensibles.
   * Filtres : action (préfixe), actorEmail, targetId, pagination.
   */
  @Get('audit')
  getAudit(
    @Query('page')       page?: string,
    @Query('pageSize')   pageSize?: string,
    @Query('action')     action?: string,
    @Query('actorEmail') actorEmail?: string,
    @Query('targetId')   targetId?: string,
  ) {
    return this.auditService.list({
      page:     page     ? parseInt(page, 10)     : undefined,
      pageSize: pageSize ? parseInt(pageSize, 10) : undefined,
      action, actorEmail, targetId,
    });
  }
}
