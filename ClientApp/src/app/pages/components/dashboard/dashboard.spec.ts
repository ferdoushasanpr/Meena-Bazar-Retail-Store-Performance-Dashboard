import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dashboard } from './dashboard';
import { signal } from '@angular/core';
import { SalesService } from '../../services/sales-service';
import { ReportExporter } from '../../services/report-exporter';
import { ToastService } from '../../services/toast-service';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  const mockSalesService = {
    // Loading States
    entityCountLoading: signal(false),
    salesKpiLoading: signal(false),
    salesCategoryLoading: signal(false),
    dailySalesLoading: signal(false),
    weeklySalesLoading: signal(false),
    monthlySalesLoading: signal(false),
    yearlySalesLoading: signal(false),
    brandSalesLoading: signal(false),
    productSalesLoading: signal(false),

    // Error States
    entityCountError: signal<string | null>(null),
    salesKpiError: signal<string | null>(null),
    salesCategoryError: signal<string | null>(null),
    dailySalesError: signal<string | null>(null),
    weeklySalesError: signal<string | null>(null),
    monthlySalesError: signal<string | null>(null),
    yearlySalesError: signal<string | null>(null),
    brandSalesError: signal<string | null>(null),
    productSalesError: signal<string | null>(null),

    // Sales Data
    entityCountData: signal<any>({
      numberOfCustomer: 0,
      numberOfOrder: 0,
      numberOfProduct: 0,
      numberOfCategory: 0,
      numberOfStore: 0,
    }),
    salesKpiData: signal<any>({
      totalSales: 0,
      numberOfTransactions: 0,
      averageBasketValue: 0,
      averageDailySales: 0
    }),
    salesCategoryData: signal<any[]>([]),
    dailySalesData: signal<any[]>([]),
    weeklySalesData: signal<any[]>([]),
    monthlySalesData: signal<any[]>([]),
    yearlySalesData: signal<any[]>([]),
    productSalesData: signal<any[]>([]),
    brandSalesData: signal<any[]>([]),

    // Methods
    loadEntityCountData: vi.fn(),
    loadSalesKpiData: vi.fn(),
    loadSalesCategoryData: vi.fn(),
    loadDailySalesData: vi.fn(),
    loadWeeklySalesData: vi.fn(),
    loadMonthlySalesData: vi.fn(),
    loadYearlySalesData: vi.fn(),
    loadProductSalesData: vi.fn(),
    loadBrandSalesData: vi.fn(),
  };

  const mockReportService = {
    export: vi.fn()
  }

  const mockToastService = {
    showSuccess: vi.fn()
  }

  function resetMockSalesService(): void {
    // Reset Loading States
    mockSalesService.entityCountLoading.set(false);
    mockSalesService.salesKpiLoading.set(false);
    mockSalesService.salesCategoryLoading.set(false);
    mockSalesService.dailySalesLoading.set(false);
    mockSalesService.weeklySalesLoading.set(false);
    mockSalesService.monthlySalesLoading.set(false);
    mockSalesService.yearlySalesLoading.set(false);
    mockSalesService.brandSalesLoading.set(false);
    mockSalesService.productSalesLoading.set(false);

    // Reset Error States
    mockSalesService.entityCountError.set(null);
    mockSalesService.salesKpiError.set(null);
    mockSalesService.salesCategoryError.set(null);
    mockSalesService.dailySalesError.set(null);
    mockSalesService.weeklySalesError.set(null);
    mockSalesService.monthlySalesError.set(null);
    mockSalesService.yearlySalesError.set(null);
    mockSalesService.brandSalesError.set(null);
    mockSalesService.productSalesError.set(null);

    // Reset Sales Data
    mockSalesService.entityCountData.set({
      numberOfCustomer: 0,
      numberOfOrder: 0,
      numberOfProduct: 0,
      numberOfCategory: 0,
      numberOfStore: 0,
    });

    mockSalesService.salesKpiData.set({
      totalSales: 0,
      numberOfTransactions: 0,
      averageBasketValue: 0,
      averageDailySales: 0
    });

    mockSalesService.salesCategoryData.set([]);
    mockSalesService.dailySalesData.set([]);
    mockSalesService.weeklySalesData.set([]);
    mockSalesService.monthlySalesData.set([]);
    mockSalesService.yearlySalesData.set([]);
    mockSalesService.productSalesData.set([]);
    mockSalesService.brandSalesData.set([]);
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    resetMockSalesService();

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        {
          provide: SalesService,
          useValue: mockSalesService
        },
        {
          provide: ReportExporter,
          useValue: mockReportService
        },
        {
          provide: ToastService,
          useValue: mockToastService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize loading states as false', () => {
      expect(component.entityCountLoading()).toBe(false);
      expect(component.salesKpiLoading()).toBe(false);
      expect(component.dailySalesLoading()).toBe(false);
      expect(component.weeklySalesLoading()).toBe(false);
      expect(component.monthlySalesLoading()).toBe(false);
      expect(component.yearlySalesLoading()).toBe(false);
      expect(component.salesCategoryLoading()).toBe(false);
      expect(component.brandSalesLoading()).toBe(false);
      expect(component.productSalesLoading()).toBe(false);
    });

    it('should initialize error states as null', () => {
      expect(component.entityCountError()).toBeNull();
      expect(component.salesKpiError()).toBeNull();
      expect(component.dailySalesError()).toBeNull();
      expect(component.weeklySalesError()).toBeNull();
      expect(component.monthlySalesError()).toBeNull();
      expect(component.yearlySalesError()).toBeNull();
      expect(component.salesCategoryError()).toBeNull();
      expect(component.brandSalesError()).toBeNull();
      expect(component.productSalesError()).toBeNull();
    });

    it('should initialize sales data as empty arrays', () => {
      expect(component.dailySalesData()).toEqual([]);
      expect(component.weeklySalesData()).toEqual([]);
      expect(component.monthlySalesData()).toEqual([]);
      expect(component.yearlySalesData()).toEqual([]);
      expect(component.salesCategoryData()).toEqual([]);
      expect(component.productSalesData()).toEqual([]);
      expect(component.brandSalesData()).toEqual([]);
    });
  });

  describe('Template Rendering', () => {
    it('should display the page title', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.textContent).toContain('Sales Overview');
    });

    it('should display the page subtitle', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.textContent).toContain('Monitor revenue, transactions, and retail performance across your stores.');
    });
  });

  it('should call the sales methods', () => {
    component.onLoadComponent();

    expect(mockSalesService.loadEntityCountData).toHaveBeenCalled();
    expect(mockSalesService.loadSalesKpiData).toHaveBeenCalled();
    expect(mockSalesService.loadSalesCategoryData).toHaveBeenCalled();
    expect(mockSalesService.loadDailySalesData).toHaveBeenCalled();
    expect(mockSalesService.loadWeeklySalesData).toHaveBeenCalled();
    expect(mockSalesService.loadMonthlySalesData).toHaveBeenCalled();
    expect(mockSalesService.loadYearlySalesData).toHaveBeenCalled();
    expect(mockSalesService.loadProductSalesData).toHaveBeenCalled();
    expect(mockSalesService.loadBrandSalesData).toHaveBeenCalled();
  });

  it('should call the page change method', () => {
    component.onPageChange(5);
    expect(mockSalesService.loadProductSalesData).toHaveBeenCalledWith(5);
  });

  // Template
  describe('Computed Metric Cards', () => {
    it('should compute total customer card correctly', () => {
      mockSalesService.entityCountData.set({
        numberOfCustomer: 1500,
        numberOfOrder: 2000,
        numberOfProduct: 500,
        numberOfCategory: 20,
        numberOfStore: 15
      });

      expect(component.totalCustomerCard()).toEqual({
        title: 'TOTAL CUSTOMERS',
        icon: 'fa-solid fa-users-line',
        value: 1500,
        visualIcon: 'fa-solid fa-chart-column comparison-icon'
      });
    });

    it('should compute total product card correctly', () => {
      mockSalesService.entityCountData.set({
        numberOfCustomer: 1500,
        numberOfOrder: 2000,
        numberOfProduct: 500,
        numberOfCategory: 20,
        numberOfStore: 15
      });

      expect(component.totalProductCard()).toEqual({
        title: 'TOTAL PRODUCTS',
        icon: 'fa-solid fa-box-open',
        value: 500,
        visualIcon: 'fa-solid fa-cubes comparison-icon'
      });
    });

    it('should compute total store card correctly', () => {
      mockSalesService.entityCountData.set({
        numberOfCustomer: 1500,
        numberOfOrder: 2000,
        numberOfProduct: 500,
        numberOfCategory: 20,
        numberOfStore: 15
      });

      expect(component.totalStoreCard()).toEqual({
        title: 'TOTAL STORES',
        icon: 'fa-solid fa-store',
        value: 15,
        visualIcon: 'fa-solid fa-gauge-high comparison-icon'
      });
    });

    it('should compute total order card correctly', () => {
      mockSalesService.entityCountData.set({
        numberOfCustomer: 1500,
        numberOfOrder: 2000,
        numberOfProduct: 500,
        numberOfCategory: 20,
        numberOfStore: 15
      });

      expect(component.totalOrderCard()).toEqual({
        title: 'TOTAL ORDERS',
        icon: 'fa-solid fa-cart-shopping',
        value: 2000,
        visualIcon: 'fa-solid fa-chart-line comparison-icon'
      });
    });

    it('should compute total sales card correctly', () => {
      mockSalesService.salesKpiData.set({
        totalSales: 12500.567,
        numberOfTransactions: 100,
        averageBasketValue: 125.50,
        averageDailySales: 416.67
      });

      expect(component.totalSalesCard()).toEqual({
        title: 'TOTAL SALES',
        icon: 'fa-solid fa-wallet',
        value: '$12500.57',
        visualIcon: 'fa-solid fa-chart-line comparison-icon'
      });
    });

    it('should compute transactions card correctly', () => {
      mockSalesService.salesKpiData.set({
        totalSales: 12500,
        numberOfTransactions: 1500,
        averageBasketValue: 125.50,
        averageDailySales: 416.67
      });

      expect(component.transactionsCard()).toEqual({
        title: 'TRANSACTIONS',
        icon: 'fa-solid fa-receipt',
        value: '1,500',
        visualIcon: 'fa-solid fa-chart-column comparison-icon'
      });
    });

    it('should compute average basket card correctly', () => {
      mockSalesService.salesKpiData.set({
        totalSales: 12500,
        numberOfTransactions: 100,
        averageBasketValue: 125.567,
        averageDailySales: 416.67
      });

      expect(component.averageBasketCard()).toEqual({
        title: 'AVG. BASKET VALUE',
        icon: 'fa-solid fa-bag-shopping',
        value: '$125.57',
        visualIcon: 'fa-solid fa-chart-line comparison-icon'
      });
    });

    it('should compute average daily sales card correctly', () => {
      mockSalesService.salesKpiData.set({
        totalSales: 12500,
        numberOfTransactions: 100,
        averageBasketValue: 125.50,
        averageDailySales: 416.678
      });

      expect(component.avgDailySalesCard()).toEqual({
        title: 'AVG DAILY SALES',
        icon: 'fa-solid fa-chart-line',
        value: '$416.68',
        visualIcon: 'fa-solid fa-gauge-high comparison-icon'
      });
    });
  });

  describe('Loading States', () => {
    it('should display loading component when metrics are loading', () => {
      mockSalesService.entityCountLoading.set(true);
      fixture.detectChanges();

      const loadingElement = fixture.nativeElement.querySelector('app-loading');

      expect(loadingElement).toBeTruthy();
    });

    it('should display loading component when charts are loading', () => {
      mockSalesService.dailySalesLoading.set(true);
      fixture.detectChanges();

      const loadingElements = fixture.nativeElement.querySelectorAll('app-loading');

      expect(loadingElements.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should display error component when an API error occurs', () => {
      mockSalesService.salesKpiError.set('Failed to load sales KPI');

      fixture.detectChanges();

      const errorElement = fixture.nativeElement.querySelector('app-error-display');

      expect(errorElement).toBeTruthy();
    });

    it('should hide dashboard content when an error occurs', () => {
      mockSalesService.entityCountError.set('Server error');

      fixture.detectChanges();

      const dashboardContent = fixture.nativeElement.querySelector('.metrics-grid');

      expect(dashboardContent).toBeNull();
    });
  });

  describe('Data Loading', () => {
    it('should display metric cards after loading completes', () => {
      mockSalesService.entityCountLoading.set(false);
      mockSalesService.salesKpiLoading.set(false);

      fixture.detectChanges();

      const metricCards = fixture.nativeElement.querySelectorAll('app-metric-card');

      expect(metricCards.length).toBe(8);
    });
  });

  describe('Report Export', () => {
    it('should export consolidated sales report', () => {
      component.exportConsolidatedReport();

      expect(mockReportService.export).toHaveBeenCalledTimes(1);

      expect(mockReportService.export).toHaveBeenCalledWith(
        expect.objectContaining({
          reportTitle: 'SALES OVERVIEW DASHBOARD REPORT',
          fileName: 'sales_overview',

          summary: expect.objectContaining({
            title: 'EXECUTIVE SUMMARY'
          }),

          sections: expect.arrayContaining([
            expect.objectContaining({
              title: 'CATEGORY PERFORMANCE'
            }),
            expect.objectContaining({
              title: 'BRAND PERFORMANCE'
            }),
            expect.objectContaining({
              title: 'DAILY SALES BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'WEEKLY SALES BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'MONTHLY SALES BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'YEARLY SALES BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'PRODUCT SALES BREAKDOWN'
            })
          ])
        })
      );
    });
  });
});
