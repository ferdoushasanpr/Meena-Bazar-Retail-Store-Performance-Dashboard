using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Hubs;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class NotificationServiceTest
{
    private ApplicationDbContext _context = null!;
    private FakeHubContext _hubContext = null!;
    private NotificationService _notificationService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _hubContext = new FakeHubContext();
        _notificationService = new NotificationService(_hubContext, _context);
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
        }
    ];

    private static List<Notification> CreateSampleNotifications() =>
    [
        new Notification
        {
            notification_id = "N0001",
            user_id = "U00001",
            message = "Order ORD001 placed",
            isRead = 0,
            createdAt = new DateTime(2026, 12, 1, 10, 0, 0)
        },
        new Notification
        {
            notification_id = "N0002",
            user_id = "U00002",
            message = "Order ORD002 delivered",
            isRead = 1,
            createdAt = new DateTime(2026, 12, 2, 11, 0, 0)
        }
    ];

    [Test]
    public async Task GetNotificationsAsync_ReturnsJoinedNotificationsOrderedDescending()
    {
        await _context.DemoUsers.AddRangeAsync(CreateSampleUsers());
        await _context.DemoNotifications.AddRangeAsync(CreateSampleNotifications());
        await _context.SaveChangesAsync();

        var result = (await _notificationService.GetNotificationsAsync()).ToList();

        Assert.That(result.Count, Is.EqualTo(2));
        Assert.That(result[0].notification_id, Is.EqualTo("N0002"));
        Assert.That(result[0].user_name, Is.EqualTo("Nusrat Jahan"));
        Assert.That(result[0].message, Is.EqualTo("Order ORD002 delivered"));
        Assert.That(result[0].isRead, Is.EqualTo(1));
        Assert.That(result[1].notification_id, Is.EqualTo("N0001"));
        Assert.That(result[1].user_name, Is.EqualTo("Rafiq Ahmed"));
    }

    [Test]
    public async Task GetNotificationsAsync_MoreThan20Notifications_ReturnsAtMost20Items()
    {
        await _context.DemoUsers.AddRangeAsync(CreateSampleUsers());

        var notifications = Enumerable.Range(1, 25)
            .Select(i => new Notification
            {
                notification_id = $"N{i:D4}",
                user_id = "U00001",
                message = $"Notification {i}",
                isRead = 0,
                createdAt = new DateTime(2026, 12, 1, 0, 0, 0).AddMinutes(i)
            })
            .ToList();

        await _context.DemoNotifications.AddRangeAsync(notifications);
        await _context.SaveChangesAsync();

        var result = (await _notificationService.GetNotificationsAsync()).ToList();

        Assert.That(result.Count, Is.EqualTo(20));
        Assert.That(result.First().notification_id, Is.EqualTo("N0025"));
        Assert.That(result.Last().notification_id, Is.EqualTo("N0006"));
    }

    [Test]
    public async Task AddNotificationAsync_EmptyTable_GeneratesN0001SetsTimestampAndBroadcastsViaSignalR()
    {
        await _context.DemoUsers.AddRangeAsync(CreateSampleUsers());
        await _context.SaveChangesAsync();

        var notification = new Notification
        {
            user_id = "U00001",
            message = "New stock arrived at Dhaka warehouse"
        };

        var result = await _notificationService.AddNotificationAsync(notification);

        Assert.That(result, Is.True);
        Assert.That(notification.notification_id, Is.EqualTo("N0001"));
        Assert.That(notification.createdAt, Is.Not.EqualTo(default(DateTime)));

        var savedNotification = await _context.DemoNotifications
            .FirstOrDefaultAsync(n => n.notification_id == "N0001");

        Assert.That(savedNotification, Is.Not.Null);
        Assert.That(savedNotification!.user_id, Is.EqualTo("U00001"));
        Assert.That(savedNotification.message, Is.EqualTo("New stock arrived at Dhaka warehouse"));
        Assert.That(savedNotification.isRead, Is.EqualTo(0));

        Assert.That(_hubContext.ClientProxy.SentMessages.Count, Is.EqualTo(1));
        Assert.That(_hubContext.ClientProxy.SentMessages[0].MethodName, Is.EqualTo("ReceiveNotification"));

        var payload = _hubContext.ClientProxy.SentMessages[0].Args.FirstOrDefault() as NotificationResponse;
        Assert.That(payload, Is.Not.Null);
        Assert.That(payload!.notification_id, Is.EqualTo("N0001"));
        Assert.That(payload.user_name, Is.EqualTo("Rafiq Ahmed"));
        Assert.That(payload.message, Is.EqualTo("New stock arrived at Dhaka warehouse"));
    }

    [Test]
    public async Task AddNotificationAsync_ExistingNotifications_IncrementsIdFromLatestNotification()
    {
        await _context.DemoUsers.AddRangeAsync(CreateSampleUsers());
        await _context.DemoNotifications.AddRangeAsync(CreateSampleNotifications());
        await _context.SaveChangesAsync();

        var notification = new Notification
        {
            user_id = "U00002",
            message = "Payment verified"
        };

        var result = await _notificationService.AddNotificationAsync(notification);

        Assert.That(result, Is.True);
        Assert.That(notification.notification_id, Is.EqualTo("N0003"));
    }

    [Test]
    public async Task ReadNotificationAsync_ExistingNotification_MarksAsReadAndReturnsTrue()
    {
        await _context.DemoUsers.AddRangeAsync(CreateSampleUsers());
        await _context.DemoNotifications.AddRangeAsync(CreateSampleNotifications());
        await _context.SaveChangesAsync();

        var responseDto = new NotificationResponse
        {
            notification_id = "N0001",
            user_name = "Rafiq Ahmed",
            message = "Order ORD001 placed",
            isRead = 0,
            createdAt = new DateTime(2026, 12, 1, 10, 0, 0)
        };

        var result = await _notificationService.ReadNotificationAsync(responseDto);

        Assert.That(result, Is.True);

        var updatedNotification = await _context.DemoNotifications
            .FirstOrDefaultAsync(n => n.notification_id == "N0001");

        Assert.That(updatedNotification, Is.Not.Null);
        Assert.That(updatedNotification!.isRead, Is.EqualTo(1));
    }

    [Test]
    public async Task ReadNotificationAsync_NonExistingNotification_ReturnsFalse()
    {
        var responseDto = new NotificationResponse
        {
            notification_id = "N9999",
            user_name = "Unknown",
            message = "Missing notification",
            isRead = 0
        };

        var result = await _notificationService.ReadNotificationAsync(responseDto);

        Assert.That(result, Is.False);
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }

    private sealed class FakeHubContext : IHubContext<NotificationHub>
    {
        public FakeHubClients HubClients { get; } = new();
        public FakeClientProxy ClientProxy => HubClients.AllProxy;
        public IHubClients Clients => HubClients;
        public IGroupManager Groups => throw new NotImplementedException();
    }

    private sealed class FakeHubClients : IHubClients
    {
        public FakeClientProxy AllProxy { get; } = new();
        public IClientProxy All => AllProxy;
        public IClientProxy AllExcept(IReadOnlyList<string> excludedConnectionIds) => throw new NotImplementedException();
        public IClientProxy Client(string connectionId) => throw new NotImplementedException();
        public IClientProxy Clients(IReadOnlyList<string> connectionIds) => throw new NotImplementedException();
        public IClientProxy Group(string groupName) => throw new NotImplementedException();
        public IClientProxy GroupExcept(string groupName, IReadOnlyList<string> excludedConnectionIds) => throw new NotImplementedException();
        public IClientProxy Groups(IReadOnlyList<string> groupNames) => throw new NotImplementedException();
        public IClientProxy User(string userId) => throw new NotImplementedException();
        public IClientProxy Users(IReadOnlyList<string> userIds) => throw new NotImplementedException();
    }

    private sealed class FakeClientProxy : IClientProxy
    {
        public List<(string MethodName, object?[] Args)> SentMessages { get; } = [];

        public Task SendCoreAsync(string method, object?[] args, CancellationToken cancellationToken = default)
        {
            SentMessages.Add((method, args));
            return Task.CompletedTask;
        }
    }
}