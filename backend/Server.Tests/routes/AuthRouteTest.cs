using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;
using Server.DTOs;
using Server.Interfaces;

namespace Server.Tests.Routes;

[TestFixture]
public class AuthRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<IAuthService> _authServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _authServiceMock = new Mock<IAuthService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<IAuthService>();

                    services.AddSingleton(
                        _authServiceMock.Object);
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
    public async Task Register_ReturnsOk()
    {
        var request = new
        {
            user_name = "Test User",
            user_email = "test@example.com",
            password = "Test@123"
        };

        _authServiceMock
            .Setup(x => x.RegisterAsync(
                It.IsAny<RegisterRequest>()))
            .ReturnsAsync(new AuthResponse());

        var response = await _client.PostAsJsonAsync(
            "/auth/register", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task Register_ReturnsConflict()
    {
        var request = new
        {
            user_name = "Test User",
            user_email = "test@example.com",
            password = "Test@123"
        };

        _authServiceMock
            .Setup(x => x.RegisterAsync(
                It.IsAny<RegisterRequest>()))
            .ReturnsAsync((AuthResponse?)null);

        var response = await _client.PostAsJsonAsync(
            "/auth/register", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Conflict));
    }

    [Test]
    public async Task Register_EmptyUsername_ReturnsBadRequest()
    {
        var request = new
        {
            user_name = "",
            user_email = "test@example.com",
            password = "Test@123"
        };

        var response = await _client.PostAsJsonAsync(
            "/auth/register", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task Register_EmptyEmail_ReturnsBadRequest()
    {
        var request = new
        {
            user_name = "Test User",
            user_email = "",
            password = "Test@123"
        };

        var response = await _client.PostAsJsonAsync(
            "/auth/register", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task Register_EmptyPassword_ReturnsBadRequest()
    {
        var request = new
        {
            user_name = "Test User",
            user_email = "test@example.com",
            password = ""
        };

        var response = await _client.PostAsJsonAsync(
            "/auth/register", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task Login_ReturnsOk()
    {
        var request = new
        {
            user_email = "test@example.com",
            password = "Test@123"
        };

        _authServiceMock
            .Setup(x => x.LoginAsync(
                It.IsAny<LoginRequest>()))
            .ReturnsAsync(new AuthResponse());

        var response = await _client.PostAsJsonAsync(
            "/auth/login", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task Login_ReturnsUnauthorized()
    {
        var request = new
        {
            user_email = "test@example.com",
            password = "WrongPassword"
        };

        _authServiceMock
            .Setup(x => x.LoginAsync(
                It.IsAny<LoginRequest>()))
            .ReturnsAsync((AuthResponse?)null);

        var response = await _client.PostAsJsonAsync(
            "/auth/login", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Unauthorized));
    }

    [Test]
    public async Task Login_EmptyEmail_ReturnsBadRequest()
    {
        var request = new
        {
            user_email = "",
            password = "Test@123"
        };

        var response = await _client.PostAsJsonAsync(
            "/auth/login", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task Login_EmptyPassword_ReturnsBadRequest()
    {
        var request = new
        {
            user_email = "test@example.com",
            password = ""
        };

        var response = await _client.PostAsJsonAsync(
            "/auth/login", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }
}