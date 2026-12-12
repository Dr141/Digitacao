namespace Digitacao.Api.Domain.Services;

public record PersonalizedDrillDto(
    string Title,
    string TargetText,
    IReadOnlyList<string> FocusKeys,
    int TimeLimitSeconds
);

public static class WeakKeysDrillGenerator
{
    private static readonly string[] HomeRowAnchors = ["a", "s", "d", "f", "j", "k", "l", "ç"];

    public static PersonalizedDrillDto Generate(IEnumerable<string>? candidateKeys)
    {
        var valid = (candidateKeys ?? [])
            .Select(k => k?.Trim() ?? string.Empty)
            .Where(k => k.Length == 1 && k != "\n" && k != "⌫")
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(3)
            .ToList();

        if (valid.Count == 0)
        {
            valid = ["f", "j", "ç"];
        }

        var blocks = new List<string>();
        for (var round = 0; round < 3; round++)
        {
            for (var i = 0; i < valid.Count; i++)
            {
                var key = valid[i].ToLowerInvariant();
                var anchorA = HomeRowAnchors[(i * 2 + round) % HomeRowAnchors.Length];
                var anchorB = HomeRowAnchors[(i * 2 + round + 3) % HomeRowAnchors.Length];
                blocks.Add($"{anchorA}{key}{anchorB}{key}");
            }
        }

        var upperLabels = string.Join(", ", valid.Select(k => k.ToUpperInvariant()));
        return new PersonalizedDrillDto(
            Title: $"Treino Focado de 30s ({upperLabels})",
            TargetText: string.Join(" ", blocks),
            FocusKeys: valid,
            TimeLimitSeconds: 30
        );
    }
}
