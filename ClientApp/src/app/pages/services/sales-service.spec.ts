import { TestBed } from '@angular/core/testing';
import { SalesService } from './sales-service';
import { OperationsService } from '../../core/services/operations-service';
import { AnalyticsService } from '../../core/services/analytics-service';
import { of, throwError } from 'rxjs';

describe('SalesService', () => {
  let service: SalesService;

  const mockAnalyticsService = {
    getEntityCountData: vi.fn(),
    getSalesData: vi.fn(),
    getSalesCategoryData: vi.fn(),
    getDailySalesData: vi.fn(),
    getWeeklySalesData: vi.fn(),
    getMonthlySalesData: vi.fn(),
    getYearlySalesData: vi.fn(),
    getBrandSalesData: vi.fn(),
    getFilteredSalesData: vi.fn(),
    getDailyStoresSalesData: vi.fn(),
    getFilteredStoreCategorySalesData: vi.fn(),
    getStoresSalesData: vi.fn(),
    getStoreProductSalesData: vi.fn(),
    getStoreCategorySalesData: vi.fn(),
    getProductSalesData: vi.fn(),
  };

  const mockOperationService = {
    getStoresData: vi.fn(),
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService },
        { provide: AnalyticsService, useValue: mockAnalyticsService }
      ]
    });
    service = TestBed.inject(SalesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initial States', () => {
    it('should have default loading states', () => {
      expect(service.entityCountLoading()).toBe(false);
      expect(service.salesKpiLoading()).toBe(false);
      expect(service.salesCategoryLoading()).toBe(false);
      expect(service.dailySalesLoading()).toBe(false);
      expect(service.weeklySalesLoading()).toBe(false);
      expect(service.monthlySalesLoading()).toBe(false);
      expect(service.yearlySalesLoading()).toBe(false);
      expect(service.brandSalesLoading()).toBe(false);
      expect(service.dailyStoreSaleLoading()).toBe(false);
      expect(service.storeCategorySalesLoading()).toBe(false);
      expect(service.filteredStoreCategorySalesLoading()).toBe(false);
      expect(service.productSalesLoading()).toBe(false);
      expect(service.storesSalesLoading()).toBe(false);
      expect(service.paginatedSalesLoading()).toBe(false);
    });

    it('should have null error states', () => {
      expect(service.entityCountError()).toBeNull();
      expect(service.salesKpiError()).toBeNull();
      expect(service.salesCategoryError()).toBeNull();
      expect(service.dailySalesError()).toBeNull();
      expect(service.weeklySalesError()).toBeNull();
      expect(service.monthlySalesError()).toBeNull();
      expect(service.yearlySalesError()).toBeNull();
      expect(service.brandSalesError()).toBeNull();
      expect(service.dailyStoreSaleError()).toBeNull();
      expect(service.storeCategorySalesError()).toBeNull();
      expect(service.filteredStoreCategorySalesError()).toBeNull();
      expect(service.productSalesError()).toBeNull();
      expect(service.storesSalesError()).toBeNull();
      expect(service.paginatedSalesError()).toBeNull();
    });

    it('should initialize data signals with default values', () => {
      expect(service.entityCountData().numberOfCustomer).toBe(0);
      expect(service.salesKpiData().totalSales).toBe(0);
      expect(service.salesCategoryData()).toEqual([]);
      expect(service.dailySalesData()).toEqual([]);
      expect(service.weeklySalesData()).toEqual([]);
      expect(service.monthlySalesData()).toEqual([]);
      expect(service.yearlySalesData()).toEqual([]);
      expect(service.brandSalesData()).toEqual([]);
      expect(service.dailyStoreSalesData()).toEqual([]);
      expect(service.filteredStoreCategorySalesData()).toEqual([]);
      expect(service.storesSalesData()).toEqual([]);
      expect(service.storesArr()).toEqual([]);
    });
  });

  // Entity Count
  describe('Entity Count', () => {
    it('should load entity count data successfully', () => {
      const mockData = {
        numberOfCustomer: 100,
        numberOfOrder: 200,
        numberOfProduct: 50,
        numberOfCategory: 10,
        numberOfStore: 5,
      };

      mockAnalyticsService.getEntityCountData.mockReturnValue(of(mockData));

      service.loadEntityCountData();

      expect(service.entityCountData()).toEqual(mockData);
      expect(service.entityCountLoading()).toBe(false);
      expect(service.entityCountError()).toBeNull();
    });

    it('should handle entity count API error', () => {
      mockAnalyticsService.getEntityCountData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadEntityCountData();

      expect(service.entityCountError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.entityCountLoading()).toBe(false);
    });
  });

  // Sales KPI
  describe('Sales KPI', () => {
    it('should load sales KPI data successfully', () => {
      const mockData = {
        totalSales: 5000,
        numberOfTransactions: 100,
        averageBasketValue: 50,
        averageDailySales: 200,
      };

      mockAnalyticsService.getSalesData.mockReturnValue(of(mockData));

      service.loadSalesKpiData();

      expect(service.salesKpiData()).toEqual(mockData);
      expect(service.salesKpiLoading()).toBe(false);
      expect(service.salesKpiError()).toBeNull();
    });

    it('should handle sales KPI API error', () => {
      mockAnalyticsService.getSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadSalesKpiData();

      expect(service.salesKpiError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.salesKpiLoading()).toBe(false);
    });
  });

  // Sales Category
  describe('Sales Category', () => {
    it('should load sales category data successfully', () => {
      const mockData: any[] = [];

      mockAnalyticsService.getSalesCategoryData.mockReturnValue(of(mockData));

      service.loadSalesCategoryData();

      expect(service.salesCategoryData()).toEqual(mockData);
      expect(service.salesCategoryLoading()).toBe(false);
    });

    it('should handle sales category API error', () => {
      mockAnalyticsService.getSalesCategoryData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadSalesCategoryData();

      expect(service.salesCategoryError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.salesCategoryLoading()).toBe(false);
    });
  });

  // Daily Sales
  describe('Daily Sales', () => {
    it('should load daily sales data successfully', () => {
      const mockData: any[] = [];

      mockAnalyticsService.getDailySalesData.mockReturnValue(of(mockData));

      service.loadDailySalesData();

      expect(service.dailySalesData()).toEqual(mockData);
      expect(service.dailySalesLoading()).toBe(false);
    });

    it('should handle daily sales API error', () => {
      mockAnalyticsService.getDailySalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadDailySalesData();

      expect(service.dailySalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.dailySalesLoading()).toBe(false);
    });
  });

  // Weekly Sales
  describe('Weekly Sales', () => {
    it('should load weekly sales data successfully', () => {
      mockAnalyticsService.getWeeklySalesData.mockReturnValue(of([]));

      service.loadWeeklySalesData();

      expect(service.weeklySalesData()).toEqual([]);
      expect(service.weeklySalesLoading()).toBe(false);
    });

    it('should handle weekly sales API error', () => {
      mockAnalyticsService.getWeeklySalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadWeeklySalesData();

      expect(service.weeklySalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.weeklySalesLoading()).toBe(false);
    });
  });

  // Monthly Sales
  describe('Monthly Sales', () => {
    it('should load monthly sales data successfully', () => {
      mockAnalyticsService.getMonthlySalesData.mockReturnValue(of([]));

      service.loadMonthlySalesData();

      expect(service.monthlySalesData()).toEqual([]);
      expect(service.monthlySalesLoading()).toBe(false);
    });

    it('should handle monthly sales API error', () => {
      mockAnalyticsService.getMonthlySalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadMonthlySalesData();

      expect(service.monthlySalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.monthlySalesLoading()).toBe(false);
    });
  });

  // Yearly Sales
  describe('Yearly Sales', () => {
    it('should load yearly sales data successfully', () => {
      mockAnalyticsService.getYearlySalesData.mockReturnValue(of([]));

      service.loadYearlySalesData();

      expect(service.yearlySalesData()).toEqual([]);
      expect(service.yearlySalesLoading()).toBe(false);
    });

    it('should handle yearly sales API error', () => {
      mockAnalyticsService.getYearlySalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadYearlySalesData();

      expect(service.yearlySalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.yearlySalesLoading()).toBe(false);
    });
  });

  // Brand Sales
  describe('Brand Sales', () => {
    it('should load brand sales data successfully', () => {
      mockAnalyticsService.getBrandSalesData.mockReturnValue(of([]));

      service.loadBrandSalesData();

      expect(service.brandSalesData()).toEqual([]);
      expect(service.brandSalesLoading()).toBe(false);
    });

    it('should handle brand sales API error', () => {
      mockAnalyticsService.getBrandSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadBrandSalesData();

      expect(service.brandSalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.brandSalesLoading()).toBe(false);
    });
  });

  // Filtered Sales
  describe('Filtered Sales', () => {
    it('should load filtered sales data successfully', () => {
      const mockData = {
        totalSales: 1000,
        numberOfTransactions: 20,
        averageBasketValue: 50,
        averageDailySales: 100,
      };

      mockAnalyticsService.getFilteredSalesData.mockReturnValue(of(mockData));

      service.loadFilteredSalesData('2026-01-01', '2026-01-31', 'store-1');

      expect(mockAnalyticsService.getFilteredSalesData).toHaveBeenCalledWith(
        '2026-01-01',
        '2026-01-31',
        'store-1'
      );
      expect(service.salesKpiData()).toEqual(mockData);
      expect(service.salesKpiLoading()).toBe(false);
    });

    it('should handle filtered sales API error', () => {
      mockAnalyticsService.getFilteredSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadFilteredSalesData('2026-01-01', '2026-01-31');

      expect(service.salesKpiError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.salesKpiLoading()).toBe(false);
    });
  });

  // Daily Store Sales
  describe('Daily Store Sales', () => {
    it('should load daily store sales successfully', () => {
      mockAnalyticsService.getDailyStoresSalesData.mockReturnValue(of([]));

      service.loadDailyStoreSalesData(
        '2026-01-01',
        '2026-01-31',
        'store-1'
      );

      expect(service.dailyStoreSalesData()).toEqual([]);
      expect(service.dailyStoreSaleLoading()).toBe(false);
    });

    it('should handle daily store sales API error', () => {
      mockAnalyticsService.getDailyStoresSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadDailyStoreSalesData(
        '2026-01-01',
        '2026-01-31',
        'store-1'
      );

      expect(service.dailyStoreSaleError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.dailyStoreSaleLoading()).toBe(false);
    });
  });

  // Filtered Store Category Sales
  describe('Filtered Store Category Sales', () => {
    it('should load filtered store category sales successfully', () => {
      mockAnalyticsService.getFilteredStoreCategorySalesData.mockReturnValue(
        of([])
      );

      service.loadFilteredStoreCategorySalesData(
        '2026-01-01',
        '2026-01-31',
        'store-1'
      );

      expect(service.filteredStoreCategorySalesData()).toEqual([]);
      expect(service.filteredStoreCategorySalesLoading()).toBe(false);
    });

    it('should handle filtered store category sales API error', () => {
      mockAnalyticsService.getFilteredStoreCategorySalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadFilteredStoreCategorySalesData(
        '2026-01-01',
        '2026-01-31'
      );

      expect(service.filteredStoreCategorySalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.filteredStoreCategorySalesLoading()).toBe(false);
    });
  });

  // Stores Sales
  describe('Stores Sales', () => {
    it('should load stores successfully', () => {
      const mockStores: any[] = [];

      mockOperationService.getStoresData.mockReturnValue(of(mockStores));

      service.loadStoresData();

      expect(service.storesArr()).toEqual(mockStores);
    });

    it('should handle stores API error', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      mockOperationService.getStoresData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadStoresData();

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should load stores sales successfully', () => {
      mockAnalyticsService.getStoresSalesData.mockReturnValue(of([]));

      service.loadStoresSalesData('2026-01-01', '2026-01-31');

      expect(service.storesSalesData()).toEqual([]);
      expect(service.storesSalesLoading()).toBe(false);
    });

    it('should handle stores sales API error', () => {
      mockAnalyticsService.getStoresSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadStoresSalesData('2026-01-01', '2026-01-31');

      expect(service.storesSalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.storesSalesLoading()).toBe(false);
    });
  });

  // Store Product Sales
  describe('Store Product Sales', () => {
    it('should load store product sales successfully', () => {
      const mockResponse = {
        data: [],
        pageNumber: 1,
        pageSize: 10,
        totalRecords: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      };

      mockAnalyticsService.getStoreProductSalesData.mockReturnValue(
        of(mockResponse)
      );

      service.loadStoreProductSalesData();

      expect(
        mockAnalyticsService.getStoreProductSalesData
      ).toHaveBeenCalledWith(1, 10, undefined, undefined, undefined);

      expect(service.paginatedSalesData()).toEqual(mockResponse);
      expect(service.paginatedSalesLoading()).toBe(false);
    });

    it('should handle store product sales API error', () => {
      mockAnalyticsService.getStoreProductSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadStoreProductSalesData();

      expect(service.paginatedSalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.paginatedSalesLoading()).toBe(false);
    });
  });

  // Store Category Sales
  describe('Store Category Sales', () => {
    it('should load store category sales successfully', () => {
      const mockResponse = {
        data: [],
        pageNumber: 1,
        pageSize: 10,
        totalRecords: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      };

      mockAnalyticsService.getStoreCategorySalesData.mockReturnValue(
        of(mockResponse)
      );

      service.loadStoreCategorySalesData();

      expect(
        mockAnalyticsService.getStoreCategorySalesData
      ).toHaveBeenCalledWith(1, 10, undefined, undefined, undefined);

      expect(service.storeCategorySalesData()).toEqual(mockResponse);
      expect(service.storeCategorySalesLoading()).toBe(false);
    });

    it('should handle store category sales API error', () => {
      mockAnalyticsService.getStoreCategorySalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadStoreCategorySalesData();

      expect(service.storeCategorySalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.storeCategorySalesLoading()).toBe(false);
    });
  });

  // Product Sales
  describe('Product Sales', () => {
    it('should load product sales successfully', () => {
      const mockResponse = {
        data: [],
        pageNumber: 1,
        pageSize: 10,
        totalRecords: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      };

      mockAnalyticsService.getProductSalesData.mockReturnValue(
        of(mockResponse)
      );

      service.loadProductSalesData();

      expect(
        mockAnalyticsService.getProductSalesData
      ).toHaveBeenCalledWith(1, 10, undefined, undefined);

      expect(service.productSalesData()).toEqual(mockResponse);
      expect(service.productSalesLoading()).toBe(false);
    });

    it('should handle product sales API error', () => {
      mockAnalyticsService.getProductSalesData.mockReturnValue(
        throwError(() => new Error('API error'))
      );

      service.loadProductSalesData();

      expect(service.productSalesError()).toBe(
        'Unable to load data. Please try again.'
      );
      expect(service.productSalesLoading()).toBe(false);
    });
  });
});
