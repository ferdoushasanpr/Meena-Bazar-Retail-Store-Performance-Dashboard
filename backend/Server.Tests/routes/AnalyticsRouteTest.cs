using System.Net;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;
using Server.Interfaces;
using Server.Models;

namespace Server.Tests.Routes;

[TestFixture]
public class AnalyticsRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<IAnalyticsService> _analyticsServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _analyticsServiceMock = new Mock<IAnalyticsService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<IAnalyticsService>();

                    services.AddSingleton(
                        _analyticsServiceMock.Object);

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
    public async Task GetEntityCount_ReturnsOk()
    {
        var response = _client.GetAsync(
            "/analytics/entitycount");

        Assert.That((await response).StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetKpis_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/kpis");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetStoreCategory_ReturnsOk()
    {
        var result = new PaginatedResponse<StoreCategorySales>
        {
            Data = new List<StoreCategorySales>(),
            TotalRecords = 0,
            PageNumber = 1,
            PageSize = 10
        };

        _analyticsServiceMock
            .Setup(x => x.GetSalesByStoreAndCategoryAsync(
                1, 10, null, null, null))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/analytics/store-category?pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetStoreCategory_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-category?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetStoreCategory_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-category?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetStoreCategory_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-category?pageNumber=1&pageSize=10" +
            "&startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetStoreProduct_ReturnsOk()
    {
        var result = new PaginatedResponse<StoreProductSales>
        {
            Data = new List<StoreProductSales>(),
            TotalRecords = 0,
            PageNumber = 1,
            PageSize = 10
        };

        _analyticsServiceMock
            .Setup(x => x.GetSalesByStoreAndProductAsync(
                1, 10, null, null, null))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/analytics/store-product?pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetStoreProduct_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-product?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetStoreProduct_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-product?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetStoreProduct_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-product?pageNumber=1&pageSize=10" +
            "&startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetStores_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/stores");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetStores_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/stores?startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetProducts_ReturnsOk()
    {
        var result = new PaginatedResponse<ProductSalesPerformance>
        {
            Data = new List<ProductSalesPerformance>(),
            TotalRecords = 0,
            PageNumber = 1,
            PageSize = 10
        };

        _analyticsServiceMock
            .Setup(x => x.GetProductPerformanceAsync(
                1, 10, null, null))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/analytics/products?pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetProducts_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/products?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetProducts_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/products?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetProducts_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/products?pageNumber=1&pageSize=10" +
            "&startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetCategories_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/categories");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetCategories_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/categories?startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    // Brands

    [Test]
    public async Task GetBrands_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/brands");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetDailyTrend_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/daily-trend");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetWeeklyTrend_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/weekly-trend");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetMonthlyTrend_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/monthly-trend");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetYearlyTrend_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/yearly-trend");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetFilteredKpis_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/kpis/filtered" +
            "?startDate=2025-01-01&endDate=2025-02-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetFilteredKpis_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/kpis/filtered" +
            "?startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetFilteredDailySales_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/daily-sales/filtered" +
            "?startDate=2025-01-01&endDate=2025-02-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetFilteredDailySales_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/daily-sales/filtered" +
            "?startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetFilteredStoreCategory_ReturnsOk()
    {
        var response = await _client.GetAsync(
            "/analytics/store-category/filtered" +
            "?startDate=2025-01-01&endDate=2025-02-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetFilteredStoreCategory_InvalidDateRange_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/analytics/store-category/filtered" +
            "?startDate=2025-02-01&endDate=2025-01-01");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }
}