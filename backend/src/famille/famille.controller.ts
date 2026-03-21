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
import { FamilleService } from './famille.service';
import { UpdateFamilleDto } from './dto/update-famille.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { LogsService } from '../logs/logs.service';
import { ActionLog } from '../logs/journal-acces.schema';

interface AuthRequest {
  user: { userId: string; ecoleId?: string };
  ip: string;
  headers: Record<string, string>;
}

@Controller('api/v1/eleves/:id/famille')
@UseGuards(JwtAuthGuard, RolesGuard)
export class FamilleController {
  constructor(
    private readonly familleService: FamilleService,
    private readonly logsService: LogsService,
  ) {}

  /**
   * GET — Directeur uniquement
   */
  @Get()
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  async getFamille(@Param('id') id: string, @Request() req: AuthRequest) {
    const result = await this.familleService.getFamille(id);
    this.logsService.log(ActionLog.ACCESS_FAMILLE, `eleve:${id}`, {
      userId:    req.user.userId,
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
  async updateFamille(@Param('id') id: string, @Body() dto: UpdateFamilleDto, @Request() req: AuthRequest) {
    const result = await this.familleService.updateFamille(id, dto);
    this.logsService.log(ActionLog.UPDATE_FAMILLE, `eleve:${id}`, {
      userId:    req.user.userId,
      ecoleId:   req.user.ecoleId ?? 'unknown',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch(() => {/* non-bloquant */});
    return result;
  }
}
