using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Server.Data;
using Server.DTOs;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class AuthServiceTest
{
    private ApplicationDbContext _context = null!;
    private IConfiguration _configuration = null!;
    private AuthService _authService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Jwt:Key"] = "SuperSecretTestKeyForJwtSigningMustBeAtLeast32Chars!",
            ["Jwt:Issuer"] = "ServerApi",
            ["Jwt:Audience"] = "ServerClient",
            ["Jwt:ExpiresInMinutes"] = "120"
        })
            .Build();

        _context = new ApplicationDbContext(options);
        _authService = new AuthService(_context, _configuration);
    }

    private static User CreateExistingUser(
        string userId = "U00001",
        string email = "rafiq@example.com",
        string plainPassword = "Password123!",
        string role = "user")
    {
        var user = new User
        {
            user_id = userId,
            user_name = "Rafiq Ahmed",
            user_email = email,
            user_role = role,
            user_signup = new DateTime(2026, 11, 1, 9, 0, 0),
            user_last_login_at = new DateTime(2026, 12, 1, 10, 0, 0),
            user_last_active_at = new DateTime(2026, 11, 30, 18, 0, 0)
        };

        var hasher = new PasswordHasher<User>();
        user.user_password_hash = hasher.HashPassword(user, plainPassword);
        return user;
    }


    [Test]
    public async Task RegisterAsync_CreatesUserAndReturnsValidJwtAuthResponse()
    {
        var request = new RegisterRequest
        {
            user_name = "Nusrat Jahan",
            user_email = "nusrat@example.com",
            password = "SecurePassword123!"
        };

        var result = await _authService.RegisterAsync(request);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.UserId, Is.EqualTo("U00001"));
        Assert.That(result.UserName, Is.EqualTo("Nusrat Jahan"));
        Assert.That(result.UserEmail, Is.EqualTo("nusrat@example.com"));
        Assert.That(result.Role, Is.EqualTo("user"));
        Assert.That(result.Token, Is.Not.Empty);
        Assert.That(result.ExpiresAt, Is.GreaterThan(result.ExpiresAt.AddMinutes(-121)));

        var savedUser = await _context.DemoUsers
            .FirstOrDefaultAsync(u => u.user_email == "nusrat@example.com");

        Assert.That(savedUser, Is.Not.Null);
        Assert.That(savedUser!.user_id, Is.EqualTo("U00001"));
        Assert.That(savedUser.user_role, Is.EqualTo("user"));
        Assert.That(savedUser.user_password_hash, Is.Not.EqualTo("SecurePassword123!"));

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(result.Token);
        Assert.That(jwt.Issuer, Is.EqualTo("ServerApi"));
        Assert.That(jwt.Audiences, Contains.Item("ServerClient"));
        Assert.That(jwt.Claims.First(c => c.Type == JwtRegisteredClaimNames.Sub).Value, Is.EqualTo("U00001"));
        Assert.That(jwt.Claims.First(c => c.Type == ClaimTypes.Email).Value, Is.EqualTo("nusrat@example.com"));
        Assert.That(jwt.Claims.First(c => c.Type == ClaimTypes.Role).Value, Is.EqualTo("user"));
    }


    [Test]
    public async Task RegisterAsync_ExistingUsersOnDatabase_IncrementsIdFromLatestUser()
    {
        await _context.DemoUsers.AddAsync(CreateExistingUser(userId: "U00003", email: "existing@example.com"));
        await _context.SaveChangesAsync();

        var request = new RegisterRequest
        {
            user_name = "Tanvir Hasan",
            user_email = "tanvir@example.com",
            password = "Password456!"
        };

        var result = await _authService.RegisterAsync(request);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.UserId, Is.EqualTo("U00004"));
    }

    [Test]
    public async Task RegisterAsync_DuplicateEmail_ReturnsNullAndDoesNotAddUser()
    {
        await _context.DemoUsers.AddAsync(CreateExistingUser(email: "rafiq@example.com"));
        await _context.SaveChangesAsync();

        var request = new RegisterRequest
        {
            user_name = "Another Rafiq",
            user_email = "rafiq@example.com",
            password = "NewPassword123!"
        };

        var result = await _authService.RegisterAsync(request);

        Assert.That(result, Is.Null);
        Assert.That(await _context.DemoUsers.CountAsync(), Is.EqualTo(1));
    }

    [Test]
    public async Task LoginAsync_ValidCredentials_UpdatesLoginTimestampsAndReturnsAuthResponse()
    {
        var previousLogin = new DateTime(2026, 12, 1, 10, 0, 0);
        var existingUser = CreateExistingUser(
            userId: "U00001",
            email: "rafiq@example.com",
            plainPassword: "Password123!",
            role: "admin");
        existingUser.user_last_login_at = previousLogin;

        await _context.DemoUsers.AddAsync(existingUser);
        await _context.SaveChangesAsync();

        var request = new LoginRequest
        {
            user_email = "rafiq@example.com",
            password = "Password123!"
        };

        var result = await _authService.LoginAsync(request);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.UserId, Is.EqualTo("U00001"));
        Assert.That(result.UserEmail, Is.EqualTo("rafiq@example.com"));
        Assert.That(result.Role, Is.EqualTo("admin"));
        Assert.That(result.Token, Is.Not.Empty);

        var updatedUser = await _context.DemoUsers
            .FirstOrDefaultAsync(u => u.user_id == "U00001");

        Assert.That(updatedUser, Is.Not.Null);
        Assert.That(updatedUser!.user_last_active_at, Is.EqualTo(previousLogin));
        Assert.That(updatedUser.user_last_login_at, Is.GreaterThan(previousLogin));
    }

    [Test]
    public async Task LoginAsync_NonExistingEmail_ReturnsNull()
    {
        var request = new LoginRequest
        {
            user_email = "unknown@example.com",
            password = "Password123!"
        };

        var result = await _authService.LoginAsync(request);

        Assert.That(result, Is.Null);
    }

    [Test]
    public async Task LoginAsync_WrongPassword_ReturnsNullWithoutUpdatingLoginTime()
    {
        var originalLogin = new DateTime(2026, 12, 1, 10, 0, 0);
        var existingUser = CreateExistingUser(
            userId: "U00001",
            email: "rafiq@example.com",
            plainPassword: "Password123!");
        existingUser.user_last_login_at = originalLogin;

        await _context.DemoUsers.AddAsync(existingUser);
        await _context.SaveChangesAsync();

        var request = new LoginRequest
        {
            user_email = "rafiq@example.com",
            password = "WrongPassword999!"
        };

        var result = await _authService.LoginAsync(request);

        Assert.That(result, Is.Null);

        var unchangedUser = await _context.DemoUsers
            .FirstOrDefaultAsync(u => u.user_id == "U00001");

        Assert.That(unchangedUser!.user_last_login_at, Is.EqualTo(originalLogin));
    }


    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}