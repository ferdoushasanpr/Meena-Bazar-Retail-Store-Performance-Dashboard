import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Settings } from './settings';
import { AuthService } from '../../../auth/services/auth-service';
import { UserService } from '../../services/user-service';
import { ToastService } from '../../services/toast-service';
import { FormBuilder } from '@angular/forms';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';

describe('Settings', () => {
  let component: Settings;
  let fixture: ComponentFixture<Settings>;

  const mockAuthService = {
    authData: signal<any>({
      userId: 1
    }),
    isAuth: vi.fn()
  };

  const mockUserService = {
    userDataLoading: signal(false),
    userDataError: signal(false),
    userData: signal<any>({
      user_id: 1,
      user_name: 'John',
      user_email: 'john@example.com',
      user_role: 'Admin'
    }),
    updateUser: vi.fn(),
    getUserById: vi.fn()
  };

  const mockToastService = {
    showSuccess: vi.fn(),
    showError: vi.fn()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Settings],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService
        },
        {
          provide: UserService,
          useValue: mockUserService
        },
        {
          provide: ToastService,
          useValue: mockToastService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Settings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the page title', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('Account Settings');
  });

  it('should call isAuth when loading component data', () => {
    component.loadComponentData();

    expect(mockAuthService.isAuth).toHaveBeenCalled();
  });

  // Form Validation
  it('should initialize the form with user data', () => {
    expect(component.settingsForm.value.user_name).toBe('John');
    expect(component.settingsForm.value.user_email).toBe('john@example.com');
  });

  it('should require user name', () => {
    component.settingsForm.get('user_name')?.setValue('');
    expect(component.settingsForm.get('user_name')?.valid).toBe(false);
  });

  it('should require user email', () => {
    component.settingsForm.get('user_email')?.setValue('');
    expect(component.settingsForm.get('user_email')?.valid).toBe(false);
  });

  it('should require a valid email address', () => {
    component.settingsForm.get('user_email')?.setValue('johnexamplecom');
    expect(component.settingsForm.get('user_email')?.valid).toBe(false);
  });

  it('should validate minimum password length', () => {
    component.settingsForm.get('newPassword')?.setValue('123');
    expect(component.settingsForm.get('newPassword')?.valid).toBe(false);
  });

  it('should validate password confirmation', () => {
    component.settingsForm.get('currentPassword')?.setValue('OldPassword123');
    component.settingsForm.get('newPassword')?.setValue('NewPassword123');
    component.settingsForm.get('confirmPassword')?.setValue('NewPassword123');

    expect(component.settingsForm.valid).toBe(true);
  });

  it('should require current password when setting a new password', () => {
    component.settingsForm.patchValue({
      newPassword: 'NewPassword123',
      confirmPassword: 'NewPassword123'
    });

    expect(component.settingsForm.valid).toBe(false);
  });

  it('should toggle current password visibility', () => {
    component.togglePassword('current');
    expect(component.showCurrentPassword()).toBe(true);
  });

  it('should toggle new password visibility', () => {
    component.togglePassword('new');
    expect(component.showNewPassword()).toBe(true);
  });

  it('should toggle confirm password visibility', () => {
    component.togglePassword('confirm');
    expect(component.showConfirmPassword()).toBe(true);
  });

  // Form Submission
  it('should update user successfully', () => {
    mockUserService.updateUser.mockReturnValue(of({
      message: 'success'
    }));

    component.settingsForm.patchValue({
      user_name: 'John Updated',
      user_email: 'johnupdated@example.com'
    });

    component.onSubmit();

    expect(mockUserService.updateUser).toHaveBeenCalledWith(1, {
      user_id: 1,
      user_name: 'John Updated',
      user_email: 'johnupdated@example.com'
    });

    expect(mockToastService.showSuccess).toHaveBeenCalled();
    expect(mockUserService.getUserById).toHaveBeenCalledWith(1);
  });

  it('should include updated password when provided', () => {
    mockUserService.updateUser.mockReturnValue(of({
      message: 'success'
    }));

    component.settingsForm.patchValue({
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword123',
      confirmPassword: 'NewPassword123'
    });

    component.onSubmit();

    expect(mockUserService.updateUser).toHaveBeenCalledWith(1, {
      user_id: 1,
      user_name: 'John',
      user_email: 'john@example.com',
      updated_password: 'NewPassword123'
    });

    expect(mockToastService.showSuccess).toHaveBeenCalled();
    expect(mockUserService.getUserById).toHaveBeenCalledWith(1);
  });

  it('should mark all fields as touched when form is invalid', () => {
    component.settingsForm.patchValue({
      user_name: '',
      user_email: ''
    });

    component.onSubmit();

    expect(component.settingsForm.get('user_name')?.touched).toBe(true);
    expect(component.settingsForm.get('user_email')?.touched).toBe(true);
  });

  it('should display error toast when update fails', () => {
    mockUserService.updateUser.mockReturnValue(throwError(() => new Error('Update failed.')));

    component.onSubmit();

    expect(mockToastService.showError).toHaveBeenCalled();
  });
});
