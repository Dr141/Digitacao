using Digitacao.Api.Domain;
using Digitacao.Api.Domain.Services;
using Digitacao.Api.Infrastructure;

namespace Digitacao.Tests;

public class EvolutionReportBuilderTests
{
    private static List<CachedLevelDto> BuildSampleCatalog() =>
        LevelSeeder.BuildInitialLevels()
            .Select(l => new CachedLevelDto(
                l.Id,
                l.OrderIndex,
                l.ModuleName,
                l.Title,
                l.Subtitle,
                l.PostureInstruction,
                l.VoiceNarrationText,
                l.TargetText,
                l.AlternateLoremIpsumText,
                [],
                [],
                l.TimeLimitSeconds,
                l.Difficulty))
            .ToList();

    [Fact]
    public void Build_PartialProgress_CalculatesHeatmapAndKeepsCertificateLocked()
    {
        var catalog = BuildSampleCatalog();
        var progressMap = new Dictionary<int, LevelProgressDto>
        {
            [1] = new(1, 5, "Excelente!", 100m, 28, 42, 2),
            [2] = new(2, 4, "Muito Bom!", 97.5m, 31, 50, 1)
        };

        var weakKeys = new List<WeakKeyStatDto>
        {
            new("g", Errors: 3, AvgLatencyMs: 1200, Samples: 5, DifficultyScore: 6.2),
            new("h", Errors: 1, AvgLatencyMs: 1050, Samples: 5, DifficultyScore: 2.4)
        };

        var attempts = new List<AttemptHistoryItemDto>
        {
            new("a2", 2, "Alcançando o Centro", "star-challenge", 4, "Muito Bom!", 97.5m, 31, 1, 50, true, DateTime.UtcNow),
            new("a1", 1, "Posição Inicial", "star-challenge", 5, "Excelente!", 100m, 28, 0, 42, true, DateTime.UtcNow.AddMinutes(-5))
        };

        var dashboard = EvolutionReportBuilder.Build(
            studentName: "Maria Iniciante",
            isGuest: false,
            ownerSeed: "user-123",
            catalogLevels: catalog,
            progressMap: progressMap,
            recentAttempts: attempts,
            weakKeys: weakKeys);

        Assert.Equal(9, dashboard.Summary.TotalStars);
        Assert.Equal(45, dashboard.Summary.MaxPossibleStars);
        Assert.Equal(2, dashboard.Summary.CompletedLevelsCount);
        Assert.Equal(1, dashboard.Summary.ExcellentLevelsCount);
        Assert.Equal(31, dashboard.Summary.BestWpm);
        Assert.False(dashboard.Summary.CertificateUnlocked);
        Assert.StartsWith("DNT-2026-", dashboard.Summary.CertificateCode);

        // Chronological order in TrendPoints (oldest first)
        Assert.Equal(2, dashboard.TrendPoints.Count);
        Assert.Equal("N1", dashboard.TrendPoints[0].Label);
        Assert.Equal("N2", dashboard.TrendPoints[1].Label);

        // Heatmap classification
        Assert.Contains(dashboard.KeyHeatmap, k => k.KeyId == "f" && k.Status == "mastered");
        Assert.Contains(dashboard.KeyHeatmap, k => k.KeyId == "g" && k.Status == "needs-practice");
        Assert.Contains(dashboard.KeyHeatmap, k => k.KeyId == "h" && k.Status == "attention");
    }

    [Fact]
    public void Build_All9LevelsCompleted_UnlocksCertificateAndSynthesizesBaselineHistory()
    {
        var catalog = BuildSampleCatalog();
        var progressMap = catalog.ToDictionary(
            l => l.Id,
            l => new LevelProgressDto(l.Id, 5, "Excelente!", 100m, 35, 45, 1));

        var dashboard = EvolutionReportBuilder.Build(
            studentName: "Dona Helena",
            isGuest: false,
            ownerSeed: "helena-uuid",
            catalogLevels: catalog,
            progressMap: progressMap,
            recentAttempts: [],
            weakKeys: []);

        Assert.True(dashboard.Summary.CertificateUnlocked);
        Assert.Equal(45, dashboard.Summary.TotalStars);
        Assert.Equal(9, dashboard.Summary.CompletedLevelsCount);
        Assert.Equal(9, dashboard.Summary.ExcellentLevelsCount);
        Assert.Equal(9, dashboard.TrendPoints.Count);
        Assert.Equal(9, dashboard.RecentAttempts.Count);
    }

    [Fact]
    public void Build_MigratedLevel1PlusNewLevel2Attempt_IncludesBothInTrendPointsAndHistory()
    {
        var catalog = BuildSampleCatalog();
        var progressMap = new Dictionary<int, LevelProgressDto>
        {
            [1] = new(1, 5, "Excelente!", 100m, 45, 30, 1),
            [2] = new(2, 4, "Muito Bom!", 98m, 53, 11, 1)
        };
        var onlyLevel2Attempt = new List<AttemptHistoryItemDto>
        {
            new("a2", 2, "Alcançando o Centro (G e H)", "star-challenge", 4, "Muito Bom!", 98m, 53, 1, 11, true, DateTime.UtcNow)
        };

        var dashboard = EvolutionReportBuilder.Build(
            studentName: "Maria Iniciante",
            isGuest: false,
            ownerSeed: "maria-id",
            catalogLevels: catalog,
            progressMap: progressMap,
            recentAttempts: onlyLevel2Attempt,
            weakKeys: []);

        Assert.Equal(2, dashboard.TrendPoints.Count);
        Assert.Equal("N1", dashboard.TrendPoints[0].Label);
        Assert.Equal("N2", dashboard.TrendPoints[1].Label);
        Assert.Equal(2, dashboard.RecentAttempts.Count);
    }
}
