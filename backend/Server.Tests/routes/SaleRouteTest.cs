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
public class SaleRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<ISaleService> _saleServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _saleServiceMock = new Mock<ISaleService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<ISaleService>();

                    services.AddSingleton<ISaleService>(
                        _saleServiceMock.Object);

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

    // GET ALL SALES

    [Test]
    public async Task GetAllSales_ReturnsOk()
    {
        var result = new PaginatedResponse<Sale>
        {
            Data = new List<Sale>
            {
                new Sale { order_id = "ORD001" }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10
        };

        _saleServiceMock
            .Setup(x => x.GetAllSalesAsync(1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/sales/?pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _saleServiceMock.Verify(
            x => x.GetAllSalesAsync(1, 10),
            Times.Once);
    }

    [Test]
    public async Task GetAllSales_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/sales/?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetAllSales_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/sales/?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetSaleById_ReturnsOk()
    {
        var sale = new Sale
        {
            order_id = "ORD001"
        };

        _saleServiceMock
            .Setup(x => x.GetSaleByIdAsync("ORD001"))
            .ReturnsAsync(sale);

        var response = await _client.GetAsync(
            "/sales/ORD001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetSaleById_ReturnsNotFound()
    {
        _saleServiceMock
            .Setup(x => x.GetSaleByIdAsync("ORD999"))
            .ReturnsAsync((Sale?)null);

        var response = await _client.GetAsync(
            "/sales/ORD999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task SearchSales_ReturnsOk()
    {
        var result = new PaginatedResponse<Sale>
        {
            Data = new List<Sale>
            {
                new Sale { order_id = "ORD001" }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10
        };

        _saleServiceMock
            .Setup(x => x.SearchSalesAsync("ORD001", 1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/sales/search?searchTerm=ORD001&pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _saleServiceMock.Verify(
            x => x.SearchSalesAsync("ORD001", 1, 10),
            Times.Once);
    }

    [Test]
    public async Task SearchSales_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/sales/search?searchTerm=ORD001&pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task SearchSales_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/sales/search?searchTerm=ORD001&pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task AddSale_ReturnsCreated()
    {
        var sale = new Sale
        {
            order_id = "ORD001"
        };

        _saleServiceMock
            .Setup(x => x.AddSaleAsync(It.IsAny<Sale>()))
            .ReturnsAsync(true);

        var response = await _client.PostAsJsonAsync(
            "/sales/", sale);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Created));

        _saleServiceMock.Verify(
            x => x.AddSaleAsync(It.IsAny<Sale>()),
            Times.Once);
    }

    [Test]
    public async Task AddSale_ReturnsBadRequest()
    {
        var sale = new Sale
        {
            order_id = "ORD001"
        };

        _saleServiceMock
            .Setup(x => x.AddSaleAsync(It.IsAny<Sale>()))
            .ReturnsAsync(false);

        var response = await _client.PostAsJsonAsync(
            "/sales/", sale);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateSale_ReturnsNoContent()
    {
        var sale = new OrderRequest
        {
            order_id = "ORD001"
        };

        _saleServiceMock
            .Setup(x => x.UpdateSaleAsync(It.IsAny<OrderRequest>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/sales/ORD001", sale);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));

        _saleServiceMock.Verify(
            x => x.UpdateSaleAsync(It.IsAny<OrderRequest>()),
            Times.Once);
    }

    [Test]
    public async Task UpdateSale_IdMismatch_ReturnsBadRequest()
    {
        var sale = new OrderRequest
        {
            order_id = "ORD002"
        };

        var response = await _client.PutAsJsonAsync(
            "/sales/ORD001", sale);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));

        _saleServiceMock.Verify(
            x => x.UpdateSaleAsync(It.IsAny<OrderRequest>()),
            Times.Never);
    }

    [Test]
    public async Task UpdateSale_ReturnsNotFound()
    {
        var sale = new OrderRequest
        {
            order_id = "ORD001"
        };

        _saleServiceMock
            .Setup(x => x.UpdateSaleAsync(It.IsAny<OrderRequest>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/sales/ORD001", sale);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task DeleteSale_ReturnsNoContent()
    {
        _saleServiceMock
            .Setup(x => x.DeleteSaleAsync("ORD001"))
            .ReturnsAsync(true);

        var response = await _client.DeleteAsync(
            "/sales/ORD001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));

        _saleServiceMock.Verify(
            x => x.DeleteSaleAsync("ORD001"),
            Times.Once);
    }

    [Test]
    public async Task DeleteSale_ReturnsNotFound()
    {
        _saleServiceMock
            .Setup(x => x.DeleteSaleAsync("ORD999"))
            .ReturnsAsync(false);

        var response = await _client.DeleteAsync(
            "/sales/ORD999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }
}