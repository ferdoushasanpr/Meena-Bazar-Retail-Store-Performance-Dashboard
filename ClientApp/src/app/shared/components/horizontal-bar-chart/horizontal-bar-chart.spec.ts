import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HorizontalBarChart } from './horizontal-bar-chart';

describe('HorizontalBarChart', () => {
  let component: HorizontalBarChart;
  let fixture: ComponentFixture<HorizontalBarChart>;

  const mockProductSalesResponse = {
    "data": [
      {
        "product_id": "P0026",
        "product_name": "Salmon Fillets 2 Pack",
        "total_Transactions": 789,
        "total_Sales": 11473.919922351837
      },
      {
        "product_id": "P0057",
        "product_name": "Laundry Detergent 30 Wash",
        "total_Transactions": 803,
        "total_Sales": 10458.5
      },
      {
        "product_id": "P0029",
        "product_name": "Cod Fillets 400g",
        "total_Transactions": 859,
        "total_Sales": 9990.000040531158
      },
      {
        "product_id": "P0024",
        "product_name": "Chicken Breast 650g",
        "total_Transactions": 811,
        "total_Sales": 9803.439858436584
      },
      {
        "product_id": "P0058",
        "product_name": "Toilet Roll 9 Pack",
        "total_Transactions": 809,
        "total_Sales": 8533.199858665466
      }
    ],
    "pageNumber": 1,
    "pageSize": 5,
    "totalRecords": 59,
    "totalPages": 12,
    "hasPreviousPage": false,
    "hasNextPage": true
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HorizontalBarChart],
    }).compileComponents();

    fixture = TestBed.createComponent(HorizontalBarChart);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('data', mockProductSalesResponse);
    fixture.componentRef.setInput('labelKey', 'product_name');
    fixture.componentRef.setInput('salesKey', 'total_Sales');

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('Template Rendering', () => {
    it('should display correct chart title', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.chart-title')?.textContent.trim()).toContain('Item Performance Breakdown');
    });

    it('should display store performance title', () => {
      fixture.componentRef.setInput('labelKey', 'store_name');
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.chart-title')?.textContent.trim()).toContain('Store Performance Breakdown');
    });

    it('should display brand performance title', () => {
      fixture.componentRef.setInput('labelKey', 'brand');
      fixture.detectChanges();

      const title = fixture.nativeElement.querySelector('.chart-title');
      expect(title.textContent.trim()).toBe(
        'Brand Performance Breakdown'
      );
    });

    it('should display correct chart subtitle', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.chart-subtitle')?.textContent.trim()).toContain('Ranked by gross sales volume');
    });

    it('should display all items', () => {
      const items = fixture.nativeElement.querySelectorAll('.store-item');

      expect(items.length).toBe(5);
    });

    it('should display correct product name', () => {
      const firstItem = fixture.nativeElement.querySelector('.store-name');

      expect(firstItem.textContent.trim()).toBe(
        'Salmon Fillets 2 Pack'
      );
    });

    it('should display transaction count', () => {
      const firstItem = fixture.nativeElement.querySelector('.metric-txns');

      expect(firstItem.textContent.trim()).toBe('789 txns');
    });

    it('should display pagination when multiple pages exist', () => {
      const pagination = fixture.nativeElement.querySelector(
        '.pagination-controls'
      );

      expect(pagination).not.toBeNull();
    });

    it('should hide pagination for a standard array', () => {
      fixture.componentRef.setInput(
        'data',
        mockProductSalesResponse.data
      );

      fixture.detectChanges();

      const pagination = fixture.nativeElement.querySelector(
        '.pagination-controls'
      );

      expect(pagination).toBeNull();
    });
  });

  describe('Data Handling', () => {
    it('should extract items from paginated response', () => {
      expect(component.items()).toEqual(mockProductSalesResponse.data);
    });

    it('should accept a standard array as input', () => {
      fixture.componentRef.setInput('data', mockProductSalesResponse.data);
      expect(component.items()).toEqual(mockProductSalesResponse.data);
    });

    it('should return an empty array when data is empty', () => {
      fixture.componentRef.setInput('data', { ...mockProductSalesResponse, data: [] });
      expect(component.items()).toEqual([]);
    });

    it('should return correct total count', () => {
      expect(component.totalCount()).toBe(5);
    });

    it('should return correct page number for array input', () => {
      fixture.componentRef.setInput('data', mockProductSalesResponse);
      expect(component.pageNumber()).toBe(1);
    });

    it('should return correct page size for array input', () => {
      fixture.componentRef.setInput('data', mockProductSalesResponse);
      expect(component.pageSize()).toBe(5);
    });

    it('should return correct total records for array input', () => {
      fixture.componentRef.setInput('data', mockProductSalesResponse);
      expect(component.totalRecords()).toBe(59);
    });

    it('should return correct total pages for array input', () => {
      fixture.componentRef.setInput('data', mockProductSalesResponse);
      expect(component.totalPages()).toBe(12);
    });
  });

  describe('Page Changing', () => {
    it('should emit pageChange when previous page button is clicked and has not previous page', () => {
      const pageChangeSpy = vi.spyOn(component.pageChange, 'emit');

      const buttonElements: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.pagination-btn');
      buttonElements[0].click();

      expect(pageChangeSpy).not.toHaveBeenCalled();
    });

    it('should emit pageChange when previous page button is clicked and has previous page', () => {
      fixture.componentRef.setInput('data', { ...mockProductSalesResponse, "pageNumber": 2, "hasPreviousPage": true, });
      fixture.detectChanges();
      const pageChangeSpy = vi.spyOn(component.pageChange, 'emit');

      const buttonElements: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.pagination-btn');
      buttonElements[0].click();

      expect(pageChangeSpy).toHaveBeenCalled();
    });

    it('should emit pageChange when next page button is clicked and has not next page', () => {
      fixture.componentRef.setInput('data', { ...mockProductSalesResponse, "pageNumber": 2, "hasNextPage": false, });
      fixture.detectChanges();
      const pageChangeSpy = vi.spyOn(component.pageChange, 'emit');

      const buttonElements: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.pagination-btn');
      buttonElements[1].click();

      expect(pageChangeSpy).not.toHaveBeenCalled();
    });

    it('should emit pageChange when next page button is clicked and has next page', () => {
      const pageChangeSpy = vi.spyOn(component.pageChange, 'emit');

      const buttonElements: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('.pagination-btn');
      buttonElements[1].click();

      expect(pageChangeSpy).toHaveBeenCalled();
    });
  });

  describe('Pagination Computations', () => {
    it('should calculate showing start correctly', () => {
      expect(component.showingStart()).toBe(1);

      fixture.componentRef.setInput('data', {
        ...mockProductSalesResponse,
        pageNumber: 2
      });

      expect(component.showingStart()).toBe(6);
    });

    it('should calculate showing end correctly', () => {
      expect(component.showingEnd()).toBe(5);

      fixture.componentRef.setInput('data', {
        ...mockProductSalesResponse,
        pageNumber: 6
      });

      expect(component.showingEnd()).toBe(30);
    });

    it('should identify previous page availability', () => {
      expect(component.hasPreviousPage()).toBe(false);

      fixture.componentRef.setInput('data', {
        ...mockProductSalesResponse,
        pageNumber: 2,
        hasPreviousPage: true
      });

      expect(component.hasPreviousPage()).toBe(true);
    });

    it('should identify next page availability', () => {
      expect(component.hasNextPage()).toBe(true);

      fixture.componentRef.setInput('data', {
        ...mockProductSalesResponse,
        pageNumber: 6,
        hasNextPage: false
      });

      expect(component.hasNextPage()).toBe(false);
    });

    it('should return zero showing start when no records exist', () => {
      fixture.componentRef.setInput('data', {
        ...mockProductSalesResponse,
        data: [],
        totalRecords: 0
      });

      expect(component.showingStart()).toBe(0);
    });
  });

  describe('Sales Calculations', () => {
    it('should calculate maximum sales correctly', () => {
      expect(component.maxSales).toBe(
        11473.919922351837
      );
    });

    it('should calculate average sales correctly', () => {
      const expected =
        mockProductSalesResponse.data.reduce(
          (sum, item) => sum + item.total_Sales,
          0
        ) / mockProductSalesResponse.data.length;

      expect(component.averageSales).toBeCloseTo(expected);
    });

    it('should return zero average when items are empty', () => {
      fixture.componentRef.setInput('data', []);
      expect(component.averageSales).toBe(0);
    });

    it('should return zero maximum sales when items are empty', () => {
      fixture.componentRef.setInput('data', []);
      expect(component.maxSales).toBe(0);
    });

    it('should format average sales to two decimal places', () => {
      expect(component.formattedAvgSales).toBe(
        component.averageSales.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      );
    });

    it('should calculate bar width percentage correctly', () => {
      expect(
        component.getBarWidthPercentage(component.maxSales)
      ).toBe(100);
    });

    it('should return zero width when maximum sales is zero', () => {
      fixture.componentRef.setInput('data', []);
      expect(component.getBarWidthPercentage(100)).toBe(0);
    });
  });

  describe('Ranking and Formatting', () => {
    it('should calculate global rank correctly on first page', () => {
      expect(component.getGlobalRank(0)).toBe(1);
      expect(component.getGlobalRank(9)).toBe(10);
    });

    it('should calculate global rank correctly on second page', () => {
      fixture.componentRef.setInput('data', {
        ...mockProductSalesResponse,
        pageNumber: 2
      });

      expect(component.getGlobalRank(0)).toBe(6);
    });

    it('should format rank with leading zero', () => {
      expect(component.formatRank(1)).toBe('01');
      expect(component.formatRank(9)).toBe('09');
      expect(component.formatRank(10)).toBe('10');
    });

    it('should format sales correctly', () => {
      expect(component.formatSales(1234.5)).toBe('1,234.50');
    });

    it('should return purple for first rank', () => {
      expect(component.getBarColorClass(0)).toBe('bar-purple');
    });

    it('should return cyan for second and third ranks', () => {
      expect(component.getBarColorClass(1)).toBe('bar-cyan');
      expect(component.getBarColorClass(2)).toBe('bar-cyan');
    });

    it('should return slate for remaining ranks', () => {
      expect(component.getBarColorClass(3)).toBe('bar-slate');
    });

    it('should return zero for invalid sales values', () => {
      expect(component.formatSales(undefined)).toBe('0.00');
      expect(component.formatSales(null)).toBe('0.00');
      expect(component.formatSales('invalid')).toBe('0.00');
    });
  });



});
