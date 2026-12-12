namespace Digitacao.Api.Domain;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PasswordHash { get; set; }
    public string? GoogleSubjectId { get; set; }
    public string AuthProvider { get; set; } = "Local"; // Local | Google | Hybrid
    public bool PreferVoiceNarration { get; set; } = false;
    public bool PreferSoundEffects { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<UserLevelProgress> LevelProgresses { get; set; } = [];
    public List<LessonAttempt> Attempts { get; set; } = [];
}

public class Level
{
    public int Id { get; set; }
    public int OrderIndex { get; set; }
    public string ModuleName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Subtitle { get; set; } = string.Empty;
    public string PostureInstruction { get; set; } = string.Empty;
    public string VoiceNarrationText { get; set; } = string.Empty;
    public string TargetText { get; set; } = string.Empty;
    public string? AlternateLoremIpsumText { get; set; }
    public string StoryOptionsJson { get; set; } = "[]";
    public string FocusKeysJson { get; set; } = "[]";
    public int TimeLimitSeconds { get; set; }
    public string Difficulty { get; set; } = "Iniciante";
}

public class UserLevelProgress
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public int LevelId { get; set; }
    public int BestStars { get; set; }
    public string BestRating { get; set; } = string.Empty;
    public decimal BestAccuracy { get; set; }
    public int BestWpm { get; set; }
    public int BestTimeSeconds { get; set; }
    public int AttemptsCount { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
    public Level? Level { get; set; }
}

public class LessonAttempt
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public int? LevelId { get; set; }
    public string? StoryId { get; set; }
    public string Mode { get; set; } = "star-challenge";
    public int StarsEarned { get; set; }
    public int CorrectKeystrokes { get; set; }
    public int ErrorCount { get; set; }
    public decimal Accuracy { get; set; }
    public int Wpm { get; set; }
    public int ElapsedSeconds { get; set; }
    public bool CompletedInTime { get; set; }
    public string WeakKeysJson { get; set; } = "[]";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public User? User { get; set; }
}

public record StoryOptionDto(
    string Id,
    string Title,
    string Category,
    string Summary,
    string Text,
    int TimeLimitSeconds
);

public record WeakKeyStatDto(
    string Key,
    int Errors,
    int AvgLatencyMs,
    int Samples,
    double DifficultyScore
);

public record LevelProgressDto(
    int LevelId,
    int BestStars,
    string BestRating,
    decimal BestAccuracy,
    int BestWpm,
    int BestTimeSeconds,
    int AttemptsCount
);

public record StarEvaluationResult(
    int Stars,
    string Rating,
    decimal Accuracy,
    int Wpm,
    bool InTime,
    int ElapsedSeconds,
    int TimeLimitSeconds,
    int Errors,
    int CorrectKeystrokes,
    string Encouragement
);
