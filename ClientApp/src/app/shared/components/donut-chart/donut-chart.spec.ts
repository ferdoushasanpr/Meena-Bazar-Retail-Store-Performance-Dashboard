import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DonutChart } from './donut-chart';
import { SalesCategoryData, StoreCategorySalesData, StoreSalesData } from '../../../core/models/sales';

describe('DonutChart', () => {
  let component: DonutChart;
  let fixture: ComponentFixture<DonutChart>;

  const mockSalesCategoryData: SalesCategoryData[] = [
    {
      category: 'Electronics',
      total_Sales: 5000,
      total_Transactions: 50
    },
    {
      category: 'Clothing',
      total_Sales: 3000,
      total_Transactions: 30
    }
  ];

  const mockStoreCategorySalesData: StoreCategorySalesData[] = [
    {
      store_id: '1',
      store_name: 'Shimanto',
      category: 'Electronics',
      totalSales: 7000,
      unitsSold: 36,
      numberOfTransactions: 70
    },
    {
      store_id: '2',
      store_name: 'Dhanmondi',
      category: 'Clothing',
      totalSales: 4000,
      unitsSold: 15,
      numberOfTransactions: 40
    }
  ];

  const mockStoreSalesData: StoreSalesData[] = [
    {
      store_id: '1',
      store_name: 'Dhaka Store',
      total_Sales: 10000,
      total_Transactions: 100
    },
    {
      store_id: '2',
      store_name: 'Chittagong Store',
      total_Sales: 8000,
      total_Transactions: 80
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonutChart],
    }).compileComponents();

    fixture = TestBed.createComponent(DonutChart);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('data', mockSalesCategoryData);
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have the correct chart colors', () => {
    expect(component.chartColors.length).toBe(7);
    expect(component.chartColors).toEqual([
      '#38bdf8',
      '#6366f1',
      '#14b8a6',
      '#a855f7',
      '#f97316',
      '#f43f5e',
      '#eab308'
    ]);
  });

  describe('ChartData', () => {
    it('should transform SalesCategoryData correctly', () => {
      fixture.componentRef.setInput('data', mockSalesCategoryData);
      fixture.detectChanges();

      expect(component.chartData()).toEqual([
        {
          label: 'Electronics',
          totalSales: 5000,
          transactions: 50,
          unitsSold: 0
        },
        {
          label: 'Clothing',
          totalSales: 3000,
          transactions: 30,
          unitsSold: 0
        }
      ]);
    });

    it('should transform StoreCategorySalesData correctly', () => {
      fixture.componentRef.setInput('data', mockStoreCategorySalesData);
      fixture.detectChanges();

      expect(component.chartData()).toEqual([
        {
          label: 'Electronics',
          totalSales: 7000,
          transactions: 70,
          unitsSold: 36
        },
        {
          label: 'Clothing',
          totalSales: 4000,
          transactions: 40,
          unitsSold: 15
        }
      ]);
    });

    it('should transform StoreSalesData correctly', () => {
      fixture.componentRef.setInput('data', mockStoreSalesData);
      fixture.detectChanges();

      expect(component.chartData()).toEqual([
        {
          label: 'Dhaka Store',
          totalSales: 10000,
          transactions: 100,
          unitsSold: 0
        },
        {
          label: 'Chittagong Store',
          totalSales: 8000,
          transactions: 80,
          unitsSold: 0
        }
      ]);
    });

    it('should return an empty array when data is empty', () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();

      expect(component.chartData()).toEqual([]);
    });
  });

  describe('totalSales', () => {
    it('should calculate total sales correctly', () => {
      fixture.componentRef.setInput('data', mockSalesCategoryData);
      fixture.detectChanges();

      expect(component.totalSales()).toBe(8000);
    });

    it('should return zero when data is empty', () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();

      expect(component.totalSales()).toBe(0);
    });
  });

  describe('getPercentage', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', mockSalesCategoryData);
      fixture.detectChanges();
    });

    it('should calculate percentage correctly', () => {
      expect(component.getPercentage(5000)).toBe(62.5);
    });

    it('should calculate percentage for smaller values', () => {
      expect(component.getPercentage(3000)).toBe(37.5);
    });

    it('should return zero when total sales is zero', () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();

      expect(component.getPercentage(100)).toBe(0);
    });

    it('should return zero for zero sales', () => {
      expect(component.getPercentage(0)).toBe(0);
    });

    it('should round percentage to one decimal place', () => {
      fixture.componentRef.setInput('data', [
        {
          category: 'Electronics',
          totalSales: 1000,
          numberOfTransactions: 10,
          unitsSold: 20
        },
        {
          category: 'Clothing',
          totalSales: 2000,
          numberOfTransactions: 20,
          unitsSold: 30
        },
        {
          category: 'Food',
          totalSales: 3000,
          numberOfTransactions: 30,
          unitsSold: 40
        }
      ]);
      fixture.detectChanges();

      expect(component.getPercentage(1000)).toBe(16.7);
    });
  });

  describe('Template', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', mockSalesCategoryData);
      fixture.detectChanges();
    });

    it('should display the chart title', () => {
      const title = fixture.nativeElement.querySelector(
        '.chart-title'
      );

      expect(title.textContent).toContain('Sales Overview');
    });

    it('should display the chart subtitle', () => {
      const subtitle = fixture.nativeElement.querySelector(
        '.chart-subtitle'
      );

      expect(subtitle.textContent).toContain(
        'Revenue contribution breakdown'
      );
    });

    it('should display total sales', () => {
      const total = fixture.nativeElement.querySelector(
        '.center-value'
      );

      expect(total.textContent.trim()).toBe('$8.00k');
    });

    it('should display category names', () => {
      const categories = fixture.nativeElement.querySelectorAll(
        '.cat-name'
      );

      expect(categories.length).toBe(2);
      expect(categories[0].textContent.trim()).toBe('Electronics');
      expect(categories[1].textContent.trim()).toBe('Clothing');
    });

    it('should display category revenue', () => {
      const amounts = fixture.nativeElement.querySelectorAll(
        '.cat-amount'
      );

      expect(amounts[0].textContent).toContain('$5000.00');
      expect(amounts[1].textContent).toContain('$3000.00');
    });

    it('should display transaction counts', () => {
      const transactions = fixture.nativeElement.querySelectorAll(
        '.cat-transactions'
      );

      expect(transactions[0].textContent).toContain('50');
      expect(transactions[1].textContent).toContain('30');
    });

    it('should display category percentages', () => {
      const percentages = fixture.nativeElement.querySelectorAll(
        '.cat-percent'
      );

      expect(percentages[0].textContent).toContain('62.5%');
      expect(percentages[1].textContent).toContain('37.5%');
    });

    it('should render the canvas element', () => {
      const canvas = fixture.nativeElement.querySelector(
        'canvas'
      );

      expect(canvas).toBeTruthy();
    });

    it('should render category progress bars', () => {
      const progressBars = fixture.nativeElement.querySelectorAll(
        '.cat-progress-fill'
      );

      expect(progressBars.length).toBe(2);
    });
  });
});
