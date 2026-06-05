import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { schoolOnlyGuard } from './school-only.guard';
import { AuthService } from '../auth/auth.service';

function mockRoles(authService: { hasRole: jest.Mock }, userRoles: string[]) {
  authService.hasRole.mockImplementation((role: string) => userRoles.includes(role));
}

describe('schoolOnlyGuard', () => {
  let authService: { hasRole: jest.Mock };
  let router: Router;

  beforeEach(() => {
    authService = { hasRole: jest.fn() };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authService }],
    });
    router = TestBed.inject(Router);
  });

  it('autorise les rôles école à rester sur les pages école', () => {
    for (const role of ['PARENT', 'ENSEIGNANT', 'ATSEM', 'DIRECTEUR', 'ADMIN']) {
      mockRoles(authService, [role]);
      const result = TestBed.runInInjectionContext(() => schoolOnlyGuard({} as never, {} as never));
      expect(result).toBe(true);
    }
  });

  it('redirige SUPER_ADMIN vers la supervision plateforme', () => {
    mockRoles(authService, ['SUPER_ADMIN']);
    const result = TestBed.runInInjectionContext(() => schoolOnlyGuard({} as never, {} as never));
    expect(result).toEqual(router.createUrlTree(['/supervision']));
  });

  it.each(['SUPERVISEUR_MENA', 'MINISTRE', 'DGPE', 'DPS', 'DISI'])(
    'redirige %s vers le pilotage national',
    (role) => {
      mockRoles(authService, [role]);
      const result = TestBed.runInInjectionContext(() => schoolOnlyGuard({} as never, {} as never));
      expect(result).toEqual(router.createUrlTree(['/pilotage-national']));
    },
  );

  it.each(['DRH', 'DAFP', 'DESPS', 'DPFC', 'DECO', 'DELC', 'DOB', 'DMOSS', 'DVS', 'DTSI'])(
    'redirige %s vers le portail institutionnel',
    (role) => {
      mockRoles(authService, [role]);
      const result = TestBed.runInInjectionContext(() => schoolOnlyGuard({} as never, {} as never));
      expect(result).toEqual(router.createUrlTree(['/institutionnel']));
    },
  );

  it.each(['SUPERVISEUR_IEPP', 'SUPERVISEUR_DRENA', 'DREN'])(
    'redirige %s vers le pilotage territorial',
    (role) => {
      mockRoles(authService, [role]);
      const result = TestBed.runInInjectionContext(() => schoolOnlyGuard({} as never, {} as never));
      expect(result).toEqual(router.createUrlTree(['/pilotage-territorial']));
    },
  );
});
