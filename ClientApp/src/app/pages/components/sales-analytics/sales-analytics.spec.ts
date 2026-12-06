import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SalesAnalytics } from './sales-analytics';
import { signal } from '@angular/core';
import { SalesService } from '../../services/sales-service';
import { ReportExporter } from '../../services/report-exporter';
import { ToastService } from '../../services/toast-service';

describe('SalesAnalytics', () => {
  let component: SalesAnalytics;
  let fixture: ComponentFixture<SalesAnalytics>;

  const mockSalesService = {
    // Loading States
    salesKpiLoading: signal<boolean>(false),
    dailyStoreSaleLoading: signal<boolean>(false),
    filteredStoreCategorySalesLoading: signal<boolean>(false),
    paginatedSalesLoading: signal<boolean>(false),

    // Error States
    salesKpiError: signal<string | null>(null),
    dailyStoreSaleError: signal<string | null>(null),
    filteredStoreCategorySalesError: signal<string | null>(null),
    paginatedSalesError: signal<string | null>(null),

    // Sales Data
    storesArr: signal([]),
    salesKpiData: signal<any>({
      totalSales: 0,
      numberOfTransactions: 0,
      averageBasketValue: 0,
      averageDailySales: 0
    }),
    dailyStoreSalesData: signal([]),
    filteredStoreCategorySalesData: signal([]),
    paginatedSalesData: signal([]),

    // Sales Methods
    loadStoresData: vi.fn(),
    loadFilteredSalesData: vi.fn(),
    loadDailyStoreSalesData: vi.fn(),
    loadFilteredStoreCategorySalesData: vi.fn(),
    loadStoreProductSalesData: vi.fn(),
  };

  const mockReportService = {
    export: vi.fn()
  }

  const mockToastService = {
    showSuccess: vi.fn()
  }

  beforeEach(async () => {
    vi.clearAllMocks();

    // Reset signal values cleanly before each test
    mockSalesService.salesKpiLoading.set(false);
    mockSalesService.dailyStoreSaleLoading.set(false);
    mockSalesService.filteredStoreCategorySalesLoading.set(false);
    mockSalesService.paginatedSalesLoading.set(false);

    mockSalesService.salesKpiError.set(null);
    mockSalesService.dailyStoreSaleError.set(null);
    mockSalesService.filteredStoreCategorySalesError.set(null);
    mockSalesService.paginatedSalesError.set(null);

    mockSalesService.storesArr.set([]);
    mockSalesService.salesKpiData.set({
      totalSales: 0,
      numberOfTransactions: 0,
      averageBasketValue: 0,
      averageDailySales: 0,
    });
    mockSalesService.dailyStoreSalesData.set([]);
    mockSalesService.filteredStoreCategorySalesData.set([]);
    mockSalesService.paginatedSalesData.set([]);

    await TestBed.configureTestingModule({
      imports: [SalesAnalytics],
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

    fixture = TestBed.createComponent(SalesAnalytics);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize loading states as false', () => {
      expect(component.salesKpiLoading()).toBe(false);
      expect(component.dailyStoreSaleLoading()).toBe(false);
      expect(component.filteredStoreCategorySalesLoading()).toBe(false);
      expect(component.paginatedSalesLoading()).toBe(false);
    });

    it('should initialize error states as null', () => {
      expect(component.salesKpiError()).toBeNull();
      expect(component.dailyStoreSaleError()).toBeNull();
      expect(component.filteredStoreCategorySalesError()).toBeNull();
      expect(component.paginatedSalesError()).toBeNull();
    });

    it('should initialize sales data as empty arrays', () => {
      expect(component.dailyStoreSalesData()).toEqual([]);
      expect(component.filteredStoreCategorySalesData()).toEqual([]);
      expect(component.paginatedSalesData()).toEqual([]);
    });
  });

  describe('Template Rendering', () => {
    it('should display the page title', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.textContent).toContain('Sales Analytics');
    });

    it('should display the page subtitle', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.textContent).toContain('In-depth multi-dimensional trend analysis, period-over-period comparisons, and volume metrics.');
    });
  });

  describe('Computed Metric Cards', () => {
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
      mockSalesService.salesKpiLoading.set(true);
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('app-loading')).toBeTruthy();
    });

    it('should display loading component when charts are loading', () => {
      mockSalesService.dailyStoreSaleLoading.set(true);
      fixture.detectChanges();

      const loadingElements = fixture.nativeElement.querySelectorAll('app-loading');
      expect(loadingElements.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should display error component when an API error occurs', () => {
      mockSalesService.salesKpiError.set("Failed to load sales KPI");
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector("app-error-display")).toBeTruthy();
    });

    it('should hide dashboard content when an error occurs', () => {
      mockSalesService.salesKpiError.set("Failed to load sales KPI");
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('.metrics-grid')).toBeNull();
    });

    it('should not load sales data when startDate or endDate is missing', async () => {
      component.loadCurrentFilter({ startDate: '2026-01-01', endDate: '', storeId: 'ST001' });
      await fixture.whenStable();

      expect(mockSalesService.loadFilteredSalesData).not.toHaveBeenCalledWith('2026-01-01', '', 'ST001');
    });
  });

  describe('Data Loading', () => {
    it('should display metric cards after loading completes', () => {
      mockSalesService.salesKpiLoading.set(false);
      fixture.detectChanges();

      const metricCards = fixture.nativeElement.querySelectorAll('app-metric-card');
      expect(metricCards.length).toBe(4);
    });

    it('should load all sales data', async () => {
      component.loadCurrentFilter({
        startDate: '2026-01-01',
        endDate: '2026-01-31',
        storeId: 'All Stores',
      });

      fixture.detectChanges();

      expect(mockSalesService.loadFilteredSalesData).toHaveBeenCalledWith('2026-01-01', '2026-01-31', 'ST001');
      expect(mockSalesService.loadDailyStoreSalesData).toHaveBeenCalledWith('2026-01-01', '2026-01-31', 'ST001');
      expect(mockSalesService.loadFilteredStoreCategorySalesData).toHaveBeenCalledWith('2026-01-01', '2026-01-31', 'ST001');
      expect(mockSalesService.loadStoreProductSalesData).toHaveBeenCalledWith(1, '2026-01-01', '2026-01-31', 'ST001');
    });

    it('should load the requested page on onPageChange', () => {
      component.currentFilters.set({
        startDate: '2026-01-01',
        endDate: '2026-01-15',
        storeId: 'ST002',
      });

      component.onPageChange(2);

      expect(mockSalesService.loadStoreProductSalesData).toHaveBeenCalledWith(
        2,
        expect.any(String),
        expect.any(String),
        'ST002'
      );
    });
  });

  describe('Report Export', () => {
    it('should export consolidated report', () => {
      component.exportConsolidatedReport();

      expect(mockReportService.export).toHaveBeenCalledWith(
        expect.objectContaining({
          reportTitle: 'SALES ANALYTICS REPORT',
          fileName: 'sales_report_all_stores',
          summary: expect.objectContaining({
            title: 'EXECUTIVE SUMMARY',
          }),
          sections: expect.arrayContaining([
            expect.objectContaining({
              title: 'STORE SALES BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'CATEGORY BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'PRODUCT BREAKDOWN'
            }),
          ])
        })
      );
    });
  });
});
