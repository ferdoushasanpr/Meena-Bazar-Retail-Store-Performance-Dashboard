import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Filter } from './filter';
import { SalesService } from '../../../services/sales-service';
import { signal } from '@angular/core';

describe('Filter', () => {
  let component: Filter;
  let fixture: ComponentFixture<Filter>;

  const mockSalesService = {
    storesArr: signal<any>([]),
    loadStoresData: vi.fn()
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Filter],
      providers: [
        { provide: SalesService, useValue: mockSalesService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Filter);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('isStoreFilter', true);
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize default filter values', () => {
    expect(component.selectedTimeRange()).toBe('All');
    expect(component.selectedStore()).toBe('All Stores');
    expect(component.customStartDate()).toBe('2025-12-30');
    expect(component.customEndDate()).toBe('2025-12-30');
  });

  it('should load stores on initialization', () => {
    expect(mockSalesService.loadStoresData).toHaveBeenCalled();
  });

  describe('Filtering Data with Date', () => {
    it('should emit a two-year date range when All is selected', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('All');

      expect(component.selectedTimeRange()).toBe('All');
      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2023-12-30',
        endDate: '2025-12-30',
        storeId: 'All Stores'
      });
    });

    it('should emit today date range when Today is selected', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Today');

      expect(component.selectedTimeRange()).toBe('Today');
      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2025-12-29',
        endDate: '2025-12-30',
        storeId: 'All Stores'
      });
    });

    it('should emit last 7 days date range', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Last 7 Days');

      expect(component.selectedTimeRange()).toBe('Last 7 Days');
      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2025-12-24',
        endDate: '2025-12-30',
        storeId: 'All Stores'
      });
    });

    it('should emit last 30 days date range', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Last 30 Days');

      expect(component.selectedTimeRange()).toBe('Last 30 Days');
      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2025-12-01',
        endDate: '2025-12-30',
        storeId: 'All Stores'
      });
    });

    it('should not emit filter when Select Range is selected', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Select Range');

      expect(component.selectedTimeRange()).toBe('Select Range');
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit custom dates when custom date range is selected', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Select Range');
      component.customStartDate.set('2025-12-01');
      component.customEndDate.set('2025-12-15');

      component.onCustomDateChange();

      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2025-12-01',
        endDate: '2025-12-15',
        storeId: 'All Stores'
      });
    });

    it('should not emit custom dates when Select Range is not selected', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.customStartDate.set('2025-12-01');
      component.customEndDate.set('2025-12-15');

      component.onCustomDateChange();

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('Filtering Data with Date and Store', () => {
    it('should update selected store when store changes', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.onStoreChange('1');
      expect(component.selectedStore()).toBe('1');

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          storeId: '1'
        })
      );
    });

    it('should emit selected store with Last 7 Days range', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Last 7 Days');
      component.onStoreChange('2');

      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2025-12-24',
        endDate: '2025-12-30',
        storeId: '2'
      });
    });

    it('should preserve custom dates when store changes', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Select Range');
      component.customStartDate.set('2025-12-05');
      component.customEndDate.set('2025-12-20');
      component.onStoreChange('2');

      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2025-12-05',
        endDate: '2025-12-20',
        storeId: '2'
      });
    });
  });

  describe('Reset Filtering', () => {
    it('should reset store and time range to default values', () => {
      component.setTimeRange('Last 30 Days');
      component.onStoreChange('2');

      component.onResetFilter();

      expect(component.selectedStore()).toBe('All Stores');
      expect(component.selectedTimeRange()).toBe('All');
    });

    it('should emit All filter after resetting filters', () => {
      const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

      component.setTimeRange('Today');
      component.onResetFilter();

      expect(emitSpy).toHaveBeenCalledWith({
        startDate: '2023-12-30',
        endDate: '2025-12-30',
        storeId: 'All Stores'
      });
    });
  });

  it('should render all time range buttons', () => {
    const buttons: HTMLButtonElement[] =
      Array.from(fixture.nativeElement.querySelectorAll('.pill-btn'));

    expect(buttons.length).toBe(5);
    expect(buttons.map(button => button.textContent?.trim()))
      .toEqual(component.timeRanges);
  });

  it('should display custom date inputs when Select Range is selected', () => {
    component.setTimeRange('Select Range');
    fixture.detectChanges();

    const dateInputs = fixture.nativeElement.querySelectorAll('.custom-date-range');
    expect(dateInputs).toBeTruthy();
  });

  it('should hide custom date inputs when All is selected', () => {
    component.setTimeRange('All');
    fixture.detectChanges();

    const dateInputs = fixture.nativeElement.querySelector('.custom-date-range');
    expect(dateInputs).toBeNull();
  });

  it('should display store filter when isStoreFilter is true', () => {
    fixture.componentRef.setInput('isStoreFilter', true);
    fixture.detectChanges();

    const storeFilter = fixture.nativeElement.querySelector('.store-filter');
    expect(storeFilter).not.toBeNull();
  });

  it('should hide store filter when isStoreFilter is false', () => {
    fixture.componentRef.setInput('isStoreFilter', false);
    fixture.detectChanges();

    const storeFilter = fixture.nativeElement.querySelector('.store-filter');
    expect(storeFilter).toBeNull();
  });

  it('should call onResetFilter when reset button is clicked', () => {
    const emitSpy = vi.spyOn(component.filterCriteria, 'emit');

    const resetButton: HTMLButtonElement = fixture.nativeElement.querySelector('.btn-text');
    resetButton.click();

    expect(emitSpy).toHaveBeenCalled();
  });
});
