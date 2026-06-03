import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PortfolioService } from './portfolio.service';
import { CreatePortfolioItemDto } from './dto/create-portfolio-item.dto';
import { ValidatePortfolioItemDto } from './dto/validate-portfolio-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

interface AuthRequest {
  user: { userId: string; roles: string[] };
}

@Controller(['api/v1/portfolio', 'api/v2/portfolio', 'api/v2/journal-vie'])
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  /** GET /:eleveId — PARENT (son enfant), ENSEIGNANT (sa section), DIRECTEUR */
  @Get(':eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  findByEleve(
    @Param('eleveId', ParseObjectIdPipe) eleveId: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.portfolioService.findByEleve(eleveId, ecoleId, {
      userId: req.user.userId,
      roles: req.user.roles,
    });
  }

  /** POST — ENSEIGNANT, DIRECTEUR */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @UseInterceptors(FileInterceptor('fichier'))
  @HttpCode(HttpStatus.CREATED)
  addItem(
    @Body() dto: CreatePortfolioItemDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.portfolioService.addItem({ ...dto, ecoleId }, file, {
      userId: req.user.userId,
      roles: req.user.roles,
    });
  }

  /** PATCH /:id/validation — validation direction du journal de vie. */
  @Patch(':id/validation')
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  validateItem(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: ValidatePortfolioItemDto,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.portfolioService.validerItem(
      id,
      ecoleId,
      req.user.userId,
      dto.statut,
      dto.commentaire,
    );
  }

  /** DELETE /:id — ENSEIGNANT, DIRECTEUR */
  @Delete(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  deleteItem(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.portfolioService.deleteItem(id, ecoleId, {
      userId: req.user.userId,
      roles: req.user.roles,
    });
  }
}
