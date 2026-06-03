import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import { NiveauSection, SerieLycee } from '../sections/section.schema';
import { ReferentielCiService } from './referentiel-ci.service';
import { UpsertProgrammeDto } from './dto/upsert-programme.dto';
import { BootstrapEcoleDto } from './dto/bootstrap-ecole.dto';

@Controller('api/v1/referentiel-ci')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class ReferentielCiController {
  constructor(private readonly service: ReferentielCiService) {}

  /** Catalogue officiel MENA-CI — accessible à tous les rôles authentifiés. */
  @Get('catalogue')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  getCatalogue() {
    return this.service.getCatalogueOfficiel();
  }

  /** Liste des programmes configurés pour l'école courante. */
  @Get('programmes')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  list(@CurrentEcole() ecoleId: string) {
    return this.service.findByEcole(ecoleId);
  }

  /** Programme d'une école pour un (niveau, série?). */
  @Get('programmes/:niveau')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  findOne(
    @CurrentEcole() ecoleId: string,
    @Param('niveau') niveau: NiveauSection,
    @Query('serie') serie?: SerieLycee,
  ) {
    return this.service.findOne(ecoleId, niveau, serie ?? null);
  }

  /** Résout les matières applicables à une section (programme école ou catalogue). */
  @Get('matieres')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  resolveMatieres(
    @CurrentEcole() ecoleId: string,
    @Query('niveau') niveau: NiveauSection,
    @Query('serie') serie?: SerieLycee,
  ) {
    return this.service.resolveMatieresForSection(
      ecoleId,
      niveau,
      serie ?? null,
    );
  }

  /** Crée ou met à jour le programme d'une école pour un (niveau, série?). */
  @Put('programmes')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  upsert(@CurrentEcole() ecoleId: string, @Body() dto: UpsertProgrammeDto) {
    return this.service.upsert(ecoleId, dto);
  }

  /** Bootstrap : initialise les programmes officiels pour les cycles choisis. */
  @Post('bootstrap')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  bootstrap(@CurrentEcole() ecoleId: string, @Body() dto: BootstrapEcoleDto) {
    return this.service.bootstrap(ecoleId, dto);
  }

  /** Supprime un programme d'école (revient au catalogue officiel). */
  @Delete('programmes/:niveau')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  remove(
    @CurrentEcole() ecoleId: string,
    @Param('niveau') niveau: NiveauSection,
    @Query('serie') serie?: SerieLycee,
  ) {
    return this.service.remove(ecoleId, niveau, serie ?? null);
  }
}
