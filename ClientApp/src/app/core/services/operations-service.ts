import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { StoreData, StoreDataResponse } from '../models/store';
import { Observable } from 'rxjs';
import { TransactionData, TransactionDataResponse } from '../models/transaction';
import { Customer, CustomerDataResponse } from '../models/customer';
import { Product, ProductDataResponse } from '../models/product';
import { Order, OrderDataResponse } from '../models/order';
import { UserData, UserDataResponse } from '../models/user';
import { NotificationData, NotificationResponse } from '../models/notification';
import { environment } from '../../../environments/environment.development';

@Injectable({
    providedIn: "root"
})
export class OperationsService {
    private http = inject(HttpClient);
    private readonly apiUrlBase = environment.baseApiUrl;

    // Customer Operations
    addCustomerData(customer: Customer): Observable<Customer> {
        return this.http.post<Customer>(`${this.apiUrlBase}/customers`, customer);
    }

    getCustomersData(pageNumber: number, pageSize: number = 10): Observable<CustomerDataResponse> {
        return this.http.get<CustomerDataResponse>(`${this.apiUrlBase}/customers?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    searchCustomersData(pageNumber: number, pageSize: number = 10, searchTerm?: string): Observable<CustomerDataResponse> {
        return this.http.get<CustomerDataResponse>(`${this.apiUrlBase}/customers/search?searchTerm=${searchTerm}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    updateCustomerData(customer: Customer, id: string): Observable<Customer> {
        return this.http.put<Customer>(`${this.apiUrlBase}/customers/${id}`, customer);
    }

    deleteCustomerData(id: string): Observable<Customer> {
        return this.http.delete<Customer>(`${this.apiUrlBase}/customers/${id}`);
    }

    // Product Operations
    addProductData(product: Product): Observable<Product> {
        return this.http.post<Product>(`${this.apiUrlBase}/products`, product);
    }

    getProductsData(pageNumber: number, pageSize: number = 10): Observable<ProductDataResponse> {
        return this.http.get<ProductDataResponse>(`${this.apiUrlBase}/products?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    searchProductsData(pageNumber: number, pageSize: number = 10, searchTerm?: string): Observable<ProductDataResponse> {
        return this.http.get<ProductDataResponse>(`${this.apiUrlBase}/products/search?searchTerm=${searchTerm}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    updateProductData(product: Product, id: string): Observable<Product> {
        return this.http.put<Product>(`${this.apiUrlBase}/products/${id}`, product);
    }

    deleteProductData(id: string): Observable<Product> {
        return this.http.delete<Product>(`${this.apiUrlBase}/products/${id}`);
    }

    // Store Operations
    addStoreData(store: StoreData): Observable<StoreData> {
        return this.http.post<StoreData>(`${this.apiUrlBase}/stores`, store);
    }

    getStoresData(): Observable<StoreData[]> {
        return this.http.get<StoreData[]>(`${this.apiUrlBase}/stores`);
    }

    getStoresPaginatedData(pageNumber: number, pageSize: number = 10): Observable<StoreDataResponse> {
        return this.http.get<StoreDataResponse>(`${this.apiUrlBase}/stores/paginated?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    searchStoresData(pageNumber: number, pageSize: number = 10, searchTerm?: string): Observable<StoreDataResponse> {
        return this.http.get<StoreDataResponse>(`${this.apiUrlBase}/stores/search?searchTerm=${searchTerm}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    updateStoreData(store: StoreData, id: string): Observable<StoreData> {
        return this.http.put<StoreData>(`${this.apiUrlBase}/stores/${id}`, store);
    }

    deleteStoreData(id: string): Observable<StoreData> {
        return this.http.delete<StoreData>(`${this.apiUrlBase}/stores/${id}`);
    }

    // Order Operations
    getOrdersData(pageNumber: number, pageSize: number = 10): Observable<OrderDataResponse> {
        return this.http.get<OrderDataResponse>(`${this.apiUrlBase}/sales?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    searchOrdersData(pageNumber: number, pageSize: number = 10, searchTerm?: string): Observable<OrderDataResponse> {
        return this.http.get<OrderDataResponse>(`${this.apiUrlBase}/sales/search?searchTerm=${searchTerm}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    updateOrderData(order: Order, id: string): Observable<Order> {
        return this.http.put<Order>(`${this.apiUrlBase}/sales/${id}`, order);
    }

    deleteOrderData(id: string): Observable<Order> {
        return this.http.delete<Order>(`${this.apiUrlBase}/sales/${id}`);
    }

    // Transactions Operations
    getTransactionsData(pageNumber: number, pageSize: number = 10): Observable<TransactionDataResponse> {
        return this.http.get<TransactionDataResponse>(`${this.apiUrlBase}/transactions?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    searchTransactionsData(pageNumber: number, pageSize: number = 10, searchTerm?: string): Observable<TransactionDataResponse> {
        return this.http.get<TransactionDataResponse>(`${this.apiUrlBase}/transactions/search?searchTerm=${searchTerm}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    updateTransactionData(transaction: TransactionData, id: string): Observable<TransactionData> {
        return this.http.put<TransactionData>(`${this.apiUrlBase}/transactions/${id}`, transaction);
    }

    deleteTransactionData(id: string): Observable<TransactionData> {
        return this.http.delete<TransactionData>(`${this.apiUrlBase}/transactions/${id}`);
    }

    // User Operations
    getUsersData(pageNumber: number, pageSize: number = 10,): Observable<UserDataResponse> {
        return this.http.get<UserDataResponse>(`${this.apiUrlBase}/users?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    getUserData(user_id: string,): Observable<UserData> {
        return this.http.get<UserData>(`${this.apiUrlBase}/users/${user_id}`);
    }

    searchUsersData(pageNumber: number, pageSize: number = 10, searchTerm?: string): Observable<UserDataResponse> {
        return this.http.get<UserDataResponse>(`${this.apiUrlBase}/users/search?searchTerm=${searchTerm}&pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    updateUserData(user_id: string, user: any,): Observable<boolean> {
        return this.http.put<boolean>(`${this.apiUrlBase}/users/${user_id}`, user);
    }

    deleteUserData(id: string): Observable<Product> {
        return this.http.delete<Product>(`${this.apiUrlBase}/users/${id}`);
    }

    // Notification Operations
    addNotificationData(notification: NotificationData): Observable<NotificationData> {
        return this.http.post<NotificationData>(`${this.apiUrlBase}/notifications`, notification);
    }

    getNotificationsData(): Observable<NotificationResponse[]> {
        return this.http.get<NotificationResponse[]>(`${this.apiUrlBase}/notifications`);
    }

    updateNotificationData(notification_id: string, notification: NotificationResponse): Observable<boolean> {
        return this.http.put<boolean>(`${this.apiUrlBase}/notifications/${notification_id}`, notification);
    }
}
