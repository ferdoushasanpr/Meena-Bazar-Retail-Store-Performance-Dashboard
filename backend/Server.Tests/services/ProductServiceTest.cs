using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class ProductServiceTest
{
    private ApplicationDbContext _context = null!;
    private ProductService _productService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()).Options;
        _context = new ApplicationDbContext(options);
        _productService = new ProductService(_context);
    }

    private static List<Product> CreateSampleProducts() => [
        new Product
        {
            product_id = "P00001",
            product_name = "Basmati Rice 5kg",
            category = "Grains",
            brand = "Pran",
            unit_cost = 650,
            unit_price = 720,
            vat_rate = 5
        },
        new Product
        {
            product_id = "P00002",
            product_name = "Soybean Oil 2L",
            category = "Cooking Oil",
            brand = "Rupchanda",
            unit_cost = 340,
            unit_price = 380,
            vat_rate = 15
        },
        new Product
        {
            product_id = "P00003",
            product_name = "Full Cream Milk Powder 500g",
            category = "Dairy",
            brand = "Dano",
            unit_cost = 410,
            unit_price = 450,
            vat_rate = 5
        }
    ];


    [Test]
    public async Task GetAllProductsAsync_ReturnsAllProducts()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.GetAllProductsAsync(1, 2);
        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(2));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(2));
        Assert.That(result.Data.Count(), Is.EqualTo(2));
        Assert.That(result.Data.First().product_id, Is.EqualTo("P00003"));
        Assert.That(result.Data.Last().product_id, Is.EqualTo("P00002"));
    }


    [Test]
    public async Task GetProductByIdAsync_ExistingId_ReturnsProduct()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.GetProductByIdAsync("P00002");

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.product_id, Is.EqualTo("P00002"));
        Assert.That(result.product_name, Is.EqualTo("Soybean Oil 2L"));
        Assert.That(result.category, Is.EqualTo("Cooking Oil"));
        Assert.That(result.brand, Is.EqualTo("Rupchanda"));
        Assert.That(result.unit_cost, Is.EqualTo(340));
        Assert.That(result.unit_price, Is.EqualTo(380));
        Assert.That(result.vat_rate, Is.EqualTo(15));
    }


    [Test]
    public async Task GetProductByIdAsync_NonExistingId_ReturnsNull()
    {
        var result = await _productService.GetProductByIdAsync("P00004");

        Assert.That(result, Is.Null);
    }


    [Test]
    public async Task SearchProductsAsync_WithSearchTerm_ReturnsAllProducts()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.SearchProductsAsync("Dano", 1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result.PageNumber, Is.EqualTo(1));
        Assert.That(result.PageSize, Is.EqualTo(10));
        Assert.That(result.TotalRecords, Is.EqualTo(1));
        Assert.That(result.TotalPages, Is.EqualTo(1));
        Assert.That(result.Data.Single().product_id, Is.EqualTo("P00003"));
    }


    [Test]
    public async Task SearchProductsAsync_EmptySearchTerm_ReturnsAllProducts()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.SearchProductsAsync("");

        Assert.That(result.Data.Count(), Is.EqualTo(3));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
        Assert.That(result.TotalPages, Is.EqualTo(1));
    }


    [Test]
    public async Task SearchProductsAsync_NoMatchingProduct_ReturnsEmptyResult()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.SearchProductsAsync("NonExistentBrand");

        Assert.That(result.Data, Is.Empty);
        Assert.That(result.TotalRecords, Is.EqualTo(0));
        Assert.That(result.TotalPages, Is.EqualTo(0));
    }


    [Test]
    public async Task AddProductAsync_GeneratesProduct()
    {
        var product = new Product
        {
            product_name = "Miniket Rice 10kg",
            category = "Grains",
            brand = "ACI",
            unit_cost = 680,
            unit_price = 750,
            vat_rate = 5
        };

        var result = await _productService.AddProductAsync(product);

        Assert.That(result, Is.True);
        Assert.That(product.product_id, Is.EqualTo("P00001"));

        var savedProduct = await _context.DemoProducts
            .FirstOrDefaultAsync(p => p.product_id == "P00001");

        Assert.That(savedProduct, Is.Not.Null);
        Assert.That(savedProduct!.product_name, Is.EqualTo("Miniket Rice 10kg"));
        Assert.That(savedProduct.brand, Is.EqualTo("ACI"));
    }


    [Test]
    public async Task UpdateProductAsync_ExistingId_UpdatesFieldsAndReturnsTrue()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var updatedProduct = new Product
        {
            product_id = "P00001",
            product_name = "Basmati Rice Premium 5kg",
            category = "Grains",
            brand = "Pran",
            unit_cost = 700,
            unit_price = 790,
            vat_rate = 7.5
        };

        var result = await _productService.UpdateProductAsync(updatedProduct);

        Assert.That(result, Is.True);

        var savedProduct = await _context.DemoProducts
            .FirstOrDefaultAsync(p => p.product_id == "P00001");

        Assert.That(savedProduct, Is.Not.Null);
        Assert.That(savedProduct!.product_name, Is.EqualTo("Basmati Rice Premium 5kg"));
        Assert.That(savedProduct.unit_cost, Is.EqualTo(700));
        Assert.That(savedProduct.unit_price, Is.EqualTo(790));
        Assert.That(savedProduct.vat_rate, Is.EqualTo(7.5));
    }


    [Test]
    public async Task UpdateProductAsync_NonExistingId_ReturnsFalse()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var updatedProduct = new Product
        {
            product_id = "P99999",
            product_name = "Missing Product",
            category = "Misc",
            brand = "Generic",
            unit_cost = 10,
            unit_price = 20,
            vat_rate = 0
        };

        var result = await _productService.UpdateProductAsync(updatedProduct);

        Assert.That(result, Is.False);
    }

    [Test]
    public async Task DeleteProductAsync_ExistingId_RemovesProduct()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.DeleteProductAsync("P00001");

        Assert.That(result, Is.True);

        var deletedProduct = await _context.DemoProducts
            .FirstOrDefaultAsync(p => p.product_id == "P00001");

        Assert.That(deletedProduct, Is.Null);
    }

    [Test]
    public async Task DeleteProductAsync_NonExistingId_ReturnsFalse()
    {
        var products = CreateSampleProducts();
        await _context.DemoProducts.AddRangeAsync(products);
        await _context.SaveChangesAsync();

        var result = await _productService.DeleteProductAsync("P99999");

        Assert.That(result, Is.False);
    }


    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}