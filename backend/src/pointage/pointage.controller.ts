import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PointageService } from './pointage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MfaGuard } from '../auth/guards/mfa.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/pointage')
@UseGuards(JwtAuthGuard, MfaGuard, RolesGuard, TenantGuard)
export class PointageController {
  constructor(private readonly pointageService: PointageService) {}

  @Get()
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  getBySection(
    @CurrentEcole() ecoleId: string,
    @Query('sectionId') sectionId: string,
    @Query('date') date: string,
  ) {
    return this.pointageService.getBySection(ecoleId, sectionId, date);
  }

  @Patch(':eleveId/arrivee')
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  pointerArrivee(
    @CurrentEcole() ecoleId: string,
    @Param('eleveId') eleveId: string,
    @Query('date') date: string,
  ) {
    return this.pointageService.pointerArrivee(ecoleId, eleveId, date);
  }

  @Patch(':eleveId/depart')
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  pointerDepart(
    @CurrentEcole() ecoleId: string,
    @Param('eleveId') eleveId: string,
    @Query('date') date: string,
  ) {
    return this.pointageService.pointerDepart(ecoleId, eleveId, date);
  }

  @Delete(':eleveId')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  reset(
    @CurrentEcole() ecoleId: string,
    @Param('eleveId') eleveId: string,
    @Query('date') date: string,
  ) {
    return this.pointageService.resetPointage(ecoleId, eleveId, date);
  }
}
