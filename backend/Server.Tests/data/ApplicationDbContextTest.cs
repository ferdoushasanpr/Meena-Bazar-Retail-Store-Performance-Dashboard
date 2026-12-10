using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Models;

namespace Server.Tests.Data;

[TestFixture]
public class ApplicationDbContextTest
{
    private ApplicationDbContext _context = null!;

    [SetUp]
    public void Setup()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(
                Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
    }

    [TearDown]
    public void TearDown()
    {
        _context.Dispose();
    }


    [Test]
    public void DemoCustomers_DbSetExists()
    {
        Assert.That(_context.DemoCustomers, Is.Not.Null);
    }

    [Test]
    public void DemoProducts_DbSetExists()
    {
        Assert.That(_context.DemoProducts, Is.Not.Null);
    }

    [Test]
    public void DemoStores_DbSetExists()
    {
        Assert.That(_context.DemoStores, Is.Not.Null);
    }

    [Test]
    public void DemoSales_DbSetExists()
    {
        Assert.That(_context.DemoSales, Is.Not.Null);
    }

    [Test]
    public void DemoTransactions_DbSetExists()
    {
        Assert.That(_context.DemoTransactions, Is.Not.Null);
    }

    [Test]
    public void DemoUsers_DbSetExists()
    {
        Assert.That(_context.DemoUsers, Is.Not.Null);
    }

    [Test]
    public void DemoNotifications_DbSetExists()
    {
        Assert.That(_context.DemoNotifications, Is.Not.Null);
    }


    [TestCase(typeof(Customer), "customer_id")]
    [TestCase(typeof(Product), "product_id")]
    [TestCase(typeof(Store), "store_id")]
    [TestCase(typeof(Sale), "order_id")]
    [TestCase(typeof(Transaction), "order_item_id")]
    [TestCase(typeof(User), "user_id")]
    [TestCase(typeof(Notification), "notification_id")]
    public void Entity_HasCorrectPrimaryKey(
        Type entityType, string expectedKey)
    {
        var entity = _context.Model.FindEntityType(entityType);

        Assert.That(entity, Is.Not.Null);

        var primaryKey = entity!.FindPrimaryKey();

        Assert.That(primaryKey, Is.Not.Null);

        Assert.That(
            primaryKey!.Properties.Single().Name,
            Is.EqualTo(expectedKey));
    }


    [TestCase(typeof(Customer), "DemoCustomers")]
    [TestCase(typeof(Product), "DemoProducts")]
    [TestCase(typeof(Store), "DemoStores")]
    [TestCase(typeof(Sale), "DemoSales")]
    [TestCase(typeof(Transaction), "DemoTransactions")]
    [TestCase(typeof(User), "DemoUsers")]
    [TestCase(typeof(Notification), "DemoNotifications")]
    public void Entity_HasCorrectTableMapping(
        Type entityType, string expectedTable)
    {
        var entity = _context.Model.FindEntityType(entityType);

        Assert.That(entity, Is.Not.Null);

        Assert.That(
            entity!.GetTableName(),
            Is.EqualTo(expectedTable));

        Assert.That(
            entity.GetSchema(),
            Is.EqualTo("dbo"));
    }


    [Test]
    public void Sale_CustomerRelationship_IsOptional()
    {
        var entity = _context.Model.FindEntityType(typeof(Sale));

        var foreignKey = entity!.GetForeignKeys()
            .Single(x => x.PrincipalEntityType.ClrType == typeof(Customer));

        Assert.That(foreignKey.IsRequired, Is.False);
    }

    [Test]
    public void Sale_StoreRelationship_IsRequired()
    {
        var entity = _context.Model.FindEntityType(typeof(Sale));

        var foreignKey = entity!.GetForeignKeys()
            .Single(x => x.PrincipalEntityType.ClrType == typeof(Store));

        Assert.That(foreignKey.IsRequired, Is.True);
    }

    [Test]
    public void Transaction_SaleRelationship_IsRequired()
    {
        var entity = _context.Model.FindEntityType(typeof(Transaction));

        var foreignKey = entity!.GetForeignKeys()
            .Single(x => x.PrincipalEntityType.ClrType == typeof(Sale));

        Assert.That(foreignKey.IsRequired, Is.True);
    }

    [Test]
    public void Transaction_ProductRelationship_IsRequired()
    {
        var entity = _context.Model.FindEntityType(typeof(Transaction));

        var foreignKey = entity!.GetForeignKeys()
            .Single(x => x.PrincipalEntityType.ClrType == typeof(Product));

        Assert.That(foreignKey.IsRequired, Is.True);
    }

    [Test]
    public void Notification_UserRelationship_IsRequired()
    {
        var entity = _context.Model.FindEntityType(typeof(Notification));

        var foreignKey = entity!.GetForeignKeys()
            .Single(x => x.PrincipalEntityType.ClrType == typeof(User));

        Assert.That(foreignKey.IsRequired, Is.True);
    }


    [TestCase(typeof(Sale), typeof(Customer))]
    [TestCase(typeof(Sale), typeof(Store))]
    [TestCase(typeof(Transaction), typeof(Sale))]
    [TestCase(typeof(Transaction), typeof(Product))]
    [TestCase(typeof(Notification), typeof(User))]
    public void Relationship_HasNoActionDeleteBehavior(
        Type dependentType, Type principalType)
    {
        var entity = _context.Model.FindEntityType(dependentType);

        var foreignKey = entity!.GetForeignKeys()
            .Single(x => x.PrincipalEntityType.ClrType == principalType);

        Assert.That(
            foreignKey.DeleteBehavior,
            Is.EqualTo(DeleteBehavior.NoAction));
    }
}