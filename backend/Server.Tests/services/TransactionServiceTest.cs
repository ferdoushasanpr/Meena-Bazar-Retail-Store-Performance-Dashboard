using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class TransactionServiceTest
{
    private ApplicationDbContext _context = null!;
    private TransactionService _transactionService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _transactionService = new TransactionService(_context);
    }

    private List<Transaction> CreateSampleTransactions() =>
    [
        new Transaction
        {
            order_item_id = "ITM001",
            order_id = "ORD001",
            product_id = "P00001",
            quantity = 2,
            unit_price = 720,
            discount_amount = 40,
            line_net_amount = 1400,
            line_vat_amount = 70
        },
        new Transaction
        {
            order_item_id = "ITM002",
            order_id = "ORD001",
            product_id = "P00002",
            quantity = 1,
            unit_price = 380,
            discount_amount = 0,
            line_net_amount = 380,
            line_vat_amount = 57
        },
        new Transaction
        {
            order_item_id = "ITM003",
            order_id = "ORD002",
            product_id = "P00003",
            quantity = 3,
            unit_price = 450,
            discount_amount = 50,
            line_net_amount = 1300,
            line_vat_amount = 65
        }
    ];


    [Test]
    public async Task GetAllTransactionsAsync_ReturnsPaginatedTransactions()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.GetAllTransactionsAsync(1, 2);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(2));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(2));
        Assert.That(result.Data.Count(), Is.EqualTo(2));
        Assert.That(result.Data.First().order_item_id, Is.EqualTo("ITM003"));
        Assert.That(result.Data.Last().order_item_id, Is.EqualTo("ITM002"));
    }

    [Test]
    public async Task GetTransactionByIdAsync_ExistingId_ReturnsTransaction()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.GetTransactionByIdAsync("ITM002");

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.order_item_id, Is.EqualTo("ITM002"));
        Assert.That(result.order_id, Is.EqualTo("ORD001"));
        Assert.That(result.product_id, Is.EqualTo("P00002"));
        Assert.That(result.quantity, Is.EqualTo(1));
        Assert.That(result.unit_price, Is.EqualTo(380));
        Assert.That(result.discount_amount, Is.EqualTo(0));
        Assert.That(result.line_net_amount, Is.EqualTo(380));
        Assert.That(result.line_vat_amount, Is.EqualTo(57));
    }

    [Test]
    public async Task GetTransactionByIdAsync_NonExistingId_ReturnsNull()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.GetTransactionByIdAsync("ITM999");

        Assert.That(result, Is.Null);
    }


    [Test]
    public async Task SearchTransactionsAsync_MatchingOrderOrProductId_ReturnsMatchingTransactions()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.SearchTransactionsAsync("ORD001", 1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(10));
        Assert.That(result.TotalRecords, Is.EqualTo(2));
        Assert.That(result.TotalPages, Is.EqualTo(1));
    }

    [Test]
    public async Task SearchTransactionsAsync_EmptySearchTerm_ReturnsAllTransactions()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.SearchTransactionsAsync("");

        Assert.That(result.Data.Count(), Is.EqualTo(3));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(1));
    }

    [Test]
    public async Task SearchTransactionsAsync_NoMatchingId_ReturnsEmptyResult()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.SearchTransactionsAsync("ORD999");

        Assert.That(result.Data, Is.Empty);
        Assert.That(result.TotalRecords, Is.EqualTo(0));
        Assert.That(result.TotalPages, Is.EqualTo(0));
    }

    [Test]
    public async Task AddTransactionAsync_SavesAndReturnsTrue()
    {
        var transaction = new Transaction
        {
            order_item_id = "ITM004",
            order_id = "ORD003",
            product_id = "P00001",
            quantity = 1,
            unit_price = 720,
            discount_amount = 20,
            line_net_amount = 700,
            line_vat_amount = 35
        };

        var result = await _transactionService.AddTransactionAsync(transaction);

        Assert.That(result, Is.True);

        var savedTransaction = await _context.DemoTransactions
            .FirstOrDefaultAsync(t => t.order_item_id == "ITM004");

        Assert.That(savedTransaction, Is.Not.Null);
        Assert.That(savedTransaction!.order_id, Is.EqualTo("ORD003"));
        Assert.That(savedTransaction.product_id, Is.EqualTo("P00001"));
        Assert.That(savedTransaction.quantity, Is.EqualTo(1));
        Assert.That(savedTransaction.line_net_amount, Is.EqualTo(700));
    }


    [Test]
    public async Task UpdateTransactionAsync_ExistingId_UpdatesFieldsAndReturnsTrue()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var updateRequest = new TransactionRequest
        {
            order_item_id = "ITM001",
            order_id = "ORD002",
            product_id = "P00003",
            quantity = 4,
            unit_price = 450,
            discount_amount = 100
        };

        var result = await _transactionService.UpdateTransactionAsync(updateRequest);

        Assert.That(result, Is.True);

        var savedTransaction = await _context.DemoTransactions
            .FirstOrDefaultAsync(t => t.order_item_id == "ITM001");

        Assert.That(savedTransaction, Is.Not.Null);
        Assert.That(savedTransaction!.order_id, Is.EqualTo("ORD002"));
        Assert.That(savedTransaction.product_id, Is.EqualTo("P00003"));
        Assert.That(savedTransaction.quantity, Is.EqualTo(4));
        Assert.That(savedTransaction.unit_price, Is.EqualTo(450));
        Assert.That(savedTransaction.discount_amount, Is.EqualTo(100));
        Assert.That(savedTransaction.line_net_amount, Is.EqualTo(1400));
        Assert.That(savedTransaction.line_vat_amount, Is.EqualTo(70));
    }

    [Test]
    public async Task UpdateTransactionAsync_NonExistingId_ReturnsFalse()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var updateRequest = new TransactionRequest
        {
            order_item_id = "ITM999",
            order_id = "ORD001",
            product_id = "P00001",
            quantity = 1,
            unit_price = 100,
            discount_amount = 0
        };

        var result = await _transactionService.UpdateTransactionAsync(updateRequest);

        Assert.That(result, Is.False);
    }

    [Test]
    public async Task DeleteTransactionAsync_ExistingId_RemovesTransaction()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.DeleteTransactionAsync("ITM001");

        Assert.That(result, Is.True);

        var deletedTransaction = await _context.DemoTransactions
            .FirstOrDefaultAsync(t => t.order_item_id == "ITM001");

        Assert.That(deletedTransaction, Is.Null);
    }

    [Test]
    public async Task DeleteTransactionAsync_NonExistingId_ReturnsFalse()
    {
        var transactions = CreateSampleTransactions();
        await _context.DemoTransactions.AddRangeAsync(transactions);
        await _context.SaveChangesAsync();

        var result = await _transactionService.DeleteTransactionAsync("ITM999");

        Assert.That(result, Is.False);
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}