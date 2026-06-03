import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import { LogsService } from '../logs/logs.service';
import { ActionLog } from '../logs/journal-acces.schema';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

@Controller(['api/v1/messages', 'api/v2/messages'])
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class MessagesController {
  constructor(
    private readonly messagesService: MessagesService,
    private readonly logsService: LogsService,
  ) {}

  /** GET /inbox — boîte de réception */
  @Get('inbox')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findInbox(
    @CurrentEcole() ecoleId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Request() req: AuthRequest,
  ) {
    return this.messagesService.findInbox(
      ecoleId,
      req.user.userId,
      +page,
      +limit,
    );
  }

  /** GET /envoyes — messages envoyés */
  @Get('envoyes')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findSent(
    @CurrentEcole() ecoleId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Request() req: AuthRequest,
  ) {
    return this.messagesService.findSent(
      ecoleId,
      req.user.userId,
      +page,
      +limit,
    );
  }

  /** GET /non-lus — compteur */
  @Get('non-lus')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  countUnread(@CurrentEcole() ecoleId: string, @Request() req: AuthRequest) {
    return this.messagesService.countUnread(ecoleId, req.user.userId);
  }

  /** GET /destinataires — contacts autorisés pour composer */
  @Get('destinataires')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  findDestinataires(
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.messagesService.findAllowedRecipients(ecoleId, req.user);
  }

  /** GET /:id — détail */
  @Get(':id')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  async findById(@Param('id') id: string, @Request() req: AuthRequest) {
    const msg = await this.messagesService.findById(id, req.user.userId);
    this.logsService
      .log(ActionLog.ACCESS_MESSAGE, `message:${id}`, {
        userId: req.user.userId,
        userEmail: req.user.email,
        ecoleId: req.user.ecoleId ?? '',
      })
      .catch(() => {});
    return msg;
  }

  /** POST / — envoyer */
  @Post()
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  send(
    @Body() dto: SendMessageDto,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.messagesService.send({ ...dto, ecoleId }, req.user);
  }

  /** PATCH /:id/lu — marquer lu */
  @Patch(':id/lu')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  markAsRead(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.messagesService.markAsRead(id, req.user.userId);
  }

  /** DELETE /:id */
  @Delete(':id')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  delete(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.messagesService.delete(id, req.user.userId);
  }
}
