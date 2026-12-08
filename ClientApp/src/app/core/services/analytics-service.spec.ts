import { TestBed } from '@angular/core/testing';
import { AnalyticsService } from './analytics-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { BrandSalesData, DailySalesData, DailyStoreSalesData, EntityCountData, MonthlySalesData, ProductSalesResponse, SalesCategoryData, SalesData, StoreCategorySalesData, StoreCategorySalesResponse, StoreSalesData, WeeklySalesData, YearlySalesData } from '../models/sales';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let httpTesting: HttpTestingController;

  const apiUrlBase = `${environment.baseApiUrl}/analytics`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AnalyticsService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  // Entity Count
  it('should fetch entity count data', () => {
    const mockData: EntityCountData = {
      numberOfCustomer: 100,
      numberOfOrder: 200,
      numberOfProduct: 50,
      numberOfCategory: 10,
      numberOfStore: 5,
    };

    service.getEntityCountData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/entitycount`);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });


  // Sales KPI Data
  it('should fetch sales data', () => {
    const mockData: SalesData = {
      totalSales: 5000,
      numberOfTransactions: 100,
      averageBasketValue: 50,
      averageDailySales: 200,
    };

    service.getSalesData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/kpis`);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });


  // Category Sales Data
  it('should fetch category sales data when start date and end date are available', () => {
    const mockData: SalesCategoryData[] = [];

    service.getSalesCategoryData('2025-01-01', '2025-02-01').subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/categories?startDate=2025-01-01&endDate=2025-02-01`);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch category sales data when start date and end date are empty', () => {
    const mockData: SalesCategoryData[] = [];

    service.getSalesCategoryData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/categories`);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });


  // Daily Sales Data
  it('should fetch daily sales data', () => {
    const mockData: DailySalesData[] = [];

    service.getDailySalesData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/daily-trend`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });


  // Weekly Sales Data
  it('should fetch weekly sales data', () => {
    const mockData: WeeklySalesData[] = [];

    service.getWeeklySalesData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/weekly-trend`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });


  // Monthly Sales Data
  it('should fetch monthly sales data', () => {
    const mockData: MonthlySalesData[] = [];

    service.getMonthlySalesData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/monthly-trend`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });


  // Yearly Sales Data
  it('should fetch yearly sales data', () => {
    const mockData: YearlySalesData[] = [];

    service.getYearlySalesData().subscribe(response => expect(response).toEqual(mockData));

    const req = httpTesting.expectOne(`${apiUrlBase}/yearly-trend`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });


  // Store Sales Data
  it('should fetch store sales data with date filters', () => {
    const mockData: StoreSalesData[] = [];

    service.getStoresSalesData('2025-01-01', '2025-02-01')
      .subscribe(response => {
        expect(response).toEqual(mockData);
      });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/stores?startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Daily Store Sales
  it('should fetch daily store sales data with filters', () => {
    const mockData: DailyStoreSalesData[] = [];

    service.getDailyStoresSalesData(
      '2025-01-01',
      '2025-02-01',
      'store-1'
    ).subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/daily-sales/filtered?startDate=2025-01-01&endDate=2025-02-01&storeId=store-1`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Brand Sales
  it('should fetch brand sales data', () => {
    const mockData: BrandSalesData[] = [];

    service.getBrandSalesData().subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(`${apiUrlBase}/brands`);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Filtered Sales KPIs
  it('should fetch filtered sales data with store ID', () => {
    const mockData: SalesData = {
      totalSales: 3000,
      numberOfTransactions: 60,
      averageBasketValue: 50,
      averageDailySales: 150
    };

    service.getFilteredSalesData(
      '2025-01-01',
      '2025-02-01',
      'store-1'
    ).subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/kpis/filtered?startDate=2025-01-01&endDate=2025-02-01&storeId=store-1`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch filtered sales data without store ID', () => {
    const mockData: SalesData = {
      totalSales: 3000,
      numberOfTransactions: 60,
      averageBasketValue: 50,
      averageDailySales: 150
    };

    service.getFilteredSalesData(
      '2025-01-01',
      '2025-02-01'
    ).subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/kpis/filtered?startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Product Sales
  it('should fetch product sales data with default pagination', () => {
    const mockData: ProductSalesResponse = {
      data: [],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 0,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    service.getProductSalesData().subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/products?pageNumber=1&pageSize=10`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch product sales data with custom pagination and dates', () => {
    const mockData: ProductSalesResponse = {
      data: [],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 0,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    service.getProductSalesData(2, 20, '2025-01-01', '2025-02-01').subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/products?pageNumber=2&pageSize=20&startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Store Product Sales
  it('should fetch store product sales data with store ID', () => {
    const mockData = {};

    service.getStoreProductSalesData(
      1,
      10,
      'store-1',
      '2025-01-01',
      '2025-02-01'
    ).subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/store-product?pageNumber=1&pageSize=10&storeId=store-1&startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch store product sales data without store ID', () => {
    const mockData = {};

    service.getStoreProductSalesData(
      2,
      20,
      undefined,
      '2025-01-01',
      '2025-02-01'
    ).subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/store-product?pageNumber=2&pageSize=20&startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Store Category Sales
  it('should fetch store category sales data with store ID', () => {
    const mockData: StoreCategorySalesResponse = {
      data: [],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 0,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    service.getStoreCategorySalesData(1, 10, 'store-1', '2025-01-01', '2025-02-01').subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/store-category?pageNumber=1&pageSize=10&storeId=store-1&startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch store category sales data without store ID', () => {
    const mockData = {} as StoreCategorySalesResponse;

    service.getStoreCategorySalesData(2, 20, undefined, '2025-01-01', '2025-02-01').subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/store-category?pageNumber=2&pageSize=20&startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  // Filtered Store Category Sales
  it('should fetch filtered store category sales data with store ID', () => {
    const mockData: StoreCategorySalesData[] = [];

    service.getFilteredStoreCategorySalesData('2025-01-01', '2025-02-01', 'store-1').subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/store-category/filtered?startDate=2025-01-01&endDate=2025-02-01&storeId=store-1`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });

  it('should fetch filtered store category sales data without store ID', () => {
    const mockData: StoreCategorySalesData[] = [];

    service.getFilteredStoreCategorySalesData('2025-01-01', '2025-02-01').subscribe(response => {
      expect(response).toEqual(mockData);
    });

    const req = httpTesting.expectOne(
      `${apiUrlBase}/store-category/filtered?startDate=2025-01-01&endDate=2025-02-01`
    );

    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });
});
