import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerticalBarChart } from './vertical-bar-chart';

describe('VerticalBarChart', () => {
  let component: VerticalBarChart;
  let fixture: ComponentFixture<VerticalBarChart>;

  const mockSalesCategoryData = [
    {
      category: 'Bakery',
      total_Transactions: 80,
      total_Sales: 1780
    },
    {
      category: 'Frozen',
      total_Transactions: 60,
      total_Sales: 1650
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerticalBarChart],
    }).compileComponents();

    fixture = TestBed.createComponent(VerticalBarChart);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('title', "Category Sales Breakdown");
    fixture.componentRef.setInput('subtitle', "Sales revenue breakdown by category");
    fixture.componentRef.setInput('data', mockSalesCategoryData);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display correct title', () => {
    const titleElement: HTMLElement = fixture.nativeElement.querySelector('.chart-title');

    expect(component.title()).toBe("Category Sales Breakdown");
    expect(titleElement.textContent.trim()).toContain("Category Sales Breakdown");
  });

  it('should display correct subtitle', () => {
    const titleElement: HTMLElement = fixture.nativeElement.querySelector('.chart-subtitle');

    expect(component.subtitle()).toBe("Sales revenue breakdown by category");
    expect(titleElement.textContent.trim()).toContain("Sales revenue breakdown by category");
  });

  it('should update the title when the input changes', () => {
    fixture.componentRef.setInput('title', 'Updated Category Report');
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('.chart-title');
    expect(title.textContent.trim()).toBe('Updated Category Report');
  });

  it('should update the subtitle when the input changes', () => {
    fixture.componentRef.setInput('subtitle', 'Updated Sales Report');
    fixture.detectChanges();

    const subtitle = fixture.nativeElement.querySelector('.chart-subtitle');
    expect(subtitle.textContent.trim()).toBe('Updated Sales Report');
  });

  it('should display correct data', () => {
    expect(component.data()).toEqual([
      {
        category: 'Bakery',
        total_Transactions: 80,
        total_Sales: 1780
      },
      {
        category: 'Frozen',
        total_Transactions: 60,
        total_Sales: 1650
      },
    ]);
  });


  describe('Data Calculation', () => {
    it('should calculate maximum sales', () => {
      expect(component.maxSales()).toBeCloseTo(2047, 2);
    });

    it('should return 100 when data is empty', () => {
      fixture.componentRef.setInput('data', []);
      expect(component.maxSales()).toBe(100);
    });

    it('should return 100 when all sales are zero', () => {
      fixture.componentRef.setInput('data', [
        {
          category: 'Bakery',
          total_Transactions: 10,
          total_Sales: 0
        }
      ]);

      expect(component.maxSales()).toBe(100);
    });

    it('should calculate maximum sales for a single category', () => {
      fixture.componentRef.setInput('data', [
        {
          category: 'Bakery',
          total_Transactions: 10,
          total_Sales: 500
        }
      ]);

      expect(component.maxSales()).toBe(575);
    });

    it('should recalculate maximum sales when data changes', () => {
      fixture.componentRef.setInput('data', [
        {
          category: 'Bakery',
          total_Transactions: 10,
          total_Sales: 1000
        }
      ]);

      expect(component.maxSales()).toBe(1150);
    });

    it('should calculate correct bar height percentage', () => {
      const result = component.getBarHeightPercentage(1780);

      expect(result).toBeCloseTo(86.9565, 3);
    });

    it('should calculate correct percentage for another category', () => {
      const result = component.getBarHeightPercentage(1650);

      expect(result).toBeCloseTo(80.6058, 3);
    });

    it('should return zero for zero sales', () => {
      expect(component.getBarHeightPercentage(0)).toBe(0);
    });

    it('should return zero for negative sales', () => {
      expect(component.getBarHeightPercentage(-100)).toBe(0);
    });

    it('should not exceed 100 percent', () => {
      expect(component.getBarHeightPercentage(3000)).toBe(100);
    });
  });

  describe('Chart rendering', () => {
    it('should render the correct number of bars', () => {
      const bars = fixture.nativeElement.querySelectorAll('.bar');

      expect(bars.length).toBe(2);
    });

    it('should render the correct number of category labels', () => {
      const labels = fixture.nativeElement.querySelectorAll('.x-label');

      expect(labels.length).toBe(2);
    });

    it('should render five Y-axis labels', () => {
      const ticks = fixture.nativeElement.querySelectorAll('.y-tick');

      expect(ticks.length).toBe(5);
    });

    it('should render five grid lines', () => {
      const lines = fixture.nativeElement.querySelectorAll('.grid-line');

      expect(lines.length).toBe(5);
    });

    it('should display correct bar heights', () => {
      const bars: NodeListOf<HTMLElement> =
        fixture.nativeElement.querySelectorAll('.bar');

      const firstBarHeight = parseFloat(bars[0].style.height);
      const secondBarHeight = parseFloat(bars[1].style.height);

      expect(firstBarHeight).toBeCloseTo(86.9565, 3);
      expect(secondBarHeight).toBeCloseTo(80.6058, 3);
    });

    it('should display correct category labels', () => {
      const labels: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.x-label');

      expect(Array.from(labels).map((item: HTMLElement) => item.textContent.trim())).toEqual(['Bakery', 'Frozen']);
    });
  });


  describe('Dynamic input changes', () => {
    it('should display chart when data is available', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.chart-container .chart-body')).toBeTruthy();
      expect(element.querySelector('.chart-container .empty-chart')).toBeNull();
    });

    it('should not display chart when data is empty', () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.chart-container .chart-body')).toBeNull();
      expect(element.querySelector('.chart-container .empty-chart')).toBeTruthy();
    });

    it('should display correct categories', () => {
      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.tooltip .tooltip-title');
      expect(Array.from(elements).map(item => item.textContent.trim())).toEqual([
        'Bakery',
        'Frozen'
      ]);
    });

    it('should display correct sales data', () => {
      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.tooltip .tooltip-sales');
      expect(Array.from(elements).map(item => item.textContent.trim())).toEqual([
        'Sales: 1780',
        'Sales: 1650'
      ]);
    });

    it('should display correct transactions data', () => {
      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.tooltip .tooltip-detail');
      expect(Array.from(elements).map(item => item.textContent.trim())).toEqual([
        'Transactions: 80',
        'Transactions: 60'
      ]);
    });

    it('should update bars when data changes', () => {
      fixture.componentRef.setInput('data', [
        {
          category: 'Electronics',
          total_Transactions: 100,
          total_Sales: 5000
        }
      ]);

      fixture.detectChanges();

      const bars = fixture.nativeElement.querySelectorAll('.bar-group');

      expect(bars.length).toBe(1);
      expect(component.maxSales()).toBe(5750);
    });
  });

  describe('yAxisTicks', () => {
    it('should generate five Y-axis ticks', () => {
      expect(component.yAxisTicks().length).toBe(5);
    });

    it('should calculate correct Y-axis tick values', () => {
      const ticks = component.yAxisTicks();

      expect(ticks).toHaveLength(5);
      expect(ticks[0]).toBeCloseTo(2047, 2);
      expect(ticks[1]).toBeCloseTo(1535.25, 2);
      expect(ticks[2]).toBeCloseTo(1023.5, 2);
      expect(ticks[3]).toBeCloseTo(511.75, 2);
      expect(ticks[4]).toBe(0);
    });

    it('should return default ticks when data is empty', () => {
      fixture.componentRef.setInput('data', []);

      expect(component.yAxisTicks()).toEqual([
        100,
        75,
        50,
        25,
        0
      ]);
    });
  });

});
