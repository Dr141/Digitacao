namespace Digitacao.Api.Domain.Services;

public static class StarRatingCalculator
{
    public static StarEvaluationResult Evaluate(
        int totalChars,
        int errors,
        int elapsedSeconds,
        int timeLimitSeconds,
        string mode = "star-challenge")
    {
        var safeChars = Math.Max(1, totalChars);
        var safeErrors = Math.Max(0, errors);
        var safeElapsed = Math.Max(1, elapsedSeconds);
        var safeLimit = Math.Max(1, timeLimitSeconds);

        var totalKeystrokes = safeChars + safeErrors;
        var accuracy = Math.Round((decimal)safeChars / totalKeystrokes * 100m, 1);
        var wpm = (int)Math.Round(safeChars / 5.0 / (safeElapsed / 60.0));
        var inTime = safeElapsed <= safeLimit;

        if (string.Equals(mode, "pressure-free", StringComparison.OrdinalIgnoreCase))
        {
            return new StarEvaluationResult(
                Stars: 0,
                Rating: "Treino Livre",
                Accuracy: accuracy,
                Wpm: wpm,
                InTime: true,
                ElapsedSeconds: safeElapsed,
                TimeLimitSeconds: safeLimit,
                Errors: safeErrors,
                CorrectKeystrokes: safeChars,
                Encouragement: "Ótimo aquecimento sem pressão! Quando quiser, tente o modo Valendo Estrelas."
            );
        }

        if (safeErrors == 0 && inTime)
        {
            return new StarEvaluationResult(
                Stars: 5,
                Rating: "Excelente!",
                Accuracy: 100m,
                Wpm: wpm,
                InTime: true,
                ElapsedSeconds: safeElapsed,
                TimeLimitSeconds: safeLimit,
                Errors: 0,
                CorrectKeystrokes: safeChars,
                Encouragement: "Perfeito! Você concluiu tudo sem errar nenhuma tecla e dentro do tempo!"
            );
        }

        if ((inTime && accuracy >= 96m) || (safeErrors == 0 && safeElapsed <= safeLimit * 1.2m))
        {
            var msg = safeErrors == 0
                ? "Você não errou nada! Só faltou um pouquinho mais de ritmo para ganhar a 5ª estrela."
                : "Ótima precisão e dentro do tempo! Conclua sem erros para conquistar 5 estrelas (Excelente).";
            return new StarEvaluationResult(
                Stars: 4,
                Rating: "Muito Bom!",
                Accuracy: accuracy,
                Wpm: wpm,
                InTime: inTime,
                ElapsedSeconds: safeElapsed,
                TimeLimitSeconds: safeLimit,
                Errors: safeErrors,
                CorrectKeystrokes: safeChars,
                Encouragement: msg
            );
        }

        if ((inTime && accuracy >= 90m) || accuracy >= 95m)
        {
            return new StarEvaluationResult(
                Stars: 3,
                Rating: "Bom!",
                Accuracy: accuracy,
                Wpm: wpm,
                InTime: inTime,
                ElapsedSeconds: safeElapsed,
                TimeLimitSeconds: safeLimit,
                Errors: safeErrors,
                CorrectKeystrokes: safeChars,
                Encouragement: "Bom progresso! Seus dedos já estão encontrando o caminho certo no teclado."
            );
        }

        if (accuracy >= 80m)
        {
            return new StarEvaluationResult(
                Stars: 2,
                Rating: "Em Evolução",
                Accuracy: accuracy,
                Wpm: wpm,
                InTime: inTime,
                ElapsedSeconds: safeElapsed,
                TimeLimitSeconds: safeLimit,
                Errors: safeErrors,
                CorrectKeystrokes: safeChars,
                Encouragement: "Você chegou até o fim! Experimente o Modo Sem Pressão ou o treino de 30s para ganhar confiança."
            );
        }

        return new StarEvaluationResult(
            Stars: 1,
            Rating: "Continue Praticando",
            Accuracy: accuracy,
            Wpm: wpm,
            InTime: inTime,
            ElapsedSeconds: safeElapsed,
            TimeLimitSeconds: safeLimit,
            Errors: safeErrors,
            CorrectKeystrokes: safeChars,
            Encouragement: "Todo começo é assim! Vá bem devagar olhando o dedo destacado no desenho das mãos."
        );
    }
}
