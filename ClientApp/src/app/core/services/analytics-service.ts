import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BrandSalesData, DailySalesData, DailyStoreSalesData, EntityCountData, MonthlySalesData, ProductSalesResponse, SalesCategoryData, SalesData, StoreCategorySalesData, StoreCategorySalesResponse, StoreSalesData, WeeklySalesData, YearlySalesData } from '../models/sales';
import { environment } from '../../../environments/environment.development';


@Injectable({
    providedIn: 'root'
})
export class AnalyticsService {
    private http = inject(HttpClient);

    private readonly apiUrlBase = `${environment.baseApiUrl}/analytics`;

    getEntityCountData(): Observable<EntityCountData> {
        return this.http.get<EntityCountData>(`${this.apiUrlBase}/entitycount`);
    }

    getSalesData(): Observable<SalesData> {
        return this.http.get<SalesData>(`${this.apiUrlBase}/kpis`);
    }

    getSalesCategoryData(startDate?: string, endDate?: string): Observable<SalesCategoryData[]> {
        if (!startDate && !endDate) {
            return this.http.get<SalesCategoryData[]>(`${this.apiUrlBase}/categories`);
        } else {
            return this.http.get<SalesCategoryData[]>(`${this.apiUrlBase}/categories?startDate=${startDate}&endDate=${endDate}`);
        }
    }

    getDailySalesData(): Observable<DailySalesData[]> {
        return this.http.get<DailySalesData[]>(`${this.apiUrlBase}/daily-trend`);
    }

    getWeeklySalesData(): Observable<WeeklySalesData[]> {
        return this.http.get<WeeklySalesData[]>(`${this.apiUrlBase}/weekly-trend`);
    }

    getMonthlySalesData(): Observable<MonthlySalesData[]> {
        return this.http.get<MonthlySalesData[]>(`${this.apiUrlBase}/monthly-trend`);
    }

    getYearlySalesData(): Observable<YearlySalesData[]> {
        return this.http.get<YearlySalesData[]>(`${this.apiUrlBase}/yearly-trend`);
    }

    getStoresSalesData(startDate: string, endDate: string): Observable<StoreSalesData[]> {
        return this.http.get<StoreSalesData[]>(`${this.apiUrlBase}/stores?startDate=${startDate}&endDate=${endDate}`);
    }

    getDailyStoresSalesData(startDate: string, endDate: string, storeId: string): Observable<DailyStoreSalesData[]> {
        return this.http.get<DailyStoreSalesData[]>(`${this.apiUrlBase}/daily-sales/filtered?startDate=${startDate}&endDate=${endDate}&storeId=${storeId}`);
    }

    getBrandSalesData(): Observable<BrandSalesData[]> {
        return this.http.get<BrandSalesData[]>(`${this.apiUrlBase}/brands`);
    }

    getFilteredSalesData(startDate: string, endDate: string, storeId?: string): Observable<SalesData> {
        if (storeId) {
            return this.http.get<SalesData>(`${this.apiUrlBase}/kpis/filtered?startDate=${startDate}&endDate=${endDate}&storeId=${storeId}`);
        } else {
            return this.http.get<SalesData>(`${this.apiUrlBase}/kpis/filtered?startDate=${startDate}&endDate=${endDate}`);
        }
    }

    getProductSalesData(pageNumber: number = 1, pageSize: number = 10, startDate?: string, endDate?: string): Observable<ProductSalesResponse> {
        if (!startDate && !endDate) {
            return this.http.get<ProductSalesResponse>(`${this.apiUrlBase}/products?pageNumber=${pageNumber}&pageSize=${pageSize}`);
        } else {
            return this.http.get<ProductSalesResponse>(`${this.apiUrlBase}/products?pageNumber=${pageNumber}&pageSize=${pageSize}&startDate=${startDate}&endDate=${endDate}`);
        }
    }

    getStoreProductSalesData(pageNumber: number = 1, pageSize: number = 10, storeId?: string, startDate?: string, endDate?: string): Observable<any> {
        if (storeId) {
            return this.http.get<any>(`${this.apiUrlBase}/store-product?pageNumber=${pageNumber}&pageSize=${pageSize}&storeId=${storeId}&startDate=${startDate}&endDate=${endDate}`);
        } else {
            return this.http.get<any>(`${this.apiUrlBase}/store-product?pageNumber=${pageNumber}&pageSize=${pageSize}&startDate=${startDate}&endDate=${endDate}`);
        }
    }

    getStoreCategorySalesData(pageNumber: number = 1, pageSize: number = 10, storeId?: string, startDate?: string, endDate?: string): Observable<StoreCategorySalesResponse> {
        if (storeId) {
            return this.http.get<StoreCategorySalesResponse>(`${this.apiUrlBase}/store-category?pageNumber=${pageNumber}&pageSize=${pageSize}&storeId=${storeId}&startDate=${startDate}&endDate=${endDate}`);
        } else {
            return this.http.get<StoreCategorySalesResponse>(`${this.apiUrlBase}/store-category?pageNumber=${pageNumber}&pageSize=${pageSize}&startDate=${startDate}&endDate=${endDate}`);
        }
    }

    getFilteredStoreCategorySalesData(startDate: string, endDate: string, storeId?: string): Observable<StoreCategorySalesData[]> {
        if (storeId) {
            return this.http.get<StoreCategorySalesData[]>(`${this.apiUrlBase}/store-category/filtered?startDate=${startDate}&endDate=${endDate}&storeId=${storeId}`);
        } else {
            return this.http.get<StoreCategorySalesData[]>(`${this.apiUrlBase}/store-category/filtered?startDate=${startDate}&endDate=${endDate}`);
        }
    }
}
