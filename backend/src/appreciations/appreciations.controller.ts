import {
  Controller, Get, Post, Delete,
  Param, Body, Query, Request,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { AppreciationsService } from './appreciations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

interface AuthRequest {
  user: { userId: string; roles?: string[] };
}

@Controller('api/v1/appreciations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppreciationsController {
  constructor(private readonly svc: AppreciationsService) {}

  @Get(':eleveId')
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN, Role.PARENT)
  findByEleve(
    @Param('eleveId') eleveId: string,
    @Query('periode') periode?: string,
  ) {
    return this.svc.findByEleve(eleveId, periode);
  }

  @Post()
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  upsert(
    @Body() dto: { eleveId: string; ecoleId: string; periode: string; texte: string },
    @Request() req: AuthRequest,
  ) {
    return this.svc.upsert(dto.eleveId, dto.ecoleId, dto.periode, dto.texte, req.user.userId);
  }

  @Delete(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  remove(@Param('id') id: string, @Request() req: AuthRequest) {
    const isAdmin =
      req.user.roles?.includes('ADMIN') || req.user.roles?.includes('DIRECTEUR') ? true : false;
    return this.svc.remove(id, req.user.userId, isAdmin);
  }
}
