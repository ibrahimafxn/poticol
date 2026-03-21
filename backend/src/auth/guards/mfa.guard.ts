import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Role } from '../../common/enums/roles.enum';

const MFA_REQUIRED_ROLES: string[] = [Role.ENSEIGNANT, Role.ATSEM, Role.DIRECTEUR, Role.ADMIN];

@Injectable()
export class MfaGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest();

    const requiresMfa = user?.roles?.some((r: string) => MFA_REQUIRED_ROLES.includes(r));
    if (requiresMfa && !user?.mfaVerified) {
      throw new ForbiddenException('MFA requis pour ce rôle');
    }

    return true;
  }
}
