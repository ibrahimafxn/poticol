import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Empêche les rôles transversaux (concepteur SaaS et autorités de tutelle)
 * d'atterrir sur une route école qui leur renverrait un 403 disgracieux.
 *
 * Au lieu d'attendre que le backend refuse, on redirige le visiteur vers
 * son atterrissage canonique :
 *   SUPER_ADMIN        → /supervision
 *   SUPERVISEUR_MENA   → /pilotage-national
 *   SUPERVISEUR_IEPP   → /pilotage-territorial
 *   SUPERVISEUR_DRENA  → /pilotage-territorial
 *
 * À appliquer sur les routes "intérieur école" : /eleves, /sections,
 * /presences, /acquis, /pointage, /bulletins, etc.
 */
export const schoolOnlyGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.hasRole('SUPER_ADMIN')) return router.createUrlTree(['/supervision']);
  if (
    auth.hasRole('MINISTRE') ||
    auth.hasRole('DGPE') ||
    auth.hasRole('DPS') ||
    auth.hasRole('DISI')
  )
    return router.createUrlTree(['/pilotage-national']);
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
    return router.createUrlTree(['/institutionnel']);
  if (auth.hasRole('DREN')) return router.createUrlTree(['/pilotage-territorial']);
  if (auth.hasRole('SUPERVISEUR_MENA')) return router.createUrlTree(['/pilotage-national']);
  if (auth.hasRole('SUPERVISEUR_IEPP')) return router.createUrlTree(['/pilotage-territorial']);
  if (auth.hasRole('SUPERVISEUR_DRENA')) return router.createUrlTree(['/pilotage-territorial']);

  return true;
};
