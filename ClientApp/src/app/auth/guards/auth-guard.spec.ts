import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth-service';

describe('authGuard', () => {
  const executeGuard = (state: { url: string }) =>
    TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, state as RouterStateSnapshot));

  const mockAuthService = {
    isAuth: vi.fn()
  };

  const mockRouter = {
    createUrlTree: vi.fn()
  };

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

  it('should allow unauthenticated users to access login', () => {
    mockAuthService.isAuth.mockReturnValue(false);
    const result = executeGuard({ url: '/login' });

    expect(mockAuthService.isAuth).toHaveBeenCalled();
    expect(result).toBe(true);
    expect(mockRouter.createUrlTree).not.toHaveBeenCalled();
  });

  it('should redirect unauthenticated users to login', () => {
    mockAuthService.isAuth.mockReturnValue(false);
    const result = executeGuard({ url: '/dashboard' });

    expect(mockAuthService.isAuth).toHaveBeenCalled();
    expect(result).not.toBe(true);
    expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/login']);
  });

  it('should allow authenticated users to access dashboard', () => {
    mockAuthService.isAuth.mockReturnValue(true);
    const result = executeGuard({ url: '/dashboard' });

    expect(mockAuthService.isAuth).toHaveBeenCalled();
    expect(result).toBe(true);
    expect(mockRouter.createUrlTree).not.toHaveBeenCalled();
  });

  it('should redirect authenticated users from root to dashboard', () => {
    mockAuthService.isAuth.mockReturnValue(true);
    const result = executeGuard({ url: '/' });

    expect(mockAuthService.isAuth).toHaveBeenCalled();
    expect(result).not.toBe(true);
    expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should redirect authenticated users from login to dashboard', () => {
    mockAuthService.isAuth.mockReturnValue(true);
    const result = executeGuard({ url: '/login' });

    expect(mockAuthService.isAuth).toHaveBeenCalled();
    expect(result).not.toBe(true);
    expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should allow authenticated users to access other routes', () => {
    mockAuthService.isAuth.mockReturnValue(true);
    const result = executeGuard({ url: '/profile' });

    expect(mockAuthService.isAuth).toHaveBeenCalled();
    expect(result).toBe(true);
    expect(mockRouter.createUrlTree).not.toHaveBeenCalled();
  });
});
