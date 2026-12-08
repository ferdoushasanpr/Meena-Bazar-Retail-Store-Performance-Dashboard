import { TestBed } from '@angular/core/testing';
import { CustomerService } from './customer-service';
import { OperationsService } from '../../../../core/services/operations-service';
import { of } from 'rxjs';
import { Customer, CustomerDataResponse } from '../../../../core/models/customer';

describe('CustomerService', () => {
  let service: CustomerService;

  const mockOperationService = {
    addCustomerData: vi.fn(),
    searchCustomersData: vi.fn(),
    getCustomersData: vi.fn(),
    updateCustomerData: vi.fn(),
    deleteCustomerData: vi.fn(),
  }

  const mockComponentData: CustomerDataResponse = {
    data: [
      {
        customer_id: "1",
        first_name: "Mia",
        last_name: "Davies",
        email: "mia.davies800@examplemail.com",
        city: "Manchester",
        signup_date: "2021-06-14T00:00:00",
        loyalty_tier: "Bronze",
        customer_segment: "Family shopper"
      }
    ],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };

  const mockCustomerData: Customer = {
    customer_id: "1",
    first_name: "Mia",
    last_name: "Davies",
    email: "mia.davies800@examplemail.com",
    city: "Manchester",
    signup_date: "2021-06-14T00:00:00",
    loyalty_tier: "Bronze",
    customer_segment: "Family shopper"
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService }
      ]
    });
    service = TestBed.inject(CustomerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Service Initialization', () => {
    it('should initialize componentDataLoading as false', () => {
      expect(service.componentDataLoading()).toBe(false);
    });

    it('should initialize componentDataError as empty', () => {
      expect(service.componentDataError()).toBe(null);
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
  });

  describe('Searching Customers', () => {
    it('should call searchCustomersData', () => {
      mockOperationService.searchCustomersData.mockReturnValue(of(mockComponentData));

      service.loadSearchCustomerData(1, 'manchester');
      expect(mockOperationService.searchCustomersData).toHaveBeenCalledWith(1, undefined, 'manchester');
    });

    it('should call searchCustomersData without a search term', () => {
      mockOperationService.searchCustomersData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadSearchCustomerData(1);
      expect(mockOperationService.searchCustomersData).toHaveBeenCalledWith(1, undefined, undefined);
    });

    it('should update component data after calling searchUsersData', () => {
      service.loadSearchCustomerData(1, 'manchester');
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling searchUsersData', () => {
      service.componentDataLoading.set(true);
      service.loadSearchCustomerData(1, 'manchester');

      expect(service.componentDataLoading()).toBe(false);
    });
  });


  describe('Loading Customers', () => {
    it('should call getCustomersData', () => {
      mockOperationService.getCustomersData.mockReturnValue(of(mockComponentData));

      service.loadCustomerData(1, 10);
      expect(mockOperationService.getCustomersData).toHaveBeenCalledWith(1, 10);
    });

    it('should use default pageSize of 10', () => {
      mockOperationService.getCustomersData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadCustomerData(1);
      expect(mockOperationService.getCustomersData).toHaveBeenCalledWith(1, 10);
    });

    it('should update component data after calling getCustomersData', () => {
      service.loadCustomerData(1, 10);
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling getCustomersData', () => {
      service.componentDataLoading.set(true);
      service.loadCustomerData(1, 10);

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  it('should call addCustomerData', () => {
    service.addCustomer({
      customer_id: "2",
      first_name: "Elen",
      last_name: "Davies",
      email: "elen.davies800@examplemail.com",
      city: "Manchester",
      signup_date: "2021-06-15T00:00:00",
      loyalty_tier: "Bronze",
      customer_segment: "Family shopper"
    });

    expect(mockOperationService.addCustomerData).toHaveBeenCalledWith({
      customer_id: "2",
      first_name: "Elen",
      last_name: "Davies",
      email: "elen.davies800@examplemail.com",
      city: "Manchester",
      signup_date: "2021-06-15T00:00:00",
      loyalty_tier: "Bronze",
      customer_segment: "Family shopper"
    });
  });

  it('should call updateCustomerData', () => {
    service.updateCustomer('1', { ...mockCustomerData, loyalty_tier: 'Premium' });
    expect(mockOperationService.updateCustomerData).toHaveBeenCalledWith({ ...mockCustomerData, loyalty_tier: 'Premium' }, '1');
  });

  it('should call deleteCustomerData', () => {
    service.deleteCustomer('1');
    expect(mockOperationService.deleteCustomerData).toHaveBeenCalledWith('1');
  });
});
