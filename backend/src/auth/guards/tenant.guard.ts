import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '../../common/enums/roles.enum';
import type { AuthRequest } from '../interfaces/auth-request.interface';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthRequest & { query: Record<string, string>; body: Record<string, unknown> }>();
    const user = req.user;

    if (!user) return false;

    // ADMIN peut accéder à n'importe quelle école (super-admin SaaS)
    if (user.roles?.includes(Role.ADMIN)) return true;

    const jwtEcoleId = user.ecoleId?.toString();
    if (!jwtEcoleId) {
      throw new ForbiddenException('Aucune école associée à ce compte');
    }

    const queryEcoleId = req.query?.ecoleId;
    if (queryEcoleId && queryEcoleId !== jwtEcoleId) {
      throw new ForbiddenException('Accès refusé : école non autorisée');
    }

    const bodyEcoleId = req.body?.ecoleId;
    if (bodyEcoleId && bodyEcoleId.toString() !== jwtEcoleId) {
      throw new ForbiddenException('Accès refusé : école non autorisée');
    }

    return true;
  }
}
