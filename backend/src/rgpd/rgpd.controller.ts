import {
  Controller, Get, Delete, Post,
  Param, Body, UseGuards, Request,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { RgpdService } from './rgpd.service';
import { OppositionDto } from './dto/opposition.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { LogsService } from '../logs/logs.service';
import { ActionLog } from '../logs/journal-acces.schema';

interface AuthRequest { user: { userId: string; email?: string; ecoleId?: string } }

@Controller('api/v1/rgpd')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RgpdController {
  constructor(
    private readonly rgpdService: RgpdService,
    private readonly logsService: LogsService,
  ) {}

  /**
   * GET /api/v1/rgpd/export/:eleve_id — Art.20 portabilité
   * Accès : PARENT (son enfant), DIRECTEUR, ADMIN
   */
  @Get('export/:eleveId')
  @Roles(Role.PARENT, Role.DIRECTEUR, Role.ADMIN)
  async exportPortabilite(@Param('eleveId') eleveId: string, @Request() req: AuthRequest) {
    const data = await this.rgpdService.exportPortabilite(eleveId);
    this.logsService
      .log(ActionLog.EXPORT, `rgpd-export:${eleveId}`, { userId: req.user.userId, userEmail: req.user.email, ecoleId: req.user.ecoleId ?? '' })
      .catch(() => {});
    return data;
  }

  /**
   * DELETE /api/v1/rgpd/effacement/:eleve_id — Art.17 oubli
   * Accès : DIRECTEUR, ADMIN
   */
  @Delete('effacement/:eleveId')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async effacer(@Param('eleveId') eleveId: string, @Request() req: AuthRequest) {
    const result = await this.rgpdService.effacer(eleveId);
    this.logsService
      .log(ActionLog.DELETE, `rgpd-effacement:${eleveId}`, { userId: req.user.userId, userEmail: req.user.email, ecoleId: req.user.ecoleId ?? '' })
      .catch(() => {});
    return result;
  }

  /**
   * POST /api/v1/rgpd/opposition — Art.21
   * Accès : PARENT
   */
  @Post('opposition')
  @Roles(Role.PARENT)
  @HttpCode(HttpStatus.OK)
  opposition(@Body() dto: OppositionDto, @Request() req: AuthRequest) {
    return this.rgpdService.opposition(dto, req.user.userId);
  }

  /**
   * GET /api/v1/rgpd/registre — Art.30
   * Accès : ADMIN uniquement
   */
  @Get('registre')
  @Roles(Role.ADMIN)
  getRegistre() {
    return this.rgpdService.getRegistre();
  }
}
