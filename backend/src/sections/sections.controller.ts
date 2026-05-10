import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, UseGuards,
  HttpCode, HttpStatus,
} from '@nestjs/common';
import { SectionsService } from './sections.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/sections')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class SectionsController {
  constructor(private readonly sectionsService: SectionsService) {}

  /** GET / — liste par école */
  @Get()
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findByEcole(
    @CurrentEcole() ecoleId: string,
    @Query('anneeScol') anneeScol?: string,
  ) {
    return this.sectionsService.findByEcole(ecoleId, anneeScol);
  }

  /** GET /:id — détail */
  @Get(':id')
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findById(@Param('id') id: string) {
    return this.sectionsService.findById(id);
  }

  /** GET /:id/eleves — élèves de la section */
  @Get(':id/eleves')
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findEleves(@Param('id') id: string) {
    return this.sectionsService.findElevesBySection(id);
  }

  /** POST — créer */
  @Post()
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateSectionDto) {
    return this.sectionsService.create(dto);
  }

  /** PUT /:id — modifier */
  @Put(':id')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  update(@Param('id') id: string, @Body() dto: UpdateSectionDto) {
    return this.sectionsService.update(id, dto);
  }

  /** DELETE /:id */
  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string) {
    return this.sectionsService.remove(id);
  }
}
