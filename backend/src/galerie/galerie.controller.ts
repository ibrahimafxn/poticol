import {
  Controller, Get, Post, Delete,
  Param, Body, Query, Request,
  UseGuards, UseInterceptors, UploadedFile,
  BadRequestException, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { GalerieService } from './galerie.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentEcole } from '../auth/decorators/current-ecole.decorator';
import { Role } from '../common/enums/roles.enum';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

// ── Contrôleur public (pas de guard) ────────────────────────────────────────
@Controller('api/v1/galerie-partage')
export class GaleriePartagePublicController {
  constructor(private readonly svc: GalerieService) {}

  @Get(':token')
  getAlbumByToken(@Param('token') token: string) {
    return this.svc.getAlbumByToken(token);
  }
}

// ── Contrôleur principal ─────────────────────────────────────────────────────
@Controller('api/v1/galerie')
@UseGuards(JwtAuthGuard, RolesGuard, TenantGuard)
export class GalerieController {
  constructor(private readonly svc: GalerieService) {}

  @Get()
  @Roles(Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN, Role.PARENT)
  findByEcole(
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
    @Query('sectionId') sectionId?: string,
    @Query('eleveId')   eleveId?: string,
  ) {
    return this.svc.findByEcole(ecoleId, sectionId, undefined, eleveId, req.user.userId, req.user.roles);
  }

  @Post()
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_: unknown, file: { mimetype: string }, cb: (e: Error | null, ok: boolean) => void) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp|gif)$/)) {
          return cb(new BadRequestException('Format accepté : JPEG, PNG, WebP, GIF'), false);
        }
        cb(null, true);
      },
    }),
  )
  @HttpCode(HttpStatus.CREATED)
  addPhoto(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { ecoleId: string; album: string; sectionId?: string; legende?: string; eleveId?: string },
    @Request() req: AuthRequest,
  ) {
    if (!file) throw new BadRequestException('Aucun fichier fourni');
    return this.svc.addPhoto(
      body.ecoleId,
      body.album,
      file,
      { userId: req.user.userId, roles: req.user.roles },
      body.sectionId,
      body.legende,
      body.eleveId,
    );
  }

  @Post('partage')
  @Roles(Role.PARENT, Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  createPartageToken(@Body() body: { ecoleId: string; album: string }) {
    if (!body.ecoleId || !body.album) throw new BadRequestException('ecoleId et album requis');
    return this.svc.generatePartageToken(body.ecoleId, body.album);
  }

  @Delete(':id')
  @Roles(Role.ENSEIGNANT, Role.DIRECTEUR, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentEcole() ecoleId: string,
    @Request() req: AuthRequest,
  ) {
    return this.svc.remove(id, ecoleId, {
      userId: req.user.userId,
      roles: req.user.roles,
    });
  }
}
