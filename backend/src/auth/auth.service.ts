import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcryptjs';
import { verifySync as totpVerify, generateSecret } from 'otplib';
import { User, UserDocument } from './user.schema';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { MfaVerifyDto } from './dto/mfa-verify.dto';
import { RegisterDto } from './dto/register.dto';

const SALT_ROUNDS = 12;
const REFRESH_EXPIRES = '7d';

@Injectable()
export class AuthService {
  private readonly jwtSecret: string;

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private config: ConfigService,
    private jwtService: JwtService,
  ) {
    this.jwtSecret = this.config.getOrThrow<string>('JWT_SECRET');
  }

  // ── Inscription (ADMIN uniquement, appelée par le contrôleur) ────────────
  async register(dto: RegisterDto) {
    const exists = await this.userModel.findOne({ email: dto.email.toLowerCase() });
    if (exists) throw new ConflictException('Un compte existe déjà pour cet email');

    const passwordHash = await hash(dto.password, SALT_ROUNDS);
    const user = await this.userModel.create({
      email:        dto.email.toLowerCase(),
      passwordHash,
      roles:        dto.roles,
      ecoleId:      dto.ecoleId,
      nom:          dto.nom ?? null,
      prenom:       dto.prenom ?? null,
      mfaSecret:    null,
    });

    return { userId: user._id.toString(), email: user.email, roles: user.roles };
  }

  // ── Connexion ────────────────────────────────────────────────────────────
  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email.toLowerCase() });
    if (!user) throw new UnauthorizedException('Identifiants invalides');

    const valid = await compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Identifiants invalides');

    return this.issueTokens(user);
  }

  // ── Rafraîchissement du token ────────────────────────────────────────────
  async refresh(dto: RefreshTokenDto) {
    let payload: { sub: string; type?: string };
    try {
      payload = this.jwtService.verify(dto.refresh_token as string, {
        secret: this.jwtSecret,
      });
    } catch {
      throw new UnauthorizedException('Refresh token invalide ou expiré');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Token invalide');
    }

    const user = await this.userModel.findById(payload.sub);
    if (!user) throw new UnauthorizedException('Utilisateur introuvable');

    return this.issueTokens(user);
  }

  // ── Déconnexion (stateless — invalidation côté client) ───────────────────
  async logout(_refreshToken?: string): Promise<void> {
    // Les tokens JWT sont stateless : la déconnexion se fait côté client
    // en supprimant les tokens du stockage local.
  }

  // ── Vérification TOTP ────────────────────────────────────────────────────
  verifyTotp(dto: MfaVerifyDto, secret: string): { mfaVerified: boolean } {
    const result = totpVerify({ token: dto.totp_code, secret });
    if (!result) throw new BadRequestException('Code TOTP invalide');
    return { mfaVerified: true };
  }

  generateTotpSecret(): { secret: string; otpauthUrl: string } {
    const secret = generateSecret();
    const otpauthUrl = `otpauth://totp/Doniso%20ENT:user?secret=${secret}&issuer=Doniso%20ENT`;
    return { secret, otpauthUrl };
  }

  // ── Méthode privée — émission des tokens ─────────────────────────────────
  private issueTokens(user: UserDocument) {
    const userId = user._id.toString();

    const accessPayload = {
      sub:           userId,
      email:         user.email,
      prenom:        user.prenom ?? null,
      nom:           user.nom ?? null,
      realm_access:  { roles: user.roles },   // compat JwtStrategy existant
      mfa_verified:  !user.mfaSecret,         // true si MFA non configurée
      ecole_id:      user.ecoleId,
    };

    const refreshPayload = {
      sub:  userId,
      type: 'refresh',
    };

    const access_token  = this.jwtService.sign(accessPayload);
    const refresh_token = this.jwtService.sign(refreshPayload, {
      secret:    this.jwtSecret,
      expiresIn: REFRESH_EXPIRES,
    });

    return { access_token, refresh_token, expires_in: 28_800 }; // 8h en secondes
  }

  async updateMe(userId: string, patch: { telephone?: string; smsOptIn?: boolean }) {
    const allowed: Record<string, unknown> = {};
    if (patch.telephone !== undefined) allowed.telephone = patch.telephone || null;
    if (patch.smsOptIn  !== undefined) allowed.smsOptIn  = patch.smsOptIn;
    return this.userModel
      .findByIdAndUpdate(userId, { $set: allowed }, { new: true })
      .select('email telephone smsOptIn nom prenom roles')
      .lean();
  }
}
