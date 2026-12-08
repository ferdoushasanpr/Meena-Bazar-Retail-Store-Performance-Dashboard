import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { roleGuard } from './role-guard';
import { signal } from '@angular/core';
import { AuthService } from '../services/auth-service';

describe('roleGuard', () => {
  const executeGuard = () =>
    TestBed.runInInjectionContext(() => roleGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  const mockAuthService = {
    authData: signal<any>({
      role: 'admin'
    })
  };

  const mockRouter = {
    createUrlTree: vi.fn()
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter }
      ]
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should allow admin users', () => {
    const result = executeGuard();
    expect(result).toBe(true);
    expect(mockRouter.createUrlTree).not.toHaveBeenCalled();
  });

  it('should not allow regular users', () => {
    mockAuthService.authData.set({
      role: 'user'
    });

    const result = executeGuard();
    expect(result).not.toBe(true);
    expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/data-explorer/customers']);
  });
});
