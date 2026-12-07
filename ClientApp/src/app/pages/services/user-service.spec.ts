import { TestBed } from '@angular/core/testing';
import { UserService } from './user-service';
import { OperationsService } from '../../core/services/operations-service';
import { of } from 'rxjs';
import { UserData, UserDataResponse } from '../../core/models/user';

describe('UserService', () => {
  let service: UserService;

  const mockOperationService = {
    searchUsersData: vi.fn(),
    getUsersData: vi.fn(),
    getUserData: vi.fn(),
    updateUserData: vi.fn(),
    deleteUserData: vi.fn(),
  };

  const mockComponentData: UserDataResponse = {
    data: [
      {
        user_id: '1',
        user_name: 'IT Team',
        user_email: 'it@example.com',
        user_role: 'user'
      }
    ],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };

  const mockUserData: UserData = {
    user_id: '1',
    user_name: 'IT Team',
    user_email: 'it@example.com',
    user_role: 'user'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService }
      ]
    });
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Service Initialization', () => {
    it('should initialize componentDataLoading as false', () => {
      expect(service.componentDataLoading()).toBe(false);
    });

    it('should initialize userDataLoading as false', () => {
      expect(service.userDataLoading()).toBe(false);
    });

    it('should initialize componentDataError as empty', () => {
      expect(service.componentDataError()).toBe(null);
    });

    it('should initialize userDataError as empty', () => {
      expect(service.userDataError()).toBe(null);
    });

    it('should initialize default component data value', () => {
      expect(service.componentData()).toEqual({
        data: [],
        pageNumber: 1,
        pageSize: 10,
        totalRecords: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      });
    });

    it('should initialize default user data value', () => {
      expect(service.userData()).toEqual({
        user_id: "",
        user_name: "",
        user_email: "",
        user_password_hash: "",
        user_role: "",
        user_signup: "",
        user_last_active_at: ""
      });
    });
  });

  describe('Searching Users', () => {
    it('should call searchUsersData', () => {
      mockOperationService.searchUsersData.mockReturnValue(of(mockComponentData));

      service.loadSearchUserData(1, 'it');
      expect(mockOperationService.searchUsersData).toHaveBeenCalledWith(1, undefined, 'it');
    });

    it('should update component data after calling searchUsersData', () => {
      service.loadSearchUserData(1, 'it');
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling searchUsersData', () => {
      service.componentDataLoading.set(true);
      service.loadSearchUserData(1, 'it');

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  describe('Loading Users', () => {
    it('should call getUsersData', () => {
      mockOperationService.getUsersData.mockReturnValue(of(mockComponentData));

      service.loadUserData(1, 10);
      expect(mockOperationService.getUsersData).toHaveBeenCalledWith(1, 10);
    });

    it('should use default pageSize of 10', () => {
      mockOperationService.getUsersData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadUserData(1);
      expect(mockOperationService.getUsersData).toHaveBeenCalledWith(1, 10);
    });

    it('should update component data after calling getUsersData', () => {
      service.loadUserData(1, 10);
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling getUsersData', () => {
      service.componentDataLoading.set(true);
      service.loadUserData(1, 10);

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  describe('Getting User By Id', () => {
    it('should call getUserData', () => {
      mockOperationService.getUserData.mockReturnValue(of(mockUserData));

      service.getUserById('1');
      expect(mockOperationService.getUserData).toHaveBeenCalledWith('1');
    });

    it('should update user data after calling getUserData', () => {
      service.getUserById('1');
      expect(service.userData()).toEqual(mockUserData);
    });

    it('should set loading to false after calling getUserData', () => {
      service.userDataLoading.set(true);
      service.getUserById('1');

      expect(service.userDataLoading()).toBe(false);
    });
  });

  it('should call updateUserData', () => {
    service.updateUser('1', { ...mockUserData, user_email: 'it.team@example.com' });
    expect(mockOperationService.updateUserData).toHaveBeenCalledWith('1', { ...mockUserData, user_email: 'it.team@example.com' });
  });

  it('should call deleteUserData', () => {
    service.deleteUser('1');
    expect(mockOperationService.deleteUserData).toHaveBeenCalledWith('1');
  });
});
