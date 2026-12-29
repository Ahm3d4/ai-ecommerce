using System.Security.Claims;
using EcommerceApi.Controllers;
using EcommerceApi.Data;
using EcommerceApi.Models;
using EcommerceApi.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace EcommerceApi.Tests;

public sealed class CheckoutControllerTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly AppDbContext _context;
    private readonly CheckoutController _controller;

    public CheckoutControllerTests()
    {
        _connection = new SqliteConnection("Data Source=:memory:");
        _connection.Open();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(_connection)
            .Options;

        _context = new AppDbContext(options);
        _context.Database.EnsureCreated();
        _controller = new CheckoutController(_context);
        SetAuthenticatedUser(7);
    }

    [Fact]
    public async Task Checkout_rejects_non_positive_quantity_without_writing_data()
    {
        _context.Products.Add(new Product
        {
            Id = 10,
            Name = "Keyboard",
            Description = "Mechanical keyboard",
            Price = 80m,
            StockQuantity = 4,
            Category = "Accessories"
        });
        await _context.SaveChangesAsync();

        var result = await _controller.ProcessCheckout([
            new CartItemDto { ProductId = 10, Quantity = 0 }
        ]);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Every basket item must have a quantity greater than zero.", badRequest.Value);
        Assert.Equal(4, (await _context.Products.FindAsync(10))!.StockQuantity);
        Assert.Empty(await _context.Orders.ToListAsync());
    }

    [Fact]
    public async Task Checkout_rejects_duplicate_products_without_writing_data()
    {
        _context.Products.Add(new Product
        {
            Id = 11,
            Name = "Mouse",
            Description = "Wireless mouse",
            Price = 40m,
            StockQuantity = 4,
            Category = "Accessories"
        });
        await _context.SaveChangesAsync();

        var result = await _controller.ProcessCheckout([
            new CartItemDto { ProductId = 11, Quantity = 1 },
            new CartItemDto { ProductId = 11, Quantity = 2 }
        ]);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("A product may appear only once in the checkout basket.", badRequest.Value);
        Assert.Equal(4, (await _context.Products.FindAsync(11))!.StockQuantity);
        Assert.Empty(await _context.Orders.ToListAsync());
    }

    [Fact]
    public async Task Checkout_creates_order_deducts_wallet_and_reduces_stock()
    {
        _context.Users.Add(new User
        {
            Id = 7,
            Email = "checkout-test@example.com",
            Password = "test-password",
            FullName = "Checkout Test User"
        });
        _context.Wallets.Add(new Wallet { Id = 1, UserId = 7, Balance = 200m });
        _context.Products.Add(new Product
        {
            Id = 12,
            Name = "Monitor",
            Description = "27 inch monitor",
            Price = 75m,
            StockQuantity = 5,
            Category = "Displays"
        });
        await _context.SaveChangesAsync();

        var result = await _controller.ProcessCheckout([
            new CartItemDto { ProductId = 12, Quantity = 2 }
        ]);

        var response = Assert.IsType<OkObjectResult>(result);
        var order = Assert.Single(await _context.Orders.Include(item => item.OrderItems).ToListAsync());
        var product = await _context.Products.FindAsync(12);
        var wallet = await _context.Wallets.SingleAsync(item => item.UserId == 7);

        Assert.Equal(200, response.StatusCode);
        Assert.Equal(150m, order.TotalAmount);
        Assert.Equal(2, order.OrderItems.Single().Quantity);
        Assert.Equal(3, product!.StockQuantity);
        Assert.Equal(50m, wallet.Balance);
    }

    [Fact]
    public async Task Checkout_enqueues_event_and_background_worker_confirms_order_and_creates_receipt()
    {
        _context.Users.Add(new User
        {
            Id = 7,
            Email = "async-worker@example.com",
            Password = "test-password",
            FullName = "Async Worker User"
        });
        _context.Wallets.Add(new Wallet { Id = 1, UserId = 7, Balance = 300m });
        _context.Products.Add(new Product
        {
            Id = 30,
            Name = "Headset",
            Description = "Noise-canceling headset",
            Price = 100m,
            StockQuantity = 5,
            Category = "Audio"
        });
        await _context.SaveChangesAsync();

        var queue = new OrderEventQueue();
        var controllerWithQueue = new CheckoutController(_context, null, queue);
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, "7")],
            "TestAuth");
        controllerWithQueue.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(identity) }
        };

        var result = await controllerWithQueue.ProcessCheckout([
            new CartItemDto { ProductId = 30, Quantity = 2 }
        ]);
        Assert.IsType<OkObjectResult>(result);

        using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(2));
        var dequeuedEvent = await queue.DequeueAsync(cts.Token);
        Assert.Equal(7, dequeuedEvent.UserId);
        Assert.Equal(200m, dequeuedEvent.TotalAmount);
        Assert.Equal(100m, dequeuedEvent.RemainingBalance);

        var services = new ServiceCollection();
        services.AddDbContext<AppDbContext>(opts => opts.UseSqlite(_connection));
        using var provider = services.BuildServiceProvider();
        var worker = new OrderProcessingWorker(
            queue,
            provider.GetRequiredService<IServiceScopeFactory>(),
            NullLogger<OrderProcessingWorker>.Instance);

        await worker.ProcessOrderEventAsync(dequeuedEvent, cts.Token);

        var updatedOrder = await _context.Orders.AsNoTracking().SingleAsync(o => o.Id == dequeuedEvent.OrderId);
        var receiptMessage = await _context.ChatMessages.AsNoTracking().SingleAsync(m => m.UserId == 7);

        Assert.Equal("Confirmed", updatedOrder.Status);
        Assert.Contains("Order #" + dequeuedEvent.OrderId, receiptMessage.Content);
        Assert.Contains("$200.00", receiptMessage.Content);
    }

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
    }

    private void SetAuthenticatedUser(int userId)
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, userId.ToString())],
            "TestAuth");
        _controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(identity) }
        };
    }
}
