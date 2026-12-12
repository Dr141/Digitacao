using System.Security.Claims;
using Digitacao.Api.Domain;
using Digitacao.Api.Features.Auth;
using Digitacao.Api.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Digitacao.Api.Features.Levels;

public static class LevelsEndpoints
{
    public static void MapLevelsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/levels", async (
            HttpContext http,
            ClaimsPrincipal principal,
            AppDbContext db,
            RedisProgressStore redis) =>
        {
            var levels = await redis.GetOrSetLevelsCatalogAsync(
                () => db.Levels.AsNoTracking().OrderBy(l => l.OrderIndex).ToListAsync());

            var userId = principal.GetUserId();
            Dictionary<int, LevelProgressDto> progressMap;
            IReadOnlyList<WeakKeyStatDto> weakKeys;

            if (userId is not null)
            {
                progressMap = await AuthEndpoints.LoadUserProgressMapAsync(userId.Value, db);
                weakKeys = await redis.GetTopWeakKeysAsync($"user:{userId.Value}");
            }
            else
            {
                var guestToken = http.Request.Headers["X-Guest-Token"].FirstOrDefault();
                progressMap = await redis.GetGuestProgressAsync(guestToken);
                weakKeys = !string.IsNullOrWhiteSpace(guestToken)
                    ? await redis.GetTopWeakKeysAsync($"guest:{guestToken}")
                    : [];
            }

            return Results.Ok(new
            {
                levels,
                progressMap,
                weakKeys
            });
        });
    }
}
