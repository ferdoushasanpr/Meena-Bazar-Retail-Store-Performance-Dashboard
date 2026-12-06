import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationPanel } from './notification-panel';
import { NotificationResponse } from '../../../core/models/notification';

describe('NotificationPanel', () => {
  let component: NotificationPanel;
  let fixture: ComponentFixture<NotificationPanel>;

  const mockNotifications: NotificationResponse[] = [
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
    },
    {
      notification_id: '3',
      user_name: 'Alex',
      message: 'deleted a project',
      isRead: 0,
      createdAt: '2026-01-03T10:00:00',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the panel when isOpen is true', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.notification-panel')).not.toBeNull();
  });

  it('shoud not display the panet when isOpen is false', () => {
    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.notification-panel')).toBeNull();
  });

  it('Should display notification details', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', [mockNotifications[0]]);
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.querySelector('.item-time').textContent.trim()).toContain('Jan 1, 2026, 10:00:00 AM');
    expect(element.querySelector('.item-message').textContent.trim()).toContain('created a new project');
    expect(element.querySelector('.item-message span').textContent.trim()).toContain('John');
  });

  it('should emit closePanel when close button is clicked', () => {
    const closeSpy = vi.spyOn(component.closePanel, 'emit');
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    const closeButton: HTMLElement = fixture.nativeElement.querySelector('.click-outside-backdrop');
    closeButton.click();

    expect(closeSpy).toHaveBeenCalled();
  });

  it('should display the notifications when notifications are available', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', mockNotifications);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.notification-item')).not.toBeNull();
    expect(elements.querySelector('.empty-state')).toBeNull();
  });

  it('should display empty state when there are no notifications', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', []);
    fixture.detectChanges();

    const elements: HTMLElement = fixture.nativeElement;

    expect(elements.querySelector('.empty-state')).not.toBeNull();
    expect(elements.querySelector('.notification-item')).toBeNull();
    expect(elements.textContent).toContain('No notifications yet');
    expect(elements.textContent).toContain("You're all caught up!");
  });

  it('should calculate the unread notification count correctly', () => {
    fixture.componentRef.setInput('notifications', mockNotifications);
    fixture.detectChanges();

    expect(component.unreadCount()).toBe(2);
  });

  it('should return zero when all notifications are read', () => {
    const updatedNotifications = mockNotifications.map(item => ({
      ...item,
      isRead: 1
    }));

    fixture.componentRef.setInput('notifications', updatedNotifications);
    fixture.detectChanges();

    expect(component.unreadCount()).toBe(0);
  });

  it('should display unread badge when unread notifications exist', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', mockNotifications);
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.querySelector('.unread-badge')).not.toBeNull();
    expect(element.querySelector('.unread-badge').textContent.trim()).toContain('2 new');
  });

  it('should hide unread badge when there are no unread notifications', () => {
    const updatedNotifications = mockNotifications.map(item => ({
      ...item,
      isRead: 1
    }));

    fixture.componentRef.setInput('notifications', updatedNotifications);
    fixture.detectChanges();

    const element = fixture.nativeElement;
    expect(element.querySelector('.unread-badge')).toBeNull();
  });

  it('should emit notification ID when an unread notification is clicked', () => {
    const markAsReadSpy = vi.spyOn(component.markAsRead, 'emit');

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', mockNotifications);
    fixture.detectChanges();

    const notificationElement: HTMLElement = fixture.nativeElement.querySelector('.notification-item');
    notificationElement.click();

    expect(markAsReadSpy).toHaveBeenCalledWith('1');
  });

  it('should not emit markAsRead when an already-read notification is clicked', () => {
    const markAsReadSpy = vi.spyOn(component.markAsRead, 'emit');

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', mockNotifications);
    fixture.detectChanges();

    const notificationElement: HTMLElement = fixture.nativeElement.querySelector('.notification-item');
    notificationElement.click();

    expect(markAsReadSpy).not.toHaveBeenCalledWith('2');
  });

  it('should display unread dots only for unread notifications', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', mockNotifications);
    fixture.detectChanges();

    const notifications: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.notification-item');

    expect(notifications[0].querySelector('.unread-dot')).not.toBeNull();
    expect(notifications[1].querySelector('.unread-dot')).toBeNull();
    expect(notifications[2].querySelector('.unread-dot')).not.toBeNull();
  });

  it('should display success icon for created notifications', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', [mockNotifications[0]]);
    fixture.detectChanges();

    const icon: HTMLElement = fixture.nativeElement.querySelector('.item-icon');
    expect(icon.classList.contains('success')).toBe(true);
    expect(icon.querySelector('.fa-circle-check')).not.toBeNull();
  });

  it('should display error icon for created notifications', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', [mockNotifications[2]]);
    fixture.detectChanges();

    const icon: HTMLElement = fixture.nativeElement.querySelector('.item-icon');
    expect(icon.classList.contains('error')).toBe(true);
    expect(icon.querySelector('.fa-circle-exclamation')).not.toBeNull();
  });

  it('should display info icon for other notifications', () => {
    const notification = {
      ...mockNotifications[0],
      message: 'Someone mentioned you',
    };

    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('notifications', [notification]);
    fixture.detectChanges();

    const icon: HTMLElement = fixture.nativeElement.querySelector('.item-icon');

    expect(icon.classList.contains('info')).toBe(true);
    expect(icon.querySelector('.fa-bell')).not.toBeNull();
  });
});
