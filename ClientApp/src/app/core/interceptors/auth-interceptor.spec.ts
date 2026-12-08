import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth-interceptor';
import { signal } from '@angular/core';
import { AuthService } from '../../auth/services/auth-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment.development';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  const mockAuthService = {
    authData: signal<any>({
      token: 'test-token'
    })
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: mockAuthService }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should add Authorization header when token exists', () => {
    http.get(`${environment.baseApiUrl}/users`).subscribe();

    const req = httpTesting.expectOne(`${environment.baseApiUrl}/users`);
    expect(req.request.headers.get("Authorization")).toBe("Bearer test-token");
    req.flush({});
  });

  it('should not add Authorization header when token does not exists', () => {
    mockAuthService.authData.set({
      token: ''
    });

    http.get(`${environment.baseApiUrl}/users`).subscribe();

    const req = httpTesting.expectOne(`${environment.baseApiUrl}/users`);
    expect(req.request.headers.get('Authorization')).toBeNull();
    req.flush({});
  });

  it('should not add Authorization header when token is undefined', () => {
    mockAuthService.authData.set({});

    http.get('/api/users').subscribe();

    const req = httpTesting.expectOne('/api/users');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });
});
