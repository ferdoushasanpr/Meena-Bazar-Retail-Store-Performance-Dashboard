using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class UserServiceTest
{
    private ApplicationDbContext _context = null!;
    private UserService _userService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _userService = new UserService(_context);
    }

    private static List<User> CreateSampleUsers() =>
    [
        new User
        {
            user_id = "U00001",
            user_name = "Rafiq Ahmed",
            user_email = "rafiq@example.com",
            user_password_hash = "hashed_pw_1",
            user_role = "admin",
            user_signup = new DateTime(2026, 11, 1, 9, 0, 0),
            user_last_login_at = new DateTime(2026, 12, 1, 10, 0, 0),
            user_last_active_at = new DateTime(2026, 12, 1, 10, 15, 0)
        },
        new User
        {
            user_id = "U00002",
            user_name = "Nusrat Jahan",
            user_email = "nusrat@example.com",
            user_password_hash = "hashed_pw_2",
            user_role = "user",
            user_signup = new DateTime(2026, 11, 5, 11, 30, 0),
            user_last_login_at = new DateTime(2026, 12, 2, 14, 0, 0),
            user_last_active_at = new DateTime(2026, 12, 2, 14, 20, 0)
        },
        new User
        {
            user_id = "U00003",
            user_name = "Tanvir Hasan",
            user_email = "tanvir@example.com",
            user_password_hash = "hashed_pw_3",
            user_role = "manager",
            user_signup = new DateTime(2026, 11, 10, 16, 45, 0),
            user_last_login_at = new DateTime(2026, 12, 3, 8, 30, 0),
            user_last_active_at = new DateTime(2026, 12, 3, 9, 0, 0)
        }
    ];

    [Test]
    public async Task GetAllUsersAsync_ReturnsPaginatedUsers()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.GetAllUsersAsync(1, 2);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(2));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(2));
        Assert.That(result.Data.Count(), Is.EqualTo(2));
        Assert.That(result.Data.First().user_id, Is.EqualTo("U00003"));
        Assert.That(result.Data.Last().user_id, Is.EqualTo("U00002"));
    }

    [Test]
    public async Task GetUserByIdAsync_ExistingId_ReturnsUser()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.GetUserByIdAsync("U00001");

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.user_id, Is.EqualTo("U00001"));
        Assert.That(result.user_name, Is.EqualTo("Rafiq Ahmed"));
        Assert.That(result.user_email, Is.EqualTo("rafiq@example.com"));
        Assert.That(result.user_role, Is.EqualTo("admin"));
    }

    [Test]
    public async Task GetUserByIdAsync_NonExistingId_ReturnsNull()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.GetUserByIdAsync("U99999");

        Assert.That(result, Is.Null);
    }

    [Test]
    public async Task SearchUsersAsync_MatchingSearchTerm_ReturnsMatchingUsers()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.SearchUsersAsync("manager", 1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(10));
        Assert.That(result.Data.Count(), Is.EqualTo(1));
        Assert.That(result.Data.Single().user_id, Is.EqualTo("U00003"));
    }

    [Test]
    public async Task SearchUsersAsync_EmptySearchTerm_ReturnsAllUsers()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.SearchUsersAsync("");

        Assert.That(result.Data.Count(), Is.EqualTo(3));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(1));
    }

    [Test]
    public async Task SearchUsersAsync_NoMatchingSearchTerm_ReturnsEmptyData()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.SearchUsersAsync("nonexistent@example.com");

        Assert.That(result.Data, Is.Empty);
    }

    [Test]
    public async Task AddUserAsync_GeneratesUser()
    {
        var user = new User
        {
            user_name = "Farhana Rahman",
            user_email = "farhana@example.com",
            user_password_hash = "plain_or_prehashed_password",
            user_role = ""
        };

        var result = await _userService.AddUserAsync(user);

        Assert.That(result, Is.True);
        Assert.That(user.user_id, Is.EqualTo("U00001"));
        Assert.That(user.user_role, Is.EqualTo("user"));
        Assert.That(user.user_signup, Is.Not.EqualTo(default(DateTime)));
        Assert.That(user.user_last_login_at, Is.Not.EqualTo(default(DateTime)));
        Assert.That(user.user_last_active_at, Is.Not.EqualTo(default(DateTime)));

        var savedUser = await _context.DemoUsers
            .FirstOrDefaultAsync(u => u.user_email == "farhana@example.com");

        Assert.That(savedUser, Is.Not.Null);
        Assert.That(savedUser!.user_id, Is.EqualTo("U00001"));
    }

    [Test]
    public async Task AddUserAsync_DuplicateEmail_ReturnsFalse()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var duplicateUser = new User
        {
            user_name = "Duplicate Rafiq",
            user_email = "rafiq@example.com",
            user_password_hash = "hashed_pw_dup",
            user_role = "user"
        };

        var result = await _userService.AddUserAsync(duplicateUser);

        Assert.That(result, Is.False);
        Assert.That(await _context.DemoUsers.CountAsync(), Is.EqualTo(3));
    }

    [Test]
    public async Task AddUserAsync_MissingEmailOrPasswordHash_ReturnsFalse()
    {
        var missingEmailUser = new User
        {
            user_name = "No Email",
            user_email = "",
            user_password_hash = "hashed_pw",
            user_role = "user"
        };

        var missingPasswordUser = new User
        {
            user_name = "No Password",
            user_email = "nopass@example.com",
            user_password_hash = "   ",
            user_role = "user"
        };

        Assert.That(await _userService.AddUserAsync(missingEmailUser), Is.False);
        Assert.That(await _userService.AddUserAsync(missingPasswordUser), Is.False);
    }

    [Test]
    public async Task UpdateUserAsync_ExistingUserWithNewPassword_UpdatesFieldsAndHashesPassword()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var updateRequest = new UpdateRequest
        {
            user_id = "U00002",
            user_name = "Nusrat Jahan Updated",
            user_email = "nusrat.updated@example.com",
            user_role = "admin",
            updated_password = "NewSecurePassword123!"
        };

        var result = await _userService.UpdateUserAsync(updateRequest);

        Assert.That(result, Is.True);

        var savedUser = await _context.DemoUsers
            .FirstOrDefaultAsync(u => u.user_id == "U00002");

        Assert.That(savedUser, Is.Not.Null);
        Assert.That(savedUser!.user_name, Is.EqualTo("Nusrat Jahan Updated"));
        Assert.That(savedUser.user_email, Is.EqualTo("nusrat.updated@example.com"));
        Assert.That(savedUser.user_role, Is.EqualTo("admin"));
        Assert.That(savedUser.user_password_hash, Is.Not.EqualTo("hashed_pw_2"));

        var hasher = new PasswordHasher<User>();
        var verification = hasher.VerifyHashedPassword(
            savedUser,
            savedUser.user_password_hash,
            "NewSecurePassword123!");

        Assert.That(verification, Is.Not.EqualTo(PasswordVerificationResult.Failed));
    }

    [Test]
    public async Task UpdateUserAsync_DuplicateEmailOnAnotherUser_ReturnsFalse()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var updateRequest = new UpdateRequest
        {
            user_id = "U00002",
            user_name = "Nusrat Jahan",
            user_email = "rafiq@example.com",
            user_role = "user",
            updated_password = null
        };

        var result = await _userService.UpdateUserAsync(updateRequest);

        Assert.That(result, Is.False);
    }

    [Test]
    public async Task UpdateUserAsync_NonExistingId_ReturnsFalse()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var updateRequest = new UpdateRequest
        {
            user_id = "U99999",
            user_name = "Missing User",
            user_email = "missing@example.com",
            user_role = "user",
            updated_password = null
        };

        var result = await _userService.UpdateUserAsync(updateRequest);

        Assert.That(result, Is.False);
    }

    [Test]
    public async Task DeleteUserAsync_ExistingUser_RemovesUser()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.DeleteUserAsync("U00001");

        Assert.That(result, Is.True);

        var deletedUser = await _context.DemoUsers
            .FirstOrDefaultAsync(u => u.user_id == "U00001");

        Assert.That(deletedUser, Is.Null);
    }

    [Test]
    public async Task DeleteUserAsync_NonExistingId_ReturnsFalse()
    {
        var users = CreateSampleUsers();
        await _context.DemoUsers.AddRangeAsync(users);
        await _context.SaveChangesAsync();

        var result = await _userService.DeleteUserAsync("U99999");

        Assert.That(result, Is.False);
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}