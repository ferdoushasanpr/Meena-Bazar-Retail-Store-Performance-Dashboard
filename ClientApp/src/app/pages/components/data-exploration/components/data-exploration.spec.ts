import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataExploration } from './data-exploration';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { UserService } from '../../../services/user-service';
import { CustomerService } from '../services/customer-service';
import { ProductService } from '../services/product-service';
import { StoreService } from '../services/store-service';
import { OrderService } from '../services/order-service';
import { TransactionService } from '../services/transaction-service';
import { ToastService } from '../../../services/toast-service';
import { NotificationService } from '../../../services/notification-service';
import { AuthService } from '../../../../auth/services/auth-service';
import { of } from 'rxjs';

describe('DataExploration', () => {
  let component: DataExploration;
  let fixture: ComponentFixture<DataExploration>;

  const pageData = {
    data: [],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  };

  const mockAuthService = {
    authData: signal<any>({
      role: 'user'
    })
  }

  const mockUserService = {
    componentDataLoading: signal<boolean>(false),

    componentDataError: signal<string | null>(null),

    userData: signal<any>({
      user_id: '1'
    }),

    componentData: signal(pageData),
    loadUserData: vi.fn(),
    loadSearchUserData: vi.fn(),
    updateUser: vi.fn(),
    deleteUser: vi.fn()
  }

  const mockCustomerService = {
    componentDataLoading: signal<boolean>(false),

    componentDataError: signal<string | null>(null),

    componentData: signal(pageData),
    loadCustomerData: vi.fn(),
    loadSearchCustomerData: vi.fn(),
    updateCustomer: vi.fn(),
    deleteCustomer: vi.fn()
  }

  const mockProductService = {
    componentDataLoading: signal<boolean>(false),

    componentDataError: signal<string | null>(null),

    componentData: signal(pageData),
    loadProductData: vi.fn(),
    loadSearchProductData: vi.fn(),
    updateProduct: vi.fn(),
    deleteProduct: vi.fn()
  }

  const mockStoreService = {
    componentDataLoading: signal<boolean>(false),

    componentDataError: signal<string | null>(null),

    componentData: signal(pageData),
    loadStoreData: vi.fn(),
    loadSearchStoreData: vi.fn(),
    updateStore: vi.fn(),
    deleteStore: vi.fn()
  }

  const mockOrderService = {
    componentDataLoading: signal<boolean>(false),

    componentDataError: signal<string | null>(null),

    componentData: signal(pageData),
    loadOrderData: vi.fn(),
    loadSearchOrderData: vi.fn(),
    updateOrder: vi.fn(),
    deleteOrder: vi.fn()
  }

  const mockTransactionService = {
    componentDataLoading: signal<boolean>(false),

    componentDataError: signal<string | null>(null),

    componentData: signal(pageData),
    loadTransactionsData: vi.fn(),
    loadSearchTransactionData: vi.fn(),
    updateTransaction: vi.fn(),
    deleteTransaction: vi.fn()
  }

  const mockToastService = {
    showSuccess: vi.fn(),
    showError: vi.fn()
  }

  const mockNotificationService = {
    addNotification: vi.fn()
  }

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [DataExploration],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
        { provide: UserService, useValue: mockUserService },
        { provide: CustomerService, useValue: mockCustomerService },
        { provide: ProductService, useValue: mockProductService },
        { provide: StoreService, useValue: mockStoreService },
        { provide: OrderService, useValue: mockOrderService },
        { provide: TransactionService, useValue: mockTransactionService },
        { provide: ToastService, useValue: mockToastService },
        { provide: NotificationService, useValue: mockNotificationService },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DataExploration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize with default values', () => {
      expect(component.pageHeaderTitle()).toBe('');
      expect(component.searchQuery()).toBe('');
      expect(component.isModalOpen()).toBe(false);
      expect(component.isDeleteModalOpen()).toBe(false);
      expect(component.selectedRowData()).toBeNull();
      expect(component.itemToDelete()).toBeNull();
      expect(component.activeEntityType()).toBe('Customer');
    });
  });

  it('should update page title', () => {
    Object.defineProperty(
      TestBed.inject(Router),
      'url',
      { configurable: true, value: '/products' }
    );

    component.updatePath();

    expect(component.pageHeaderTitle()).toBe('Products');
  });

  describe('Data Loading', () => {
    it('should load customer data', () => {
      Object.defineProperty(
        TestBed.inject(Router),
        'url',
        { configurable: true, value: '/customers' }
      );

      component.updatePath();

      expect(mockCustomerService.loadCustomerData).toHaveBeenCalledWith(1);
    });

    it('should load product data', () => {
      Object.defineProperty(
        TestBed.inject(Router),
        'url',
        { configurable: true, value: '/products' }
      );

      component.updatePath();

      expect(mockProductService.loadProductData).toHaveBeenCalledWith(1);
    });

    it('should load store data', () => {
      Object.defineProperty(
        TestBed.inject(Router),
        'url',
        { configurable: true, value: '/stores' }
      );

      component.updatePath();

      expect(mockStoreService.loadStoreData).toHaveBeenCalledWith(1);
    });

    it('should load order data', () => {
      Object.defineProperty(
        TestBed.inject(Router),
        'url',
        { configurable: true, value: '/orders' }
      );

      component.updatePath();

      expect(mockOrderService.loadOrderData).toHaveBeenCalledWith(1);
    });
  });

  describe('Searching Data', () => {
    it('should search customers', () => {
      component.pageHeaderTitle.set('Customers');

      component.onSearch('John');

      expect(mockCustomerService.loadSearchCustomerData)
        .toHaveBeenCalledWith(1, 'John');
    });

    it('should search products', () => {
      component.pageHeaderTitle.set('Products');

      component.onSearch('Soap');

      expect(mockProductService.loadSearchProductData)
        .toHaveBeenCalledWith(1, 'Soap');
    });

    it('should search stores', () => {
      component.pageHeaderTitle.set('Stores');

      component.onSearch('Dhaka');

      expect(mockStoreService.loadSearchStoreData)
        .toHaveBeenCalledWith(1, 'Dhaka');
    });

    it('should search orders', () => {
      component.pageHeaderTitle.set('Orders');

      component.onSearch('Card');

      expect(mockOrderService.loadSearchOrderData)
        .toHaveBeenCalledWith(1, 'Card');
    });
  });

  describe('Changing Page', () => {
    it('should change customer page', () => {
      component.pageHeaderTitle.set('Customers');

      component.onPageChange(2);

      expect(mockCustomerService.loadCustomerData)
        .toHaveBeenCalledWith(2);
    });

    it('should change product page', () => {
      component.pageHeaderTitle.set('Products');

      component.onPageChange(2);

      expect(mockProductService.loadProductData)
        .toHaveBeenCalledWith(2);
    });

    it('should change store page', () => {
      component.pageHeaderTitle.set('Stores');

      component.onPageChange(2);

      expect(mockStoreService.loadStoreData)
        .toHaveBeenCalledWith(2);
    });

    it('should change order page', () => {
      component.pageHeaderTitle.set('Orders');

      component.onPageChange(2);

      expect(mockOrderService.loadOrderData)
        .toHaveBeenCalledWith(2);
    });
  });

  it('should open update modal', () => {
    const row = { customer_id: 1 };

    component.handleUpdate(row);

    expect(component.isModalOpen()).toBe(true);
    expect(component.selectedRowData()).toEqual(row);
  });

  it('should close update modal', () => {
    component.handleCloseModal();
    expect(component.isModalOpen()).toBe(false);
  });

  it('should update customer and create notification', () => {
    mockCustomerService.updateCustomer.mockReturnValue(of({
      message: 'Success'
    }));

    mockNotificationService.addNotification.mockReturnValue(of({
      message: 'Success'
    }));

    component.handleSaveUpdate({
      id: '1',
      type: 'Customer',
      data: { name: 'John' }
    });

    expect(mockCustomerService.updateCustomer).toHaveBeenCalled();
    expect(mockNotificationService.addNotification).toHaveBeenCalled();
    expect(mockToastService.showSuccess).toHaveBeenCalled();
  });

  it('should open delete modal', () => {
    component.handleDelete({ customer_id: 1 });
    expect(component.isDeleteModalOpen()).toBe(true);
  });

  it('should close delete modal', () => {
    component.onCloseDeleteModal();
    expect(component.isDeleteModalOpen()).toBe(false);
  });

  it('should delete customer and create notification', () => {
    mockCustomerService.deleteCustomer.mockReturnValue(of({
      message: 'Success'
    }));

    mockNotificationService.addNotification.mockReturnValue(of({
      message: 'Success'
    }));

    component.pageHeaderTitle.set('Customers');

    component.handleDelete({ customer_id: 1 });
    component.onConfirmDelete();

    expect(mockCustomerService.deleteCustomer)
      .toHaveBeenCalledWith(1);
    expect(mockNotificationService.addNotification)
      .toHaveBeenCalled();
    expect(mockToastService.showSuccess).toHaveBeenCalled();
  });

  it('should show authentication error when user is not authenticated', () => {
    mockUserService.userData.set({ user_id: null });

    component.handleSaveUpdate({
      id: '1',
      type: 'Customer',
      data: { name: 'John' }
    });

    expect(mockToastService.showError)
      .toHaveBeenCalledWith('Need authentication!', 'Error');
  });

  it('should display error when an API error occurs', () => {
    component.pageHeaderTitle.set('Customers');
    mockCustomerService.componentDataError.set('Failed to load sales Data');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('app-error-display')).toBeTruthy();
  });

  it('should hide table data when an API error occurs', () => {
    component.pageHeaderTitle.set('Customers');
    mockCustomerService.componentDataError.set('Failed to load sales Data');
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('app-dynamic-table')).toBeNull();
  });
});
