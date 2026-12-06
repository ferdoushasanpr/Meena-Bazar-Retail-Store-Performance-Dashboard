import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Topbar } from './topbar';
import { signal } from '@angular/core';
import { AuthService } from '../../auth/services/auth-service';
import { NotificationService } from '../../pages/services/notification-service';
import { of } from 'rxjs';

describe('Topbar', () => {
  let component: Topbar;
  let fixture: ComponentFixture<Topbar>;

  const mockAuthService = {
    authData: signal<any>({
      userName: ''
    }),
    logout: vi.fn()
  }

  const mockNotificationService = {
    notifications: signal<any[]>([
      {
        notification_id: '1',
        user_name: 'John',
        message: 'created a new project',
        isRead: 0,
        createdAt: '2026-01-01T10:00:00',
      },
      {
        notification_id: '2',
        user_name: 'Jane',
        message: 'updated a project',
        isRead: 1,
        createdAt: '2026-01-02T10:00:00',
      }
    ]),
    getNotifications: vi.fn(),
    startNotificationConnection: vi.fn(),
    markAsReadNotification: vi.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Topbar],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService
        },
        {
          provide: NotificationService,
          useValue: mockNotificationService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Topbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
    expect(mockNotificationService.getNotifications).toHaveBeenCalled();
    expect(mockNotificationService.startNotificationConnection).toHaveBeenCalled();
  });

  it('should display the status', () => {
    mockAuthService.authData.set({
      userName: 'IT Team'
    });
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.status-text')?.textContent.trim()).toContain('Welcome, IT Team');
  });

  it('should toggle notifications panel when bell button is clicked', () => {
    expect(component.isNotificationsOpen()).toBe(false);

    const bellBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.icon-btn');
    bellBtn.click();
    fixture.detectChanges();

    expect(component.isNotificationsOpen()).toBe(true);
  });

  it('should show unread indicator only when unread notifications exist', () => {
    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.bell-dot')).toBeTruthy();

    mockNotificationService.notifications.set([{
      notification_id: '1',
      user_name: 'John',
      message: 'created a new project',
      isRead: 1,
      createdAt: '2026-01-01T10:00:00',
    }]);
    fixture.detectChanges();
    expect(elements.querySelector('.bell-dot')).toBeNull();
  });

  it('should mark notification as read when updateMarkAsRead is called', () => {
    mockNotificationService.markAsReadNotification.mockReturnValue(of({
      message: 'success'
    }));

    const target = {
      notification_id: '1',
      user_name: 'John',
      message: 'created a new project',
      isRead: 1,
      createdAt: '2026-01-01T10:00:00',
    };

    component.updateMarkAsRead('1');

    expect(mockNotificationService.markAsReadNotification).toHaveBeenCalledWith('1', target);
  });

  it('should call logout when Logout button in clicked', () => {
    const logoutButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-action');
    logoutButton.click();

    expect(mockAuthService.logout).toHaveBeenCalled();
  });
});
