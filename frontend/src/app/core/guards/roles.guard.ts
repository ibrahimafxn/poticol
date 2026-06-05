import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Vérifie qu'un utilisateur a au moins un des rôles requis par la route.
 * En cas d'échec, redirige vers l'atterrissage canonique du rôle de
 * l'utilisateur (et non vers /eleves systématiquement, qui renvoyait
 * 403 pour les rôles transversaux comme SUPER_ADMIN).
 */
export const rolesGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const requiredRoles: string[] = route.data['roles'] ?? [];
  if (requiredRoles.length === 0) return true;

  const hasRole = requiredRoles.some((r) => auth.hasRole(r));
  if (!hasRole) {
    return router.createUrlTree([landingRouteForCurrentUser(auth)]);
  }

  return true;
};

/**
 * Atterrissage canonique par rôle. Ordre du test = priorité métier :
 *  - les rôles transversaux (tutelle / SaaS) passent en premier ;
 *  - puis les rôles école par autorité décroissante ;
 *  - PARENT termine sur son tableau de bord familial, pas sur /eleves
 *    qui est un listing administratif réservé au personnel.
 */
function landingRouteForCurrentUser(auth: AuthService): string {
  if (auth.hasRole('SUPER_ADMIN')) return '/supervision';
  if (
    auth.hasRole('MINISTRE') ||
    auth.hasRole('DGPE') ||
    auth.hasRole('DPS') ||
    auth.hasRole('DISI')
  )
    return '/pilotage-national';
  if (
    auth.hasRole('DRH') ||
    auth.hasRole('DAFP') ||
    auth.hasRole('DESPS') ||
    auth.hasRole('DPFC') ||
    auth.hasRole('DECO') ||
    auth.hasRole('DELC') ||
    auth.hasRole('DOB') ||
    auth.hasRole('DMOSS') ||
    auth.hasRole('DVS') ||
    auth.hasRole('DTSI')
  )
    return '/institutionnel';
  if (auth.hasRole('DREN')) return '/pilotage-territorial';
  if (auth.hasRole('SUPERVISEUR_MENA')) return '/pilotage-national';
  if (auth.hasRole('SUPERVISEUR_IEPP')) return '/pilotage-territorial';
  if (auth.hasRole('SUPERVISEUR_DRENA')) return '/pilotage-territorial';
  if (auth.hasRole('DIRECTEUR') || auth.hasRole('ADMIN')) return '/eleves';
  if (auth.hasRole('ENSEIGNANT') || auth.hasRole('ATSEM')) return '/tableau-de-bord-enseignant';
  if (auth.hasRole('PARENT')) return '/parent/dashboard';
  return '/eleves';
}
