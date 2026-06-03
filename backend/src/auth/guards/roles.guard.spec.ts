import { RolesGuard } from './roles.guard';
import { Reflector } from '@nestjs/core';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Role } from '../../common/enums/roles.enum';

const mockContext = (roles: string[]) =>
  ({
    switchToHttp: () => ({ getRequest: () => ({ user: { roles } }) }),
    getHandler: () => ({}),
    getClass: () => ({}),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('autorise si aucun rôle requis (undefined)', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(mockContext([]))).toBe(true);
  });

  it('autorise si tableau de rôles requis est vide', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([]);
    expect(guard.canActivate(mockContext([]))).toBe(true);
  });

  it("autorise si l'utilisateur a le bon rôle", () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([Role.DIRECTEUR]);
    expect(guard.canActivate(mockContext([Role.DIRECTEUR]))).toBe(true);
  });

  it("refuse si l'utilisateur n'a pas le rôle requis", () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([Role.DIRECTEUR]);
    expect(() => guard.canActivate(mockContext([Role.PARENT]))).toThrow(
      ForbiddenException,
    );
  });

  it("autorise si l'utilisateur a l'un des rôles requis (liste)", () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([Role.DIRECTEUR, Role.ADMIN]);
    expect(guard.canActivate(mockContext([Role.ADMIN]))).toBe(true);
  });
});
