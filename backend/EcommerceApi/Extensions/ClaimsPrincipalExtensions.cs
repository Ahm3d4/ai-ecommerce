using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var claimValue = user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? user.FindFirstValue(JwtRegisteredClaimNames.NameId);

        return int.TryParse(claimValue, out var userId) ? userId : 0;
    }
}

namespace EcommerceApi.Extensions
{
}
