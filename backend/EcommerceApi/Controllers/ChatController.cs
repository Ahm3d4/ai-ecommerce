using System.Security.Claims;
using EcommerceApi.Data;
using EcommerceApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EcommerceApi.Controllers
{
    [ApiController]
    [Route("api/chat")]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ChatController(AppDbContext context)
        {
            _context = context;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0");
        private bool IsAdmin => User.IsInRole("Admin");

        [HttpGet("messages")]
        public async Task<IActionResult> GetCustomerMessages()
        {
            if (IsAdmin)
                return BadRequest(new { message = "Admins must provide a customer ID." });

            return Ok(await GetMessagesForUser(CurrentUserId));
        }

        [HttpGet("messages/{userId:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAdminMessages(int userId)
        {
            if (!await _context.Users.AnyAsync(user => user.Id == userId && user.Role != "Admin"))
                return NotFound(new { message = "Customer was not found." });

            return Ok(await GetMessagesForUser(userId));
        }

        [HttpPost("messages")]
        public async Task<IActionResult> SendMessage([FromBody] SendChatMessageDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Content))
                return BadRequest(new { message = "Message content is required." });

            if (dto.Content.Trim().Length > 2000)
                return BadRequest(new { message = "Messages must be 2000 characters or fewer." });

            var userId = IsAdmin ? dto.UserId : CurrentUserId;
            if (userId <= 0 || !await _context.Users.AnyAsync(user => user.Id == userId && user.Role != "Admin"))
                return BadRequest(new { message = "A valid customer is required." });

            var message = new ChatMessage
            {
                UserId = userId,
                SenderRole = IsAdmin ? "Admin" : "Customer",
                Content = dto.Content.Trim()
            };

            _context.ChatMessages.Add(message);
            await _context.SaveChangesAsync();

            return Ok(new ChatMessageDto
            {
                Id = message.Id,
                UserId = message.UserId,
                SenderRole = message.SenderRole,
                Content = message.Content,
                CreatedAt = message.CreatedAt
            });
        }

        [HttpGet("users")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetCustomerChatList()
        {
            var users = await _context.Users
                .Where(user => user.Role != "Admin")
                .OrderBy(user => user.FullName)
                .ToListAsync();

            var result = new List<ChatUserDto>();
            foreach (var user in users)
            {
                var latestMessage = await _context.ChatMessages
                    .Where(message => message.UserId == user.Id)
                    .OrderByDescending(message => message.CreatedAt)
                    .Select(message => new ChatMessageDto
                    {
                        Id = message.Id,
                        UserId = message.UserId,
                        SenderRole = message.SenderRole,
                        Content = message.Content,
                        CreatedAt = message.CreatedAt
                    })
                    .FirstOrDefaultAsync();

                var pendingOrders = await _context.Orders
                    .Where(order => order.UserId == user.Id && order.Status != "Delivered" && order.Status != "Cancelled")
                    .Include(order => order.OrderItems)
                    .ThenInclude(item => item.Product)
                    .OrderByDescending(order => order.OrderDate)
                    .Select(order => new PendingOrderDto
                    {
                        Id = order.Id,
                        TotalAmount = order.TotalAmount,
                        OrderDate = order.OrderDate,
                        Status = order.Status,
                        Items = order.OrderItems.Select(item => new PendingOrderItemDto
                        {
                            ProductName = item.Product != null ? item.Product.Name : "Discontinued product",
                            Quantity = item.Quantity
                        }).ToList()
                    })
                    .ToListAsync();

                var pendingItemCount = pendingOrders
                    .SelectMany(order => order.Items)
                    .Sum(item => item.Quantity);

                result.Add(new ChatUserDto
                {
                    UserId = user.Id,
                    FullName = user.FullName,
                    Email = user.Email,
                    LatestMessage = latestMessage,
                    PendingOrders = pendingOrders,
                    PendingItemCount = pendingItemCount
                });
            }

            var sortedResult = result
                .OrderByDescending(user => user.LatestMessage != null)
                .ThenByDescending(user => user.LatestMessage != null ? user.LatestMessage.CreatedAt : DateTime.MinValue)
                .ThenBy(user => user.FullName)
                .ToList();

            return Ok(sortedResult);
        }

        [HttpGet("users/{userId:int}/orders")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetCustomerOrderHistory(int userId)
        {
            if (!await _context.Users.AnyAsync(user => user.Id == userId && user.Role != "Admin"))
                return NotFound(new { message = "Customer was not found." });

            var orders = await _context.Orders
                .Where(order => order.UserId == userId)
                .Include(order => order.OrderItems)
                .ThenInclude(item => item.Product)
                .OrderByDescending(order => order.OrderDate)
                .Select(order => new CustomerOrderHistoryDto
                {
                    Id = order.Id,
                    TotalAmount = order.TotalAmount,
                    OrderDate = order.OrderDate,
                    Status = order.Status,
                    Items = order.OrderItems.Select(item => new CustomerOrderItemDto
                    {
                        Id = item.Id,
                        ProductId = item.ProductId,
                        ProductName = item.Product != null ? item.Product.Name : "Discontinued product",
                        ProductImageUrl = item.Product != null ? item.Product.ImageUrl : string.Empty,
                        Quantity = item.Quantity,
                        PriceAtPurchase = item.PriceAtPurchase
                    }).ToList()
                })
                .ToListAsync();

            return Ok(orders);
        }

        [HttpPut("orders/{orderId:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(int orderId, [FromBody] UpdateChatOrderStatusDto dto)
        {
            var validStatuses = new[] { "Pending", "Processing", "Shipped", "Delivered", "Cancelled" };
            var normalizedStatus = dto.Status?.Trim();

            if (string.IsNullOrWhiteSpace(normalizedStatus) || !validStatuses.Any(status => string.Equals(status, normalizedStatus, StringComparison.OrdinalIgnoreCase)))
                return BadRequest(new { message = "Status must be Pending, Processing, Shipped, Delivered, or Cancelled." });

            var order = await _context.Orders.FirstOrDefaultAsync(candidate => candidate.Id == orderId);
            if (order == null)
                return NotFound(new { message = "Order was not found." });

            order.Status = validStatuses.First(status => string.Equals(status, normalizedStatus, StringComparison.OrdinalIgnoreCase));
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Order #{order.Id} status updated to {order.Status}.", status = order.Status });
        }

        [HttpPut("pending-orders/{orderId:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdatePendingOrderStatus(int orderId, [FromBody] UpdateChatOrderStatusDto dto)
        {
            return await UpdateOrderStatus(orderId, dto);
        }

        private async Task<List<ChatMessageDto>> GetMessagesForUser(int userId)
        {
            return await _context.ChatMessages
                .Where(message => message.UserId == userId)
                .OrderBy(message => message.CreatedAt)
                .Select(message => new ChatMessageDto
                {
                    Id = message.Id,
                    UserId = message.UserId,
                    SenderRole = message.SenderRole,
                    Content = message.Content,
                    CreatedAt = message.CreatedAt
                })
                .ToListAsync();
        }
    }

    public class SendChatMessageDto
    {
        public int UserId { get; set; }
        public string Content { get; set; } = string.Empty;
    }

    public class ChatMessageDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string SenderRole { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class ChatUserDto
    {
        public int UserId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public ChatMessageDto? LatestMessage { get; set; }
        public List<PendingOrderDto> PendingOrders { get; set; } = new();
        public int PendingItemCount { get; set; }
    }

    public class PendingOrderDto
    {
        public int Id { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public List<PendingOrderItemDto> Items { get; set; } = new();
    }

    public class PendingOrderItemDto
    {
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
    }

    public class UpdateChatOrderStatusDto
    {
        public string Status { get; set; } = string.Empty;
    }

    public class CustomerOrderHistoryDto
    {
        public int Id { get; set; }
        public decimal TotalAmount { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public List<CustomerOrderItemDto> Items { get; set; } = new();
    }

    public class CustomerOrderItemDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string ProductImageUrl { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal PriceAtPurchase { get; set; }
    }
}
