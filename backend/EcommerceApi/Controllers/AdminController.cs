// 📁 Controllers/AdminController.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using EcommerceApi.Data;
using EcommerceApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace EcommerceApi.Controllers
{
    
    [ApiController]
    [Route("api/admin")]
    [Authorize(Roles = "Admin")] // 🛡️ Strict guard: blocks non-admin account tokens at the firewall
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IDistributedCache? _cache;

        public AdminController(AppDbContext context, IDistributedCache? cache = null)
        {
            _context = context;
            _cache = cache;
        }

        private async Task InvalidateProductCacheAsync(int? productId = null)
        {
            if (_cache == null) return;
            try
            {
                await _cache.RemoveAsync(ProductsController.AllProductsCacheKey);
                if (productId.HasValue)
                {
                    await _cache.RemoveAsync(ProductsController.ProductCacheKey(productId.Value));
                }
            }
            catch
            {
                // Ignore cache invalidation errors
            }
        }

        [HttpGet("orders")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new AdminOrderDto
                {
                    Id = o.Id,
                    UserId = o.UserId,
                    UserName = o.User != null ? o.User.FullName : "Unknown Customer",
                    UserEmail = o.User != null ? o.User.Email : string.Empty,
                    TotalAmount = o.TotalAmount,
                    OrderDate = o.OrderDate,
                    Status = o.Status,
                    OrderItems = o.OrderItems.Select(oi => new AdminOrderItemDto
                    {
                        Id = oi.Id,
                        ProductId = oi.ProductId,
                        ProductName = oi.Product != null ? oi.Product.Name : "Discontinued Component",
                        Quantity = oi.Quantity,
                        PriceAtPurchase = oi.PriceAtPurchase,
                        ProductImageUrl = oi.Product != null ? oi.Product.ImageUrl : string.Empty
                    }).ToList()
                })
                .ToListAsync();

            return Ok(orders);
        }

        [HttpPut("orders/{id}/status")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] OrderStatusUpdateDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Status))
                return BadRequest(new { message = "A valid order status is required." });

            var normalizedStatus = dto.Status.Trim();
            var validStatuses = new[] { "Pending", "Processing", "Shipped", "Delivered", "Cancelled" };

            if (!validStatuses.Any(s => string.Equals(s, normalizedStatus, StringComparison.OrdinalIgnoreCase)))
                return BadRequest(new { message = "Status must be one of: Pending, Processing, Shipped, Delivered, Cancelled." });

            var order = await _context.Orders.FindAsync(id);
            if (order == null)
                return NotFound(new { message = "Target order record was not found." });

            order.Status = validStatuses.First(s => string.Equals(s, normalizedStatus, StringComparison.OrdinalIgnoreCase));
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Order #{order.Id} status updated to {order.Status}.", status = order.Status });
        }

        [HttpPost("restock")]
        public async Task<IActionResult> RestockProduct([FromBody] RestockDto dto)
        {
            if (dto.QuantityToAdd <= 0)
                return BadRequest(new { message = "Restock inventory count must be greater than zero." });

            var product = await _context.Products.FindAsync(dto.ProductId);
            if (product == null)
                return NotFound(new { message = "Target product component missing from database ledger." });

            // 🆕 Modify the tracking column attribute in memory
            product.StockQuantity += dto.QuantityToAdd;

            // Commit the update securely down to your MySQL instance
            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync(product.Id);

            return Ok(new { 
                message = $"Successfully restocked {product.Name}.", 
                productId = product.Id, 
                newStock = product.StockQuantity 
            });
        }
        [HttpPost]
public async Task<IActionResult> AddProduct([FromBody] Product newProduct)
{
    if (!ModelState.IsValid)
        return BadRequest(ModelState);

    if (string.IsNullOrWhiteSpace(newProduct.Category))
    {
        newProduct.Category = "Workspace";
    }

    _context.Products.Add(newProduct);
    await _context.SaveChangesAsync();
    await InvalidateProductCacheAsync(newProduct.Id);

    // 🟩 FIX: Change CreatedAtAction to a clean Ok object status payload
    return Ok(new { 
        message = $"Successfully added '{newProduct.Name}' to the store catalog.",
        product = newProduct 
    });
}

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, [FromBody] Product updatedProduct)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { message = "Target product component missing from ledger." });
            }

            product.Name = updatedProduct.Name;
            product.Description = updatedProduct.Description;
            product.Price = updatedProduct.Price;
            product.StockQuantity = updatedProduct.StockQuantity;
            product.ImageUrl = updatedProduct.ImageUrl;
            product.Category = string.IsNullOrWhiteSpace(updatedProduct.Category) ? "Workspace" : updatedProduct.Category;
            product.Subcategory = string.IsNullOrWhiteSpace(updatedProduct.Subcategory) ? null : updatedProduct.Subcategory;

            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync(product.Id);

            return Ok(new { message = $"Successfully updated '{product.Name}'.", product });
        }

[HttpDelete("{id}")] 
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { message = "Target product component missing from ledger." });
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync(id);

            return Ok(new { message = $"Successfully purged '{product.Name}' from warehouse records." });
        }

        [HttpPatch("products/{id}/stock")]
        public async Task<IActionResult> UpdateProductStock(int id, [FromBody] StockUpdateDto dto)
        {
            if (dto.StockQuantity < 0)
                return BadRequest(new { message = "Stock quantity cannot be negative." });

            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound(new { message = "Target product component missing from ledger." });
            }

            product.StockQuantity = dto.StockQuantity;
            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync(product.Id);

            return Ok(new { 
                message = $"Successfully updated stock for '{product.Name}' to {product.StockQuantity} units.", 
                productId = product.Id, 
                stockQuantity = product.StockQuantity 
            });
        }
    }

    public class StockUpdateDto
    {
        public int StockQuantity { get; set; }
    }

    public class RestockDto
    {
        public int ProductId { get; set; }
        public int QuantityToAdd { get; set; }
    }

    public class OrderStatusUpdateDto
    {
        public string Status { get; set; } = "Pending";
    }

    public class AdminOrderDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = "Pending";
        public List<AdminOrderItemDto> OrderItems { get; set; } = new();
    }

    public class AdminOrderItemDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal PriceAtPurchase { get; set; }
        public string ProductImageUrl { get; set; } = string.Empty;
    }
}