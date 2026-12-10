using System.Net;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using Server.DTOs;
using Server.Interfaces;
using Server.Models;

namespace Server.Tests.Routes;

[TestFixture]
public class UserRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<IUserService> _userServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _userServiceMock = new Mock<IUserService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<IUserService>();

                    services.AddSingleton(
                        _userServiceMock.Object);

                    services.AddAuthentication(options =>
                    {
                        options.DefaultAuthenticateScheme = "UserTestScheme";
                        options.DefaultChallengeScheme = "UserTestScheme";
                    })
                    .AddScheme<AuthenticationSchemeOptions, UserTestAuthHandler>(
                        "UserTestScheme", options => { });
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

    private void SetIdentity(string role = "admin", string userId = "U001")
    {
        _client.DefaultRequestHeaders.Remove("X-Test-Role");
        _client.DefaultRequestHeaders.Remove("X-Test-UserId");

        _client.DefaultRequestHeaders.Add("X-Test-Role", role);
        _client.DefaultRequestHeaders.Add("X-Test-UserId", userId);
    }


    [Test]
    public async Task GetAllUsers_ReturnsOk()
    {
        SetIdentity();

        var result = new PaginatedResponse<UserResponse>
        {
            Data = new List<UserResponse>(),
            TotalRecords = 0,
            PageNumber = 1,
            PageSize = 10
        };

        _userServiceMock
            .Setup(x => x.GetAllUsersAsync(1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync("/users/");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetAllUsers_NonAdmin_ReturnsForbidden()
    {
        SetIdentity("user", "U001");

        var response = await _client.GetAsync("/users/");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Forbidden));
    }

    [Test]
    public async Task GetAllUsers_InvalidPage_ReturnsBadRequest()
    {
        SetIdentity();

        var response = await _client.GetAsync(
            "/users/?pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetAllUsers_InvalidPageSize_ReturnsBadRequest()
    {
        SetIdentity();

        var response = await _client.GetAsync(
            "/users/?pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task GetAllUsers_PageSizeAboveLimit_ReturnsBadRequest()
    {
        SetIdentity();

        var response = await _client.GetAsync(
            "/users/?pageNumber=1&pageSize=101");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task GetUserById_Admin_ReturnsOk()
    {
        SetIdentity();

        var user = new User
        {
            user_id = "U002"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U002"))
            .ReturnsAsync(user);

        var response = await _client.GetAsync("/users/U002");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetUserById_OwnProfile_ReturnsOk()
    {
        SetIdentity("user", "U001");

        var user = new User
        {
            user_id = "U001"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U001"))
            .ReturnsAsync(user);

        var response = await _client.GetAsync("/users/U001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task GetUserById_OtherProfile_ReturnsForbidden()
    {
        SetIdentity("user", "U001");

        var user = new User
        {
            user_id = "U002"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U002"))
            .ReturnsAsync(user);

        var response = await _client.GetAsync("/users/U002");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Forbidden));
    }

    [Test]
    public async Task GetUserById_ReturnsNotFound()
    {
        SetIdentity();

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U999"))
            .ReturnsAsync((User?)null);

        var response = await _client.GetAsync("/users/U999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }


    [Test]
    public async Task SearchUsers_ReturnsOk()
    {
        SetIdentity();

        var result = new PaginatedResponse<UserResponse>
        {
            Data = new List<UserResponse>(),
            TotalRecords = 0,
            PageNumber = 1,
            PageSize = 10
        };

        _userServiceMock
            .Setup(x => x.SearchUsersAsync("Test", 1, 10))
            .ReturnsAsync(result);

        var response = await _client.GetAsync(
            "/users/search?searchTerm=Test&pageNumber=1&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task SearchUsers_NonAdmin_ReturnsForbidden()
    {
        SetIdentity("user", "U001");

        var response = await _client.GetAsync(
            "/users/search?searchTerm=Test");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Forbidden));
    }

    [Test]
    public async Task SearchUsers_InvalidPage_ReturnsBadRequest()
    {
        SetIdentity();

        var response = await _client.GetAsync(
            "/users/search?searchTerm=Test&pageNumber=0&pageSize=10");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task SearchUsers_InvalidPageSize_ReturnsBadRequest()
    {
        SetIdentity();

        var response = await _client.GetAsync(
            "/users/search?searchTerm=Test&pageNumber=1&pageSize=0");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task SearchUsers_PageSizeAboveLimit_ReturnsBadRequest()
    {
        SetIdentity();

        var response = await _client.GetAsync(
            "/users/search?searchTerm=Test&pageNumber=1&pageSize=101");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }


    [Test]
    public async Task UpdateUser_Admin_ReturnsOk()
    {
        SetIdentity();

        var existingUser = new User
        {
            user_id = "U002"
        };

        var request = new UpdateRequest
        {
            user_id = "U002"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U002"))
            .ReturnsAsync(existingUser);

        _userServiceMock
            .Setup(x => x.UpdateUserAsync(
                It.IsAny<UpdateRequest>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/users/U002", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task UpdateUser_OwnProfile_ReturnsOk()
    {
        SetIdentity("user", "U001");

        var existingUser = new User
        {
            user_id = "U001",
            user_role = "user"
        };

        var request = new UpdateRequest
        {
            user_id = "U001",
            user_role = "admin"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U001"))
            .ReturnsAsync(existingUser);

        _userServiceMock
            .Setup(x => x.UpdateUserAsync(
                It.IsAny<UpdateRequest>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/users/U001", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task UpdateUser_OtherProfile_ReturnsForbidden()
    {
        SetIdentity("user", "U001");

        var request = new UpdateRequest
        {
            user_id = "U002"
        };

        var response = await _client.PutAsJsonAsync(
            "/users/U002", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Forbidden));
    }

    [Test]
    public async Task UpdateUser_IdMismatch_ReturnsBadRequest()
    {
        SetIdentity();

        var request = new UpdateRequest
        {
            user_id = "U002"
        };

        var response = await _client.PutAsJsonAsync(
            "/users/U001", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task UpdateUser_ReturnsNotFound()
    {
        SetIdentity();

        var request = new UpdateRequest
        {
            user_id = "U001"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U001"))
            .ReturnsAsync((User?)null);

        var response = await _client.PutAsJsonAsync(
            "/users/U001", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }

    [Test]
    public async Task UpdateUser_ReturnsConflict()
    {
        SetIdentity();

        var existingUser = new User
        {
            user_id = "U001"
        };

        var request = new UpdateRequest
        {
            user_id = "U001"
        };

        _userServiceMock
            .Setup(x => x.GetUserByIdAsync("U001"))
            .ReturnsAsync(existingUser);

        _userServiceMock
            .Setup(x => x.UpdateUserAsync(
                It.IsAny<UpdateRequest>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/users/U001", request);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Conflict));
    }


    [Test]
    public async Task DeleteUser_Admin_ReturnsOk()
    {
        SetIdentity();

        _userServiceMock
            .Setup(x => x.DeleteUserAsync("U001"))
            .ReturnsAsync(true);

        var response = await _client.DeleteAsync("/users/U001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task DeleteUser_NonAdmin_ReturnsForbidden()
    {
        SetIdentity("user", "U001");

        var response = await _client.DeleteAsync("/users/U001");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.Forbidden));
    }

    [Test]
    public async Task DeleteUser_ReturnsNotFound()
    {
        SetIdentity();

        _userServiceMock
            .Setup(x => x.DeleteUserAsync("U999"))
            .ReturnsAsync(false);

        var response = await _client.DeleteAsync("/users/U999");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }
}


public class UserTestAuthHandler
    : AuthenticationHandler<AuthenticationSchemeOptions>
{
    public UserTestAuthHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder)
        : base(options, logger, encoder)
    {
    }

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var role = Request.Headers["X-Test-Role"].ToString();
        var userId = Request.Headers["X-Test-UserId"].ToString();

        if (string.IsNullOrWhiteSpace(role))
            role = "user";

        if (string.IsNullOrWhiteSpace(userId))
            userId = "U001";

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId),
            new Claim(ClaimTypes.Role, role)
        };

        var identity = new ClaimsIdentity(
            claims, Scheme.Name);

        var principal = new ClaimsPrincipal(identity);

        var ticket = new AuthenticationTicket(
            principal, Scheme.Name);

        return Task.FromResult(
            AuthenticateResult.Success(ticket));
    }
}