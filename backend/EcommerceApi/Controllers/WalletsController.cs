using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using EcommerceApi.Data;
using EcommerceApi.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EcommerceApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WalletsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public WalletsController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserIdFromToken() =>
            int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

        [HttpGet]
        public async Task<IActionResult> GetWallet()
        {
            var userId = GetUserIdFromToken();
            var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);

            if (wallet == null)
            {
                wallet = new Wallet { UserId = userId, Balance = 0.00m };
                _context.Wallets.Add(wallet);
                await _context.SaveChangesAsync();
            }

            return Ok(wallet);
        }

        [HttpPost("deposit")]
        public async Task<IActionResult> DepositFunds([FromBody] DepositDto dto)
        {
            if (dto.Amount <= 0)
                return BadRequest(new { message = "Deposit amount must be positive." });

            var userId = GetUserIdFromToken();
            var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);

            if (wallet == null)
            {
                wallet = new Wallet { UserId = userId, Balance = 0.00m };
                _context.Wallets.Add(wallet);
            }

            wallet.Balance += dto.Amount;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Deposit successful.",
                newBalance = wallet.Balance
            });
        }

        [HttpGet("balance")]
        public async Task<IActionResult> GetBalance()
        {
            var userId = User.GetUserId();

            if (userId <= 0)
                return Unauthorized("User ID not found in token.");

            var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.UserId == userId);

            if (wallet == null)
            {
                wallet = new Wallet { UserId = userId, Balance = 0.00m };
                _context.Wallets.Add(wallet);
                await _context.SaveChangesAsync();
            }

            return Ok(new { balance = wallet.Balance });
        }
    }

    public class DepositDto
    {
        public decimal Amount { get; set; }
    }
}
