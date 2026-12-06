import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrendChart } from './trend-chart';

describe('TrendChart', () => {
  let component: TrendChart;
  let fixture: ComponentFixture<TrendChart>;

  const mockDailySalesData = [
    {
      salesDate: "2025-01-01T00:00:00",
      totalSales: 820.8400020599365,
      numberOfTransactions: 29,
      averageBasketValue: 28.30482765723919
    },
    {
      salesDate: "2025-01-02T00:00:00",
      totalSales: 726.9599974155426,
      numberOfTransactions: 25,
      averageBasketValue: 29.078399896621704
    },
    {
      salesDate: "2025-01-03T00:00:00",
      totalSales: 810.0000064373016,
      numberOfTransactions: 32,
      averageBasketValue: 25.312500201165676
    }
  ];

  const mockMonthlySalesData = [
    {
      year: 2025,
      month: "January",
      total_Sales: 838,
      total_Revenue: 21112.670000255108
    },
    {
      year: 2025,
      month: "February",
      total_Sales: 755,
      total_Revenue: 19241.820045769215
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrendChart],
    }).compileComponents();

    fixture = TestBed.createComponent(TrendChart);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('dailyData', mockDailySalesData);
    fixture.componentRef.setInput('monthlyData', mockMonthlySalesData);
    fixture.componentRef.setInput('showControls', true);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display correct chart title', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.chart-title')?.textContent.trim()).toContain('Sales Performance Trend');
  });

  it('should display correct chart subtitle', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.chart-subtitle')?.textContent.trim()).toContain('Daily sales revenue over time');
  });

  describe('View Modes', () => {
    it('should display default view mode', () => {
      expect(component.selectedViewMode()).toBe('Daily');
    });

    it('should display updated view mode', () => {
      component.setViewMode('Monthly');
      fixture.detectChanges();

      expect(component.selectedViewMode()).toBe('Monthly');
    });

    it('should switch to Weekly mode when Weekly button is clicked', () => {
      fixture.componentRef.setInput('showControls', true);
      fixture.detectChanges();

      const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.toggle-btn');
      elements[1].click();

      expect(component.selectedViewMode()).toBe('Weekly');
    });

    it('should display updated chart subtitle', () => {
      component.setViewMode('Monthly');
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.chart-subtitle')?.textContent.trim()).toContain('Monthly sales revenue over time');
    });
  });

  describe('Template', () => {
    it('should display control buttons', () => {
      const buttons: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.toggle-btn');
      expect(buttons.length).toBe(4);
    });

    it('should not display control buttons', () => {
      fixture.componentRef.setInput('showControls', false);
      fixture.detectChanges();

      const buttons: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.toggle-btn');
      expect(buttons.length).toBe(0);
    });
  });

  describe('Chart Footer', () => {
    it('should display correct chart footer info', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.legend-info')?.textContent.trim()).toContain('3 days of sales data');
    });

    it('should display updated correct chart footer info', () => {
      component.setViewMode('Monthly');
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.legend-info')?.textContent.trim()).toContain('2 months of sales data');
    });
  });
});
