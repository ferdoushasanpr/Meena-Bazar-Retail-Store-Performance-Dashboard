import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddData } from './add-data';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { CustomerService } from '../data-exploration/services/customer-service';
import { ProductService } from '../data-exploration/services/product-service';
import { StoreService } from '../data-exploration/services/store-service';
import { ToastService } from '../../services/toast-service';
import { NotificationService } from '../../services/notification-service';
import { UserService } from '../../services/user-service';
import { of, throwError } from 'rxjs';

describe('AddData', () => {
  let component: AddData;
  let fixture: ComponentFixture<AddData>;

  const mockUserService = {
    userData: signal<any>({
      user_id: 1
    })
  };

  const mockCustomerService = {
    addCustomer: vi.fn()
  };

  const mockProductService = {
    addProduct: vi.fn()
  };

  const mockStoreService = {
    addStore: vi.fn()
  };

  const mockToastService = {
    showSuccess: vi.fn(),
    showError: vi.fn()
  };

  const mockNotificationService = {
    addNotification: vi.fn()
  };

  const mockRouter = {
    navigate: vi.fn().mockReturnValue(true)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddData],
      providers: [
        provideRouter([]),
        {
          provide: Router,
          useValue: mockRouter
        },
        {
          provide: CustomerService,
          useValue: mockCustomerService
        },
        {
          provide: ProductService,
          useValue: mockProductService
        },
        {
          provide: StoreService,
          useValue: mockStoreService
        },
        {
          provide: ToastService,
          useValue: mockToastService
        },
        {
          provide: NotificationService,
          useValue: mockNotificationService
        },
        {
          provide: UserService,
          useValue: mockUserService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddData);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the page title', () => {
    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.textContent).toContain('Add Data');
  });

  it('should display the page subtitle', () => {
    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.textContent).toContain('Upload and manage your data sources to power insightful analytics, accurate reporting, and meaningful business insights.');
  });

  it('should display customer form when active tab is Customer', () => {
    component.setTab('Customer');
    fixture.detectChanges();

    expect(component.activeTab()).toBe('Customer');

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).toBe('Add New Customer');
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).not.toBe('Add New Product');
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).not.toBe('Add New Store');
  });

  it('should display product form when active tab is Product', () => {
    component.setTab('Product');
    fixture.detectChanges();

    expect(component.activeTab()).toBe('Product');

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).not.toBe('Add New Customer');
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).toBe('Add New Product');
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).not.toBe('Add New Store');
  });

  it('should display store form when active tab is Store', () => {
    component.setTab('Store');
    fixture.detectChanges();

    expect(component.activeTab()).toBe('Store');

    const elements: HTMLElement = fixture.nativeElement;
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).not.toBe('Add New Customer');
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).not.toBe('Add New Product');
    expect(elements.querySelector('.form-header h3')?.textContent.trim()).toBe('Add New Store');
  });

  it('should reset customer form and return to Customer tab', () => {
    component.setTab('Customer');
    fixture.detectChanges();

    component.customerForm.patchValue({
      first_name: 'John'
    });

    component.onResetComponent();
    expect(component.activeTab()).toBe('Customer');
    expect(component.customerForm.get('first_name')?.value).toBeNull();
    expect(component.customerForm.get('last_name')?.value).toBeNull();
    expect(component.customerForm.get('email')?.value).toBeNull();
    expect(component.customerForm.get('city')?.value).toBeNull();
  });

  it('should reset product form and return to Customer tab ', () => {
    component.setTab('Product');
    fixture.detectChanges();

    component.productForm.patchValue({
      product_name: 'Milk'
    });

    component.onResetComponent();
    expect(component.activeTab()).toBe('Customer');
    expect(component.productForm.get('product_name')?.value).toBeNull();
    expect(component.productForm.get('category')?.value).toBeNull();
    expect(component.productForm.get('brand')?.value).toBeNull();
    expect(component.productForm.get('unit_cost')?.value).toBeNull();
    expect(component.productForm.get('unit_price')?.value).toBeNull();
    expect(component.productForm.get('vat_rate')?.value).toBeNull();
  });

  it('should reset store form and return to Customer tab', () => {
    component.setTab('Store');
    fixture.detectChanges();

    component.storeForm.patchValue({
      store_name: 'Retail Store'
    });

    component.onResetComponent();
    expect(component.activeTab()).toBe('Customer');
    expect(component.storeForm.get('store_name')?.value).toBeNull();
    expect(component.storeForm.get('city')?.value).toBeNull();
  });

  // Form Validation
  it('should initialize customer form as invalid', () => {
    component.customerForm.patchValue({
      first_name: '',
      last_name: '',
      email: '',
      city: ''
    });

    expect(component.customerForm.valid).toBe(false);
  });

  it('should initialize product form as invalid', () => {
    component.productForm.patchValue({
      product_name: '',
      category: '',
      brand: '',
      unit_cost: 0,
      unit_price: 0,
      vat_rate: 0
    });

    expect(component.productForm.valid).toBe(false);
  });

  it('should initialize store form as invalid', () => {
    component.storeForm.patchValue({
      store_name: '',
      city: ''
    });

    expect(component.storeForm.valid).toBe(false);
  });

  it('should validate customer email format', () => {
    component.customerForm.patchValue({
      first_name: 'John',
      last_name: 'Doe',
      email: 'invalid-email',
      city: 'Dhaka'
    });

    expect(component.customerForm.valid).toBe(false);
  });

  it('should accept valid customer form', () => {
    component.customerForm.patchValue({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      city: 'Dhaka'
    });

    expect(component.customerForm.valid).toBe(true);
  });

  it('should reject negative unit cost', () => {
    component.productForm.patchValue({
      unit_cost: -10
    });

    expect(component.productForm.get('unit_cost')?.invalid).toBe(true);
  });

  it('should accept valid product form', () => {
    component.productForm.patchValue({
      product_name: 'Milk',
      category: 'Dairy',
      brand: 'Aarong',
      unit_cost: 50,
      unit_price: 60,
      vat_rate: 0
    });

    expect(component.productForm.valid).toBe(true);
  });


  it('should accept valid store form', () => {
    component.storeForm.setValue({
      store_name: 'MeenaBazar-Dhanmondi',
      city: 'Dhaka'
    });

    expect(component.storeForm.valid).toBe(true);
  });

  // Form Submission
  it('should submit valid customer form', () => {
    mockCustomerService.addCustomer.mockReturnValue(of({
      message: 'success'
    }));

    mockNotificationService.addNotification.mockReturnValue(of({
      message: 'success'
    }));

    component.setTab('Customer');
    fixture.detectChanges();

    component.customerForm.patchValue({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      city: 'Dhaka'
    });

    component.onCustomerSubmit();

    expect(mockCustomerService.addCustomer).toHaveBeenCalledWith({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      city: 'Dhaka'
    });
    expect(mockNotificationService.addNotification).toHaveBeenCalledWith({
      user_id: 1,
      message: "created new customer.",
      isRead: 0
    });
    expect(mockToastService.showSuccess).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should reset customer form', () => {
    component.customerForm.patchValue({
      first_name: 'John',
      last_name: 'Doe',
      email: 'john@example.com',
      city: 'Dhaka'
    });

    component.customerForm.reset();

    expect(component.customerForm.value).toEqual({
      first_name: null,
      last_name: null,
      email: null,
      city: null
    });
  });

  it('should submit valid product form', () => {
    mockProductService.addProduct.mockReturnValue(of({
      message: 'success'
    }));

    mockNotificationService.addNotification.mockReturnValue(of({
      message: 'success'
    }));

    component.productForm.patchValue({
      product_name: 'Milk',
      category: 'Dairy',
      brand: 'Aarong',
      unit_cost: 50,
      unit_price: 60,
      vat_rate: 0
    });

    component.onProductSubmit();

    expect(mockProductService.addProduct).toHaveBeenCalledWith({
      product_name: 'Milk',
      category: 'Dairy',
      brand: 'Aarong',
      unit_cost: 50,
      unit_price: 60,
      vat_rate: 0
    });
    expect(mockNotificationService.addNotification).toHaveBeenCalledWith({
      user_id: 1,
      message: "created new product.",
      isRead: 0
    });
    expect(mockToastService.showSuccess).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should reset product form', () => {
    component.productForm.patchValue({
      product_name: 'Milk',
      category: 'Dairy',
      brand: 'Aarong',
      unit_cost: 50,
      unit_price: 60,
      vat_rate: 0
    });

    component.productForm.reset();

    expect(component.productForm.value).toEqual({
      product_name: null,
      category: null,
      brand: null,
      unit_cost: null,
      unit_price: null,
      vat_rate: null
    });
  });

  it('should submit valid product form', () => {
    mockStoreService.addStore.mockReturnValue(of({
      message: 'success'
    }));

    component.storeForm.patchValue({
      store_name: 'MeenaBazar-Dhanmondi',
      city: 'Dhaka'
    });

    component.onStoreSubmit();

    expect(mockStoreService.addStore).toHaveBeenCalledWith({
      store_name: 'MeenaBazar-Dhanmondi',
      city: 'Dhaka'
    });
    expect(mockNotificationService.addNotification).toHaveBeenCalledWith({
      user_id: 1,
      message: "created new store.",
      isRead: 0
    });
    expect(mockToastService.showSuccess).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should reset product form', () => {
    component.storeForm.patchValue({
      store_name: 'MeenaBazar-Dhanmondi',
      city: 'Dhaka'
    });

    component.storeForm.reset();

    expect(component.storeForm.value).toEqual({
      store_name: null,
      city: null
    });
  });
});
