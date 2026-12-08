import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { UserService } from '../../pages/services/user-service';
import { provideHttpClient } from '@angular/common/http';
import { AuthData, LoginRequest } from '../models/auth';
import { environment } from '../../../environments/environment.development';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;
  let router: Router;

  const apiUrl = `${environment.baseApiUrl}/auth`;

  const mockUserService = {
    getUserById: vi.fn()
  };

  const mockAuthData: AuthData = {
    token: 'mock-token',
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    role: 'user',
    userId: '123',
    userName: 'Test User',
    userEmail: 'test@example.com'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: UserService, useValue: mockUserService }
      ]
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);

    afterEach(() => {
      httpTesting.verify();
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Service Initialization', () => {
    it('should initialize isSubmitting as false', () => {
      expect(service.isSubmitting()).toBe(false);
    });

    it('should initialize authError as empty', () => {
      expect(service.authError()).toBe(null);
    });

    it('should initialize default auth data value', () => {
      expect(service.authData()).toEqual({
        token: "",
        expiresAt: "",
        role: "",
        userId: "",
        userName: "",
        userEmail: "",
      });
    });
  });


  describe('Authentication Checking', () => {
    it('should return false when localStorage is empty', () => {
      expect(service.isAuth()).toBe(false);
    });

    it('should return true when token is valid', () => {
      localStorage.setItem('data', JSON.stringify(mockAuthData));

      expect(service.isAuth()).toBe(true);
      expect(service.authData()).toEqual(mockAuthData);
      expect(mockUserService.getUserById).toHaveBeenCalledWith('123');
    });

    it('should return false when token is expired', () => {
      const expiredData = {
        ...mockAuthData,
        expiresAt: new Date(Date.now() - 3600000).toISOString()
      };

      localStorage.setItem('data', JSON.stringify(expiredData));

      expect(service.isAuth()).toBe(false);
      expect(localStorage.getItem('data')).toBeNull();
      expect(service.authData()).toBeNull();
    });

    it('should return false when expiration date is invalid', () => {
      const invalidData = {
        ...mockAuthData,
        expiresAt: 'invalid-date'
      };

      localStorage.setItem('data', JSON.stringify(invalidData));

      expect(service.isAuth()).toBe(false);
    });
  });


  describe('Login User', () => {
    it('should login successfully', () => {
      const request: LoginRequest = {
        user_email: 'it@example.com',
        password: '123456789'
      };
      const navigateSpy = vi.spyOn(router, 'navigate');

      service.login(request);

      expect(service.isSubmitting()).toBe(true);
      expect(service.authError()).toBeNull();

      const req = httpTesting.expectOne(`${apiUrl}/login`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);

      req.flush({
        data: mockAuthData
      });

      expect(service.authData()).toEqual(mockAuthData);
      expect(navigateSpy).toHaveBeenCalledWith(['/']);
      expect(localStorage.getItem('data')).toBe(
        JSON.stringify(mockAuthData)
      );

      expect(mockUserService.getUserById).toHaveBeenCalledWith('123');
      expect(service.isSubmitting()).toBe(false);
    });

    it('should handle login error', () => {
      const request: LoginRequest = {
        user_email: 'it@example.com',
        password: '123456789'
      };
      const navigateSpy = vi.spyOn(router, 'navigate');

      service.login(request);

      const req = httpTesting.expectOne(`${apiUrl}/login`);

      req.flush(
        { message: 'Invalid credentials' },
        {
          status: 401,
          statusText: 'Unauthorized'
        }
      );

      expect(service.authError()).toBe(
        'Incorrect Email or Password.'
      );
      expect(navigateSpy).not.toHaveBeenCalledWith(['/']);
      expect(service.isSubmitting()).toBe(false);
    });
  });

  describe('Register User', () => {
    it('should signup successfully', () => {
      const request = {
        user_name: 'IT',
        user_email: 'it@example.com',
        password: '123456789'
      };
      const navigateSpy = vi.spyOn(router, 'navigate');

      service.signup(request);

      expect(service.isSubmitting()).toBe(true);
      expect(service.authError()).toBeNull();

      const req = httpTesting.expectOne(`${apiUrl}/register`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        user_name: 'IT',
        user_email: 'it@example.com',
        password: '123456789'
      });

      req.flush({
        data: mockAuthData
      });

      expect(service.authData()).toEqual(mockAuthData);
      expect(navigateSpy).toHaveBeenCalledWith(['/']);
      expect(localStorage.getItem('data')).toBe(
        JSON.stringify(mockAuthData));
    });

    it('should handle signup error', () => {
      const request = {
        user_name: 'IT',
        user_email: 'it@example.com',
        password: '123456789'
      };
      const navigateSpy = vi.spyOn(router, 'navigate');

      service.signup(request);

      const req = httpTesting.expectOne(`${apiUrl}/register`);

      req.flush(
        { message: 'Email already exists' },
        {
          status: 400,
          statusText: 'Bad Request'
        }
      );

      expect(service.authError()).toBe('Email already exists');
      expect(navigateSpy).not.toHaveBeenCalledWith(['/']);
      expect(service.isSubmitting()).toBe(false);
    });
  });

  describe('Logout User', () => {
    it('should logout user successfully', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');

      service.authData.set(mockAuthData);
      localStorage.setItem('data', JSON.stringify(mockAuthData));

      service.logout();
      expect(service.authData()).toBeNull();
      expect(localStorage.getItem('data')).toBeNull();
      expect(navigateSpy).toHaveBeenCalledWith(['/']);
    });

    it('should not navigate when authData is null', () => {
      service.authData.set(null);

      const navigateSpy = vi.spyOn(router, 'navigate');

      service.logout();

      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });
});
