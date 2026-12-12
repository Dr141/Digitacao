using System.Security.Claims;
using Digitacao.Api.Domain;
using Digitacao.Api.Infrastructure;
using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Digitacao.Api.Features.Auth;

public record UserProfileDto(
    string Id,
    string Name,
    string Email,
    string AuthProvider,
    bool PreferVoiceNarration,
    bool PreferSoundEffects
);

public record RegisterRequest(
    string Name,
    string Email,
    string Password,
    string? GuestToken,
    Dictionary<int, LevelProgressDto>? ClientProgress
);

public record LoginRequest(
    string Email,
    string Password,
    string? GuestToken,
    Dictionary<int, LevelProgressDto>? ClientProgress
);

public record GoogleAuthRequest(
    string? IdToken,
    string? DevEmail,
    string? DevName,
    string? GuestToken,
    Dictionary<int, LevelProgressDto>? ClientProgress
);

public record PreferencesRequest(
    bool PreferSoundEffects,
    bool PreferVoiceNarration
);

public record LogoutRequest(string? RefreshToken);

public record AuthResponseDto(
    string Token,
    string RefreshToken,
    UserProfileDto User,
    Dictionary<int, LevelProgressDto> ProgressMap,
    IReadOnlyList<WeakKeyStatDto> WeakKeys
);

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth");

        group.MapGet("/config", (IConfiguration config) =>
        {
            var googleClientId = config["Google:ClientId"] ?? string.Empty;
            var allowDev = config.GetValue("Google:AllowDevLogin", true);
            return Results.Ok(new
            {
                googleClientId,
                allowDevGoogleLogin = allowDev || string.IsNullOrWhiteSpace(googleClientId)
            });
        });

        group.MapPost("/register", async (
            RegisterRequest req,
            HttpContext http,
            AppDbContext db,
            IPasswordHasher<User> hasher,
            JwtTokenService jwt,
            RedisProgressStore redis) =>
        {
            var email = (req.Email ?? string.Empty).Trim().ToLowerInvariant();
            var name = (req.Name ?? string.Empty).Trim();

            if (name.Length < 2)
                return Results.BadRequest(new { message = "Informe seu nome (mínimo 2 caracteres)." });
            if (!email.Contains('@'))
                return Results.BadRequest(new { message = "Informe um endereço de e-mail válido." });
            if (string.IsNullOrWhiteSpace(req.Password) || req.Password.Length < 6)
                return Results.BadRequest(new { message = "A senha deve ter pelo menos 6 caracteres." });

            var exists = await db.Users.AnyAsync(u => u.Email == email);
            if (exists)
                return Results.Conflict(new { message = "Já existe uma conta cadastrada com este e-mail." });

            var user = new User
            {
                Name = name,
                Email = email,
                AuthProvider = "Local"
            };
            user.PasswordHash = hasher.HashPassword(user, req.Password);

            db.Users.Add(user);
            await db.SaveChangesAsync();

            var guestToken = req.GuestToken ?? http.Request.Headers["X-Guest-Token"].FirstOrDefault();
            await redis.MigrateGuestDataToUserAsync(guestToken, user.Id, db, req.ClientProgress);

            return Results.Ok(await BuildAuthResponseAsync(user, db, jwt, redis));
        });

        group.MapPost("/login", async (
            LoginRequest req,
            HttpContext http,
            AppDbContext db,
            IPasswordHasher<User> hasher,
            JwtTokenService jwt,
            RedisProgressStore redis) =>
        {
            var email = (req.Email ?? string.Empty).Trim().ToLowerInvariant();
            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email);

            if (user is null || string.IsNullOrEmpty(user.PasswordHash))
            {
                return Results.Unauthorized();
            }

            var verify = hasher.VerifyHashedPassword(user, user.PasswordHash, req.Password ?? string.Empty);
            if (verify == PasswordVerificationResult.Failed)
            {
                return Results.Unauthorized();
            }

            var guestToken = req.GuestToken ?? http.Request.Headers["X-Guest-Token"].FirstOrDefault();
            await redis.MigrateGuestDataToUserAsync(guestToken, user.Id, db, req.ClientProgress);

            return Results.Ok(await BuildAuthResponseAsync(user, db, jwt, redis));
        });

        group.MapPost("/google", async (
            GoogleAuthRequest req,
            HttpContext http,
            IConfiguration config,
            AppDbContext db,
            JwtTokenService jwt,
            RedisProgressStore redis) =>
        {
            string email;
            string name;
            string googleSub;

            var configuredClientId = config["Google:ClientId"];
            var allowDev = config.GetValue("Google:AllowDevLogin", true) || string.IsNullOrWhiteSpace(configuredClientId);

            if (!string.IsNullOrWhiteSpace(req.IdToken))
            {
                try
                {
                    var validationSettings = new GoogleJsonWebSignature.ValidationSettings();
                    if (!string.IsNullOrWhiteSpace(configuredClientId))
                    {
                        validationSettings.Audience = [configuredClientId];
                    }

                    var payload = await GoogleJsonWebSignature.ValidateAsync(req.IdToken, validationSettings);
                    email = payload.Email.Trim().ToLowerInvariant();
                    name = string.IsNullOrWhiteSpace(payload.Name) ? email.Split('@')[0] : payload.Name;
                    googleSub = payload.Subject;
                }
                catch
                {
                    return Results.BadRequest(new { message = "Token do Google inválido ou expirado." });
                }
            }
            else if (allowDev && !string.IsNullOrWhiteSpace(req.DevEmail) && req.DevEmail.Contains('@'))
            {
                email = req.DevEmail.Trim().ToLowerInvariant();
                var fallbackName = email.Split('@')[0].Replace('.', ' ').Replace('_', ' ');
                name = string.IsNullOrWhiteSpace(req.DevName)
                    ? System.Globalization.CultureInfo.CurrentCulture.TextInfo.ToTitleCase(fallbackName)
                    : req.DevName.Trim();
                googleSub = $"dev-google-{email}";
            }
            else
            {
                return Results.BadRequest(new { message = "Credencial do Google não informada." });
            }

            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
            if (user is null)
            {
                user = new User
                {
                    Name = name,
                    Email = email,
                    GoogleSubjectId = googleSub,
                    AuthProvider = "Google"
                };
                db.Users.Add(user);
            }
            else
            {
                user.GoogleSubjectId ??= googleSub;
                if (user.AuthProvider == "Local")
                {
                    user.AuthProvider = "Google";
                }
            }

            await db.SaveChangesAsync();

            var guestToken = req.GuestToken ?? http.Request.Headers["X-Guest-Token"].FirstOrDefault();
            await redis.MigrateGuestDataToUserAsync(guestToken, user.Id, db, req.ClientProgress);

            return Results.Ok(await BuildAuthResponseAsync(user, db, jwt, redis));
        });

        group.MapGet("/me", async (
            ClaimsPrincipal principal,
            AppDbContext db,
            RedisProgressStore redis) =>
        {
            var userId = principal.GetUserId();
            if (userId is null) return Results.Unauthorized();

            var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (user is null) return Results.Unauthorized();

            var progressMap = await LoadUserProgressMapAsync(user.Id, db);
            var weakKeys = await redis.GetTopWeakKeysAsync($"user:{user.Id}");

            return Results.Ok(new
            {
                user = MapUserDto(user),
                progressMap,
                weakKeys
            });
        }).RequireAuthorization();

        group.MapPatch("/preferences", async (
            PreferencesRequest req,
            ClaimsPrincipal principal,
            AppDbContext db) =>
        {
            var userId = principal.GetUserId();
            if (userId is null) return Results.Unauthorized();

            var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId.Value);
            if (user is null) return Results.Unauthorized();

            user.PreferSoundEffects = req.PreferSoundEffects;
            user.PreferVoiceNarration = req.PreferVoiceNarration;
            await db.SaveChangesAsync();

            return Results.Ok(MapUserDto(user));
        }).RequireAuthorization();

        group.MapPost("/logout", async (LogoutRequest req, RedisProgressStore redis) =>
        {
            await redis.RevokeRefreshTokenAsync(req.RefreshToken);
            return Results.Ok(new { ok = true });
        });
    }

    public static UserProfileDto MapUserDto(User user) =>
        new(
            Id: user.Id.ToString(),
            Name: user.Name,
            Email: user.Email,
            AuthProvider: user.AuthProvider == "Hybrid" ? "Google" : user.AuthProvider,
            PreferVoiceNarration: user.PreferVoiceNarration,
            PreferSoundEffects: user.PreferSoundEffects
        );

    public static async Task<Dictionary<int, LevelProgressDto>> LoadUserProgressMapAsync(Guid userId, AppDbContext db)
    {
        var items = await db.UserLevelProgresses
            .Where(p => p.UserId == userId)
            .ToListAsync();

        return items.ToDictionary(
            p => p.LevelId,
            p => new LevelProgressDto(
                p.LevelId,
                p.BestStars,
                p.BestRating,
                p.BestAccuracy,
                p.BestWpm,
                p.BestTimeSeconds,
                p.AttemptsCount
            ));
    }

    private static async Task<AuthResponseDto> BuildAuthResponseAsync(
        User user,
        AppDbContext db,
        JwtTokenService jwt,
        RedisProgressStore redis)
    {
        var (accessToken, refreshToken) = jwt.GenerateTokens(user);
        await redis.StoreRefreshTokenAsync(refreshToken, user.Id);
        var progressMap = await LoadUserProgressMapAsync(user.Id, db);
        var weakKeys = await redis.GetTopWeakKeysAsync($"user:{user.Id}");

        return new AuthResponseDto(
            Token: accessToken,
            RefreshToken: refreshToken,
            User: MapUserDto(user),
            ProgressMap: progressMap,
            WeakKeys: weakKeys
        );
    }
}
