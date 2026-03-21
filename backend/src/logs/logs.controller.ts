import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { LogsService } from './logs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  /**
   * GET /api/v1/logs/:ecoleId — Admin + Directeur
   */
  @Get(':ecoleId')
  @Roles(Role.ADMIN, Role.DIRECTEUR)
  findByEcole(
    @Param('ecoleId') ecoleId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.logsService.findByEcole(ecoleId, page, limit);
  }

  /**
   * GET /api/v1/logs/:ecoleId/user/:userId — Admin uniquement
   */
  @Get(':ecoleId/user/:userId')
  @Roles(Role.ADMIN)
  findByUser(
    @Param('ecoleId') ecoleId: string,
    @Param('userId') userId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.logsService.findByUser(ecoleId, userId, page, limit);
  }
}
