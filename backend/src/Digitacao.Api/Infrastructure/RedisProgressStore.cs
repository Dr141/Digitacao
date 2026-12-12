using System.Text.Json;
using Digitacao.Api.Domain;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

namespace Digitacao.Api.Infrastructure;

public record CachedLevelDto(
    int Id,
    int OrderIndex,
    string ModuleName,
    string Title,
    string Subtitle,
    string PostureInstruction,
    string VoiceNarrationText,
    string TargetText,
    string? AlternateLoremIpsumText,
    IReadOnlyList<StoryOptionDto> StoryOptions,
    IReadOnlyList<string> FocusKeys,
    int TimeLimitSeconds,
    string Difficulty
);

public class RedisProgressStore(IConnectionMultiplexer mux, ILogger<RedisProgressStore> logger)
{
    private const string LevelsCatalogKey = "levels:catalog:v2";
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    private IDatabase Db => mux.GetDatabase();

    public async Task<IReadOnlyList<CachedLevelDto>> GetOrSetLevelsCatalogAsync(
        Func<Task<List<Level>>> dbLoader)
    {
        try
        {
            var cached = await Db.StringGetAsync(LevelsCatalogKey);
            if (cached.HasValue)
            {
                var parsed = JsonSerializer.Deserialize<List<CachedLevelDto>>(cached.ToString(), JsonOpts);
                if (parsed is { Count: > 0 })
                {
                    return parsed;
                }
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed reading levels catalog from Redis; falling back to PostgreSQL.");
        }

        var entities = await dbLoader();
        var dtos = entities
            .OrderBy(l => l.OrderIndex)
            .Select(MapToCachedDto)
            .ToList();

        try
        {
            var payload = JsonSerializer.Serialize(dtos, JsonOpts);
            await Db.StringSetAsync(LevelsCatalogKey, payload, TimeSpan.FromHours(1));
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed writing levels catalog to Redis.");
        }

        return dtos;
    }

    public async Task InvalidateCatalogAsync()
    {
        try
        {
            await Db.KeyDeleteAsync(LevelsCatalogKey);
        }
        catch
        {
            // ignore
        }
    }

    public async Task<Dictionary<int, LevelProgressDto>> GetGuestProgressAsync(string? guestToken)
    {
        if (string.IsNullOrWhiteSpace(guestToken))
            return [];

        try
        {
            var raw = await Db.StringGetAsync(GuestProgressKey(guestToken));
            if (!raw.HasValue)
                return [];

            return JsonSerializer.Deserialize<Dictionary<int, LevelProgressDto>>(raw.ToString(), JsonOpts) ?? [];
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed reading guest progress from Redis.");
            return [];
        }
    }

    public async Task<Dictionary<int, LevelProgressDto>> SaveGuestAttemptProgressAsync(
        string guestToken,
        int levelId,
        StarEvaluationResult evaluation)
    {
        var map = await GetGuestProgressAsync(guestToken);
        if (evaluation.Stars <= 0)
            return map;

        if (map.TryGetValue(levelId, out var existing))
        {
            var isBetterStars = evaluation.Stars > existing.BestStars;
            var isSameFaster = evaluation.Stars == existing.BestStars && evaluation.ElapsedSeconds < existing.BestTimeSeconds;

            map[levelId] = new LevelProgressDto(
                LevelId: levelId,
                BestStars: Math.Max(existing.BestStars, evaluation.Stars),
                BestRating: isBetterStars ? evaluation.Rating : existing.BestRating,
                BestAccuracy: Math.Max(existing.BestAccuracy, evaluation.Accuracy),
                BestWpm: Math.Max(existing.BestWpm, evaluation.Wpm),
                BestTimeSeconds: isBetterStars || isSameFaster ? evaluation.ElapsedSeconds : existing.BestTimeSeconds,
                AttemptsCount: existing.AttemptsCount + 1
            );
        }
        else
        {
            map[levelId] = new LevelProgressDto(
                LevelId: levelId,
                BestStars: evaluation.Stars,
                BestRating: evaluation.Rating,
                BestAccuracy: evaluation.Accuracy,
                BestWpm: evaluation.Wpm,
                BestTimeSeconds: evaluation.ElapsedSeconds,
                AttemptsCount: 1
            );
        }

        try
        {
            var json = JsonSerializer.Serialize(map, JsonOpts);
            await Db.StringSetAsync(GuestProgressKey(guestToken), json, TimeSpan.FromDays(7));
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed saving guest progress to Redis.");
        }

        return map;
    }

    public async Task RecordWeakKeysAsync(string ownerKey, IEnumerable<WeakKeyStatDto>? sessionWeakKeys)
    {
        if (sessionWeakKeys is null) return;
        var redisKey = WeakKeysZSetKey(ownerKey);

        try
        {
            foreach (var wk in sessionWeakKeys)
            {
                if (string.IsNullOrWhiteSpace(wk.Key) || wk.DifficultyScore <= 0)
                    continue;

                await Db.SortedSetIncrementAsync(redisKey, wk.Key.Trim().ToLowerInvariant(), wk.DifficultyScore);
            }
            await Db.KeyExpireAsync(redisKey, TimeSpan.FromDays(30));
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed updating weak keys ZSET in Redis.");
        }
    }

    public async Task<IReadOnlyList<WeakKeyStatDto>> GetTopWeakKeysAsync(string ownerKey, int take = 6)
    {
        try
        {
            var entries = await Db.SortedSetRangeByRankWithScoresAsync(
                WeakKeysZSetKey(ownerKey),
                start: 0,
                stop: take - 1,
                order: Order.Descending);

            return entries
                .Select(e => new WeakKeyStatDto(
                    Key: e.Element.ToString(),
                    Errors: Math.Max(1, (int)Math.Round(e.Score / 3.0)),
                    AvgLatencyMs: 950,
                    Samples: 1,
                    DifficultyScore: Math.Round(e.Score, 1)))
                .ToList();
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed fetching weak keys ZSET from Redis.");
            return [];
        }
    }

    public async Task AppendGuestAttemptHistoryAsync(string guestToken, Digitacao.Api.Domain.Services.AttemptHistoryItemDto attempt)
    {
        if (string.IsNullOrWhiteSpace(guestToken)) return;
        try
        {
            var list = (await GetGuestAttemptHistoryAsync(guestToken)).ToList();
            list.Insert(0, attempt);
            if (list.Count > 25)
            {
                list = list.Take(25).ToList();
            }
            var json = JsonSerializer.Serialize(list, JsonOpts);
            await Db.StringSetAsync(GuestAttemptsKey(guestToken), json, TimeSpan.FromDays(7));
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed appending guest attempt history in Redis.");
        }
    }

    public async Task<IReadOnlyList<Digitacao.Api.Domain.Services.AttemptHistoryItemDto>> GetGuestAttemptHistoryAsync(string? guestToken)
    {
        if (string.IsNullOrWhiteSpace(guestToken)) return [];
        try
        {
            var raw = await Db.StringGetAsync(GuestAttemptsKey(guestToken));
            if (!raw.HasValue) return [];
            return JsonSerializer.Deserialize<List<Digitacao.Api.Domain.Services.AttemptHistoryItemDto>>(raw.ToString(), JsonOpts) ?? [];
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed reading guest attempt history from Redis.");
            return [];
        }
    }

    public async Task MigrateGuestDataToUserAsync(
        string? guestToken,
        Guid userId,
        AppDbContext dbContext,
        Dictionary<int, LevelProgressDto>? clientFallbackProgress = null)
    {
        var guestMap = await GetGuestProgressAsync(guestToken);
        var guestAttempts = await GetGuestAttemptHistoryAsync(guestToken);

        // Also merge any client-side prototype/localStorage progress passed during registration/login
        if (clientFallbackProgress is not null)
        {
            foreach (var (lvlId, clientProg) in clientFallbackProgress)
            {
                if (clientProg.BestStars <= 0) continue;
                if (!guestMap.TryGetValue(lvlId, out var existing) || clientProg.BestStars > existing.BestStars)
                {
                    guestMap[lvlId] = clientProg;
                }
            }
        }

        if (guestMap.Count > 0)
        {
            var validLevelIds = await dbContext.Levels.Select(l => l.Id).ToHashSetAsync();
            var userExisting = await dbContext.UserLevelProgresses
                .Where(p => p.UserId == userId)
                .ToDictionaryAsync(p => p.LevelId);

            foreach (var (levelId, guestProg) in guestMap)
            {
                if (!validLevelIds.Contains(levelId) || guestProg.BestStars <= 0)
                    continue;

                if (userExisting.TryGetValue(levelId, out var current))
                {
                    if (guestProg.BestStars > current.BestStars)
                    {
                        current.BestStars = guestProg.BestStars;
                        current.BestRating = guestProg.BestRating;
                    }
                    current.BestAccuracy = Math.Max(current.BestAccuracy, guestProg.BestAccuracy);
                    current.BestWpm = Math.Max(current.BestWpm, guestProg.BestWpm);
                    current.BestTimeSeconds = current.BestTimeSeconds > 0
                        ? Math.Min(current.BestTimeSeconds, guestProg.BestTimeSeconds)
                        : guestProg.BestTimeSeconds;
                    current.AttemptsCount += Math.Max(1, guestProg.AttemptsCount);
                    current.UpdatedAt = DateTime.UtcNow;
                }
                else
                {
                    dbContext.UserLevelProgresses.Add(new UserLevelProgress
                    {
                        UserId = userId,
                        LevelId = levelId,
                        BestStars = guestProg.BestStars,
                        BestRating = guestProg.BestRating,
                        BestAccuracy = guestProg.BestAccuracy,
                        BestWpm = guestProg.BestWpm,
                        BestTimeSeconds = guestProg.BestTimeSeconds,
                        AttemptsCount = Math.Max(1, guestProg.AttemptsCount),
                        UpdatedAt = DateTime.UtcNow
                    });
                }
            }

            await dbContext.SaveChangesAsync();
        }

        if (guestAttempts.Count > 0)
        {
            var validIds = await dbContext.Levels.Select(l => l.Id).ToHashSetAsync();
            foreach (var ga in guestAttempts.OrderBy(a => a.CreatedAtUtc))
            {
                dbContext.LessonAttempts.Add(new LessonAttempt
                {
                    UserId = userId,
                    LevelId = ga.LevelId is not null && validIds.Contains(ga.LevelId.Value) ? ga.LevelId : null,
                    Mode = ga.Mode,
                    StarsEarned = ga.StarsEarned,
                    CorrectKeystrokes = Math.Max(1, ga.Wpm * 5),
                    ErrorCount = ga.ErrorCount,
                    Accuracy = ga.Accuracy,
                    Wpm = ga.Wpm,
                    ElapsedSeconds = Math.Max(1, ga.ElapsedSeconds),
                    CompletedInTime = ga.CompletedInTime,
                    CreatedAt = ga.CreatedAtUtc
                });
            }
            await dbContext.SaveChangesAsync();
        }

        if (!string.IsNullOrWhiteSpace(guestToken))
        {
            try
            {
                var guestWeak = await Db.SortedSetRangeByRankWithScoresAsync(WeakKeysZSetKey($"guest:{guestToken}"));
                var userZSetKey = WeakKeysZSetKey($"user:{userId}");
                foreach (var entry in guestWeak)
                {
                    await Db.SortedSetIncrementAsync(userZSetKey, entry.Element, entry.Score);
                }
                if (guestWeak.Length > 0)
                {
                    await Db.KeyExpireAsync(userZSetKey, TimeSpan.FromDays(30));
                }

                await Db.KeyDeleteAsync(GuestProgressKey(guestToken));
                await Db.KeyDeleteAsync(GuestAttemptsKey(guestToken));
                await Db.KeyDeleteAsync(WeakKeysZSetKey($"guest:{guestToken}"));
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Failed migrating guest Redis keys.");
            }
        }
    }

    public async Task StoreRefreshTokenAsync(string refreshToken, Guid userId)
    {
        try
        {
            await Db.StringSetAsync($"auth:refresh:{refreshToken}", userId.ToString(), TimeSpan.FromDays(14));
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed storing refresh token in Redis.");
        }
    }

    public async Task RevokeRefreshTokenAsync(string? refreshToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken)) return;
        try
        {
            await Db.KeyDeleteAsync($"auth:refresh:{refreshToken}");
        }
        catch
        {
            // ignore
        }
    }

    private static string GuestProgressKey(string guestToken) => $"guest:progress:{guestToken}";
    private static string GuestAttemptsKey(string guestToken) => $"guest:attempts:{guestToken}";
    private static string WeakKeysZSetKey(string ownerKey) => $"weakkeys:{ownerKey}";

    private static CachedLevelDto MapToCachedDto(Level l)
    {
        var stories = SafeDeserialize<List<StoryOptionDto>>(l.StoryOptionsJson) ?? [];
        var focusKeys = SafeDeserialize<List<string>>(l.FocusKeysJson) ?? [];

        return new CachedLevelDto(
            l.Id,
            l.OrderIndex,
            l.ModuleName,
            l.Title,
            l.Subtitle,
            l.PostureInstruction,
            l.VoiceNarrationText,
            l.TargetText,
            l.AlternateLoremIpsumText,
            stories,
            focusKeys,
            l.TimeLimitSeconds,
            l.Difficulty
        );
    }

    private static T? SafeDeserialize<T>(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return default;
        try
        {
            return JsonSerializer.Deserialize<T>(json, JsonOpts);
        }
        catch
        {
            return default;
        }
    }
}
