using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Models;
using Server.Services;

namespace Server.Tests.Services;

[TestFixture]
public class CustomerServiceTest
{
    private ApplicationDbContext _context = null!;
    private CustomerService _customerService = null!;

    [SetUp]
    public void SetUp()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()).Options;
        _context = new ApplicationDbContext(options);
        _customerService = new CustomerService(_context);
    }

    [Test]
    public async Task GetAllCustomersAsync_ReturnsAllCustomers()
    {
        var customers = new List<Customer>
        {
          new Customer
        {
            customer_id = "CUST00001",
            first_name = "Rahim",
            last_name = "Ahmed",
            email = "rahim@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        },

        new Customer
        {
            customer_id = "CUST00002",
            first_name = "Karim",
            last_name = "Hasan",
            email = "karim@gmail.com",
            city = "Chattogram",
            signup_date = new DateTime(2025, 2, 15),
            loyalty_tier = "Silver",
            customer_segment = "Budget-conscious"
        },

        new Customer
        {
            customer_id = "CUST00003",
            first_name = "Nusrat",
            last_name = "Jahan",
            email = "nusrat@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 3, 20),
            loyalty_tier = "Bronze",
            customer_segment = "New Customer"
        }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.GetAllCustomersAsync(1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.Data.Count(), Is.EqualTo(3));
        Assert.That(result!.PageNumber, Is.EqualTo(1));
        Assert.That(result!.PageSize, Is.EqualTo(10));
        Assert.That(result!.TotalRecords, Is.EqualTo(3));
        Assert.That(result!.TotalPages, Is.EqualTo(1));
    }


    [Test]
    public async Task GetCustomerByIdAsync_ExistingId_ReturnsCustomer()
    {
        var customers = new List<Customer>
        {
          new Customer
        {
            customer_id = "CUST00001",
            first_name = "Rahim",
            last_name = "Ahmed",
            email = "rahim@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        },

        new Customer
        {
            customer_id = "CUST00002",
            first_name = "Karim",
            last_name = "Hasan",
            email = "karim@gmail.com",
            city = "Chattogram",
            signup_date = new DateTime(2025, 2, 15),
            loyalty_tier = "Silver",
            customer_segment = "Budget-conscious"
        }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.GetCustomerByIdAsync("CUST00001");

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.customer_id, Is.EqualTo("CUST00001"));
        Assert.That(result.first_name, Is.EqualTo("Rahim"));
        Assert.That(result.last_name, Is.EqualTo("Ahmed"));
        Assert.That(result.email, Is.EqualTo("rahim@gmail.com"));
        Assert.That(result.city, Is.EqualTo("Dhaka"));
    }


    [Test]
    public async Task GetCustomerByIdAsync_NoMatchingId_ReturnsNull()
    {
        var customers = new List<Customer>
        {
          new Customer
        {
            customer_id = "CUST00001",
            first_name = "Rahim",
            last_name = "Ahmed",
            email = "rahim@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        },

        new Customer
        {
            customer_id = "CUST00002",
            first_name = "Karim",
            last_name = "Hasan",
            email = "karim@gmail.com",
            city = "Chattogram",
            signup_date = new DateTime(2025, 2, 15),
            loyalty_tier = "Silver",
            customer_segment = "Budget-conscious"
        }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.GetCustomerByIdAsync("CUST00003");

        Assert.That(result, Is.Null);
    }


    [Test]
    public async Task SearchCustomersAsync_ReturnsAllCustomers_WithSearchTerm()
    {
        var customers = new List<Customer>
        {
          new Customer
        {
            customer_id = "CUST00001",
            first_name = "Rahim",
            last_name = "Ahmed",
            email = "rahim@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        },

        new Customer
        {
            customer_id = "CUST00002",
            first_name = "Karim",
            last_name = "Hasan",
            email = "karim@gmail.com",
            city = "Chattogram",
            signup_date = new DateTime(2025, 2, 15),
            loyalty_tier = "Silver",
            customer_segment = "Budget-conscious"
        },

        new Customer
        {
            customer_id = "CUST00003",
            first_name = "Nusrat",
            last_name = "Jahan",
            email = "nusrat@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 3, 20),
            loyalty_tier = "Bronze",
            customer_segment = "New Customer"
        }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.SearchCustomersAsync("Nusrat", 1, 10);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.PageNumber, Is.EqualTo(1));
        Assert.That(result!.PageSize, Is.EqualTo(10));
        Assert.That(result!.TotalRecords, Is.EqualTo(1));
        Assert.That(result!.TotalPages, Is.EqualTo(1));
    }


    [Test]
    public async Task SearchCustomersAsync_EmptySearchTerm_ReturnsAllCustomers()
    {
        var customers = new List<Customer>
        {
          new Customer
        {
            customer_id = "CUST00001",
            first_name = "Rahim",
            last_name = "Ahmed",
            email = "rahim@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        },

        new Customer
        {
            customer_id = "CUST00002",
            first_name = "Karim",
            last_name = "Hasan",
            email = "karim@gmail.com",
            city = "Chattogram",
            signup_date = new DateTime(2025, 2, 15),
            loyalty_tier = "Silver",
            customer_segment = "Budget-conscious"
        },

        new Customer
        {
            customer_id = "CUST00003",
            first_name = "Nusrat",
            last_name = "Jahan",
            email = "nusrat@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 3, 20),
            loyalty_tier = "Bronze",
            customer_segment = "New Customer"
        }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.SearchCustomersAsync("");

        Assert.That(result.Data.Count(), Is.EqualTo(3));
        Assert.That(result.TotalRecords, Is.EqualTo(3));
    }


    [Test]
    public async Task SearchCustomersAsync_NoMatchingSearchTerm_ReturnsEmpty()
    {
        var customers = new List<Customer>
        {
          new Customer
            {
                customer_id = "CUST00001",
                first_name = "Rahim",
                last_name = "Ahmed",
                email = "rahim@gmail.com",
                city = "Dhaka",
                signup_date = new DateTime(2025, 1, 10),
                loyalty_tier = "Gold",
                customer_segment = "Premium"
            },

            new Customer
            {
                customer_id = "CUST00002",
                first_name = "Karim",
                last_name = "Hasan",
                email = "karim@gmail.com",
                city = "Chattogram",
                signup_date = new DateTime(2025, 2, 15),
                loyalty_tier = "Silver",
                customer_segment = "Budget-conscious"
            },

            new Customer
            {
                customer_id = "CUST00003",
                first_name = "Nusrat",
                last_name = "Jahan",
                email = "nusrat@gmail.com",
                city = "Dhaka",
                signup_date = new DateTime(2025, 3, 20),
                loyalty_tier = "Bronze",
                customer_segment = "New Customer"
            }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.SearchCustomersAsync("Sylhet");

        Assert.That(result.Data, Is.Empty);
        Assert.That(result.TotalRecords, Is.EqualTo(0));
        Assert.That(result.TotalPages, Is.EqualTo(0));
    }


    [Test]
    public async Task AddCustomerAsync_CreateCustomer()
    {
        var customer = new Customer
        {
            first_name = "Rahim",
            last_name = "Ahmed",
            email = "rahim@gmail.com",
            city = "Dhaka",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        };

        var result = await _customerService.AddCustomerAsync(customer);
        Assert.That(result, Is.True);
        Assert.That(customer!.customer_id, Is.EqualTo("CUST00001"));

        var savedCustomer = await _context.DemoCustomers.FirstOrDefaultAsync(c => c.customer_id == "CUST00001");
        Assert.That(savedCustomer!.first_name, Is.EqualTo("Rahim"));
        Assert.That(savedCustomer!.email, Is.EqualTo("rahim@gmail.com"));
    }


    [Test]
    public async Task UpdateCustomerAsync_ReturnsUpdatedCustomer()
    {
        var customers = new List<Customer>
        {
          new Customer
            {
                customer_id = "CUST00001",
                first_name = "Rahim",
                last_name = "Ahmed",
                email = "rahim@gmail.com",
                city = "Dhaka",
                signup_date = new DateTime(2025, 1, 10),
                loyalty_tier = "Gold",
                customer_segment = "Premium"
            }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var updatedCustomer = new Customer
        {
            customer_id = "CUST00001",
            first_name = "Rahim",
            last_name = "Rahman",
            email = "rahim@gmail.com",
            city = "Chittagong",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        };

        var result = await _customerService.UpdateCustomerAsync(updatedCustomer);

        Assert.That(result, Is.True);

        var savedCustomer = await _context.DemoCustomers
            .FirstOrDefaultAsync(c => c.customer_id == "CUST00001");

        Assert.That(savedCustomer, Is.Not.Null);
        Assert.That(savedCustomer!.customer_id, Is.EqualTo("CUST00001"));
        Assert.That(savedCustomer.last_name, Is.EqualTo("Rahman"));
        Assert.That(savedCustomer.city, Is.EqualTo("Chittagong"));
    }


    [Test]
    public async Task UpdateCustomerAsync_NoExistingId_ReturnsFalse()
    {
        var customers = new List<Customer>
        {
          new Customer
            {
                customer_id = "CUST00001",
                first_name = "Rahim",
                last_name = "Ahmed",
                email = "rahim@gmail.com",
                city = "Dhaka",
                signup_date = new DateTime(2025, 1, 10),
                loyalty_tier = "Gold",
                customer_segment = "Premium"
            }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var updatedCustomer = new Customer
        {
            customer_id = "CUST00002",
            first_name = "Rahim",
            last_name = "Rahman",
            email = "rahim@gmail.com",
            city = "Chittagong",
            signup_date = new DateTime(2025, 1, 10),
            loyalty_tier = "Gold",
            customer_segment = "Premium"
        };

        var result = await _customerService.UpdateCustomerAsync(updatedCustomer);

        Assert.That(result, Is.False);
    }


    [Test]
    public async Task DeleteCustomerAsync_RemovesCustomer()
    {
        var customers = new List<Customer>
        {
          new Customer
            {
                customer_id = "CUST00001",
                first_name = "Rahim",
                last_name = "Ahmed",
                email = "rahim@gmail.com",
                city = "Dhaka",
                signup_date = new DateTime(2025, 1, 10),
                loyalty_tier = "Gold",
                customer_segment = "Premium"
            },

            new Customer
            {
                customer_id = "CUST00002",
                first_name = "Karim",
                last_name = "Hasan",
                email = "karim@gmail.com",
                city = "Chattogram",
                signup_date = new DateTime(2025, 2, 15),
                loyalty_tier = "Silver",
                customer_segment = "Budget-conscious"
            }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.DeleteCustomerAsync("CUST00002");

        Assert.That(result, Is.True);

        var existingCustomer = await _context.DemoCustomers.FirstOrDefaultAsync(c => c.customer_id == "CUST00002");

        Assert.That(existingCustomer, Is.Null);
    }

    [Test]
    public async Task DeleteCustomerAsync_NonExistingStore_ReturnsFalse()
    {
        var customers = new List<Customer>
        {
          new Customer
            {
                customer_id = "CUST00001",
                first_name = "Rahim",
                last_name = "Ahmed",
                email = "rahim@gmail.com",
                city = "Dhaka",
                signup_date = new DateTime(2025, 1, 10),
                loyalty_tier = "Gold",
                customer_segment = "Premium"
            }
        };

        await _context.DemoCustomers.AddRangeAsync(customers);
        await _context.SaveChangesAsync();

        var result = await _customerService.DeleteCustomerAsync("CUST00002");

        Assert.That(result, Is.False);
    }

    [TearDown]
    public void Cleanup()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }
}