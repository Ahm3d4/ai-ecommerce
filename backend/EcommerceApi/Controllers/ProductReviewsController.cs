using System.Security.Claims;
using EcommerceApi.Data;
using EcommerceApi.DTOs;
using EcommerceApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcommerceApi.Controllers
{
    [ApiController]
    [Route("api/products/{productId:int}/reviews")]
    public class ProductReviewsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductReviewsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetReviews(int productId)
        {
            var reviews = await _context.ProductReviews
                .Where(review => review.ProductId == productId)
                .OrderByDescending(review => review.CreatedAt)
                .Select(review => new
                {
                    review.Id,
                    review.Rating,
                    review.Comment,
                    review.CreatedAt,
                    UserName = review.User != null ? review.User.FullName : "Customer"
                })
                .ToListAsync();

            return Ok(reviews);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> CreateReview(int productId, [FromBody] CreateProductReviewDto dto)
        {
            var productExists = await _context.Products.AnyAsync(product => product.Id == productId);
            if (!productExists)
                return NotFound(new { message = "Product not found." });

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? User.FindFirstValue(ClaimTypes.Name);

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Your login session is invalid." });

            var review = new ProductReview
            {
                ProductId = productId,
                UserId = userId,
                Rating = dto.Rating,
                Comment = dto.Comment.Trim()
            };

            _context.ProductReviews.Add(review);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                review.Id,
                review.Rating,
                review.Comment,
                review.CreatedAt,
                UserName = User.FindFirstValue(ClaimTypes.GivenName) ?? "Customer"
            });
        }
    }
}