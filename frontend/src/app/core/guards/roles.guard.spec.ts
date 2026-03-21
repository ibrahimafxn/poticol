import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { rolesGuard } from './roles.guard';
import { AuthService } from '../auth/auth.service';

function makeRoute(roles: string[]): ActivatedRouteSnapshot {
  return { data: { roles } } as unknown as ActivatedRouteSnapshot;
}

describe('rolesGuard', () => {
  let authService: { hasRole: jest.Mock };
  let router: Router;

  beforeEach(() => {
    authService = { hasRole: jest.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
      ],
    });
    router = TestBed.inject(Router);
  });

  it('retourne true si aucun rôle requis', () => {
    const result = TestBed.runInInjectionContext(() =>
      rolesGuard(makeRoute([]), {} as never),
    );
    expect(result).toBe(true);
  });

  it('retourne true si l\'utilisateur a le rôle requis', () => {
    authService.hasRole.mockImplementation((r: string) => r === 'DIRECTEUR');
    const result = TestBed.runInInjectionContext(() =>
      rolesGuard(makeRoute(['DIRECTEUR']), {} as never),
    );
    expect(result).toBe(true);
  });

  it('redirige vers /eleves si l\'utilisateur n\'a pas le rôle', () => {
    authService.hasRole.mockReturnValue(false);
    const result = TestBed.runInInjectionContext(() =>
      rolesGuard(makeRoute(['ADMIN']), {} as never),
    );
    expect(result).toEqual(router.createUrlTree(['/eleves']));
  });

  it('retourne true si route.data ne contient pas de clé roles', () => {
    const route = { data: {} } as unknown as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() =>
      rolesGuard(route, {} as never),
    );
    expect(result).toBe(true);
  });
});
