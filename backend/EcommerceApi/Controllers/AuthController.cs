using Microsoft.AspNetCore.Mvc;
using EcommerceApi.DTOs;
using EcommerceApi.Services;
using EcommerceApi.Data;
using Microsoft.EntityFrameworkCore;
using EcommerceApi.Models;

namespace EcommerceApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ITokenService _tokenService;

        public AuthController(AppDbContext context, ITokenService tokenService)
        {
            _context = context;
            _tokenService = tokenService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.Email == loginDto.Email.ToLower());

            if (user == null)
                return Unauthorized("Invalid email or password.");

            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(loginDto.Password, user.Password);
            if (!isPasswordValid)
                return Unauthorized("Invalid email or password.");

            var tokenString = _tokenService.CreateToken(user);

            return Ok(new {
                token = tokenString,
                user = new {
                    id = user.Id,
                    email = user.Email,
                    fullName = user.FullName,
                    role = user.Role
                }
            });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto registerDto)
        {
            var userExists = await _context.Users
                .AnyAsync(x => x.Email == registerDto.Email.ToLower());

            if (userExists)
                return BadRequest("This email address is already registered.");

            string securePasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password);
            var newUser = new User
            {
                Email = registerDto.Email.ToLower(),
                Password = securePasswordHash,
                FullName = registerDto.FullName,
                Role = "Customer",
                Wallet = new Wallet { Balance = 0.00m }
            };

            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            var tokenString = _tokenService.CreateToken(newUser);

            return Ok(new {
                token = tokenString,
                user = new {
                    id = newUser.Id,
                    email = newUser.Email,
                    fullName = newUser.FullName,
                    role = newUser.Role
                }
            });
        }
    }
}
