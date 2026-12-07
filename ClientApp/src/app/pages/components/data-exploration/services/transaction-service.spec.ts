import { TestBed } from '@angular/core/testing';
import { TransactionService } from './transaction-service';
import { OperationsService } from '../../../../core/services/operations-service';
import { TransactionData, TransactionDataResponse } from '../../../../core/models/transaction';
import { of } from 'rxjs';

describe('TransactionService', () => {
  let service: TransactionService;

  const mockOperationService = {
    searchTransactionsData: vi.fn(),
    getTransactionsData: vi.fn(),
    updateTransactionData: vi.fn(),
    deleteTransactionData: vi.fn(),
  }

  const mockComponentData: TransactionDataResponse = {
    data: [
      {
        order_item_id: "1",
        order_id: "2",
        product_id: "7",
        quantity: 2,
        unit_price: 0.949999988079071,
        discount_amount: 0,
        line_net_amount: 1.899999976158142,
        line_vat_amount: 0
      }
    ],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };

  const mockTransactionData: TransactionData = {
    order_item_id: "1",
    order_id: "2",
    product_id: "7",
    quantity: 2,
    unit_price: 0.949999988079071,
    discount_amount: 0,
    line_net_amount: 1.899999976158142,
    line_vat_amount: 0
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService }
      ]
    });
    service = TestBed.inject(TransactionService);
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


  describe('Searching Transactions', () => {
    it('should call searchTransactionsData', () => {
      mockOperationService.searchTransactionsData.mockReturnValue(of(mockComponentData));

      service.loadSearchTransactionData(1, '2');
      expect(mockOperationService.searchTransactionsData).toHaveBeenCalledWith(1, undefined, '2');
    });

    it('should call searchTransactionsData without a search term', () => {
      mockOperationService.searchTransactionsData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadSearchTransactionData(1);
      expect(mockOperationService.searchTransactionsData).toHaveBeenCalledWith(1, undefined, undefined);
    });

    it('should update component data after calling searchTransactionsData', () => {
      service.loadSearchTransactionData(1, '2');
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling searchTransactionsData', () => {
      service.componentDataLoading.set(true);
      service.loadSearchTransactionData(1, '2');

      expect(service.componentDataLoading()).toBe(false);
    });
  });


  describe('Loading Transactions', () => {
    it('should call getTransactionsData', () => {
      mockOperationService.getTransactionsData.mockReturnValue(of(mockComponentData));

      service.loadTransactionsData(1);
      expect(mockOperationService.getTransactionsData).toHaveBeenCalledWith(1);
    });

    it('should update component data after calling getTransactionsData', () => {
      service.loadTransactionsData(1);
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling getTransactionsData', () => {
      service.componentDataLoading.set(true);
      service.loadTransactionsData(1);

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  it('should call updateTransactionData', () => {
    service.updateTransaction('1', { ...mockTransactionData, quantity: 2 });
    expect(mockOperationService.updateTransactionData).toHaveBeenCalledWith({ ...mockTransactionData, quantity: 2 }, '1');
  });

  it('should call deleteTransactionData', () => {
    service.deleteTransaction('1');
    expect(mockOperationService.deleteTransactionData).toHaveBeenCalledWith('1');
  });
});
