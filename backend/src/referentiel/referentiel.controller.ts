import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ReferentielService } from './referentiel.service';
import { CreateCompetenceRefDto } from './dto/create-competence-ref.dto';
import { UpdateCompetenceRefDto } from './dto/update-competence-ref.dto';
import { ApplyReferentielDto } from './dto/apply-referentiel.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

interface AuthRequest { user: { userId: string } }

@Controller('api/v1/referentiel')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReferentielController {
  constructor(private readonly referentielService: ReferentielService) {}

  /** GET /?ecoleId=&niveau= — lecture pour tous les rôles */
  @Get()
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findAll(
    @Query('ecoleId') ecoleId: string,
    @Query('niveau') niveau?: string,
  ) {
    return this.referentielService.findByEcole(ecoleId, niveau);
  }

  /** POST / — création d'une compétence (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  create(@Body() dto: CreateCompetenceRefDto) {
    return this.referentielService.create(dto);
  }

  /** POST /seed — insérer le référentiel standard maternelle (DIRECTEUR, ADMIN) */
  @Post('seed')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  seed(@Query('ecoleId') ecoleId: string) {
    return this.referentielService.seed(ecoleId);
  }

  /** POST /apply — appliquer le référentiel à un élève (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Post('apply')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  apply(@Body() dto: ApplyReferentielDto, @Request() req: AuthRequest) {
    return this.referentielService.apply(dto, req.user.userId);
  }

  /** PUT /:id — modification (ENSEIGNANT, DIRECTEUR, ADMIN) */
  @Put(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateCompetenceRefDto) {
    return this.referentielService.update(id, dto);
  }

  /** DELETE /:id — suppression (ADMIN) */
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.referentielService.remove(id);
  }
}
