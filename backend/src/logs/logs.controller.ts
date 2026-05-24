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
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/logs')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  /**
   * GET /api/v1/logs/:ecoleId?page=1&limit=50&action=CREATE_ELEVE&userId=xxx&from=2026-01-01&to=2026-12-31
   */
  @Get(':ecoleId')
  @Roles(Role.ADMIN, Role.DIRECTEUR, Role.SUPER_ADMIN)
  findAll(
    @Param('ecoleId') ecoleId: string,
    @Query('page',  new DefaultValuePipe(1),  ParseIntPipe) page:  number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Query('action') action?: string,
    @Query('userId') userId?: string,
    @Query('from')   from?:   string,
    @Query('to')     to?:     string,
  ) {
    return this.logsService.findAll(ecoleId, {
      page, limit, action, userId,
      from: from ? new Date(from) : undefined,
      to:   to   ? new Date(to)   : undefined,
    });
  }

  /**
   * GET /api/v1/logs/:ecoleId/user/:userId
   */
  @Get(':ecoleId/user/:userId')
  @Roles(Role.ADMIN, Role.DIRECTEUR, Role.SUPER_ADMIN)
  findByUser(
    @Param('ecoleId') ecoleId: string,
    @Param('userId')  userId:  string,
    @Query('page',  new DefaultValuePipe(1),  ParseIntPipe) page:  number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.logsService.findByUser(ecoleId, userId, page, limit);
  }
}
