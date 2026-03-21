import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { verifySync as totpVerify, generateSync as totpGenerate, generateSecret } from 'otplib';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { MfaVerifyDto } from './dto/mfa-verify.dto';

@Injectable()
export class AuthService {
  private readonly keycloakUrl: string;
  private readonly realm: string;
  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(
    private config: ConfigService,
    private jwtService: JwtService,
  ) {
    this.keycloakUrl = this.config.getOrThrow<string>('KEYCLOAK_AUTH_SERVER_URL');
    this.realm = this.config.getOrThrow<string>('KEYCLOAK_REALM');
    this.clientId = this.config.getOrThrow<string>('KEYCLOAK_CLIENT_ID');
    this.clientSecret = this.config.getOrThrow<string>('KEYCLOAK_CLIENT_SECRET');
  }

  async login(dto: LoginDto) {
    const tokenUrl = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/token`;
    try {
      const params = new URLSearchParams({
        grant_type: 'password',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        username: dto.email,
        password: dto.password,
        scope: 'openid profile email',
      });

      const { data } = await axios.post<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
      }>(tokenUrl, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_in: data.expires_in,
      };
    } catch {
      throw new UnauthorizedException('Identifiants invalides');
    }
  }

  async refresh(dto: RefreshTokenDto) {
    const tokenUrl = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/token`;
    try {
      const params = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: dto.refresh_token as string,
      });

      const { data } = await axios.post<{
        access_token: string;
        refresh_token: string;
        expires_in: number;
      }>(tokenUrl, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_in: data.expires_in,
      };
    } catch {
      throw new UnauthorizedException('Refresh token invalide ou expiré');
    }
  }

  async logout(refreshToken?: string): Promise<void> {
    const logoutUrl = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/logout`;
    try {
      const params = new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken as string,
      });

      await axios.post(logoutUrl, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
    } catch {
      // Silencieux — la déconnexion locale reste effective
    }
  }

  verifyTotp(dto: MfaVerifyDto, secret: string): boolean {
    const result = totpVerify({ token: dto.totp_code, secret });
    if (!result?.valid) {
      throw new BadRequestException('Code TOTP invalide');
    }
    return true;
  }

  generateTotpSecret(): { secret: string; otpauthUrl: string } {
    const secret = generateSecret();
    const otpauthUrl = `otpauth://totp/ENT%20Maternelle%20Bamako:user?secret=${secret}&issuer=ENT%20Maternelle%20Bamako`;
    return { secret, otpauthUrl };
  }
}
