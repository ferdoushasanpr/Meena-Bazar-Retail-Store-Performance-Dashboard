using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class StoreServiceTest
{
    private ApplicationDbContext _context = null!;
    private StoreService _storeService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(
                databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new ApplicationDbContext(options);
        _storeService = new StoreService(_context);
    }

    [Test]
    public async Task GetAllStoresAsync_ReturnsAllStores()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST003",
                store_name = "Meena Bazar Chattogram",
                city = "Chattogram"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.GetAllStoresAsync();

        Assert.That(result, Is.Not.Null);
        Assert.That(result.Count(), Is.EqualTo(3));
    }


    [Test]
    public async Task GetPaginatedStoresAsync_ReturnsAllPaginatedStores()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST003",
                store_name = "Meena Bazar Chattogram",
                city = "Chattogram"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.GetPaginatedStoresAsync(1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.PageNumber, Is.EqualTo(1));
        Assert.That(result!.PageSize, Is.EqualTo(10));
        Assert.That(result!.TotalRecords, Is.EqualTo(3));
        Assert.That(result!.TotalPages, Is.EqualTo(1));
    }

    [Test]
    public async Task GetStoreByIdAsync_ExistingId_ReturnsStore()
    {
        var store = new Store
        {
            store_id = "ST001",
            store_name = "Meena Bazar Dhanmondi",
            city = "Dhaka"
        };

        await _context.DemoStores.AddAsync(store);
        await _context.SaveChangesAsync();

        var result = await _storeService.GetStoreByIdAsync("ST001");

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.store_id, Is.EqualTo("ST001"));
        Assert.That(result.store_name, Is.EqualTo("Meena Bazar Dhanmondi"));
        Assert.That(result.city, Is.EqualTo("Dhaka"));
    }


    [Test]
    public async Task GetStoreByIdAsync_NonExistingId_ReturnsNull()
    {
        var result = await _storeService.GetStoreByIdAsync("ST999");

        Assert.That(result, Is.Null);
    }


    [Test]
    public async Task SearchStoresAsync_ReturnsAllStores_WithSearchTerm()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST003",
                store_name = "Meena Bazar Chattogram",
                city = "Chattogram"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.SearchStoresAsync("Chattogram", 1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.PageNumber, Is.EqualTo(1));
        Assert.That(result!.PageSize, Is.EqualTo(10));
        Assert.That(result!.TotalRecords, Is.EqualTo(1));
        Assert.That(result!.TotalPages, Is.EqualTo(1));
    }


    [Test]
    public async Task SearchStoresAsync_EmptySearchTerm_ReturnsAllStores()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST003",
                store_name = "Meena Bazar Chattogram",
                city = "Chattogram"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.SearchStoresAsync("");

        Assert.That(result.Data.Count(), Is.EqualTo(3));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
    }


    [Test]
    public async Task SearchStoresAsync_NoMatchingStore_ReturnsEmptyResult()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST003",
                store_name = "Meena Bazar Chattogram",
                city = "Chattogram"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.SearchStoresAsync("Sylhet");

        Assert.That(result.Data, Is.Empty);
        Assert.That(result.TotalRecords, Is.EqualTo(0));
        Assert.That(result.TotalPages, Is.EqualTo(0));
    }


    [Test]
    public async Task AddStoreAsync_CreateStore()
    {
        var store = new Store
        {
            store_name = "Meena Bazar Dhanmondi",
            city = "Dhaka"
        };

        var result = await _storeService.AddStoreAsync(store);

        Assert.That(result, Is.True);
        Assert.That(store.store_id, Is.EqualTo("ST001"));

        var savedStore = await _context.DemoStores
            .FirstOrDefaultAsync(s => s.store_id == "ST001");

        Assert.That(savedStore, Is.Not.Null);
        Assert.That(savedStore!.store_name, Is.EqualTo("Meena Bazar Dhanmondi"));
        Assert.That(savedStore.city, Is.EqualTo("Dhaka"));
    }

    [Test]
    public async Task UpdateStoreAsync_ReturnsUpdatedStore()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();


        var updatedStore = new Store
        {
            store_id = "ST001",
            store_name = "Meena Bazar Dhanmondi",
            city = "Chattogram"
        };

        var result = await _storeService.UpdateStoreAsync(updatedStore);

        Assert.That(result, Is.True);

        var savedStore = await _context.DemoStores
            .FirstOrDefaultAsync(s => s.store_id == "ST001");

        Assert.That(savedStore, Is.Not.Null);
        Assert.That(savedStore!.store_id, Is.EqualTo("ST001"));
        Assert.That(savedStore.store_name, Is.EqualTo("Meena Bazar Dhanmondi"));
        Assert.That(savedStore.city, Is.EqualTo("Chattogram"));
    }


    [Test]
    public async Task UpdateStoreAsync_NonExistingStore_ReturnsFalse()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();


        var updatedStore = new Store
        {
            store_id = "ST002",
            store_name = "Meena Bazar Dhanmondi",
            city = "Chattogram"
        };

        var result = await _storeService.UpdateStoreAsync(updatedStore);

        Assert.That(result, Is.False);
    }


    [Test]
    public async Task DeleteStoreAsync_RemoveExistingStore()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.DeleteStoreAsync("ST001");

        Assert.That(result, Is.True);

        var deletedStore = await _context.DemoStores
        .FirstOrDefaultAsync(s => s.store_id == "ST001");

        Assert.That(deletedStore, Is.Null);
    }

    [Test]
    public async Task DeleteStoreAsync_NonExistingStore_ReturnsFalse()
    {
        var stores = new List<Store>
        {
            new Store
            {
                store_id = "ST001",
                store_name = "Meena Bazar Dhanmondi",
                city = "Dhaka"
            },

            new Store
            {
                store_id = "ST002",
                store_name = "Meena Bazar Gulshan",
                city = "Dhaka"
            }
        };

        await _context.DemoStores.AddRangeAsync(stores);
        await _context.SaveChangesAsync();

        var result = await _storeService.DeleteStoreAsync("ST003");

        Assert.That(result, Is.False);
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}