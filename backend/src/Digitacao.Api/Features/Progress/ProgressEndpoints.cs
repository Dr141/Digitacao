using System.Security.Claims;
using System.Text.Json;
using Digitacao.Api.Domain;
using Digitacao.Api.Domain.Services;
using Digitacao.Api.Features.Auth;
using Digitacao.Api.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Digitacao.Api.Features.Progress;

public record SubmitAttemptRequest(
    int? LevelId,
    string? StoryId,
    string Mode,
    int TotalChars,
    int Errors,
    int ElapsedSeconds,
    int TimeLimitSeconds,
    List<WeakKeyStatDto>? SessionWeakKeys
);

public static class ProgressEndpoints
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    public static void MapProgressEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/progress");

        group.MapPost("/attempts", async (
            SubmitAttemptRequest req,
            HttpContext http,
            ClaimsPrincipal principal,
            AppDbContext db,
            RedisProgressStore redis) =>
        {
            var mode = string.IsNullOrWhiteSpace(req.Mode) ? "star-challenge" : req.Mode.Trim().ToLowerInvariant();
            var effectiveTimeLimit = Math.Max(10, req.TimeLimitSeconds);
            var effectiveTotalChars = Math.Max(1, req.TotalChars);
            var attemptTitle = mode == "weak-keys-drill" ? "Mini-Treino Personalizado (30s)" : $"Nível {req.LevelId}";

            var catalog = await redis.GetOrSetLevelsCatalogAsync(
                () => db.Levels.AsNoTracking().OrderBy(l => l.OrderIndex).ToListAsync());

            if (req.LevelId is not null && mode != "weak-keys-drill")
            {
                var level = catalog.FirstOrDefault(l => l.Id == req.LevelId.Value);

                if (level is not null)
                {
                    attemptTitle = level.Title;
                    var matchedStory = !string.IsNullOrWhiteSpace(req.StoryId)
                        ? level.StoryOptions.FirstOrDefault(s => s.Id == req.StoryId)
                        : null;

                    if (matchedStory is not null)
                    {
                        effectiveTimeLimit = matchedStory.TimeLimitSeconds;
                        effectiveTotalChars = matchedStory.Text.Length;
                        attemptTitle = $"{level.Title} · {matchedStory.Title}";
                    }
                    else if (req.TotalChars == level.TargetText.Length)
                    {
                        effectiveTimeLimit = level.TimeLimitSeconds;
                        effectiveTotalChars = level.TargetText.Length;
                    }
                }
            }

            var evaluation = StarRatingCalculator.Evaluate(
                totalChars: effectiveTotalChars,
                errors: req.Errors,
                elapsedSeconds: req.ElapsedSeconds,
                timeLimitSeconds: effectiveTimeLimit,
                mode: mode);

            var userId = principal.GetUserId();
            var guestToken = http.Request.Headers["X-Guest-Token"].FirstOrDefault();

            Dictionary<int, LevelProgressDto> progressMap;
            IReadOnlyList<WeakKeyStatDto> weakKeys;

            if (userId is not null)
            {
                var ownerKey = $"user:{userId.Value}";
                await redis.RecordWeakKeysAsync(ownerKey, req.SessionWeakKeys);

                db.LessonAttempts.Add(new LessonAttempt
                {
                    UserId = userId.Value,
                    LevelId = mode == "weak-keys-drill" ? null : req.LevelId,
                    StoryId = req.StoryId,
                    Mode = mode,
                    StarsEarned = evaluation.Stars,
                    CorrectKeystrokes = evaluation.CorrectKeystrokes,
                    ErrorCount = evaluation.Errors,
                    Accuracy = evaluation.Accuracy,
                    Wpm = evaluation.Wpm,
                    ElapsedSeconds = evaluation.ElapsedSeconds,
                    CompletedInTime = evaluation.InTime,
                    WeakKeysJson = JsonSerializer.Serialize(req.SessionWeakKeys ?? [], JsonOpts)
                });

                if (mode == "star-challenge" && req.LevelId is not null && evaluation.Stars > 0)
                {
                    var existing = await db.UserLevelProgresses
                        .FirstOrDefaultAsync(p => p.UserId == userId.Value && p.LevelId == req.LevelId.Value);

                    if (existing is null)
                    {
                        db.UserLevelProgresses.Add(new UserLevelProgress
                        {
                            UserId = userId.Value,
                            LevelId = req.LevelId.Value,
                            BestStars = evaluation.Stars,
                            BestRating = evaluation.Rating,
                            BestAccuracy = evaluation.Accuracy,
                            BestWpm = evaluation.Wpm,
                            BestTimeSeconds = evaluation.ElapsedSeconds,
                            AttemptsCount = 1,
                            UpdatedAt = DateTime.UtcNow
                        });
                    }
                    else
                    {
                        var isBetterStars = evaluation.Stars > existing.BestStars;
                        var isSameFaster = evaluation.Stars == existing.BestStars && evaluation.ElapsedSeconds < existing.BestTimeSeconds;

                        if (isBetterStars)
                        {
                            existing.BestStars = evaluation.Stars;
                            existing.BestRating = evaluation.Rating;
                        }
                        if (isBetterStars || isSameFaster)
                        {
                            existing.BestTimeSeconds = evaluation.ElapsedSeconds;
                        }
                        existing.BestAccuracy = Math.Max(existing.BestAccuracy, evaluation.Accuracy);
                        existing.BestWpm = Math.Max(existing.BestWpm, evaluation.Wpm);
                        existing.AttemptsCount += 1;
                        existing.UpdatedAt = DateTime.UtcNow;
                    }
                }

                await db.SaveChangesAsync();
                progressMap = await AuthEndpoints.LoadUserProgressMapAsync(userId.Value, db);
                weakKeys = await redis.GetTopWeakKeysAsync(ownerKey);
            }
            else if (!string.IsNullOrWhiteSpace(guestToken))
            {
                var ownerKey = $"guest:{guestToken}";
                await redis.RecordWeakKeysAsync(ownerKey, req.SessionWeakKeys);
                await redis.AppendGuestAttemptHistoryAsync(guestToken, new AttemptHistoryItemDto(
                    Id: Guid.NewGuid().ToString("N")[..10],
                    LevelId: mode == "weak-keys-drill" ? null : req.LevelId,
                    Title: attemptTitle,
                    Mode: mode,
                    StarsEarned: evaluation.Stars,
                    Rating: evaluation.Rating,
                    Accuracy: evaluation.Accuracy,
                    Wpm: evaluation.Wpm,
                    ErrorCount: evaluation.Errors,
                    ElapsedSeconds: evaluation.ElapsedSeconds,
                    CompletedInTime: evaluation.InTime,
                    CreatedAtUtc: DateTime.UtcNow
                ));

                if (mode == "star-challenge" && req.LevelId is not null)
                {
                    progressMap = await redis.SaveGuestAttemptProgressAsync(guestToken, req.LevelId.Value, evaluation);
                }
                else
                {
                    progressMap = await redis.GetGuestProgressAsync(guestToken);
                }
                weakKeys = await redis.GetTopWeakKeysAsync(ownerKey);
            }
            else
            {
                progressMap = [];
                weakKeys = [];
            }

            return Results.Ok(new
            {
                evaluation,
                progressMap,
                weakKeys
            });
        });

        group.MapGet("/weak-keys-drill", async (
            HttpContext http,
            ClaimsPrincipal principal,
            RedisProgressStore redis) =>
        {
            var userId = principal.GetUserId();
            var guestToken = http.Request.Headers["X-Guest-Token"].FirstOrDefault();

            IReadOnlyList<WeakKeyStatDto> topWeak = [];
            if (userId is not null)
            {
                topWeak = await redis.GetTopWeakKeysAsync($"user:{userId.Value}", take: 3);
            }
            else if (!string.IsNullOrWhiteSpace(guestToken))
            {
                topWeak = await redis.GetTopWeakKeysAsync($"guest:{guestToken}", take: 3);
            }

            var drill = WeakKeysDrillGenerator.Generate(topWeak.Select(w => w.Key));
            return Results.Ok(drill);
        });

        group.MapGet("/dashboard", async (
            HttpContext http,
            ClaimsPrincipal principal,
            AppDbContext db,
            RedisProgressStore redis) =>
        {
            var catalog = await redis.GetOrSetLevelsCatalogAsync(
                () => db.Levels.AsNoTracking().OrderBy(l => l.OrderIndex).ToListAsync());

            var levelById = catalog.ToDictionary(l => l.Id);
            var userId = principal.GetUserId();
            var guestToken = http.Request.Headers["X-Guest-Token"].FirstOrDefault();

            if (userId is not null)
            {
                var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId.Value);
                if (user is null) return Results.Unauthorized();

                var progressMap = await AuthEndpoints.LoadUserProgressMapAsync(user.Id, db);
                var weakKeys = await redis.GetTopWeakKeysAsync($"user:{user.Id}", take: 15);
                var rawAttempts = await db.LessonAttempts
                    .AsNoTracking()
                    .Where(a => a.UserId == user.Id)
                    .OrderByDescending(a => a.CreatedAt)
                    .Take(25)
                    .ToListAsync();

                var mappedAttempts = rawAttempts.Select(a =>
                {
                    var title = "Mini-Treino Personalizado (30s)";
                    if (a.LevelId is not null && levelById.TryGetValue(a.LevelId.Value, out var lvl))
                    {
                        title = lvl.Title;
                        if (!string.IsNullOrWhiteSpace(a.StoryId))
                        {
                            var st = lvl.StoryOptions.FirstOrDefault(s => s.Id == a.StoryId);
                            if (st is not null) title = $"{lvl.Title} · {st.Title}";
                        }
                    }

                    var rating = a.Mode == "pressure-free"
                        ? "Treino Livre"
                        : a.StarsEarned switch
                        {
                            5 => "Excelente!",
                            4 => "Muito Bom!",
                            3 => "Bom!",
                            2 => "Em Evolução",
                            1 => "Continue Praticando",
                            _ => "Concluído"
                        };

                    return new AttemptHistoryItemDto(
                        Id: a.Id.ToString("N")[..10],
                        LevelId: a.LevelId,
                        Title: title,
                        Mode: a.Mode,
                        StarsEarned: a.StarsEarned,
                        Rating: rating,
                        Accuracy: a.Accuracy,
                        Wpm: a.Wpm,
                        ErrorCount: a.ErrorCount,
                        ElapsedSeconds: a.ElapsedSeconds,
                        CompletedInTime: a.CompletedInTime,
                        CreatedAtUtc: a.CreatedAt
                    );
                }).ToList();

                var report = EvolutionReportBuilder.Build(
                    studentName: user.Name,
                    isGuest: false,
                    ownerSeed: user.Id.ToString(),
                    catalogLevels: catalog,
                    progressMap: progressMap,
                    recentAttempts: mappedAttempts,
                    weakKeys: weakKeys);

                return Results.Ok(report);
            }

            // Guest visitor dashboard backed by Redis
            var guestProgress = await redis.GetGuestProgressAsync(guestToken);
            var guestAttempts = await redis.GetGuestAttemptHistoryAsync(guestToken);
            var guestWeak = !string.IsNullOrWhiteSpace(guestToken)
                ? await redis.GetTopWeakKeysAsync($"guest:{guestToken}", take: 15)
                : [];

            var guestReport = EvolutionReportBuilder.Build(
                studentName: "Visitante",
                isGuest: true,
                ownerSeed: guestToken ?? "guest",
                catalogLevels: catalog,
                progressMap: guestProgress,
                recentAttempts: guestAttempts,
                weakKeys: guestWeak);

            return Results.Ok(guestReport);
        });
    }
}
