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
public class CustomerRouteTest
{
    private Mock<ICustomerService> _customerServiceMock = null!;
    private WebApplicationFactory<Program> _factory = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _customerServiceMock = new Mock<ICustomerService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<ICustomerService>();

                    services.AddSingleton(_customerServiceMock.Object);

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
    public async Task GetCustomers_ReturnsSuccess()
    {
        var expected = new PaginatedResponse<Customer>
        {
            TotalRecords = 0
        };

        _customerServiceMock
            .Setup(x => x.GetAllCustomersAsync(1, 10))
            .ReturnsAsync(expected);

        var response = await _client.GetAsync("/customers");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetCustomers_InvalidPage_ReturnsBadRequest()
    {
        var response = await _client.GetAsync("/customers?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetCustomerById_ReturnsOk()
    {
        var customer = new Customer
        {
            customer_id = "CUST00001"
        };

        _customerServiceMock
            .Setup(x => x.GetCustomerByIdAsync("CUST00001"))
            .ReturnsAsync(customer);

        var response = await _client.GetAsync("/customers/CUST00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }


    [Test]
    public async Task GetCustomerById_NotFound_Returns404()
    {
        _customerServiceMock
            .Setup(x => x.GetCustomerByIdAsync("CUST00001"))
            .ReturnsAsync((Customer?)null);

        var response = await _client.GetAsync("/customers/CUST00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task SearchCustomers_ReturnsOk()
    {
        var expected = new PaginatedResponse<Customer>
        {
            TotalRecords = 0
        };

        _customerServiceMock
            .Setup(x => x.SearchCustomersAsync("Rahim", 1, 10)).ReturnsAsync(expected);

        var response = await _client.GetAsync(
            "/customers/search?searchTerm=Rahim&pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task SearchCustomers_InvalidPagination_Returns400()
    {
        var response = await _client.GetAsync("/customers/search?searchTerm=Rahim&pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task AddCustomer_ReturnsCreated()
    {
        // Arrange
        var customer = new Customer
        {
            customer_id = "CUST00001"
        };

        _customerServiceMock
            .Setup(x => x.AddCustomerAsync(
                It.IsAny<Customer>()))
            .ReturnsAsync(true);

        // Act
        var response = await _client.PostAsJsonAsync(
            "/customers", customer);

        // Assert
        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Created));
    }


    [Test]
    public async Task AddCustomer_Failed_ReturnsBadRequest()
    {
        var customer = new Customer
        {
            customer_id = "CUST00001"
        };

        _customerServiceMock
            .Setup(x => x.AddCustomerAsync(
                It.IsAny<Customer>()))
            .ReturnsAsync(false);

        var response = await _client.PostAsJsonAsync(
            "/customers", customer);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateCustomer_ReturnsNoContent()
    {
        // Arrange
        var customer = new Customer
        {
            customer_id = "CUST00001"
        };

        _customerServiceMock
            .Setup(x => x.UpdateCustomerAsync(
                It.IsAny<Customer>()))
            .ReturnsAsync(true);

        // Act
        var response = await _client.PutAsJsonAsync(
            "/customers/CUST00001", customer);

        // Assert
        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));
    }


    [Test]
    public async Task UpdateCustomer_IdMismatch_ReturnsBadRequest()
    {
        var customer = new Customer
        {
            customer_id = "CUST00002"
        };

        var response = await _client.PutAsJsonAsync(
            "/customers/CUST00001", customer);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateCustomer_NotFound_Returns404()
    {
        var customer = new Customer
        {
            customer_id = "CUST00001"
        };

        _customerServiceMock
            .Setup(x => x.UpdateCustomerAsync(
                It.IsAny<Customer>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/customers/CUST00001", customer);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task DeleteCustomer_ReturnsNoContent()
    {
        _customerServiceMock
            .Setup(x => x.DeleteCustomerAsync("CUST00001"))
            .ReturnsAsync(true);

        var response = await _client.DeleteAsync(
            "/customers/CUST00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NoContent));
    }


    [Test]
    public async Task DeleteCustomer_NotFound_Returns404()
    {
        _customerServiceMock
            .Setup(x => x.DeleteCustomerAsync("CUST00001"))
            .ReturnsAsync(false);

        var response = await _client.DeleteAsync(
            "/customers/CUST00001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


}