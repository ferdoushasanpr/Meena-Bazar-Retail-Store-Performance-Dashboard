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
public class NotificationRouteTest
{
    private WebApplicationFactory<Program> _factory = null!;
    private Mock<INotificationService> _notificationServiceMock = null!;
    private HttpClient _client = null!;

    [SetUp]
    public void Setup()
    {
        _notificationServiceMock = new Mock<INotificationService>();

        _factory = new WebApplicationFactory<Program>()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<INotificationService>();

                    services.AddSingleton(
                        _notificationServiceMock.Object);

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

    // Get Notifications

    [Test]
    public async Task GetNotifications_ReturnsOk()
    {
        var notifications = new List<NotificationResponse>();

        _notificationServiceMock
            .Setup(x => x.GetNotificationsAsync())
            .ReturnsAsync(notifications);

        var response = await _client.GetAsync(
            "/notifications/");

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    // Add Notification

    [Test]
    public async Task AddNotification_ReturnsOk()
    {
        var notification = new Notification();

        _notificationServiceMock
            .Setup(x => x.AddNotificationAsync(
                It.IsAny<Notification>()))
            .ReturnsAsync(true);

        var response = await _client.PostAsJsonAsync(
            "/notifications/", notification);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task AddNotification_ReturnsBadRequest()
    {
        var notification = new Notification();

        _notificationServiceMock
            .Setup(x => x.AddNotificationAsync(
                It.IsAny<Notification>()))
            .ReturnsAsync(false);

        var response = await _client.PostAsJsonAsync(
            "/notifications/", notification);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    // Read Notification

    [Test]
    public async Task ReadNotification_ReturnsOk()
    {
        var notification = new NotificationResponse
        {
            notification_id = "NT001"
        };

        _notificationServiceMock
            .Setup(x => x.ReadNotificationAsync(
                It.IsAny<NotificationResponse>()))
            .ReturnsAsync(true);

        var response = await _client.PutAsJsonAsync(
            "/notifications/NT001", notification);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.OK));
    }

    [Test]
    public async Task ReadNotification_IdMismatch_ReturnsBadRequest()
    {
        var notification = new NotificationResponse
        {
            notification_id = "NT002"
        };

        var response = await _client.PutAsJsonAsync(
            "/notifications/NT001", notification);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.BadRequest));
    }

    [Test]
    public async Task ReadNotification_ReturnsNotFound()
    {
        var notification = new NotificationResponse
        {
            notification_id = "NT999"
        };

        _notificationServiceMock
            .Setup(x => x.ReadNotificationAsync(
                It.IsAny<NotificationResponse>()))
            .ReturnsAsync(false);

        var response = await _client.PutAsJsonAsync(
            "/notifications/NT999", notification);

        Assert.That(response.StatusCode,
            Is.EqualTo(HttpStatusCode.NotFound));
    }
}