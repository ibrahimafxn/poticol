import { Request } from 'express';

/**
 * Extrait du JWT et de la requête HTTP les champs d'identification
 * standardisés pour une entrée d'audit. Centralisé pour éviter que
 * chaque contrôleur réinvente la même extraction.
 */
export function auditContext(req: Request): {
  actorEmail: string;
  actorId: string;
  actorRoles: string[];
  ip: string | null;
  userAgent: string | null;
} {
  const user = (
    req as Request & {
      user?: {
        sub?: string;
        userId?: string;
        email?: string;
        roles?: string[];
        realm_access?: { roles?: string[] };
      };
    }
  ).user;

  const xff = req.headers['x-forwarded-for'];
  const xffFirst = Array.isArray(xff)
    ? xff[0]
    : typeof xff === 'string'
      ? xff.split(',')[0]?.trim()
      : null;

  return {
    actorEmail: user?.email ?? 'anonyme@inconnu',
    actorId: user?.sub ?? user?.userId ?? 'unknown',
    actorRoles: user?.realm_access?.roles ?? user?.roles ?? [],
    ip: xffFirst ?? req.ip ?? null,
    userAgent: (req.headers['user-agent'] as string) ?? null,
  };
}
