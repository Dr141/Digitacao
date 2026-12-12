using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;
using Digitacao.Api.Domain;
using Digitacao.Api.Domain.Services;
using Digitacao.Api.Features.Auth;
using Digitacao.Api.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace Digitacao.Tests;

public class DomainAndCurriculumTests
{
    [Fact]
    public void Evaluate_ZeroErrors_InTime_Returns5StarsAndExcelente()
    {
        var result = StarRatingCalculator.Evaluate(
            totalChars: 40,
            errors: 0,
            elapsedSeconds: 35,
            timeLimitSeconds: 65,
            mode: "star-challenge");

        Assert.Equal(5, result.Stars);
        Assert.Equal("Excelente!", result.Rating);
        Assert.Equal(100m, result.Accuracy);
        Assert.True(result.InTime);
    }

    [Fact]
    public void Evaluate_ZeroErrors_SlightOvertimeWithin20Percent_Returns4Stars()
    {
        var result = StarRatingCalculator.Evaluate(
            totalChars: 50,
            errors: 0,
            elapsedSeconds: 72,
            timeLimitSeconds: 65,
            mode: "star-challenge");

        Assert.Equal(4, result.Stars);
        Assert.Equal("Muito Bom!", result.Rating);
        Assert.False(result.InTime);
    }

    [Fact]
    public void Evaluate_HighAccuracy96Plus_InTime_Returns4Stars()
    {
        // 98 chars, 2 errors -> 98/100 = 98% accuracy
        var result = StarRatingCalculator.Evaluate(
            totalChars: 98,
            errors: 2,
            elapsedSeconds: 50,
            timeLimitSeconds: 80);

        Assert.Equal(4, result.Stars);
        Assert.Equal("Muito Bom!", result.Rating);
    }

    [Fact]
    public void Evaluate_ModerateAccuracy92Percent_InTime_Returns3Stars()
    {
        // 92 chars, 8 errors -> 92% accuracy
        var result = StarRatingCalculator.Evaluate(
            totalChars: 92,
            errors: 8,
            elapsedSeconds: 60,
            timeLimitSeconds: 80);

        Assert.Equal(3, result.Stars);
        Assert.Equal("Bom!", result.Rating);
    }

    [Fact]
    public void Evaluate_Accuracy85Percent_Overtime_Returns2Stars()
    {
        var result = StarRatingCalculator.Evaluate(
            totalChars: 85,
            errors: 15,
            elapsedSeconds: 120,
            timeLimitSeconds: 80);

        Assert.Equal(2, result.Stars);
        Assert.Equal("Em Evolução", result.Rating);
    }

    [Fact]
    public void Evaluate_AccuracyBelow80Percent_Returns1StarContinuePraticando()
    {
        var result = StarRatingCalculator.Evaluate(
            totalChars: 60,
            errors: 25,
            elapsedSeconds: 90,
            timeLimitSeconds: 65);

        Assert.Equal(1, result.Stars);
        Assert.Equal("Continue Praticando", result.Rating);
    }

    [Fact]
    public void Evaluate_PressureFreeMode_Returns0StarsAndTreinoLivre()
    {
        var result = StarRatingCalculator.Evaluate(
            totalChars: 40,
            errors: 3,
            elapsedSeconds: 180,
            timeLimitSeconds: 65,
            mode: "pressure-free");

        Assert.Equal(0, result.Stars);
        Assert.Equal("Treino Livre", result.Rating);
    }

    [Fact]
    public void WeakKeysDrillGenerator_WithSpecificWeakKeys_Generates30sDrillWithThoseKeys()
    {
        var drill = WeakKeysDrillGenerator.Generate(["ç", "q", "p"]);

        Assert.Equal(30, drill.TimeLimitSeconds);
        Assert.Equal(["ç", "q", "p"], drill.FocusKeys);
        Assert.Contains("ç", drill.TargetText);
        Assert.Contains("q", drill.TargetText);
        Assert.Contains("p", drill.TargetText);
    }

    [Fact]
    public void WeakKeysDrillGenerator_WithEmptyInput_UsesFallbackHomeRowKeys()
    {
        var drill = WeakKeysDrillGenerator.Generate([]);

        Assert.Equal(30, drill.TimeLimitSeconds);
        Assert.Equal(3, drill.FocusKeys.Count);
        Assert.False(string.IsNullOrWhiteSpace(drill.TargetText));
    }

    [Fact]
    public void LevelSeeder_Builds9ProgressiveLevels_With6LongInformaticsStoriesOnLevel9()
    {
        var levels = LevelSeeder.BuildInitialLevels();

        Assert.Equal(9, levels.Count);
        Assert.Contains("asdf jklç fdsa çlkj", levels[0].TargetText);
        Assert.Contains("⌫", levels[5].TargetText);
        Assert.Contains("@", levels[5].TargetText);

        var level9 = levels.Single(l => l.OrderIndex == 9);
        var stories = JsonSerializer.Deserialize<List<StoryOptionDto>>(
            level9.StoryOptionsJson,
            new JsonSerializerOptions(JsonSerializerDefaults.Web));

        Assert.NotNull(stories);
        Assert.Equal(6, stories!.Count);
        Assert.All(stories, s => Assert.True(s.Text.Length > 350));
    }

    [Fact]
    public void JwtAndPasswordHasher_GenerateValidTokenAndVerifyPassword()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Secret"] = "test-secret-key-for-unit-testing-digitacao-abnt2-2026!",
                ["Jwt:Issuer"] = "Digitacao.Api",
                ["Jwt:Audience"] = "Digitacao.Web"
            })
            .Build();

        var hasher = new PasswordHasher<User>();
        var user = new User { Name = "Dona Helena", Email = "helena@exemplo.com.br" };
        user.PasswordHash = hasher.HashPassword(user, "SenhaSegura123");

        var verifyOk = hasher.VerifyHashedPassword(user, user.PasswordHash, "SenhaSegura123");
        var verifyBad = hasher.VerifyHashedPassword(user, user.PasswordHash, "Errada");

        Assert.NotEqual(PasswordVerificationResult.Failed, verifyOk);
        Assert.Equal(PasswordVerificationResult.Failed, verifyBad);

        var jwt = new JwtTokenService(config);
        var (accessToken, refreshToken) = jwt.GenerateTokens(user);

        Assert.False(string.IsNullOrWhiteSpace(accessToken));
        Assert.False(string.IsNullOrWhiteSpace(refreshToken));

        var parsed = new JwtSecurityTokenHandler().ReadJwtToken(accessToken);
        Assert.Equal(user.Id.ToString(), parsed.Subject);
    }
}
