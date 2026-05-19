import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SchoolsService } from './schools.service';
import { CreateSchoolDto } from './dto/create-school.dto';
import { RegisterSchoolDto } from './dto/register-school.dto';
import { SetupSchoolDto } from './dto/setup-school.dto';
import { UpdateMonEcoleDto } from './dto/update-mon-ecole.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';

// ── Routes publiques (aucun guard) ──────────────────────────────────────────
@Controller('api/v1/schools')
export class SchoolsPublicController {
  constructor(private readonly schoolsService: SchoolsService) {}

  /**
   * POST /register — inscription publique d'un établissement.
   * Crée l'école, génère un setupToken, envoie un email d'activation.
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterSchoolDto) {
    return this.schoolsService.register(dto);
  }

  /**
   * POST /setup/:token — finalisation du compte directeur.
   * L'admin clique sur le lien reçu par email, choisit son mot de passe.
   */
  @Post('setup/:token')
  @HttpCode(HttpStatus.OK)
  setup(@Param('token') token: string, @Body() dto: SetupSchoolDto) {
    return this.schoolsService.setup(token, dto);
  }

  /**
   * POST /resend-setup — renvoi de l'email d'activation.
   */
  @Post('resend-setup')
  @HttpCode(HttpStatus.OK)
  resendSetup(@Body('adminEmail') adminEmail: string) {
    return this.schoolsService.resendSetupEmail(adminEmail);
  }
}

// ── Routes authentifiées ─────────────────────────────────────────────────────
@Controller('api/v1/schools')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  /**
   * POST / — création directe par un ADMIN (sans email).
   */
  @Post()
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateSchoolDto) {
    return this.schoolsService.create(dto);
  }

  /**
   * GET / — liste de tous les établissements (ADMIN uniquement).
   */
  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.schoolsService.findAll();
  }

  /**
   * GET /mon-ecole — infos de l'école du directeur connecté.
   */
  @Get('mon-ecole')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  getMonEcole(@CurrentEcole() ecoleId: string) {
    return this.schoolsService.findByEcoleId(ecoleId);
  }

  /**
   * PATCH /mon-ecole — le directeur (ou un ADMIN) met à jour les
   * informations descriptives de son établissement. Le DTO restreint
   * les champs modifiables (cf. UpdateMonEcoleDto) — pas d'accès à
   * adminEmail, statut, tokens…
   */
  @Patch('mon-ecole')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  updateMonEcole(
    @CurrentEcole() ecoleId: string,
    @Body() dto: UpdateMonEcoleDto,
  ) {
    return this.schoolsService.updateMonEcole(ecoleId, dto);
  }

  /**
   * GET /:id — détail d'un établissement.
   */
  @Get(':id')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  findById(@Param('id') id: string) {
    return this.schoolsService.findById(id);
  }

  /**
   * PATCH /:id/activer — activer un établissement.
   */
  @Patch(':id/activer')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  activate(@Param('id') id: string) {
    return this.schoolsService.activate(id);
  }

  /**
   * PATCH /:id/suspendre — suspendre un établissement.
   */
  @Patch(':id/suspendre')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  suspend(@Param('id') id: string) {
    return this.schoolsService.suspend(id);
  }
}
