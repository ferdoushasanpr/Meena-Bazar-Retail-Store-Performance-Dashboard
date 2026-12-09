using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class AnalyticsServiceTest
{
    private ApplicationDbContext _context = null!;
    private AnalyticsService _analyticsService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _analyticsService = new AnalyticsService(_context);
    }

    private async Task SeedAnalyticsDataAsync()
    {
        var customers = new List<Customer>
        {
            new Customer
            {
                customer_id = "CUS001",
                first_name = "Karim",
                last_name = "Uddin",
                email = "karim@example.com",
                city = "Dhaka"
            },
            new Customer
            {
                customer_id = "CUS002",
                first_name = "Salma",
                last_name = "Begum",
                email = "salma@example.com",
                city = "Chattogram"
            }
        };

        var stores = new List<Store>
        {
            new Store { store_id = "ST001", store_name = "Meena Bazar Dhanmondi", city = "Dhaka" },
            new Store { store_id = "ST002", store_name = "Meena Bazar Chattogram", city = "Chattogram" }
        };

        var products = new List<Product>
        {
            new Product
            {
                product_id = "P00001",
                product_name = "Basmati Rice 5kg",
                category = "Grains",
                brand = "Pran",
                unit_cost = 650,
                unit_price = 720,
                vat_rate = 5
            },
            new Product
            {
                product_id = "P00002",
                product_name = "Soybean Oil 2L",
                category = "Cooking Oil",
                brand = "Rupchanda",
                unit_cost = 340,
                unit_price = 380,
                vat_rate = 15
            },
            new Product
            {
                product_id = "P00003",
                product_name = "Miniket Rice 5kg",
                category = "Grains",
                brand = "Pran",
                unit_cost = 350,
                unit_price = 400,
                vat_rate = 5
            }
        };

        var sales = new List<Sale>
        {
            new Sale
            {
                order_id = "ORD001",
                order_datetime = new DateTime(2026, 11, 15, 10, 0, 0),
                store_id = "ST001",
                customer_id = "CUS001",
                order_channel = "POS",
                payment_method = "Cash",
                order_status = "Completed",
                subtotal = 1000,
                discount_total = 0,
                vat_total = 50,
                delivery_fee = 0,
                total_amount = 1050
            },
            new Sale
            {
                order_id = "ORD002",
                order_datetime = new DateTime(2026, 12, 1, 14, 30, 0),
                store_id = "ST001",
                customer_id = "CUS002",
                order_channel = "Web",
                payment_method = "bKash",
                order_status = "Completed",
                subtotal = 2000,
                discount_total = 0,
                vat_total = 300,
                delivery_fee = 0,
                total_amount = 2300
            },
            new Sale
            {
                order_id = "ORD003",
                order_datetime = new DateTime(2026, 12, 1, 16, 0, 0),
                store_id = "ST002",
                customer_id = "CUS001",
                order_channel = "App",
                payment_method = "Card",
                order_status = "Completed",
                subtotal = 800,
                discount_total = 0,
                vat_total = 40,
                delivery_fee = 0,
                total_amount = 840
            },
            new Sale
            {
                order_id = "ORD004",
                order_datetime = new DateTime(2026, 12, 2, 11, 0, 0),
                store_id = "ST001",
                customer_id = null,
                order_channel = "POS",
                payment_method = "Cash",
                order_status = "Pending",
                subtotal = 500,
                discount_total = 0,
                vat_total = 25,
                delivery_fee = 0,
                total_amount = 525
            }
        };

        var transactions = new List<Transaction>
        {
            new Transaction
            {
                order_item_id = "ITM001",
                order_id = "ORD001",
                product_id = "P00001",
                quantity = 2,
                unit_price = 500,
                discount_amount = 0,
                line_net_amount = 1000,
                line_vat_amount = 50
            },
            new Transaction
            {
                order_item_id = "ITM002",
                order_id = "ORD002",
                product_id = "P00002",
                quantity = 4,
                unit_price = 500,
                discount_amount = 0,
                line_net_amount = 2000,
                line_vat_amount = 300
            },
            new Transaction
            {
                order_item_id = "ITM003",
                order_id = "ORD003",
                product_id = "P00003",
                quantity = 2,
                unit_price = 400,
                discount_amount = 0,
                line_net_amount = 800,
                line_vat_amount = 40
            },
            new Transaction
            {
                order_item_id = "ITM004",
                order_id = "ORD004",
                product_id = "P00001",
                quantity = 1,
                unit_price = 500,
                discount_amount = 0,
                line_net_amount = 500,
                line_vat_amount = 25
            }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.DemoStores.AddRangeAsync(stores);
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();
    }

    [Test]
    public async Task GetEntityCountSummaryAsync_ReturnsDistinctAndTotalCounts()
    {
        await SeedAnalyticsDataAsync();

        var summary = await _analyticsService.GetEntityCountSummaryAsync();

        Assert.That(summary.NumberOfCustomer, Is.EqualTo(2));
        Assert.That(summary.NumberOfProduct, Is.EqualTo(3));
        // Products have categories: "Grains", "Cooking Oil", "Grains" -> 2 distinct
        Assert.That(summary.NumberOfCategory, Is.EqualTo(2));
        Assert.That(summary.NumberOfStore, Is.EqualTo(2));
        Assert.That(summary.NumberOfOrder, Is.EqualTo(4));
    }

    [Test]
    public async Task GetKpiSummaryAsync_OnlyIncludesCompletedSales()
    {
        await SeedAnalyticsDataAsync();

        var kpi = await _analyticsService.GetKpiSummaryAsync();

        Assert.That(kpi.TotalSales, Is.EqualTo(4190));
        Assert.That(kpi.NumberOfTransactions, Is.EqualTo(3));
        Assert.That(kpi.AverageBasketValue, Is.EqualTo(1396.67));
        Assert.That(kpi.AverageDailySales, Is.EqualTo(2095));
    }

    [Test]
    public async Task GetKpiSummaryAsync_NoCompletedSales_ReturnsZeros()
    {
        var kpi = await _analyticsService.GetKpiSummaryAsync();

        Assert.That(kpi.TotalSales, Is.EqualTo(0));
        Assert.That(kpi.NumberOfTransactions, Is.EqualTo(0));
        Assert.That(kpi.AverageBasketValue, Is.EqualTo(0));
        Assert.That(kpi.AverageDailySales, Is.EqualTo(0));
    }

    [Test]
    public async Task GetSalesByStoreAndCategoryAsync_FiltersByStoreAndDateRange_ReturnsPaginatedResults()
    {
        await SeedAnalyticsDataAsync();

        var result = await _analyticsService.GetSalesByStoreAndCategoryAsync(
            pageNumber: 1,
            pageSize: 10,
            storeId: "ST001",
            startDate: new DateTime(2026, 12, 1, 0, 0, 0),
            endDate: new DateTime(2026, 12, 1, 23, 59, 59));

        Assert.That(result.TotalRecords, Is.EqualTo(1));
        Assert.That(result.TotalPages, Is.EqualTo(1));

        var item = result.Data.Single();
        Assert.That(item.store_id, Is.EqualTo("ST001"));
        Assert.That(item.store_name, Is.EqualTo("Meena Bazar Dhanmondi"));
        Assert.That(item.category, Is.EqualTo("Cooking Oil"));
        Assert.That(item.TotalSales, Is.EqualTo(2300));
        Assert.That(item.UnitsSold, Is.EqualTo(4));
        Assert.That(item.NumberOfTransactions, Is.EqualTo(1));
    }

    [Test]
    public async Task GetSalesByStoreAndProductAsync_ReturnsAggregatedStoreProductSales()
    {
        await SeedAnalyticsDataAsync();

        var result = await _analyticsService.GetSalesByStoreAndProductAsync(
            pageNumber: 1,
            pageSize: 2,
            storeId: null,
            startDate: null,
            endDate: null);

        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(2));
        Assert.That(result.Data.Count(), Is.EqualTo(2));
        Assert.That(result.Data.First().store_name, Is.EqualTo("Meena Bazar Chattogram"));
        Assert.That(result.Data.First().product_name, Is.EqualTo("Miniket Rice 5kg"));
        Assert.That(result.Data.First().TotalSales, Is.EqualTo(840));
    }

    [Test]
    public async Task GetStorePerformanceAsync_FiltersByDateRangeAndOrdersByStoreId()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetStorePerformanceAsync(
            startDate: new DateTime(2026, 12, 1, 0, 0, 0),
            endDate: new DateTime(2026, 12, 2, 23, 59, 59))).ToList();

        Assert.That(result.Count, Is.EqualTo(2));
        Assert.That(result[0].store_id, Is.EqualTo("ST001"));
        Assert.That(result[0].Total_Transactions, Is.EqualTo(2));
        Assert.That(result[0].Total_Sales, Is.EqualTo(2825));
        Assert.That(result[1].store_id, Is.EqualTo("ST002"));
        Assert.That(result[1].Total_Transactions, Is.EqualTo(1));
        Assert.That(result[1].Total_Sales, Is.EqualTo(840));
    }

    [Test]
    public async Task GetProductPerformanceAsync_OrdersByTotalSalesDescending_WithPagination()
    {
        await SeedAnalyticsDataAsync();

        var result = await _analyticsService.GetProductPerformanceAsync(pageNumber: 1, pageSize: 2);

        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(2));
        var list = result.Data.ToList();
        Assert.That(list[0].product_id, Is.EqualTo("P00002"));
        Assert.That(list[0].Total_Sales, Is.EqualTo(2000));
        Assert.That(list[1].product_id, Is.EqualTo("P00001"));
        Assert.That(list[1].Total_Sales, Is.EqualTo(1500));
        Assert.That(list[1].Total_Transactions, Is.EqualTo(2));
    }

    [Test]
    public async Task GetCategoryPerformanceAsync_OnlyIncludesCompletedOrders()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetCategoryPerformanceAsync()).ToList();

        var grains = result.Single(c => c.category == "Grains");
        var oil = result.Single(c => c.category == "Cooking Oil");

        // ORD004 (Pending, 500 on P00001) is excluded
        Assert.That(grains.Total_Sales, Is.EqualTo(1800));
        Assert.That(grains.Total_Transactions, Is.EqualTo(2));
        Assert.That(oil.Total_Sales, Is.EqualTo(2000));
        Assert.That(oil.Total_Transactions, Is.EqualTo(1));
    }

    [Test]
    public async Task GetBrandPerformanceAsync_AggregatesAcrossAllTransactions()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetBrandPerformanceAsync()).ToList();

        var pran = result.Single(b => b.brand == "Pran");
        var rupchanda = result.Single(b => b.brand == "Rupchanda");

        // Pran products: P00001 (1000 + 500) + P00003 (800) = 2300 across 3 transactions
        Assert.That(pran.Total_Sales, Is.EqualTo(2300));
        Assert.That(pran.Total_Transactions, Is.EqualTo(3));
        Assert.That(rupchanda.Total_Sales, Is.EqualTo(2000));
        Assert.That(rupchanda.Total_Transactions, Is.EqualTo(1));
    }

    [Test]
    public async Task GetDailySalesTrendAsync_GroupsCompletedSalesByDateOrderedAscending()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetDailySalesTrendAsync()).ToList();

        Assert.That(result.Count, Is.EqualTo(2));
        Assert.That(result[0].SalesDate, Is.EqualTo(new DateTime(2026, 11, 15)));
        Assert.That(result[0].TotalSales, Is.EqualTo(1050));
        Assert.That(result[0].NumberOfTransactions, Is.EqualTo(1));
        Assert.That(result[0].AverageBasketValue, Is.EqualTo(1050));

        Assert.That(result[1].SalesDate, Is.EqualTo(new DateTime(2026, 12, 1)));
        Assert.That(result[1].TotalSales, Is.EqualTo(3140));
        Assert.That(result[1].NumberOfTransactions, Is.EqualTo(2));
        Assert.That(result[1].AverageBasketValue, Is.EqualTo(1570));
    }

    [Test]
    public async Task GetMonthlySalesTrendAsync_FormatsMonthNamesOrderedByYearAndMonth()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetMonthlySalesTrendAsync()).ToList();

        Assert.That(result.Count, Is.EqualTo(2));
        Assert.That(result[0].YEAR, Is.EqualTo(2026));
        Assert.That(result[0].MONTH, Is.EqualTo("November"));
        Assert.That(result[0].Total_Sales, Is.EqualTo(1));
        Assert.That(result[0].Total_Revenue, Is.EqualTo(1050));

        Assert.That(result[1].YEAR, Is.EqualTo(2026));
        Assert.That(result[1].MONTH, Is.EqualTo("December"));
        Assert.That(result[1].Total_Sales, Is.EqualTo(3));
        Assert.That(result[1].Total_Revenue, Is.EqualTo(3665));
    }

    [Test]
    public async Task GetYearlySalesTrendAsync_GroupsSalesByYear()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetYearlySalesTrendAsync()).ToList();

        Assert.That(result.Count, Is.EqualTo(1));
        Assert.That(result[0].YEAR, Is.EqualTo(2026));
        Assert.That(result[0].Total_Sales, Is.EqualTo(4));
        Assert.That(result[0].Total_Revenue, Is.EqualTo(4715));
    }

    [Test]
    public async Task GetFilteredKpiSummaryAsync_AppliesStartEndAndOptionalStoreFilter()
    {
        await SeedAnalyticsDataAsync();

        var kpi = await _analyticsService.GetFilteredKpiSummaryAsync(
            startDate: new DateTime(2026, 12, 1, 0, 0, 0),
            endDate: new DateTime(2026, 12, 2, 0, 0, 0),
            storeId: "ST001");

        Assert.That(kpi.TotalSales, Is.EqualTo(2300));
        Assert.That(kpi.NumberOfTransactions, Is.EqualTo(1));
        Assert.That(kpi.AverageBasketValue, Is.EqualTo(2300));
        Assert.That(kpi.AverageDailySales, Is.EqualTo(2300));
    }

    [Test]
    public async Task GetFilteredDailySalesAsync_GroupsCompletedSalesByDateAndStoreName()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetFilteredDailySalesAsync(
            startDate: new DateTime(2026, 12, 1, 0, 0, 0),
            endDate: new DateTime(2026, 12, 3, 0, 0, 0),
            storeId: null)).ToList();

        Assert.That(result.Count, Is.EqualTo(2));
        Assert.That(result[0].SalesDate, Is.EqualTo(new DateTime(2026, 12, 1)));
        Assert.That(result[0].store_name, Is.EqualTo("Meena Bazar Chattogram"));
        Assert.That(result[0].TotalSales, Is.EqualTo(840));
        Assert.That(result[1].store_name, Is.EqualTo("Meena Bazar Dhanmondi"));
        Assert.That(result[1].TotalSales, Is.EqualTo(2300));
    }

    [Test]
    public async Task GetFilteredStoreCategorySalesAsync_AppliesCompletedStatusDateAndStoreFilters()
    {
        await SeedAnalyticsDataAsync();

        var result = (await _analyticsService.GetFilteredStoreCategorySalesAsync(
            startDate: new DateTime(2026, 11, 1, 0, 0, 0),
            endDate: new DateTime(2026, 12, 3, 0, 0, 0),
            storeId: "ST001")).ToList();

        Assert.That(result.Count, Is.EqualTo(2));
        Assert.That(result[0].category, Is.EqualTo("Cooking Oil"));
        Assert.That(result[0].TotalSales, Is.EqualTo(2300));
        Assert.That(result[1].category, Is.EqualTo("Grains"));
        Assert.That(result[1].TotalSales, Is.EqualTo(1050));
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}