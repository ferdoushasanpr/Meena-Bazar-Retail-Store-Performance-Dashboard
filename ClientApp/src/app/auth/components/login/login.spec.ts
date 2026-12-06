import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { signal } from '@angular/core';
import { AuthService } from '../../services/auth-service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  const mockAuthService = {
    isSubmitting: signal<boolean>(false),
    authError: signal<string | null>(null),
    login: vi.fn(),
    signup: vi.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: AuthService, useValue: mockAuthService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display correct login title', () => {
    component.isLoginMode.set(true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.auth-header h2')?.textContent.trim()).toContain('Welcome Back');
  });

  it('should display correct login subtitle', () => {
    component.isLoginMode.set(true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.auth-header p')?.textContent.trim()).toContain('Enter your credentials to access your dashboard');
  });

  it('should display correct singup title', () => {
    component.isLoginMode.set(false);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.auth-header h2')?.textContent.trim()).toContain('Create an Account');
  });

  it('should display correct singup subtitle', () => {
    component.isLoginMode.set(false);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.auth-header p')?.textContent.trim()).toContain('Fill in your details to getstarted');
  });

  describe('Error Handling', () => {
    it('should display error when API error occurs', () => {
      mockAuthService.authError.set("Email or Password is wrong.");
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.alert-danger')).toBeTruthy();
    });

    it('should not display error when API error occurs', () => {
      mockAuthService.authError.set(null);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.alert-danger')).toBeNull();
    });
  });

  describe('Template Rendering', () => {
    it('should disable submit button while submitting', () => {
      mockAuthService.isSubmitting.set(true);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      const button = element.querySelector(
        'button[type="submit"]'
      ) as HTMLButtonElement;

      expect(button.disabled).toBe(true);
    });

    it('should display correct form', () => {
      component.isLoginMode.set(true);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.login-form')).toBeTruthy();
      expect(element.querySelector('.signup-form')).toBeNull();
    });

    it('should initialize default login form', () => {
      component.isLoginMode.set(true);
      expect(component.loginForm.get('user_email')?.value).toBe('');
      expect(component.loginForm.get('password')?.value).toBe('');
    });

    it('should initialize default signup form', () => {
      component.isLoginMode.set(false);
      fixture.detectChanges();

      expect(component.signupForm.get('user_name')?.value).toBe('');
      expect(component.signupForm.get('user_email')?.value).toBe('');
      expect(component.signupForm.get('password')?.value).toBe('');
      expect(component.signupForm.get('confirmPassword')?.value).toBe('');
    });

    it('should switch from login mode to signup mode', () => {
      component.isLoginMode.set(true);

      component.toggleAuthMode();

      expect(component.isLoginMode()).toBe(false);
    });

    it('should switch from signup mode to login mode', () => {
      component.isLoginMode.set(false);

      component.toggleAuthMode();

      expect(component.isLoginMode()).toBe(true);
    });

    it('should reset login and signup forms when switching modes', () => {
      component.loginForm.patchValue({
        user_email: 'john@example.com',
        password: 'password123'
      });

      component.signupForm.patchValue({
        user_name: 'John Doe',
        user_email: 'john@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      });

      component.toggleAuthMode();

      expect(component.loginForm.value.user_email).toBeNull();
      expect(component.loginForm.value.password).toBeNull();

      expect(component.signupForm.value.user_name).toBeNull();
      expect(component.signupForm.value.user_email).toBeNull();
    });

    it('should clear authentication error when switching modes', () => {
      mockAuthService.authError.set('Invalid credentials');

      component.toggleAuthMode();

      expect(mockAuthService.authError()).toBeNull();
    });
  });


  describe('Login Form Validation', () => {
    it('should require email in login form', () => {
      const email = component.loginForm.get('user_email');

      expect(email?.hasError('required')).toBe(true);
    });

    it('should validate login email format', () => {
      const email = component.loginForm.get('user_email');

      email?.setValue('invalid-email');

      expect(email?.hasError('email')).toBe(true);
    });

    it('should require password in login form', () => {
      const password = component.loginForm.get('password');

      expect(password?.hasError('required')).toBe(true);
    });

    it('should mark all login controls as touched when submitting invalid form', () => {
      component.onLoginSubmit();

      expect(component.loginForm.get('user_email')?.touched).toBe(true);
      expect(component.loginForm.get('password')?.touched).toBe(true);
    });

    it('should initially hide login password', () => {
      expect(component.showLoginPassword()).toBe(false);
    });

    it('should toggle login password visibility', () => {
      component.togglePasswordVisibility('login');

      expect(component.showLoginPassword()).toBe(true);

      component.togglePasswordVisibility('login');

      expect(component.showLoginPassword()).toBe(false);
    });
  });


  describe('Signup Form Validation', () => {
    it('should require full name in signup form', () => {
      const name = component.signupForm.get('user_name');

      expect(name?.hasError('required')).toBe(true);
    });

    it('should reject signup password shorter than 8 characters', () => {
      const password = component.signupForm.get('password');

      password?.setValue('1234567');

      expect(password?.hasError('minlength')).toBe(true);
    });

    it('should reject mismatched passwords', () => {
      component.signupForm.patchValue({
        user_name: 'John Doe',
        user_email: 'john@example.com',
        password: 'password123',
        confirmPassword: 'password456'
      });

      expect(component.signupForm.hasError('passwordMismatch')).toBe(true);
    });

    it('should display password mismatch error message', () => {
      component.isLoginMode.set(false);

      component.signupForm.patchValue({
        user_name: 'John Doe',
        user_email: 'john@example.com',
        password: 'password123',
        confirmPassword: 'different123'
      });

      component.signupForm.get('confirmPassword')?.markAsTouched();

      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;

      expect(element.querySelector('.error-msg')?.textContent)
        .toContain('Passwords do not match.');
    });

    it('should accept matching passwords', () => {
      component.signupForm.patchValue({
        user_name: 'John Doe',
        user_email: 'john@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      });

      expect(component.signupForm.hasError('passwordMismatch')).toBe(false);
    });

    it('should mark all signup controls as touched when submitting invalid form', () => {
      component.onSignupSubmit();

      expect(component.signupForm.get('user_name')?.touched).toBe(true);
      expect(component.signupForm.get('user_email')?.touched).toBe(true);
      expect(component.signupForm.get('password')?.touched).toBe(true);
      expect(component.signupForm.get('confirmPassword')?.touched).toBe(true);
    });

    it('should initially hide signup password', () => {
      expect(component.showSignupPassword()).toBe(false);
    });

    it('should toggle signup password visibility', () => {
      component.togglePasswordVisibility('signup');

      expect(component.showSignupPassword()).toBe(true);

      component.togglePasswordVisibility('signup');

      expect(component.showSignupPassword()).toBe(false);
    });

    it('should not affect signup password visibility when toggling login password', () => {
      component.togglePasswordVisibility('login');

      expect(component.showSignupPassword()).toBe(false);
    });
  });

  describe('Form Submission', () => {
    it('should submit login form with valid login credentials', () => {
      component.loginForm.setValue({
        user_email: 'john@example.com',
        password: 'password123'
      });

      component.onLoginSubmit();

      expect(mockAuthService.login).toHaveBeenCalledWith({
        user_email: 'john@example.com',
        password: 'password123'
      });
    });

    it('should not submit login form with invalid credentials', () => {
      component.loginForm.setValue({
        user_email: '',
        password: ''
      });

      component.onLoginSubmit();

      expect(mockAuthService.login).not.toHaveBeenCalled();
    });

    it('should submit signup form with valid signup details', () => {
      const signupData = {
        user_name: 'John Doe',
        user_email: 'john@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      };

      component.signupForm.setValue(signupData);

      component.onSignupSubmit();

      expect(mockAuthService.signup).toHaveBeenCalledWith(signupData);
    });

    it('should not submit signup form with invalid signup details', () => {
      component.signupForm.setValue({
        user_name: '',
        user_email: 'invalid-email',
        password: '123',
        confirmPassword: '456'
      });

      component.onSignupSubmit();

      expect(mockAuthService.signup).not.toHaveBeenCalled();
    });
  });
});
