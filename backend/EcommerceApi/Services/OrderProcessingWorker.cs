using EcommerceApi.Controllers;
using EcommerceApi.Data;
using EcommerceApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace EcommerceApi.Services;

public sealed class OrderProcessingWorker : BackgroundService
{
    private readonly IOrderEventQueue _queue;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OrderProcessingWorker> _logger;

    public OrderProcessingWorker(
        IOrderEventQueue queue,
        IServiceScopeFactory scopeFactory,
        ILogger<OrderProcessingWorker> logger)
    {
        _queue = queue;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("OrderProcessingWorker started and listening for post-checkout events.");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var orderEvent = await _queue.DequeueAsync(stoppingToken);
                await ProcessOrderEventAsync(orderEvent, stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled error while processing background order event.");
            }
        }
    }

    public async Task ProcessOrderEventAsync(OrderPlacedEvent orderEvent, CancellationToken cancellationToken = default)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var cache = scope.ServiceProvider.GetService<IDistributedCache>();

        // 1. Invalidate stale product cache entries in the background
        if (cache != null)
        {
            try
            {
                await cache.RemoveAsync(ProductsController.AllProductsCacheKey, cancellationToken);
                foreach (var productId in orderEvent.PurchasedProductIds)
                {
                    await cache.RemoveAsync(ProductsController.ProductCacheKey(productId), cancellationToken);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Background cache invalidation failed for Order #{OrderId}.", orderEvent.OrderId);
            }
        }

        // 2. Transition order status to Confirmed and record an automated order receipt notification
        var order = await db.Orders
            .Include(o => o.OrderItems)
            .FirstOrDefaultAsync(o => o.Id == orderEvent.OrderId, cancellationToken);

        if (order == null)
        {
            _logger.LogWarning("Order #{OrderId} not found during background processing.", orderEvent.OrderId);
            return;
        }

        order.Status = "Confirmed";

        var userExists = await db.Users.AnyAsync(u => u.Id == orderEvent.UserId, cancellationToken);
        if (userExists)
        {
            var totalUnits = order.OrderItems.Sum(i => i.Quantity);
            db.ChatMessages.Add(new ChatMessage
            {
                UserId = orderEvent.UserId,
                SenderRole = "Admin",
                Content = $"[Automated Order Receipt] Order #{order.Id} is confirmed! Total charged: ${orderEvent.TotalAmount:F2} ({totalUnits} item(s)). Remaining wallet balance: ${orderEvent.RemainingBalance:F2}.",
                CreatedAt = DateTime.UtcNow
            });
        }

        await db.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "OrderAnalytics: Order #{OrderId} for User #{UserId} confirmed asynchronously. Total=${TotalAmount:F2}, Products={ProductCount}, LatencyMs={LatencyMs:F1}",
            orderEvent.OrderId,
            orderEvent.UserId,
            orderEvent.TotalAmount,
            orderEvent.PurchasedProductIds.Count,
            (DateTime.UtcNow - orderEvent.EnqueuedAtUtc).TotalMilliseconds);
    }
}
