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

namespace Server.Tests.Routes;

[TestFixture]
public class ProductRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private HttpClient _client = null!;
    private Mock<IProductService> _productServiceMock = null!;

    [SetUp]
    public void Setup()
    {
        _productServiceMock = new Mock<IProductService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<IProductService>();

                    services.AddSingleton(
                        _productServiceMock.Object);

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
    public void Cleanup()
    {
        _client.Dispose();
        _factory.Dispose();
    }



    [Test]
    public async Task GetAllProducts_ReturnsOk()
    {
        var expected = new PaginatedResponse<Product>
        {
            TotalRecords = 0
        };

        _productServiceMock
            .Setup(x => x.GetAllProductsAsync(1, 10))
            .ReturnsAsync(expected);

        var response = await _client.GetAsync("/products");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _productServiceMock.Verify(
            x => x.GetAllProductsAsync(1, 10),
            Times.Once);
    }



    [Test]
    public async Task GetAllProducts_InvalidPagination_ReturnsBadRequest()
    {
        var response = await _client.GetAsync(
            "/products?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));

        _productServiceMock.Verify(
            x => x.GetAllProductsAsync(
                It.IsAny<int>(), It.IsAny<int>()),
            Times.Never);
    }



    [Test]
    public async Task GetProductById_ReturnsOk()
    {
        var product = new Product
        {
            product_id = "P00001"
        };

        _productServiceMock
            .Setup(x => x.GetProductByIdAsync("P00001"))
            .ReturnsAsync(product);

        var response = await _client.GetAsync("/products/P00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetProductById_NotFound_Returns404()
    {
        _productServiceMock
            .Setup(x => x.GetProductByIdAsync("P00001"))
            .ReturnsAsync((Product?)null);

        var response = await _client.GetAsync("/products/P00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task SearchProducts_ReturnsOk()
    {
        var expected = new PaginatedResponse<Product>
        {
            TotalRecords = 0
        };

        _productServiceMock
            .Setup(x => x.SearchProductsAsync("Rice", 1, 10))
            .ReturnsAsync(expected);

        var response = await _client.GetAsync(
            "/products/search?searchTerm=Rice&pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));

        _productServiceMock.Verify(
            x => x.SearchProductsAsync("Rice", 1, 10),
            Times.Once);
    }


    [Test]
    public async Task SearchProducts_InvalidPagination_Returns400()
    {
        var response = await _client.GetAsync(
            "/products/search?searchTerm=Rice&pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));

        _productServiceMock.Verify(
            x => x.SearchProductsAsync(
                It.IsAny<string?>(),
                It.IsAny<int>(),
                It.IsAny<int>()),
            Times.Never);
    }


    [Test]
    public async Task AddProduct_ReturnsCreated()
    {
        var product = new Product
        {
            product_id = "P00001"
        };

        _productServiceMock
            .Setup(x => x.AddProductAsync(It.IsAny<Product>()))
            .ReturnsAsync(true);

        var response = await _client.PostAsJsonAsync(
            "/products", product);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Created));

        _productServiceMock.Verify(
            x => x.AddProductAsync(It.IsAny<Product>()),
            Times.Once);
    }


    [Test]
    public async Task AddProduct_Failed_ReturnsBadRequest()
    {
        var product = new Product
        {
            product_id = "P00001"
        };

        _productServiceMock
            .Setup(x => x.AddProductAsync(It.IsAny<Product>()))
            .ReturnsAsync(false);

        var response = await _client.PostAsJsonAsync(
            "/products", product);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateProduct_ReturnsNoContent()
    {
        var product = new Product
        {
            product_id = "P00001"
        };

        _productServiceMock
            .Setup(x => x.UpdateProductAsync(It.IsAny<Product>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/products/P00001", product);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));
    }


    [Test]
    public async Task UpdateProduct_IdMismatch_ReturnsBadRequest()
    {
        var product = new Product
        {
            product_id = "P00002"
        };

        var response = await _client.PutAsJsonAsync(
            "/products/P00001", product);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));

        _productServiceMock.Verify(
            x => x.UpdateProductAsync(It.IsAny<Product>()),
            Times.Never);
    }


    [Test]
    public async Task UpdateProduct_NotFound_Returns404()
    {
        var product = new Product
        {
            product_id = "P00001"
        };

        _productServiceMock
            .Setup(x => x.UpdateProductAsync(It.IsAny<Product>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/products/P00001", product);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task DeleteProduct_ReturnsNoContent()
    {
        _productServiceMock
            .Setup(x => x.DeleteProductAsync("P00001"))
            .ReturnsAsync(true);

        var response = await _client.DeleteAsync("/products/P00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));
    }


    [Test]
    public async Task DeleteProduct_NotFound_Returns404()
    {
        _productServiceMock
            .Setup(x => x.DeleteProductAsync("P00001"))
            .ReturnsAsync(false);

        var response = await _client.DeleteAsync("/products/P00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }
}