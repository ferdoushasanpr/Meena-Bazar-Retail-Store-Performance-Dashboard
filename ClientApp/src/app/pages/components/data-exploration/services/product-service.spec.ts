import { TestBed } from '@angular/core/testing';
import { ProductService } from './product-service';
import { OperationsService } from '../../../../core/services/operations-service';
import { Product, ProductDataResponse } from '../../../../core/models/product';
import { of } from 'rxjs';

describe('ProductService', () => {
  let service: ProductService;

  const mockOperationService = {
    addProductData: vi.fn(),
    searchProductsData: vi.fn(),
    getProductsData: vi.fn(),
    updateProductData: vi.fn(),
    deleteProductData: vi.fn(),
  }

  const mockComponentData: ProductDataResponse = {
    data: [
      {
        product_id: "1",
        product_name: "Deodorant 150ml",
        category: "Health & Beauty",
        brand: "Urban Kitchen",
        unit_cost: 1.20,
        unit_price: 2.59,
        vat_rate: 0.20
      }
    ],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };

  const mockProductData: Product = {
    product_id: "2",
    product_name: "Wild Stone 150ml",
    category: "Health & Beauty",
    brand: "Urban Kitchen",
    unit_cost: 2.20,
    unit_price: 4.59,
    vat_rate: 0.20
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService }
      ]
    });
    service = TestBed.inject(ProductService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  describe('Service Initialization', () => {
    it('should initialize componentDataLoading as false', () => {
      expect(service.componentDataLoading()).toBe(false);
    });

    it('should initialize componentDataError as empty', () => {
      expect(service.componentDataError()).toBe(null);
    });

    it('should initialize default component data value', () => {
      expect(service.componentData()).toEqual({
        data: [],
        pageNumber: 1,
        pageSize: 10,
        totalRecords: 0,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      });
    });
  });

  describe('Searching Products', () => {
    it('should call searchProductsData', () => {
      mockOperationService.searchProductsData.mockReturnValue(of(mockComponentData));

      service.loadSearchProductData(1, 'Stone');
      expect(mockOperationService.searchProductsData).toHaveBeenCalledWith(1, undefined, 'Stone');
    });

    it('should call searchProductsData without a search term', () => {
      mockOperationService.searchProductsData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadSearchProductData(1);
      expect(mockOperationService.searchProductsData).toHaveBeenCalledWith(1, undefined, undefined);
    });

    it('should update component data after calling searchProductsData', () => {
      service.loadSearchProductData(1, 'stone');
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling searchProductsData', () => {
      service.componentDataLoading.set(true);
      service.loadSearchProductData(1, 'manchester');

      expect(service.componentDataLoading()).toBe(false);
    });
  });


  describe('Loading Products', () => {
    it('should call getProductsData', () => {
      mockOperationService.getProductsData.mockReturnValue(of(mockComponentData));

      service.loadProductData(1, 10);
      expect(mockOperationService.getProductsData).toHaveBeenCalledWith(1, 10);
    });

    it('should use default pageSize of 10', () => {
      mockOperationService.getProductsData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadProductData(1);
      expect(mockOperationService.getProductsData).toHaveBeenCalledWith(1, 10);
    });

    it('should update component data after calling getProductsData', () => {
      service.loadProductData(1, 10);
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling getProductsData', () => {
      service.componentDataLoading.set(true);
      service.loadProductData(1, 10);

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  it('should call addProductData', () => {
    service.addProduct(mockProductData);

    expect(mockOperationService.addProductData).toHaveBeenCalledWith(mockProductData);
  });

  it('should call updateProductData', () => {
    service.updateProduct('1', { ...mockProductData, product_name: "Wild Stone 100ml" });
    expect(mockOperationService.updateProductData).toHaveBeenCalledWith({ ...mockProductData, product_name: "Wild Stone 100ml" }, '1');
  });

  it('should call deleteProductData', () => {
    service.deleteProduct('1');
    expect(mockOperationService.deleteProductData).toHaveBeenCalledWith('1');
  });
});
