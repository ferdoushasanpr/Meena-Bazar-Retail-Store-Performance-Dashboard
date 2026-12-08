import { TestBed } from '@angular/core/testing';
import { StoreService } from './store-service';
import { OperationsService } from '../../../../core/services/operations-service';
import { StoreData, StoreDataResponse } from '../../../../core/models/store';
import { of } from 'rxjs';

describe('StoreService', () => {
  let service: StoreService;

  const mockOperationService = {
    addStoreData: vi.fn(),
    searchStoresData: vi.fn(),
    getStoresPaginatedData: vi.fn(),
    updateStoreData: vi.fn(),
    deleteStoreData: vi.fn(),
  };

  const mockComponentData: StoreDataResponse = {
    data: [
      {
        store_id: "1",
        store_name: "MeenaBazar-Dhanmondi",
        city: "Dhaka"
      }
    ],
    pageNumber: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };

  const mockStoreData: StoreData = {
    store_id: "1",
    store_name: "MeenaBazar-Dhanmondi",
    city: "Dhaka"
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: OperationsService, useValue: mockOperationService }
      ]
    });
    service = TestBed.inject(StoreService);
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

  describe('Searching Stores', () => {
    it('should call searchStoresData', () => {
      mockOperationService.searchStoresData.mockReturnValue(of(mockComponentData));

      service.loadSearchStoreData(1, 'shimanto');
      expect(mockOperationService.searchStoresData).toHaveBeenCalledWith(1, undefined, 'shimanto');
    });

    it('should call searchProductsData without a search term', () => {
      mockOperationService.searchStoresData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadSearchStoreData(1);
      expect(mockOperationService.searchStoresData).toHaveBeenCalledWith(1, undefined, undefined);
    });

    it('should update component data after calling searchStoresData', () => {
      service.loadSearchStoreData(1, 'shimanto');
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling searchStoresData', () => {
      service.componentDataLoading.set(true);
      service.loadSearchStoreData(1, 'manchester');

      expect(service.componentDataLoading()).toBe(false);
    });
  });


  describe('Loading Stores', () => {
    it('should call getStoresPaginatedData', () => {
      mockOperationService.getStoresPaginatedData.mockReturnValue(of(mockComponentData));

      service.loadStoreData(1, 10);
      expect(mockOperationService.getStoresPaginatedData).toHaveBeenCalledWith(1, 10);
    });

    it('should use default pageSize of 10', () => {
      mockOperationService.getStoresPaginatedData.mockReturnValue(
        of(mockComponentData)
      );

      service.loadStoreData(1);
      expect(mockOperationService.getStoresPaginatedData).toHaveBeenCalledWith(1, 10);
    });

    it('should update component data after calling getStoresPaginatedData', () => {
      service.loadStoreData(1, 10);
      expect(service.componentData()).toEqual(mockComponentData);
    });

    it('should set loading to false after calling getStoresPaginatedData', () => {
      service.componentDataLoading.set(true);
      service.loadStoreData(1, 10);

      expect(service.componentDataLoading()).toBe(false);
    });
  });

  it('should call addStoreData', () => {
    service.addStore(mockStoreData);

    expect(mockOperationService.addStoreData).toHaveBeenCalledWith(mockStoreData);
  });

  it('should call updateStoreData', () => {
    service.updateStore('1', { ...mockStoreData, city: "Coxbazar" });
    expect(mockOperationService.updateStoreData).toHaveBeenCalledWith({ ...mockStoreData, city: "Coxbazar" }, '1');
  });

  it('should call deleteStoreData', () => {
    service.deleteStore('1');
    expect(mockOperationService.deleteStoreData).toHaveBeenCalledWith('1');
  });
});
