import {
  Controller, Post, Patch, Param, Body, HttpCode, HttpStatus, UseGuards, Request, ForbiddenException,
} from '@nestjs/common';
import { Throttle, SkipThrottle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { MfaVerifyDto } from './dto/mfa-verify.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { Role } from '../common/enums/roles.enum';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** POST /register — créer un compte (ADMIN ou DIRECTEUR) */
  @Post('register')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.DIRECTEUR)
  @HttpCode(HttpStatus.CREATED)
  register(
    @Body() dto: RegisterDto,
    @Request() req: { user: { sub: string; ecole_id?: string; realm_access?: { roles: string[] } } },
  ) {
    const callerRoles: string[] = req.user.realm_access?.roles ?? [];
    const isDirecteur = callerRoles.includes(Role.DIRECTEUR) && !callerRoles.includes(Role.ADMIN);
    if (isDirecteur) {
      if (!req.user.ecole_id) throw new ForbiddenException('ecole_id manquant dans le token');
      dto.ecoleId = req.user.ecole_id;
    }
    return this.authService.register(dto);
  }

  /**
   * POST /login — protégé par le throttler nommé « login » (5 tentatives
   * par IP par minute) en plus du global. Renvoie HTTP 429 au-delà.
   * Cf. SEC-10.
   */
  @Post('login')
  @Throttle({ login: { limit: 5, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /**
   * POST /refresh — throttle modéré (20/min/IP) : un rafraîchissement
   * légitime ne consomme qu'un appel toutes les 5-15 min.
   */
  @Post('refresh')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto);
  }

  /** POST /logout — pas de throttle (route bénigne, déjà JWT-gated). */
  @Post('logout')
  @SkipThrottle()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refresh_token);
  }

  /** PATCH /me — mettre à jour le profil (telephone, smsOptIn) */
  @Patch('me')
  @UseGuards(JwtAuthGuard)
  updateMe(
    @Request() req: { user: { sub: string } },
    @Body() body: { telephone?: string; smsOptIn?: boolean },
  ) {
    return this.authService.updateMe(req.user.sub, body);
  }

  /**
   * POST /revoke-all/:userId — révoque tous les refresh tokens d'un user
   * (compromission, licenciement, désactivation). Réservé ADMIN. SEC-09.
   */
  @Post('revoke-all/:userId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  revokeAll(@Param('userId') userId: string) {
    return this.authService.revokeAllForUser(userId);
  }

  /**
   * POST /mfa/verify — strict (5/min/IP) car brute force d'un code TOTP
   * à 6 chiffres = 10⁶ valeurs ; sans rate-limit le second facteur est
   * cassable en quelques minutes.
   */
  @Post('mfa/verify')
  @Throttle({ login: { limit: 5, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  verifyMfa(
    @Body() dto: MfaVerifyDto,
    @Request() req: { user: { mfaSecret?: string } },
  ) {
    return this.authService.verifyTotp(dto, req.user.mfaSecret ?? '');
  }
}
