import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';
import { ReferentielTerritorialService } from './referentiel-territorial.service';
import type {
  CreateDrenaInput,
  CreateIeppInput,
} from './referentiel-territorial.service';

/**
 * Référentiel territorial MENA → DRENA → IEPP.
 *
 * Lecture (arborescence, listes) : ouverte à tout staff authentifié,
 * car les dropdowns de création d'école en ont besoin.
 * Écriture (CRUD) : réservée au SUPER_ADMIN (concepteur).
 */
@Controller([
  'api/v1/referentiel-territorial',
  'api/v2/referentiel-territorial',
])
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReferentielTerritorialController {
  constructor(private readonly service: ReferentielTerritorialService) {}

  // ── Lecture ────────────────────────────────────────────────────────────────
  @Get('arborescence')
  @Roles(
    Role.DIRECTEUR,
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.SUPERVISEUR_MENA,
    Role.MINISTRE,
    Role.DGPE,
    Role.DPS,
    Role.DISI,
    Role.DREN,
  )
  getArborescence() {
    return this.service.getArborescence();
  }

  @Get('drena')
  @Roles(
    Role.DIRECTEUR,
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.SUPERVISEUR_MENA,
    Role.MINISTRE,
    Role.DGPE,
    Role.DPS,
    Role.DISI,
    Role.DREN,
  )
  listDrena() {
    return this.service.listDrena();
  }

  @Get('iepp')
  @Roles(
    Role.DIRECTEUR,
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.SUPERVISEUR_MENA,
    Role.MINISTRE,
    Role.DGPE,
    Role.DPS,
    Role.DISI,
    Role.DREN,
  )
  listIepp(@Query('drenaId') drenaId?: string) {
    return this.service.listIepp(drenaId);
  }

  // ── Écriture DRENA (SUPER_ADMIN) ───────────────────────────────────────────
  @Post('drena')
  @Roles(Role.SUPER_ADMIN)
  createDrena(@Body() dto: CreateDrenaInput) {
    return this.service.createDrena(dto);
  }

  @Patch('drena/:id')
  @Roles(Role.SUPER_ADMIN)
  updateDrena(
    @Param('id') id: string,
    @Body() dto: Partial<CreateDrenaInput> & { actif?: boolean },
  ) {
    return this.service.updateDrena(id, dto);
  }

  @Delete('drena/:id')
  @Roles(Role.SUPER_ADMIN)
  deleteDrena(@Param('id') id: string) {
    return this.service.deleteDrena(id);
  }

  // ── Écriture IEPP (SUPER_ADMIN) ────────────────────────────────────────────
  @Post('iepp')
  @Roles(Role.SUPER_ADMIN)
  createIepp(@Body() dto: CreateIeppInput) {
    return this.service.createIepp(dto);
  }

  @Patch('iepp/:id')
  @Roles(Role.SUPER_ADMIN)
  updateIepp(
    @Param('id') id: string,
    @Body() dto: Partial<CreateIeppInput> & { actif?: boolean },
  ) {
    return this.service.updateIepp(id, dto);
  }

  @Delete('iepp/:id')
  @Roles(Role.SUPER_ADMIN)
  deleteIepp(@Param('id') id: string) {
    return this.service.deleteIepp(id);
  }
}
