import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ElevesService } from './eleves.service';
import { CreateEleveDto } from './dto/create-eleve.dto';
import { UpdateEleveDto } from './dto/update-eleve.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MfaGuard } from '../auth/guards/mfa.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

interface AuthRequest {
  user: { userId: string; roles: string[] };
}

@Controller('api/v1/eleves')
@UseGuards(JwtAuthGuard, MfaGuard, RolesGuard)
export class ElevesController {
  constructor(private readonly elevesService: ElevesService) {}

  @Get()
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findAll(@Request() req: AuthRequest, @Query('ecoleId') ecoleId: string) {
    return this.elevesService.findAll(req.user, ecoleId);
  }

  @Get(':id')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findOne(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.elevesService.findOne(id, req.user);
  }

  @Post()
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  create(@Body() dto: CreateEleveDto) {
    return this.elevesService.create(dto);
  }

  @Put(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateEleveDto) {
    return this.elevesService.update(id, dto);
  }

  @Patch(':id/cantine')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  setCantine(@Param('id') id: string, @Body('inscrit') inscrit: boolean) {
    return this.elevesService.setCantine(id, inscrit);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(Role.DIRECTEUR, Role.ADMIN)
  archive(@Param('id') id: string) {
    return this.elevesService.archive(id);
  }
}
