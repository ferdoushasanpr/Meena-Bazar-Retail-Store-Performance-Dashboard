import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SalesBreakdown } from './sales-breakdown';
import { signal } from '@angular/core';
import { SalesService } from '../../services/sales-service';
import { ReportExporter } from '../../services/report-exporter';
import { ToastService } from '../../services/toast-service';

describe('SalesBreakdown', () => {
  let component: SalesBreakdown;
  let fixture: ComponentFixture<SalesBreakdown>;

  const mockSalesService = {
    // Loading States
    entityCountLoading: signal(false),
    salesCategoryLoading: signal(false),
    storesSalesLoading: signal(false),
    productSalesLoading: signal(false),
    storeCategorySalesLoading: signal(false),

    // Error States
    entityCountError: signal<string | null>(null),
    salesCategoryError: signal<string | null>(null),
    storesSalesError: signal<string | null>(null),
    productSalesError: signal<string | null>(null),
    storeCategorySalesError: signal<string | null>(null),

    // Data Signals
    entityCountData: signal({
      numberOfCategory: 0,
      numberOfProduct: 0
    }),
    salesCategoryData: signal([]),
    storesSalesData: signal([]),
    productSalesData: signal([]),
    storeCategorySalesData: signal([]),

    // Service Methods
    loadStoresData: vi.fn(),
    loadEntityCountData: vi.fn(),
    loadSalesCategoryData: vi.fn(),
    loadStoresSalesData: vi.fn(),
    loadProductSalesData: vi.fn(),
    loadStoreCategorySalesData: vi.fn()
  };

  const mockReportService = {
    export: vi.fn()
  }

  const mockToastService = {
    showSuccess: vi.fn()
  }

  beforeEach(async () => {
    vi.clearAllMocks();

    mockSalesService.entityCountLoading.set(false),
      mockSalesService.salesCategoryLoading.set(false),
      mockSalesService.storesSalesLoading.set(false),
      mockSalesService.productSalesLoading.set(false),
      mockSalesService.storeCategorySalesLoading.set(false),

      // Error States
      mockSalesService.entityCountError.set(null),
      mockSalesService.salesCategoryError.set(null),
      mockSalesService.storesSalesError.set(null),
      mockSalesService.productSalesError.set(null),
      mockSalesService.storeCategorySalesError.set(null),

      // Data Signals
      mockSalesService.entityCountData.set({
        numberOfCategory: 0,
        numberOfProduct: 0
      }),
      mockSalesService.salesCategoryData.set([]),
      mockSalesService.storesSalesData.set([]),
      mockSalesService.productSalesData.set([]),
      mockSalesService.storeCategorySalesData.set([]),

      await TestBed.configureTestingModule({
        imports: [SalesBreakdown],
        providers: [
          { provide: SalesService, useValue: mockSalesService },
          { provide: ReportExporter, useValue: mockReportService },
          { provide: ToastService, useValue: mockToastService }
        ]
      }).compileComponents();

    fixture = TestBed.createComponent(SalesBreakdown);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize loading states as false', () => {
      expect(component.entityCountLoading()).toBe(false);
      expect(component.salesCategoryLoading()).toBe(false);
      expect(component.storeSalesLoading()).toBe(false);
      expect(component.productSalesLoading()).toBe(false);
      expect(component.storeCategorySalesLoading()).toBe(false);
    });

    it('should initialize error states as null', () => {
      expect(component.entityCountError()).toBeNull();
      expect(component.salesCategoryError()).toBeNull();
      expect(component.storesSalesError()).toBeNull();
      expect(component.productSalesError()).toBeNull();
      expect(component.storeCategorySalesError()).toBeNull();
    });

    it('should initialize sales data as empty arrays', () => {
      expect(component.salesCategoryData()).toEqual([]);
      expect(component.storesSalesData()).toEqual([]);
      expect(component.productSalesData()).toEqual([]);
      expect(component.storeCategorySalesData()).toEqual([]);
    });
  });

  describe('Template Rendering', () => {
    it('should display the page title', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.textContent).toContain('Sales Breakdown');
    });

    it('should display the page subtitle', () => {
      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.textContent).toContain('Benchmark, rank, and analyze revenue, customer volume, and efficiency across all product, categories and stores.');
    });
  });

  describe('Computed Metric Cards', () => {
    it('should compute total product card correctly', () => {
      mockSalesService.entityCountData.set({
        numberOfProduct: 500,
        numberOfCategory: 20
      });

      expect(component.totalProductCard()).toEqual({
        title: 'TOTAL PRODUCTS',
        icon: 'fa-solid fa-box-open',
        value: 500,
        visualIcon: 'fa-solid fa-tags comparison-icon'
      });
    });

    it('should compute total category card correctly', () => {
      mockSalesService.entityCountData.set({
        numberOfProduct: 500,
        numberOfCategory: 20
      });

      expect(component.totalCategoryCard()).toEqual({
        title: 'TOTAL CATEGORIES',
        icon: 'fa-solid fa-shapes',
        value: 20,
        visualIcon: 'fa-solid fa-chart-column comparison-icon'
      });
    });
  });

  describe('Loading States', () => {
    it('should display loading component when metrics are loading', () => {
      mockSalesService.entityCountLoading.set(true);
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('app-loading')).toBeTruthy();
    });

    it('should display loading component when charts are loading', () => {
      mockSalesService.salesCategoryLoading.set(true);
      fixture.detectChanges();

      const loadingElements = fixture.nativeElement.querySelectorAll('app-loading');
      expect(loadingElements.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should display error component when an API error occurs', () => {
      mockSalesService.salesCategoryError.set("Failed to load sales KPI");
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector("app-error-display")).toBeTruthy();
    });

    it('should hide dashboard content when an error occurs', () => {
      mockSalesService.salesCategoryError.set("Failed to load sales KPI");
      fixture.detectChanges();

      const elements: HTMLElement = fixture.nativeElement;
      expect(elements.querySelector('.metrics-grid')).toBeNull();
    });

    it('should not load sales data when startDate or endDate is missing', async () => {
      component.loadCurrentFilter({ startDate: '2026-01-01', endDate: '', storeId: 'ST001' });
      await fixture.whenStable();

      expect(mockSalesService.loadSalesCategoryData).not.toHaveBeenCalledWith('2026-01-01', '');
    });
  });

  describe('Data Loading', () => {
    it('should display metric cards after loading completes', () => {
      mockSalesService.entityCountLoading.set(false);
      fixture.detectChanges();

      const metricCards = fixture.nativeElement.querySelectorAll('app-metric-card');
      expect(metricCards.length).toBe(2);
    });

    it('should load all sales data', async () => {
      component.loadCurrentFilter({
        startDate: '2026-01-01',
        endDate: '2026-01-31',
        storeId: 'All Stores',
      });

      fixture.detectChanges();

      expect(mockSalesService.loadEntityCountData).toHaveBeenCalled();
      expect(mockSalesService.loadSalesCategoryData).toHaveBeenCalledWith('2026-01-01', '2026-01-31');
      expect(mockSalesService.loadStoresSalesData).toHaveBeenCalledWith('2026-01-01', '2026-01-31');
      expect(mockSalesService.loadProductSalesData).toHaveBeenCalledWith(1, '2026-01-01', '2026-01-31');
      expect(mockSalesService.loadStoreCategorySalesData).toHaveBeenCalledWith(1, undefined, '2026-01-01', '2026-01-31');
    });

    it('should load the requested page on onHorizontalBarChartPageChange', () => {
      component.currentFilters.set({
        startDate: '2026-01-01',
        endDate: '2026-01-15',
        storeId: 'All Stores',
      });

      component.onHorizontalBarChartPageChange(2);

      expect(mockSalesService.loadProductSalesData).toHaveBeenCalledWith(
        2,
        expect.any(String),
        expect.any(String)
      );
    });

    it('should load the requested page on onTableChartPageChange', () => {
      component.currentFilters.set({
        startDate: '2026-01-01',
        endDate: '2026-01-15',
        storeId: 'All Stores',
      });

      component.onTableChartPageChange(2);

      expect(mockSalesService.loadStoreCategorySalesData).toHaveBeenCalledWith(
        2,
        undefined,
        expect.any(String),
        expect.any(String)
      );
    });
  });

  describe('Report Export', () => {
    it('should export consolidated report', () => {
      component.exportConsolidatedReport();

      expect(mockReportService.export).toHaveBeenCalledWith(
        expect.objectContaining({
          reportTitle: 'SALES BREAKDOWN REPORT',
          fileName: 'sales_breakdown',
          filters: expect.objectContaining({
            'Time Range': '2023-12-30 to 2025-12-30'
          }),
          sections: expect.arrayContaining([
            expect.objectContaining({
              title: 'CATEGORY PERFORMANCE BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'STORE SALES BREAKDOWN'
            }),
            expect.objectContaining({
              title: 'PRODUCT SALES BREAKDOWN'
            }),
          ])
        })
      );
    });
  });
});
