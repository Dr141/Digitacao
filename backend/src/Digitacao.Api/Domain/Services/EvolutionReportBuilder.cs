using System.Security.Cryptography;
using System.Text;
using Digitacao.Api.Infrastructure;

namespace Digitacao.Api.Domain.Services;

public record AttemptHistoryItemDto(
    string Id,
    int? LevelId,
    string Title,
    string Mode,
    int StarsEarned,
    string Rating,
    decimal Accuracy,
    int Wpm,
    int ErrorCount,
    int ElapsedSeconds,
    bool CompletedInTime,
    DateTime CreatedAtUtc
);

public record EvolutionTrendPointDto(
    int Index,
    string Label,
    int Wpm,
    decimal Accuracy,
    int StarsEarned,
    string Mode,
    DateTime CreatedAtUtc
);

public record KeyHeatmapEntryDto(
    string KeyId,
    string Status, // mastered | attention | needs-practice
    double DifficultyScore,
    int Errors
);

public record EvolutionSummaryDto(
    string StudentName,
    bool IsGuest,
    int TotalStars,
    int MaxPossibleStars,
    int CompletedLevelsCount,
    int TotalLevelsCount,
    int ExcellentLevelsCount,
    int TotalAttempts,
    int TotalPracticeSeconds,
    int BestWpm,
    int AverageWpm,
    decimal AverageAccuracy,
    bool CertificateUnlocked,
    string CertificateCode,
    DateTime IssuedAtUtc
);

public record EvolutionDashboardDto(
    EvolutionSummaryDto Summary,
    IReadOnlyList<EvolutionTrendPointDto> TrendPoints,
    IReadOnlyList<KeyHeatmapEntryDto> KeyHeatmap,
    IReadOnlyList<AttemptHistoryItemDto> RecentAttempts
);

public static class EvolutionReportBuilder
{
    public static EvolutionDashboardDto Build(
        string studentName,
        bool isGuest,
        string ownerSeed,
        IReadOnlyList<CachedLevelDto> catalogLevels,
        IReadOnlyDictionary<int, LevelProgressDto> progressMap,
        IReadOnlyList<AttemptHistoryItemDto> recentAttempts,
        IReadOnlyList<WeakKeyStatDto> weakKeys)
    {
        var totalLevels = catalogLevels.Count;
        var maxPossibleStars = totalLevels * 5;
        var totalStars = progressMap.Values.Sum(p => Math.Clamp(p.BestStars, 0, 5));
        var completedLevelsCount = catalogLevels.Count(l =>
            progressMap.TryGetValue(l.Id, out var p) && p.BestStars >= 1);
        var excellentLevelsCount = catalogLevels.Count(l =>
            progressMap.TryGetValue(l.Id, out var p) && p.BestStars >= 5);

        // Backfill baseline history rows for any completed level in progressMap not yet present in lesson_attempts
        var effectiveAttempts = recentAttempts.ToList();
        var representedLevelIds = effectiveAttempts
            .Where(a => a.LevelId is not null)
            .Select(a => a.LevelId!.Value)
            .ToHashSet();

        var missingProgressLevels = progressMap.Values
            .Where(p => p.BestStars > 0 && !representedLevelIds.Contains(p.LevelId))
            .OrderBy(p => p.LevelId)
            .ToList();

        if (missingProgressLevels.Count > 0)
        {
            var levelTitleLookup = catalogLevels.ToDictionary(l => l.Id, l => l.Title);
            var earliestTime = effectiveAttempts.Count > 0
                ? effectiveAttempts.Min(a => a.CreatedAtUtc)
                : DateTime.UtcNow;

            var offsetMinutes = missingProgressLevels.Count;
            foreach (var p in missingProgressLevels)
            {
                var lvlTitle = levelTitleLookup.GetValueOrDefault(p.LevelId, $"Nível {p.LevelId}");
                effectiveAttempts.Add(new AttemptHistoryItemDto(
                    Id: $"record-{p.LevelId}",
                    LevelId: p.LevelId,
                    Title: lvlTitle,
                    Mode: "star-challenge",
                    StarsEarned: p.BestStars,
                    Rating: p.BestRating,
                    Accuracy: p.BestAccuracy,
                    Wpm: p.BestWpm,
                    ErrorCount: p.BestAccuracy >= 100m ? 0 : 1,
                    ElapsedSeconds: Math.Max(1, p.BestTimeSeconds),
                    CompletedInTime: p.BestStars >= 3,
                    CreatedAtUtc: earliestTime.AddMinutes(-offsetMinutes)
                ));
                offsetMinutes--;
            }

            effectiveAttempts = effectiveAttempts
                .OrderByDescending(a => a.CreatedAtUtc)
                .ToList();
        }

        var progressAttemptsSum = progressMap.Values.Sum(p => p.AttemptsCount);
        var totalAttempts = Math.Max(effectiveAttempts.Count, progressAttemptsSum);

        var totalPracticeSeconds = effectiveAttempts.Count > 0
            ? effectiveAttempts.Sum(a => Math.Max(1, a.ElapsedSeconds))
            : progressMap.Values.Sum(p => Math.Max(0, p.BestTimeSeconds));

        var bestWpmFromAttempts = effectiveAttempts.Count > 0 ? effectiveAttempts.Max(a => a.Wpm) : 0;
        var bestWpmFromProgress = progressMap.Count > 0 ? progressMap.Values.Max(p => p.BestWpm) : 0;
        var bestWpm = Math.Max(bestWpmFromAttempts, bestWpmFromProgress);

        var averageWpm = effectiveAttempts.Count > 0
            ? (int)Math.Round(effectiveAttempts.Average(a => a.Wpm))
            : progressMap.Count > 0
                ? (int)Math.Round(progressMap.Values.Average(p => p.BestWpm))
                : 0;

        var averageAccuracy = effectiveAttempts.Count > 0
            ? Math.Round(effectiveAttempts.Average(a => a.Accuracy), 1)
            : progressMap.Count > 0
                ? Math.Round(progressMap.Values.Average(p => p.BestAccuracy), 1)
                : 100m;

        var chronological = effectiveAttempts
            .OrderBy(a => a.CreatedAtUtc)
            .TakeLast(15)
            .Select((a, idx) => new EvolutionTrendPointDto(
                Index: idx + 1,
                Label: a.LevelId is not null ? $"N{a.LevelId}" : "30s",
                Wpm: a.Wpm,
                Accuracy: a.Accuracy,
                StarsEarned: a.StarsEarned,
                Mode: a.Mode,
                CreatedAtUtc: a.CreatedAtUtc
            ))
            .ToList();

        var heatmap = BuildKeyHeatmap(catalogLevels, progressMap, weakKeys);
        var certificateUnlocked = totalLevels > 0 && completedLevelsCount >= totalLevels;
        var certCode = BuildCertificateCode(ownerSeed, totalStars, completedLevelsCount);

        var summary = new EvolutionSummaryDto(
            StudentName: string.IsNullOrWhiteSpace(studentName) ? "Visitante" : studentName,
            IsGuest: isGuest,
            TotalStars: totalStars,
            MaxPossibleStars: maxPossibleStars,
            CompletedLevelsCount: completedLevelsCount,
            TotalLevelsCount: totalLevels,
            ExcellentLevelsCount: excellentLevelsCount,
            TotalAttempts: totalAttempts,
            TotalPracticeSeconds: totalPracticeSeconds,
            BestWpm: bestWpm,
            AverageWpm: averageWpm,
            AverageAccuracy: averageAccuracy,
            CertificateUnlocked: certificateUnlocked,
            CertificateCode: certCode,
            IssuedAtUtc: DateTime.UtcNow
        );

        return new EvolutionDashboardDto(
            Summary: summary,
            TrendPoints: chronological,
            KeyHeatmap: heatmap,
            RecentAttempts: effectiveAttempts.Take(20).ToList()
        );
    }

    private static List<KeyHeatmapEntryDto> BuildKeyHeatmap(
        IReadOnlyList<CachedLevelDto> catalogLevels,
        IReadOnlyDictionary<int, LevelProgressDto> progressMap,
        IReadOnlyList<WeakKeyStatDto> weakKeys)
    {
        var practicedKeyIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var level in catalogLevels)
        {
            if (!progressMap.TryGetValue(level.Id, out var prog) || prog.BestStars <= 0)
                continue;

            foreach (var ch in level.TargetText)
            {
                var mapped = NormalizeCharToAbnt2KeyId(ch);
                if (mapped is not null)
                {
                    practicedKeyIds.Add(mapped);
                }
            }
        }

        var weakLookup = new Dictionary<string, WeakKeyStatDto>(StringComparer.OrdinalIgnoreCase);
        foreach (var wk in weakKeys)
        {
            var norm = NormalizeWeakKeyName(wk.Key);
            if (!string.IsNullOrEmpty(norm))
            {
                weakLookup[norm] = wk;
                practicedKeyIds.Add(norm);
            }
        }

        var result = new List<KeyHeatmapEntryDto>();
        foreach (var keyId in practicedKeyIds)
        {
            if (weakLookup.TryGetValue(keyId, out var wk) && wk.DifficultyScore >= 1.5)
            {
                var status = wk.DifficultyScore >= 4.5 ? "needs-practice" : "attention";
                result.Add(new KeyHeatmapEntryDto(
                    KeyId: keyId,
                    Status: status,
                    DifficultyScore: wk.DifficultyScore,
                    Errors: wk.Errors
                ));
            }
            else
            {
                result.Add(new KeyHeatmapEntryDto(
                    KeyId: keyId,
                    Status: "mastered",
                    DifficultyScore: 0,
                    Errors: 0
                ));
            }
        }

        return result;
    }

    private static string? NormalizeCharToAbnt2KeyId(char ch) => ch switch
    {
        ' ' => "Space",
        '\n' => "Enter",
        '⌫' => "Backspace",
        '@' => "2",
        'á' or 'é' or 'í' or 'ó' or 'ú' or 'à' or 'Á' or 'É' or 'Í' or 'Ó' or 'Ú' or 'À' => "´",
        'ã' or 'õ' or 'â' or 'ê' or 'ô' or 'Ã' or 'Õ' or 'Â' or 'Ê' or 'Ô' => "~",
        _ => char.ToLowerInvariant(ch).ToString()
    };

    private static string NormalizeWeakKeyName(string raw)
    {
        var trimmed = raw.Trim();
        if (string.Equals(trimmed, "Espaço", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(trimmed, "Space", StringComparison.OrdinalIgnoreCase))
            return "Space";
        if (string.Equals(trimmed, "Enter", StringComparison.OrdinalIgnoreCase))
            return "Enter";
        if (string.Equals(trimmed, "Backspace", StringComparison.OrdinalIgnoreCase))
            return "Backspace";
        if (trimmed == "@")
            return "2";
        return trimmed.ToLowerInvariant();
    }

    private static string BuildCertificateCode(string ownerSeed, int totalStars, int completedLevels)
    {
        var input = $"{ownerSeed}:{completedLevels}:{totalStars}:DedosNoTeclado2026";
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(input));
        var hex = Convert.ToHexString(bytes);
        return $"DNT-2026-{hex[..4]}-{hex[4..8]}";
    }
}
