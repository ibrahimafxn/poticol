import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AcquisService } from './acquis.service';
import { UpsertAcquisDto } from './dto/upsert-acquis.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

@Controller('api/v1/acquis')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class AcquisController {
  constructor(private readonly acquisService: AcquisService) {}

  /** GET /synthese-section — synthèse par section */
  @Get('synthese-section')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN, Role.ATSEM)
  getSyntheseSection(
    @CurrentEcole() ecoleId: string,
    @Query('periode')   periode: string,
    @Query('sectionId') sectionId?: string,
  ) {
    return this.acquisService.getSyntheseSection(ecoleId, periode, sectionId);
  }

  /** GET /:eleveId — PARENT (filtré ses enfants), ENSEIGNANT, DIRECTEUR */
  @Get(':eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  findByEleve(
    @Param('eleveId') eleveId: string,
    @Request() req: AuthRequest,
    @CurrentEcole() ecoleId: string,
    @Query('periode') periode?: string,
  ) {
    const isParent = req.user.roles.includes(Role.PARENT);
    return this.acquisService.findByEleve(eleveId, periode, isParent ? req.user.userId : undefined, ecoleId);
  }

  /** GET /:eleveId/synthese — ENSEIGNANT, DIRECTEUR */
  @Get(':eleveId/synthese')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  getSynthese(
    @Param('eleveId') eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Query('periode') periode: string,
  ) {
    return this.acquisService.getSynthese(eleveId, periode, ecoleId);
  }

  /** DELETE /:id — supprimer un acquis (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Delete(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string, @CurrentEcole() ecoleId: string) {
    return this.acquisService.remove(id, ecoleId);
  }

  /** POST — ENSEIGNANT, DIRECTEUR */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  upsert(@Body() dto: UpsertAcquisDto, @Request() req: AuthRequest) {
    return this.acquisService.upsert(dto, req.user.userId);
  }
}
