// Controllers/ProductsController.cs
using System.Text.Json;
using EcommerceApi.Data;
using EcommerceApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;

namespace EcommerceApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")] // This makes the URL route: api/products
    public class ProductsController : ControllerBase
    {
        public const string AllProductsCacheKey = "catalog:all";
        public static string ProductCacheKey(int id) => $"catalog:product:{id}";

        private static readonly DistributedCacheEntryOptions CacheOptions = new()
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
        };

        private readonly AppDbContext _context;
        private readonly IDistributedCache? _cache;

        // Inject our database context and optional distributed cache into the controller
        public ProductsController(AppDbContext context, IDistributedCache? cache = null)
        {
            _context = context;
            _cache = cache;
        }

        // GET: api/products
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        {
            if (_cache != null)
            {
                try
                {
                    var cachedJson = await _cache.GetStringAsync(AllProductsCacheKey);
                    if (!string.IsNullOrEmpty(cachedJson))
                    {
                        var cachedProducts = JsonSerializer.Deserialize<List<Product>>(cachedJson);
                        if (cachedProducts != null)
                        {
                            Response.Headers["X-Cache"] = "HIT";
                            return Ok(cachedProducts);
                        }
                    }
                }
                catch
                {
                    // Fall back to database if cache is temporarily unavailable
                }
            }

            var products = await _context.Products.AsNoTracking().ToListAsync();

            if (_cache != null)
            {
                try
                {
                    var json = JsonSerializer.Serialize(products);
                    await _cache.SetStringAsync(AllProductsCacheKey, json, CacheOptions);
                    Response.Headers["X-Cache"] = "MISS";
                }
                catch
                {
                    // Ignore cache write errors
                }
            }

            return Ok(products);
        }

        // GET: api/products/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
            var cacheKey = ProductCacheKey(id);
            if (_cache != null)
            {
                try
                {
                    var cachedJson = await _cache.GetStringAsync(cacheKey);
                    if (!string.IsNullOrEmpty(cachedJson))
                    {
                        var cachedProduct = JsonSerializer.Deserialize<Product>(cachedJson);
                        if (cachedProduct != null)
                        {
                            Response.Headers["X-Cache"] = "HIT";
                            return Ok(cachedProduct);
                        }
                    }
                }
                catch
                {
                    // Fall back to database if cache is temporarily unavailable
                }
            }

            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return NotFound(new { message = $"Product with ID {id} not found." });
            }

            if (_cache != null)
            {
                try
                {
                    var json = JsonSerializer.Serialize(product);
                    await _cache.SetStringAsync(cacheKey, json, CacheOptions);
                    Response.Headers["X-Cache"] = "MISS";
                }
                catch
                {
                    // Ignore cache write errors
                }
            }

            return Ok(product);
        }

        // POST: api/products (Used by Admin to add new items)
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string? keyword, [FromQuery] string? category, [FromQuery] string? subcategory, [FromQuery] decimal? maxPrice)
        {
            var query = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
                query = query.Where(p => p.Name.Contains(keyword));

            if (!string.IsNullOrWhiteSpace(category) && category != "All")
                query = query.Where(p => p.Category == category);

            if (!string.IsNullOrWhiteSpace(subcategory) && subcategory != "All")
                query = query.Where(p => p.Subcategory == subcategory);

            if (maxPrice.HasValue)
                query = query.Where(p => p.Price <= maxPrice.Value);

            var results = await query.Take(5).Select(p => new { p.Id, p.Name, p.Price, p.Category, p.Subcategory, p.StockQuantity, p.ImageUrl }).ToListAsync();
            return Ok(results);
        }
    }
}
