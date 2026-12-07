import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification-service';
import { NotificationData, NotificationResponse } from '../../core/models/notification';
import { of } from 'rxjs';
import { OperationsService } from '../../core/services/operations-service';

describe('NotificationService', () => {
  let service: NotificationService;

  const mockNotifications: NotificationResponse[] = [
    {
      notification_id: '1',
      user_name: 'Admin',
      message: 'New order received',
      isRead: 0,
      createdAt: '2026-01-01T10:00:00'
    }
  ];

  const mockOperationsService = {
    addNotificationData: vi.fn(),
    getNotificationsData: vi.fn(),
    updateNotificationData: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();

    mockOperationsService.getNotificationsData.mockReturnValue(of(mockNotifications));

    TestBed.configureTestingModule({
      providers: [
        {
          provide: OperationsService,
          useValue: mockOperationsService
        }
      ]
    });
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  it('should initialize notifications as empty', () => {
    expect(service.notifications()).toEqual([]);
  });

  it('should initialize loading as false', () => {
    expect(service.notificationsDataLoading()).toBe(false);
  });

  it('should call getNotificationsData', () => {
    service.getNotifications();

    expect(mockOperationsService.getNotificationsData).toHaveBeenCalled();
  });

  it('should update notifications after successful response', () => {
    service.getNotifications();

    expect(service.notifications()).toEqual(mockNotifications);
  });

  it('should set loading to false after successful response', () => {
    service.notificationsDataLoading.set(true);
    service.getNotifications();

    expect(service.notificationsDataLoading()).toBe(false);
  });

  it('should call addNotificationData', () => {
    const notification: NotificationData = {
      user_id: '3',
      message: 'deleted a item',
      isRead: 0
    };

    service.addNotification(notification);

    expect(mockOperationsService.addNotificationData).toHaveBeenCalledWith(notification);
  });

  it('should call updateNotificationData', () => {
    service.markAsReadNotification('1', mockNotifications[0]);

    expect(mockOperationsService.updateNotificationData).toHaveBeenCalledWith('1', mockNotifications[0]);
  });
});
