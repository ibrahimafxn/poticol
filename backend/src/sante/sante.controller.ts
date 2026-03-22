import {
  Controller,
  Get,
  Put,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { SanteService } from './sante.service';
import { UpdateSanteDto } from './dto/update-sante.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { LogsService } from '../logs/logs.service';
import { ActionLog } from '../logs/journal-acces.schema';

interface AuthRequest {
  user: { userId: string; email?: string; ecoleId?: string };
  ip: string;
  headers: Record<string, string>;
}

@Controller('api/v1/eleves/:id/sante')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SanteController {
  constructor(
    private readonly santeService: SanteService,
    private readonly logsService: LogsService,
  ) {}

  /**
   * GET — Directeur et Enseignant uniquement
   */
  @Get()
  @Roles(Role.DIRECTEUR, Role.ENSEIGNANT, Role.ADMIN)
  async getSante(@Param('id') id: string, @Request() req: AuthRequest) {
    const result = await this.santeService.getSante(id);
    this.logsService.log(ActionLog.ACCESS_SANTE, `eleve:${id}`, {
      userId:    req.user.userId,
      userEmail: req.user.email,
      ecoleId:   req.user.ecoleId ?? 'unknown',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch(() => {/* non-bloquant */});
    return result;
  }

  /**
   * PUT — Directeur uniquement
   */
  @Put()
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async updateSante(@Param('id') id: string, @Body() dto: UpdateSanteDto, @Request() req: AuthRequest) {
    const result = await this.santeService.updateSante(id, dto);
    this.logsService.log(ActionLog.UPDATE_SANTE, `eleve:${id}`, {
      userId:    req.user.userId,
      userEmail: req.user.email,
      ecoleId:   req.user.ecoleId ?? 'unknown',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch(() => {/* non-bloquant */});
    return result;
  }
}
