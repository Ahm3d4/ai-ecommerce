// 📁 Controllers/CheckoutController.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using EcommerceApi.Data;
using EcommerceApi.Models;
using EcommerceApi.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using System.Security.Claims;

namespace EcommerceApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Must possess a valid JWT session to place an order
    public class CheckoutController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IDistributedCache? _cache;
        private readonly IOrderEventQueue? _orderQueue;

        public CheckoutController(
            AppDbContext context,
            IDistributedCache? cache = null,
            IOrderEventQueue? orderQueue = null)
        {
            _context = context;
            _cache = cache;
            _orderQueue = orderQueue;
        }

        private int GetUserIdFromToken() => 
            int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

        [HttpPost]
        public async Task<IActionResult> ProcessCheckout([FromBody] List<CartItemDto> cartItems)
        {
            if (cartItems == null || cartItems.Count == 0)
                return BadRequest("Your shopping basket is completely empty.");

            if (cartItems.Any(item => item.ProductId <= 0))
                return BadRequest("Every basket item must reference a valid product.");

            if (cartItems.Any(item => item.Quantity <= 0))
                return BadRequest("Every basket item must have a quantity greater than zero.");

            if (cartItems.Select(item => item.ProductId).Distinct().Count() != cartItems.Count)
                return BadRequest("A product may appear only once in the checkout basket.");

            var userId = GetUserIdFromToken();
            if (userId <= 0)
                return Unauthorized("Invalid user session.");

            var strategy = _context.Database.CreateExecutionStrategy();

            return await strategy.ExecuteAsync<IActionResult>(async () =>
            {
                // 🆕 CRITICAL SECURITY FEATURE: Open a physical Database Transaction!
                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    // 1. Fetch user's active wallet balance details
                    var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);
                    if (wallet == null) return BadRequest("Wallet context not initialized.");

                    decimal grandTotal = 0;
                    var orderItemsToCreate = new List<OrderItem>();

                    // 2. Map through incoming items and validate stock statuses
                    foreach (var item in cartItems)
                    {
                        var product = await _context.Products.FindAsync(item.ProductId);
                        if (product == null) 
                            return NotFound($"Product reference ID {item.ProductId} no longer exists.");

                        if (product.StockQuantity < item.Quantity)
                            return BadRequest($"Insufficient stock for {product.Name}. Available units: {product.StockQuantity}");

                        // Calculate individual metrics
                        grandTotal += product.Price * item.Quantity;

                        // Deduct stock quantities directly from inventory columns
                        product.StockQuantity -= item.Quantity;

                        // Build out the order sub-receipt entry
                        orderItemsToCreate.Add(new OrderItem
                        {
                            ProductId = product.Id,
                            Quantity = item.Quantity,
                            PriceAtPurchase = product.Price
                        });
                    }

                    // 3. Financial solvency check
                    if (wallet.Balance < grandTotal)
                        return BadRequest($"Insufficient wallet balance. Total required: ${grandTotal}. Your balance: ${wallet.Balance}");

                    // 4. Deduct capital funds from user's synchronized wallet balance
                    wallet.Balance -= grandTotal;

                    // 5. Generate parent Order Record invoice
                    var newOrder = new Order
                    {
                        UserId = userId,
                        TotalAmount = grandTotal,
                        Status = "Pending",
                        OrderItems = orderItemsToCreate
                    };

                    _context.Orders.Add(newOrder);

                    // Save all atomic alterations down to MySQL tables concurrently
                    await _context.SaveChangesAsync();

                    // 🚀 If everything clears beautifully, lock the records down permanently!
                    await transaction.CommitAsync();

                    if (_cache != null)
                    {
                        try
                        {
                            await _cache.RemoveAsync(ProductsController.AllProductsCacheKey);
                            foreach (var item in cartItems)
                            {
                                await _cache.RemoveAsync(ProductsController.ProductCacheKey(item.ProductId));
                            }
                        }
                        catch
                        {
                            // Ignore cache invalidation errors
                        }
                    }

                    if (_orderQueue != null)
                    {
                        await _orderQueue.EnqueueAsync(new OrderPlacedEvent(
                            OrderId: newOrder.Id,
                            UserId: userId,
                            TotalAmount: grandTotal,
                            RemainingBalance: wallet.Balance,
                            PurchasedProductIds: cartItems.Select(i => i.ProductId).ToArray(),
                            EnqueuedAtUtc: DateTime.UtcNow
                        ));
                    }

                    return Ok(new { message = "Checkout processed successfully!", orderId = newOrder.Id, newBalance = wallet.Balance });
                }
                catch (Exception ex)
                {
                    // 🛑 If ANY line code fails or network connection cuts, roll back every state alteration!
                    await transaction.RollbackAsync();
                    return StatusCode(500, new
                    {
                        message = "An error occurred while processing checkout. No changes were saved.",
                        details = ex.Message
                    });
                }
            });
        }
        // 📁 Controllers/CheckoutController.cs -> Add inside the CheckoutController class

            [HttpGet("history")]
public async Task<IActionResult> GetOrderHistory()
{
    var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
    if (userId == 0) return Unauthorized("Invalid user session.");

    var orders = await _context.Orders
        .Where(o => o.UserId == userId)
        .Include(o => o.OrderItems)
        .ThenInclude(oi => oi.Product)
        .OrderByDescending(o => o.OrderDate)
        .ToListAsync();

    // 🆕 FORCE EXPLICIT RETURN: If null or empty, send a clean JSON array structure back!
    if (orders == null || !orders.Any())
    {
        return Ok(new List<Order>()); 
    }

    return Ok(orders);
}
    }

    public class CartItemDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
}