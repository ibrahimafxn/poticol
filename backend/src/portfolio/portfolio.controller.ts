import {
  Controller,
  Get,
  Post,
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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

interface AuthRequest { user: { userId: string } }

@Controller('api/v1/portfolio')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  /** GET /:eleveId — PARENT, ENSEIGNANT, DIRECTEUR */
  @Get(':eleveId')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  findByEleve(@Param('eleveId') eleveId: string) {
    return this.portfolioService.findByEleve(eleveId);
  }

  /** POST — ENSEIGNANT, DIRECTEUR */
  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @UseInterceptors(FileInterceptor('fichier'))
  @HttpCode(HttpStatus.CREATED)
  addItem(
    @Body() dto: CreatePortfolioItemDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: AuthRequest,
  ) {
    return this.portfolioService.addItem(dto, file, req.user.userId);
  }

  /** DELETE /:id — ENSEIGNANT, DIRECTEUR */
  @Delete(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  deleteItem(@Param('id') id: string) {
    return this.portfolioService.deleteItem(id);
  }
}
