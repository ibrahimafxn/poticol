import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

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
}
