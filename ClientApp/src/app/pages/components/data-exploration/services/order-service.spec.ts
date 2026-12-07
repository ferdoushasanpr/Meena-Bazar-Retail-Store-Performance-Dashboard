import { TestBed } from '@angular/core/testing';
import { OrderService } from './order-service';
import { OperationsService } from '../../../../core/services/operations-service';
import { Order, OrderDataResponse } from '../../../../core/models/order';
import { of } from 'rxjs';

describe('OrderService', () => {
  let service: OrderService;

  const mockOperationService = {
    searchOrdersData: vi.fn(),
    getOrdersData: vi.fn(),
    updateOrderData: vi.fn(),
    deleteOrderData: vi.fn(),
  }

  const mockComponentData: OrderDataResponse = {
    data: [
      {
        order_id: "1",
        order_datetime: "2025-12-20T04:35:00",
        store_id: "ST002",
        customer_id: '4',
        order_channel: "In-store",
        payment_method: "Mobile Wallet",
        order_status: "Completed",
        subtotal: 30.70,
        discount_total: 0.37,
        vat_total: 1.32,
        delivery_fee: 0,
        total_amount: 31.63
      }
    ],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };

  const mockOrderData: Order = {
    order_id: "1",
    order_datetime: "2025-12-20T04:35:00",
    store_id: "ST002",
    customer_id: '4',
    order_channel: "In-store",
    payment_method: "Mobile Wallet",
    order_status: "Completed",
    subtotal: 30.70,
    discount_total: 0.37,
    vat_total: 1.32,
    delivery_fee: 0,
    total_amount: 31.63
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService }
      ]
    });
    service = TestBed.inject(OrderService);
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


  describe('Searching Orders', () => {
    it('should call searchOrdersData', () => {
      mockOperationService.searchOrdersData.mockReturnValue(of(mockComponentData));

      service.loadSearchOrderData(1, 'cash');
      expect(mockOperationService.searchOrdersData).toHaveBeenCalledWith(1, undefined, 'cash');
    });

    it('should call searchOrdersData without a search term', () => {
      mockOperationService.searchOrdersData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadSearchOrderData(1);
      expect(mockOperationService.searchOrdersData).toHaveBeenCalledWith(1, undefined, undefined);
    });

    it('should update component data after calling searchOrdersData', () => {
      service.loadSearchOrderData(1, 'cash');
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling searchOrdersData', () => {
      service.componentDataLoading.set(true);
      service.loadSearchOrderData(1, 'cash');

      expect(service.componentDataLoading()).toBe(false);
    });
  });


  describe('Loading Products', () => {
    it('should call getOrdersData', () => {
      mockOperationService.getOrdersData.mockReturnValue(of(mockComponentData));

      service.loadOrderData(1, 10);
      expect(mockOperationService.getOrdersData).toHaveBeenCalledWith(1, 10);
    });

    it('should use default pageSize of 10', () => {
      mockOperationService.getOrdersData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadOrderData(1);
      expect(mockOperationService.getOrdersData).toHaveBeenCalledWith(1, 10);
    });

    it('should update component data after calling getOrdersData', () => {
      service.loadOrderData(1, 10);
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling getOrdersData', () => {
      service.componentDataLoading.set(true);
      service.loadOrderData(1, 10);

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  it('should call updateOrderData', () => {
    service.updateOrder('1', { ...mockOrderData, payment_method: "cash" });
    expect(mockOperationService.updateOrderData).toHaveBeenCalledWith({ ...mockOrderData, payment_method: "cash" }, '1');
  });

  it('should call deleteOrderData', () => {
    service.deleteOrder('1');
    expect(mockOperationService.deleteOrderData).toHaveBeenCalledWith('1');
  });
});
