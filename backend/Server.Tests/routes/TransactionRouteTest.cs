using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;
using Server.DTOs;
using Server.Interfaces;
using Server.Models;

namespace Server.Tests.Routes;

[TestFixture]
public class TransactionRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<ITransactionService> _transactionServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _transactionServiceMock = new Mock<ITransactionService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<ITransactionService>();

                    services.AddSingleton<ITransactionService>(
                        _transactionServiceMock.Object);

                    services.AddAuthentication(options =>
                    {
                        options.DefaultAuthenticateScheme = "TestScheme";
                        options.DefaultChallengeScheme = "TestScheme";
                    })
                    .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(
                        "TestScheme", options => { });
                });
            });

        _client = _factory.CreateClient();
    }

    [TearDown]
    public void TearDown()
    {
        _client.Dispose();
        _factory.Dispose();
    }


    [Test]
    public async Task GetAllTransactions_ReturnsOk()
    {
        var result = new PaginatedResponse<Transaction>
        {
            Data = new List<Transaction>
            {
                new Transaction
                {
                    order_item_id = "ITM001"
                }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10,
            TotalPages = 1
        };

        _transactionServiceMock
            .Setup(x => x.GetAllTransactionsAsync(1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/transactions/?pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _transactionServiceMock.Verify(
            x => x.GetAllTransactionsAsync(1, 10),
            Times.Once);
    }

    [Test]
    public async Task GetAllTransactions_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/transactions/?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetAllTransactions_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/transactions/?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    // GET TRANSACTION BY ID

    [Test]
    public async Task GetTransactionById_ReturnsOk()
    {
        var transaction = new Transaction
        {
            order_item_id = "ITM001"
        };

        _transactionServiceMock
            .Setup(x => x.GetTransactionByIdAsync("ITM001"))
            .ReturnsAsync(transaction);

        var response = await _client.GetAsync(
            "/transactions/ITM001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _transactionServiceMock.Verify(
            x => x.GetTransactionByIdAsync("ITM001"),
            Times.Once);
    }

    [Test]
    public async Task GetTransactionById_ReturnsNotFound()
    {
        _transactionServiceMock
            .Setup(x => x.GetTransactionByIdAsync("ITM999"))
            .ReturnsAsync((Transaction?)null);

        var response = await _client.GetAsync(
            "/transactions/ITM999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task SearchTransactions_ReturnsOk()
    {
        var result = new PaginatedResponse<Transaction>
        {
            Data = new List<Transaction>
            {
                new Transaction
                {
                    order_item_id = "ITM001"
                }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10,
            TotalPages = 1
        };

        _transactionServiceMock
            .Setup(x => x.SearchTransactionsAsync("ITM001", 1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/transactions/search?searchTerm=ITM001&pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _transactionServiceMock.Verify(
            x => x.SearchTransactionsAsync("ITM001", 1, 10),
            Times.Once);
    }

    [Test]
    public async Task SearchTransactions_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/transactions/search?searchTerm=ITM001&pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task SearchTransactions_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/transactions/search?searchTerm=ITM001&pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task AddTransaction_ReturnsCreated()
    {
        var transaction = new Transaction
        {
            order_item_id = "ITM001"
        };

        _transactionServiceMock
            .Setup(x => x.AddTransactionAsync(It.IsAny<Transaction>()))
            .ReturnsAsync(true);

        var response = await _client.PostAsJsonAsync(
            "/transactions/", transaction);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Created));

        _transactionServiceMock.Verify(
            x => x.AddTransactionAsync(It.IsAny<Transaction>()),
            Times.Once);
    }

    [Test]
    public async Task AddTransaction_ReturnsBadRequest()
    {
        var transaction = new Transaction
        {
            order_item_id = "ITM001"
        };

        _transactionServiceMock
            .Setup(x => x.AddTransactionAsync(It.IsAny<Transaction>()))
            .ReturnsAsync(false);

        var response = await _client.PostAsJsonAsync(
            "/transactions/", transaction);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateTransaction_ReturnsNoContent()
    {
        var transaction = new TransactionRequest
        {
            order_item_id = "ITM001"
        };

        _transactionServiceMock
            .Setup(x => x.UpdateTransactionAsync(
                It.IsAny<TransactionRequest>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/transactions/ITM001", transaction);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));

        _transactionServiceMock.Verify(
            x => x.UpdateTransactionAsync(
                It.IsAny<TransactionRequest>()),
            Times.Once);
    }

    [Test]
    public async Task UpdateTransaction_IdMismatch_ReturnsBadRequest()
    {
        var transaction = new TransactionRequest
        {
            order_item_id = "ITM002"
        };

        var response = await _client.PutAsJsonAsync(
            "/transactions/ITM001", transaction);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));

        _transactionServiceMock.Verify(
            x => x.UpdateTransactionAsync(
                It.IsAny<TransactionRequest>()),
            Times.Never);
    }

    [Test]
    public async Task UpdateTransaction_ReturnsNotFound()
    {
        var transaction = new TransactionRequest
        {
            order_item_id = "ITM001"
        };

        _transactionServiceMock
            .Setup(x => x.UpdateTransactionAsync(
                It.IsAny<TransactionRequest>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/transactions/ITM001", transaction);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task DeleteTransaction_ReturnsNoContent()
    {
        _transactionServiceMock
            .Setup(x => x.DeleteTransactionAsync("ITM001"))
            .ReturnsAsync(true);

        var response = await _client.DeleteAsync(
            "/transactions/ITM001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));

        _transactionServiceMock.Verify(
            x => x.DeleteTransactionAsync("ITM001"), Times.Once);
    }

    [Test]
    public async Task DeleteTransaction_ReturnsNotFound()
    {
        _transactionServiceMock
            .Setup(x => x.DeleteTransactionAsync("ITM999"))
            .ReturnsAsync(false);

        var response = await _client.DeleteAsync(
            "/transactions/ITM999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }
}