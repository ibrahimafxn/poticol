import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { Role } from '../common/enums/roles.enum';
import { InstitutionnelService } from './institutionnel.service';

const INSTITUTIONNEL_ROLES = [
  Role.SUPER_ADMIN,
  Role.SUPERVISEUR_MENA,
  Role.MINISTRE,
  Role.DGPE,
  Role.DPS,
  Role.DISI,
  Role.DREN,
  Role.DRH,
  Role.DAFP,
  Role.DESPS,
  Role.DPFC,
  Role.DECO,
  Role.DELC,
  Role.DOB,
  Role.DMOSS,
  Role.DVS,
  Role.DTSI,
];

@Controller(['api/v1/institutionnel', 'api/v2/institutionnel'])
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(...INSTITUTIONNEL_ROLES)
export class InstitutionnelController {
  constructor(private readonly institutionnel: InstitutionnelService) {}

  @Get('profiles')
  profiles() {
    return this.institutionnel.listProfiles();
  }

  @Get('home')
  home(@Request() req: AuthRequest) {
    return this.institutionnel.getHome({
      userId: req.user.userId,
      roles: req.user.roles,
      scopeRegion: req.user.scopeRegion,
    });
  }
}
