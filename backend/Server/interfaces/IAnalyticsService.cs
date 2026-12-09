using Server.Models;

namespace Server.Interfaces;

public interface IAnalyticsService
{
    Task<EntityCountSummary> GetEntityCountSummaryAsync();
    Task<KpiSummary> GetKpiSummaryAsync();
    Task<PaginatedResponse<StoreCategorySales>>
    GetSalesByStoreAndCategoryAsync(
        int pageNumber,
        int pageSize,
        string? storeId,
        DateTime? startDate,
        DateTime? endDate);
    Task<PaginatedResponse<StoreProductSales>> GetSalesByStoreAndProductAsync(int pageNumber, int pageSize, string? storeId, DateTime? startDate, DateTime? endDate);
    Task<IEnumerable<StoreSalesPerformance>> GetStorePerformanceAsync(DateTime? startDate, DateTime? endDate);
    Task<PaginatedResponse<ProductSalesPerformance>>
    GetProductPerformanceAsync(
        int pageNumber,
        int pageSize,
        DateTime? startDate,
        DateTime? endDate);
    Task<IEnumerable<CategorySalesPerformance>> GetCategoryPerformanceAsync(DateTime? startDate,
        DateTime? endDate);
    Task<IEnumerable<BrandSalesPerformance>> GetBrandPerformanceAsync();
    Task<IEnumerable<DailySalesTrend>> GetDailySalesTrendAsync();
    Task<IEnumerable<WeeklySalesTrend>> GetWeeklylSalesTrendAsync();
    Task<IEnumerable<MonthlySalesTrend>> GetMonthlySalesTrendAsync();
    Task<IEnumerable<YearlySalesTrend>> GetYearlySalesTrendAsync();
    Task<KpiSummary> GetFilteredKpiSummaryAsync(
        DateTime startDate,
        DateTime endDate,
        string? storeId);
    Task<IEnumerable<DailyStoreSales>> GetFilteredDailySalesAsync(
        DateTime startDate,
        DateTime endDate,
        string? storeId);
    Task<IEnumerable<StoreCategorySales>> GetFilteredStoreCategorySalesAsync(
        DateTime startDate,
        DateTime endDate,
        string? storeId);
}
