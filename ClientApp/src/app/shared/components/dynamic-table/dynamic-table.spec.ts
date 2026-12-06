import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DynamicTable } from './dynamic-table';

describe('DynamicTable', () => {
  let component: DynamicTable;
  let fixture: ComponentFixture<DynamicTable>;

  const mockCustomer = [
    {
      "customer_id": "CUST00800",
      "first_name": "Mia",
      "last_name": "Davies",
      "email": "mia.davies800@examplemail.com",
      "city": "Manchester",
      "signup_date": "2021-06-14T00:00:00",
      "loyalty_tier": "Bronze",
      "customer_segment": "Family shopper"
    },
    {
      "customer_id": "CUST00799",
      "first_name": "Aisha",
      "last_name": "Davies",
      "email": "aisha.davies799@examplemail.com",
      "city": "Preston",
      "signup_date": "2025-05-24T00:00:00",
      "loyalty_tier": "Platinum",
      "customer_segment": "Family shopper"
    },
    {
      "customer_id": "CUST00798",
      "first_name": "Owen",
      "last_name": "Brown",
      "email": "owen.brown798@examplemail.com",
      "city": "Liverpool",
      "signup_date": "2023-09-22T00:00:00",
      "loyalty_tier": "Bronze",
      "customer_segment": "Health-focused"
    },
    {
      "customer_id": "CUST00797",
      "first_name": "Tara",
      "last_name": "Khan",
      "email": "tara.khan797@examplemail.com",
      "city": "Preston",
      "signup_date": "2024-06-01T00:00:00",
      "loyalty_tier": "Gold",
      "customer_segment": "Convenience shopper"
    },
    {
      "customer_id": "CUST00796",
      "first_name": "Liam",
      "last_name": "Brown",
      "email": "liam.brown796@examplemail.com",
      "city": "Newcastle",
      "signup_date": "2021-09-10T00:00:00",
      "loyalty_tier": "Bronze",
      "customer_segment": "Student"
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicTable],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicTable);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('title', 'Customers');
    fixture.componentRef.setInput('subtitle', 'Overview of customer profiles, demographics, and purchasing behavior.');
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('data', mockCustomer);
    fixture.componentRef.setInput('canUpdate', false);
    fixture.componentRef.setInput('canDelete', false);
    fixture.componentRef.setInput('canSearch', false);
    fixture.componentRef.setInput('pageNumber', 1);
    fixture.componentRef.setInput('pageSize', 5);
    fixture.componentRef.setInput('totalRecords', 800);
    fixture.componentRef.setInput('totalPages', 160);
    fixture.componentRef.setInput('hasPreviousPage', false);
    fixture.componentRef.setInput('hasNextPage', true);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });


  describe('Loading and Empty States', () => {
    it('should display loading overlay', () => {
      fixture.componentRef.setInput('loading', true);
      fixture.detectChanges();

      expect(fixture.nativeElement
        .querySelector('.table-loading-overlay')).toBeTruthy();
    });

    it('should hide loading overlay', () => {
      fixture.componentRef.setInput('loading', false);
      fixture.detectChanges();

      expect(fixture.nativeElement
        .querySelector('.table-loading-overlay')).toBeNull();
    });

    it('should display empty state when data is empty', () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();

      expect(fixture.nativeElement
        .querySelector('.empty-state')?.textContent)
        .toContain('No data records available.');
    });

    it('should render the correct number of rows', () => {
      const rows = fixture.nativeElement
        .querySelectorAll('tbody tr');

      expect(rows.length).toBe(5);
    });
  });


  describe('Template Rendering', () => {
    it('should display correct title', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.table-title')?.textContent.trim()).toContain('Customers');
    });

    it('should display correct subtitle', () => {
      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.table-subtitle')?.textContent.trim()).toContain('Overview of customer profiles, demographics, and purchasing behavior.');
    });

    it('should display search box', () => {
      fixture.componentRef.setInput('canSearch', true);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.table-search-container')).toBeTruthy();
    });

    it('should not display search box', () => {
      fixture.componentRef.setInput('canSearch', false);
      fixture.detectChanges();

      const element: HTMLElement = fixture.nativeElement;
      expect(element.querySelector('.table-search-container')).toBeNull();
    });

    it('should display update button', () => {
      fixture.componentRef.setInput('canUpdate', true);
      fixture.detectChanges();

      const columnElements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.action-header');
      const buttonElements: HTMLElement = fixture.nativeElement.querySelector('.edit-btn');

      expect(columnElements[0]).toBeTruthy();
      expect(buttonElements).toBeTruthy();
    });

    it('should not display update button', () => {
      fixture.componentRef.setInput('canUpdate', false);
      fixture.detectChanges();

      const columnElements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.action-header');
      const buttonElement: HTMLElement = fixture.nativeElement.querySelector('.edit-btn');

      expect(columnElements.length).toBe(0);
      expect(buttonElement).toBeNull();
    });

    it('should display delete button', () => {
      fixture.componentRef.setInput('canDelete', true);
      fixture.detectChanges();

      const columnElements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.action-header');
      const buttonElement: HTMLElement = fixture.nativeElement.querySelector('.delete-btn');

      expect(columnElements[0]).toBeTruthy();
      expect(buttonElement).toBeTruthy();
    });

    it('should not display delete button', () => {
      fixture.componentRef.setInput('canDelete', false);
      fixture.detectChanges();

      const columnElements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.action-header');
      const buttonElement: HTMLElement = fixture.nativeElement.querySelector('.delete-btn');

      expect(columnElements.length).toBe(0);
      expect(buttonElement).toBeNull();
    });
  });

  describe('Dynamic Columns', () => {
    it('should generate columns from data keys', () => {
      expect(component.columns().length).toBe(8);
    });

    it('should format column headers correctly', () => {
      const customerIdColumn = component.columns()
        .find(col => col.key === 'customer_id');

      expect(customerIdColumn?.header).toBe('Customer Id');
    });

    it('should return empty columns when data is empty', () => {
      fixture.componentRef.setInput('data', []);
      fixture.detectChanges();

      expect(component.columns()).toEqual([]);
    });

    it('should detect numeric columns correctly', () => {
      fixture.componentRef.setInput('data', [
        { quantity: 10 }
      ]);

      expect(component.columns()[0].type).toBe('number');
      expect(component.columns()[0].align).toBe('right');
    });

    it('should detect currency columns correctly', () => {
      fixture.componentRef.setInput('data', [
        { total_amount: 150.5 }
      ]);

      expect(component.columns()[0].type).toBe('currency');
    });

    it('should detect text columns correctly', () => {
      fixture.componentRef.setInput('data', [
        { city: 'Manchester' }
      ]);

      expect(component.columns()[0].type).toBe('text');
    });
  });


  describe('Sorting', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('data', [
        { name: 'Charlie', age: 30 },
        { name: 'Alice', age: 20 },
        { name: 'Bob', age: 25 }
      ]);
      fixture.detectChanges();
    });

    it('should sort ascending', () => {
      component.toggleSort('age');

      expect(component.sortedData().map(x => x.age)).toEqual([20, 25, 30]);
    });

    it('should sort descending', () => {
      component.toggleSort('age');
      component.toggleSort('age');

      expect(component.sortedData().map(x => x.age)).toEqual([30, 25, 20]);
    });

    it('should reset sorting after third click', () => {
      component.toggleSort('age');
      component.toggleSort('age');
      component.toggleSort('age');

      expect(component.sortColumn()).toBeNull();
      expect(component.sortedData().map(x => x.name)).toEqual(['Charlie', 'Alice', 'Bob']);
    });

    it('should not mutate original data', () => {
      const originalData = component.data();

      component.toggleSort('age');
      expect(component.data()).toEqual(originalData);
    });
  });


  describe('Cell Formatting', () => {
    it('should return dash for null values', () => {
      expect(component.formatCell(null, 'text')).toBe('-');
    });

    it('should return dash for undefined values', () => {
      expect(component.formatCell(undefined, 'text')).toBe('-');
    });

    it('should format currency correctly', () => {
      expect(component.formatCell(150, 'currency')).toBe('$150.00');
    });

    it('should format currency with decimal values', () => {
      expect(component.formatCell(1500.5, 'currency')).toBe('$1,500.50');
    });

    it('should format numbers correctly', () => {
      expect(component.formatCell(1500, 'number')).toBe('1,500');
    });

    it('should format zero correctly', () => {
      expect(component.formatCell(0, 'number')).toBe('0');
    });

    it('should format text correctly', () => {
      expect(component.formatCell('Manchester', 'text')).toBe('Manchester');
    });
  });


  describe('Search', () => {
    it('should update search query and emit search term', () => {
      const emitSpy = vi.spyOn(component.searchTerm, 'emit');

      fixture.componentRef.setInput('canSearch', true);
      fixture.detectChanges();

      const input: HTMLInputElement = fixture.nativeElement.querySelector('.table-search-input');
      input.value = 'Manchester';
      input.dispatchEvent(new Event('input'));

      expect(component.searchQuery()).toBe('Manchester');
      expect(emitSpy).toHaveBeenCalledWith('Manchester');
    });

    it('should emit empty search term when cleared', () => {
      const emitSpy = vi.spyOn(component.searchTerm, 'emit');

      component.searchQuery.set('Manchester');

      const event = {
        target: { value: '' }
      } as unknown as Event;

      component.onSearchChange(event);

      expect(component.searchQuery()).toBe('');
      expect(emitSpy).toHaveBeenCalledWith('');
    });
  });


  describe('Row Actions', () => {
    it('should emit selected row when update is clicked', () => {
      fixture.componentRef.setInput('canUpdate', true);
      fixture.detectChanges();

      const emitSpy = vi.spyOn(component.updateRow, 'emit');

      const button = fixture.nativeElement
        .querySelector('.edit-btn') as HTMLButtonElement;
      button.click();

      expect(emitSpy).toHaveBeenCalledWith(mockCustomer[0]);
    });

    it('should emit selected row when delete is clicked', () => {
      fixture.componentRef.setInput('canDelete', true);
      fixture.detectChanges();

      const emitSpy = vi.spyOn(component.deleteRow, 'emit');

      const button = fixture.nativeElement
        .querySelector('.delete-btn') as HTMLButtonElement;
      button.click();

      expect(emitSpy).toHaveBeenCalledWith(mockCustomer[0]);
    });
  });



  describe('Pagination', () => {
    it('should emit previous page number', () => {
      const emitSpy = vi.spyOn(component.pageChange, 'emit');

      fixture.componentRef.setInput('pageNumber', 2);
      fixture.componentRef.setInput('hasPreviousPage', true);

      component.onPrevPage();

      expect(emitSpy).toHaveBeenCalledWith(1);
    });

    it('should emit next page number', () => {
      const emitSpy = vi.spyOn(component.pageChange, 'emit');

      fixture.componentRef.setInput('pageNumber', 2);
      fixture.componentRef.setInput('hasNextPage', true);
      component.onNextPage();

      expect(emitSpy).toHaveBeenCalledWith(3);
    });

    it('should not emit previous page when unavailable', () => {
      const emitSpy = vi.spyOn(component.pageChange, 'emit');

      fixture.componentRef.setInput('hasPreviousPage', false);
      component.onPrevPage();

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit next page when unavailable', () => {
      const emitSpy = vi.spyOn(component.pageChange, 'emit');

      fixture.componentRef.setInput('hasNextPage', false);
      component.onNextPage();

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });


});
