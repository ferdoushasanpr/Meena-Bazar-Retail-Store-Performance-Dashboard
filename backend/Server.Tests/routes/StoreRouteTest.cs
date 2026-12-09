using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;
using Server.Interfaces;
using Server.Models;
using Server.Tests;

namespace Server.Tests.Routes;

[TestFixture]
public class StoreRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<IStoreService> _storeServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _storeServiceMock = new Mock<IStoreService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<IStoreService>();

                    services.AddSingleton(
                        _storeServiceMock.Object);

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
    public async Task GetAllStores_ReturnsOk()
    {
        var stores = new List<Store>
        {
            new Store { store_id = "ST001" },
            new Store { store_id = "ST002" }
        };

        _storeServiceMock
            .Setup(x => x.GetAllStoresAsync())
            .ReturnsAsync(stores);

        var response = await _client.GetAsync("/stores/");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetPaginatedStores_ReturnsOk()
    {
        var result = new PaginatedResponse<Store>
        {
            Data = new List<Store>
            {
                new Store { store_id = "ST001" }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10
        };

        _storeServiceMock
            .Setup(x => x.GetPaginatedStoresAsync(1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/stores/paginated?pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetPaginatedStores_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/stores/paginated?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetPaginatedStores_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/stores/paginated?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetStoreById_ReturnsOk()
    {
        var store = new Store
        {
            store_id = "ST001"
        };

        _storeServiceMock
            .Setup(x => x.GetStoreByIdAsync("ST001"))
            .ReturnsAsync(store);

        var response = await _client.GetAsync("/stores/ST001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetStoreById_ReturnsNotFound()
    {
        _storeServiceMock
            .Setup(x => x.GetStoreByIdAsync("ST999"))
            .ReturnsAsync((Store?)null);

        var response = await _client.GetAsync("/stores/ST999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task SearchStores_ReturnsOk()
    {
        var result = new PaginatedResponse<Store>
        {
            Data = new List<Store>
            {
                new Store { store_id = "ST001" }
            },
            TotalRecords = 1,
            PageNumber = 1,
            PageSize = 10
        };

        _storeServiceMock
            .Setup(x => x.SearchStoresAsync("Dhaka", 1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/stores/search?searchTerm=Dhaka&pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task SearchStores_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/stores/search?searchTerm=Dhaka&pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task SearchStores_InvalidPageSize_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/stores/search?searchTerm=Dhaka&pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task AddStore_ReturnsCreated()
    {
        var store = new Store
        {
            store_id = "ST001"
        };

        _storeServiceMock
            .Setup(x => x.AddStoreAsync(It.IsAny<Store>()))
            .ReturnsAsync(true);

        var response = await _client.PostAsJsonAsync(
            "/stores/", store);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Created));
    }

    [Test]
    public async Task AddStore_ReturnsBadRequest()
    {
        var store = new Store
        {
            store_id = "ST001"
        };

        _storeServiceMock
            .Setup(x => x.AddStoreAsync(It.IsAny<Store>()))
            .ReturnsAsync(false);

        var response = await _client.PostAsJsonAsync(
            "/stores/", store);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateStore_ReturnsNoContent()
    {
        var store = new Store
        {
            store_id = "ST001"
        };

        _storeServiceMock
            .Setup(x => x.UpdateStoreAsync(It.IsAny<Store>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/stores/ST001", store);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));
    }

    [Test]
    public async Task UpdateStore_IdMismatch_ReturnsBadRequest()
    {
        var store = new Store
        {
            store_id = "ST002"
        };

        var response = await _client.PutAsJsonAsync(
            "/stores/ST001", store);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task UpdateStore_ReturnsNotFound()
    {
        var store = new Store
        {
            store_id = "ST001"
        };

        _storeServiceMock
            .Setup(x => x.UpdateStoreAsync(It.IsAny<Store>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/stores/ST001", store);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task DeleteStore_ReturnsNoContent()
    {
        _storeServiceMock
            .Setup(x => x.DeleteStoreAsync("ST001"))
            .ReturnsAsync(true);

        var response = await _client.DeleteAsync("/stores/ST001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));
    }

    [Test]
    public async Task DeleteStore_ReturnsNotFound()
    {
        _storeServiceMock
            .Setup(x => x.DeleteStoreAsync("ST999"))
            .ReturnsAsync(false);

        var response = await _client.DeleteAsync("/stores/ST999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }
}