using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class SaleServiceTest
{
    private ApplicationDbContext _context = null!;
    private SaleService _saleService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _saleService = new SaleService(_context);
    }

    private static List<Sale> CreateSampleSales() =>
    [
        new Sale
        {
            order_id = "ORD001",
            order_datetime = new DateTime(2026, 12, 1, 10, 30, 0),
            store_id = "ST001",
            customer_id = "CUS001",
            order_channel = "POS",
            payment_method = "Cash",
            order_status = "Completed",
            subtotal = 1000,
            discount_total = 50,
            vat_total = 47.5,
            delivery_fee = 0,
            total_amount = 997.5
        },
        new Sale
        {
            order_id = "ORD002",
            order_datetime = new DateTime(2026, 12, 2, 14, 15, 0),
            store_id = "ST002",
            customer_id = null,
            order_channel = "Web",
            payment_method = "bKash",
            order_status = "Pending",
            subtotal = 2000,
            discount_total = 100,
            vat_total = 285,
            delivery_fee = 60,
            total_amount = 2245
        },
        new Sale
        {
            order_id = "ORD003",
            order_datetime = new DateTime(2026, 12, 3, 18, 0, 0),
            store_id = "ST001",
            customer_id = "CUS002",
            order_channel = "App",
            payment_method = "Card",
            order_status = "Delivered",
            subtotal = 1500,
            discount_total = 0,
            vat_total = 75,
            delivery_fee = 50,
            total_amount = 1625
        }
    ];

    [Test]
    public async Task GetAllSalesAsync_ReturnsPaginatedSales()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.GetAllSalesAsync(1, 2);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(2));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(2));
        Assert.That(result.Data.Count(), Is.EqualTo(2));
        Assert.That(result.Data.First().order_id, Is.EqualTo("ORD003"));
        Assert.That(result.Data.Last().order_id, Is.EqualTo("ORD002"));
    }

    [Test]
    public async Task GetSaleByIdAsync_ExistingId_ReturnsSale()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.GetSaleByIdAsync("ORD002");

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.order_id, Is.EqualTo("ORD002"));
        Assert.That(result.store_id, Is.EqualTo("ST002"));
        Assert.That(result.customer_id, Is.Null);
        Assert.That(result.order_channel, Is.EqualTo("Web"));
        Assert.That(result.payment_method, Is.EqualTo("bKash"));
        Assert.That(result.order_status, Is.EqualTo("Pending"));
        Assert.That(result.total_amount, Is.EqualTo(2245));
    }

    [Test]
    public async Task GetSaleByIdAsync_NonExistingId_ReturnsNull()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.GetSaleByIdAsync("ORD999");

        Assert.That(result, Is.Null);
    }

    [Test]
    public async Task SearchSalesAsync_WithSearchTerm_ReturnsMatchingSales()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.SearchSalesAsync("bKash", 1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(10));
        Assert.That(result.TotalRecords, Is.EqualTo(1));
        Assert.That(result.TotalPages, Is.EqualTo(1));
        Assert.That(result.Data.Single().order_id, Is.EqualTo("ORD002"));
    }

    [Test]
    public async Task SearchSalesAsync_EmptySearchTerm_ReturnsAllSales()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.SearchSalesAsync("");

        Assert.That(result.Data.Count(), Is.EqualTo(3));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(1));
    }

    [Test]
    public async Task SearchSalesAsync_NoMatchingSale_ReturnsEmptyResult()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.SearchSalesAsync("Nagad");

        Assert.That(result.Data, Is.Empty);
        Assert.That(result.TotalRecords, Is.EqualTo(0));
        Assert.That(result.TotalPages, Is.EqualTo(0));
    }

    [Test]
    public async Task AddSaleAsync_SavesAndReturnsTrue()
    {
        var sale = new Sale
        {
            order_id = "ORD004",
            order_datetime = new DateTime(2026, 12, 4, 12, 0, 0),
            store_id = "ST003",
            customer_id = "CUS003",
            order_channel = "POS",
            payment_method = "Cash",
            order_status = "Completed",
            subtotal = 500,
            discount_total = 0,
            vat_total = 25,
            delivery_fee = 0,
            total_amount = 525
        };

        var result = await _saleService.AddSaleAsync(sale);

        Assert.That(result, Is.True);

        var savedSale = await _context.DemoSales
            .FirstOrDefaultAsync(s => s.order_id == "ORD004");

        Assert.That(savedSale, Is.Not.Null);
        Assert.That(savedSale!.store_id, Is.EqualTo("ST003"));
        Assert.That(savedSale.customer_id, Is.EqualTo("CUS003"));
        Assert.That(savedSale.total_amount, Is.EqualTo(525));
    }

    [Test]
    public async Task UpdateSaleAsync_ExistingId_UpdatesFieldsAndReturnsTrue()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var updateRequest = new OrderRequest
        {
            order_id = "ORD001",
            store_id = "ST003",
            customer_id = "CUS009",
            order_channel = "App",
            payment_method = "Card",
            order_status = "Delivered"
        };

        var result = await _saleService.UpdateSaleAsync(updateRequest);

        Assert.That(result, Is.True);

        var savedSale = await _context.DemoSales
            .FirstOrDefaultAsync(s => s.order_id == "ORD001");

        Assert.That(savedSale, Is.Not.Null);
        Assert.That(savedSale!.store_id, Is.EqualTo("ST003"));
        Assert.That(savedSale.customer_id, Is.EqualTo("CUS009"));
        Assert.That(savedSale.order_channel, Is.EqualTo("App"));
        Assert.That(savedSale.payment_method, Is.EqualTo("Card"));
        Assert.That(savedSale.order_status, Is.EqualTo("Delivered"));
        Assert.That(savedSale.total_amount, Is.EqualTo(997.5));
    }

    [Test]
    public async Task UpdateSaleAsync_NonExistingId_ReturnsFalse()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var updateRequest = new OrderRequest
        {
            order_id = "ORD999",
            store_id = "ST001",
            customer_id = "CUS001",
            order_channel = "POS",
            payment_method = "Cash",
            order_status = "Completed"
        };

        var result = await _saleService.UpdateSaleAsync(updateRequest);

        Assert.That(result, Is.False);
    }

    [Test]
    public async Task DeleteSaleAsync_ExistingId_RemovesSale()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.DeleteSaleAsync("ORD001");

        Assert.That(result, Is.True);

        var deletedSale = await _context.DemoSales
            .FirstOrDefaultAsync(s => s.order_id == "ORD001");

        Assert.That(deletedSale, Is.Null);
    }

    [Test]
    public async Task DeleteSaleAsync_NonExistingId_ReturnsFalse()
    {
        var sales = CreateSampleSales();
        await _context.DemoSales.AddRangeAsync(sales);
        await _context.SaveChangesAsync();

        var result = await _saleService.DeleteSaleAsync("ORD999");

        Assert.That(result, Is.False);
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}