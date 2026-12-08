import { TestBed } from '@angular/core/testing';
import { OperationsService } from './operations-service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { Customer, CustomerDataResponse } from '../models/customer';
import { Product, ProductDataResponse } from '../models/product';
import { StoreData, StoreDataResponse } from '../models/store';
import { Order, OrderDataResponse } from '../models/order';
import { TransactionData, TransactionDataResponse } from '../models/transaction';
import { UserData, UserDataResponse } from '../models/user';
import { NotificationData, NotificationResponse } from '../models/notification';

describe('OperationsService', () => {
  let service: OperationsService;
  let httpTesting: HttpTestingController;

  const apiUrlBase = environment.baseApiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(OperationsService);
    httpTesting = TestBed.inject(HttpTestingController);

    afterEach(() => {
      httpTesting.verify();
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Customer Endpoints', () => {
    const mockCustomer: Customer = {
      first_name: 'John',
      last_name: 'Doe',
      email: 'john.doe@example.com',
      city: 'New York',
      signup_date: '2025-12-20T04:35:00'
    };

    const mockCustomers: CustomerDataResponse = {
      data: [],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 0,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false,
    };

    it('should create customer data', () => {
      service.addCustomerData(mockCustomer).subscribe(customer => expect(customer).toEqual(mockCustomer));

      const req = httpTesting.expectOne(`${apiUrlBase}/customers`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockCustomer);
      req.flush(mockCustomer);
    });

    it('should get customers data', () => {
      service.getCustomersData(1, 10).subscribe(response => expect(response).toEqual(mockCustomers));

      const req = httpTesting.expectOne(`${apiUrlBase}/customers?pageNumber=1&pageSize=10`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCustomers);
    });

    it('should search customers data', () => {
      service.searchCustomersData(1, 10, "Manchester").subscribe(response => expect(response).toEqual(mockCustomers));

      const req = httpTesting.expectOne(`${apiUrlBase}/customers/search?searchTerm=Manchester&pageNumber=1&pageSize=10`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCustomers);
    });

    it('should update customer data', () => {
      service.updateCustomerData(mockCustomer, '2').subscribe(response => expect(response).toEqual(mockCustomer));

      const req = httpTesting.expectOne(`${apiUrlBase}/customers/2`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockCustomer);
      req.flush(mockCustomer);
    });

    it('should delete customer data', () => {
      service.deleteCustomerData('2').subscribe(response => expect(response).toBe(true));

      const req = httpTesting.expectOne(`${apiUrlBase}/customers/2`);
      expect(req.request.method).toBe('DELETE');
      req.flush(true);
    });
  });


  describe('Product Endpoints', () => {
    const mockProduct: Product = {
      product_id: "2",
      product_name: "Wild Stone 150ml",
      category: "Health & Beauty",
      brand: "Urban Kitchen",
      unit_cost: 2.20,
      unit_price: 4.59,
      vat_rate: 0.20
    };

    const mockResponse: ProductDataResponse = {
      data: [],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 0,
      totalPages: 0,
      hasPreviousPage: false,
      hasNextPage: false
    };

    it('should create product data', () => {
      service.addProductData(mockProduct).subscribe(response => {
        expect(response).toEqual(mockProduct);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/products`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockProduct);
      req.flush(mockProduct);
    });

    it('should get products data', () => {
      service.getProductsData(1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/products?pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should search products data', () => {
      service.searchProductsData(1, 10, 'Laptop').subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/products/search?searchTerm=Laptop&pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should update product data', () => {
      service.updateProductData(mockProduct, '1').subscribe(response => {
        expect(response).toEqual(mockProduct);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/products/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockProduct);
      req.flush(mockProduct);
    });

    it('should delete product data', () => {
      service.deleteProductData('1').subscribe(response => {
        expect(response).toEqual(true);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/products/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush(true);
    });
  });


  describe('Store Endpoints', () => {
    const mockStore: StoreData = {
      store_name: 'Manchester Store',
      city: 'Manchester'
    };

    const mockResponse: StoreDataResponse = {
      data: [mockStore],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 1,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    };

    it('should create store data', () => {
      service.addStoreData(mockStore).subscribe(response => {
        expect(response).toEqual(mockStore);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/stores`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockStore);
      req.flush(mockStore);
    });

    it('should get all stores data', () => {
      const mockStores: StoreData[] = [mockStore];

      service.getStoresData().subscribe(response => {
        expect(response).toEqual(mockStores);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/stores`);

      expect(req.request.method).toBe('GET');
      req.flush(mockStores);
    });

    it('should get paginated stores data', () => {
      service.getStoresPaginatedData(1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/stores/paginated?pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should search stores data', () => {
      service.searchStoresData(1, 10, 'Manchester').subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/stores/search?searchTerm=Manchester&pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should update store data', () => {
      service.updateStoreData(mockStore, '1').subscribe(response => {
        expect(response).toEqual(mockStore);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/stores/1`);

      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockStore);
      req.flush(mockStore);
    });

    it('should delete store data', () => {
      service.deleteStoreData('1').subscribe(response => {
        expect(response).toEqual(mockStore);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/stores/1`);

      expect(req.request.method).toBe('DELETE');
      req.flush(mockStore);
    });
  });

  // Order Operations
  describe('Order Endpoints', () => {
    const mockOrder: Order = {
      order_id: "1",
      order_datetime: "2025-12-20T04:35:00",
      store_id: "ST002",
      customer_id: '4',
      order_channel: "In-store",
      payment_method: "Mobile Wallet",
      order_status: "Completed",
      subtotal: 30.70,
      discount_total: 0.37,
      vat_total: 1.32,
      delivery_fee: 0,
      total_amount: 31.63
    };

    const mockResponse: OrderDataResponse = {
      data: [mockOrder],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 1,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    };

    it('should get orders data', () => {
      service.getOrdersData(1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/sales?pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should search orders data', () => {
      service.searchOrdersData(1, 10, 'Manchester').subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/sales/search?searchTerm=Manchester&pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should update order data', () => {
      service.updateOrderData(mockOrder, '1').subscribe(response => {
        expect(response).toEqual(mockOrder);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/sales/1`);

      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockOrder);
      req.flush(mockOrder);
    });

    it('should delete order data', () => {
      service.deleteOrderData('1').subscribe(response => {
        expect(response).toEqual(mockOrder);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/sales/1`);

      expect(req.request.method).toBe('DELETE');
      req.flush(mockOrder);
    });
  });

  // Transaction Operations
  describe('Transaction Endpoints', () => {
    const mockTransaction: TransactionData = {
      order_item_id: "1",
      order_id: "2",
      product_id: "7",
      quantity: 2,
      unit_price: 0.949999988079071,
      discount_amount: 0,
      line_net_amount: 1.899999976158142,
      line_vat_amount: 0
    };

    const mockResponse: TransactionDataResponse = {
      data: [mockTransaction],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 1,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    };

    it('should get transactions data', () => {
      service.getTransactionsData(1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/transactions?pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should search transactions data', () => {
      service.searchTransactionsData(1, 10, 'Cash').subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/transactions/search?searchTerm=Cash&pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should update transaction data', () => {
      service.updateTransactionData(mockTransaction, '1').subscribe(response => {
        expect(response).toEqual(mockTransaction);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/transactions/1`);

      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockTransaction);
      req.flush(mockTransaction);
    });

    it('should delete transaction data', () => {
      service.deleteTransactionData('1').subscribe(response => {
        expect(response).toEqual(mockTransaction);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/transactions/1`);

      expect(req.request.method).toBe('DELETE');
      req.flush(mockTransaction);
    });
  });

  // User Operations
  describe('User Endpoints', () => {
    const mockUser: UserData = {
      user_id: '1',
      user_name: 'IT Team',
      user_email: 'it@example.com',
      user_role: 'user'
    };

    const mockResponse: UserDataResponse = {
      data: [mockUser],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 1,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false
    };

    it('should get users data', () => {
      service.getUsersData(1, 10).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/users?pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should get a single user data', () => {
      service.getUserData('1').subscribe(response => {
        expect(response).toEqual(mockUser);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/users/1`);

      expect(req.request.method).toBe('GET');
      req.flush(mockUser);
    });

    it('should search users data', () => {
      service.searchUsersData(1, 10, 'John').subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTesting.expectOne(
        `${apiUrlBase}/users/search?searchTerm=John&pageNumber=1&pageSize=10`
      );

      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should update user data', () => {
      const updatedUser = { first_name: 'John Updated' };

      service.updateUserData('1', updatedUser).subscribe(response => {
        expect(response).toBe(true);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/users/1`);

      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedUser);
      req.flush(true);
    });

    it('should delete user data', () => {
      service.deleteUserData('1').subscribe(response => {
        expect(response).toEqual({} as Product);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/users/1`);

      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });
  });

  // Notification Operations
  describe('Notification Endpoints', () => {
    const mockNotification: NotificationData = {
      user_id: '1',
      message: 'New order received',
      isRead: 0,
    };

    const mockNotificationResponse: NotificationResponse = {
      notification_id: '1',
      user_name: 'Admin',
      message: 'New order received',
      isRead: 0,
      createdAt: '2026-01-01T10:00:00'
    };

    it('should create notification data', () => {
      service.addNotificationData(mockNotification).subscribe(response => {
        expect(response).toEqual(mockNotification);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/notifications`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockNotification);
      req.flush(mockNotification);
    });

    it('should get notifications data', () => {
      const mockNotifications: NotificationResponse[] = [
        mockNotificationResponse
      ];

      service.getNotificationsData().subscribe(response => {
        expect(response).toEqual(mockNotifications);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/notifications`);

      expect(req.request.method).toBe('GET');
      req.flush(mockNotifications);
    });

    it('should update notification data', () => {
      service.updateNotificationData(
        '1',
        mockNotificationResponse
      ).subscribe(response => {
        expect(response).toBe(true);
      });

      const req = httpTesting.expectOne(`${apiUrlBase}/notifications/1`);

      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(mockNotificationResponse);
      req.flush(true);
    });
  });
});
