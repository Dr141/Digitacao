import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, Flame, RotateCcw, Sparkles, Star, Target, UserPlus, ArrowRight } from 'lucide-react';
import type { StarEvaluation, TypingMode, UserProfile, WeakKeyStat } from '../../types/typing';

interface ResultModalProps {
  evaluation: StarEvaluation;
  mode: TypingMode;
  levelTitle: string;
  sessionWeakKeys: WeakKeyStat[];
  user: UserProfile;
  hasNextLevel: boolean;
  reduceMotion?: boolean;
  onRetry: () => void;
  onNextLevel: () => void;
  onStartWeakKeysDrill: () => void;
  onSwitchToStarChallenge: () => void;
  onOpenAuth: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  evaluation,
  mode,
  levelTitle,
  sessionWeakKeys,
  user,
  hasNextLevel,
  reduceMotion = false,
  onRetry,
  onNextLevel,
  onStartWeakKeysDrill,
  onSwitchToStarChallenge,
  onOpenAuth,
}) => {
  const isPressureFree = mode === 'pressure-free';
  const isExcellent = !isPressureFree && evaluation.stars === 5;

  useEffect(() => {
    if (isExcellent && !reduceMotion) {
      try {
        void confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore confetti errors in headless browsers
      }
    }
  }, [isExcellent, reduceMotion]);

  const topWeakKeys = sessionWeakKeys.slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 dark:bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Badge */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            {mode === 'weak-keys-drill'
              ? 'Mini-Treino de 30s Concluído'
              : isPressureFree
                ? 'Treino Livre Concluído'
                : levelTitle}
          </span>

          {isPressureFree ? (
            <div className="mt-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 mb-2">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
                Ótimo aquecimento sem pressão!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Agora que seus dedos já conhecem o caminho, que tal tentar valendo de 1 a 5 estrelas?
              </p>
            </div>
          ) : (
            <div className="mt-4">
              {/* 5 Stars Row */}
              <div className="flex items-center justify-center gap-2 my-2" data-testid="result-stars">
                {[1, 2, 3, 4, 5].map((num) => {
                  const earned = num <= evaluation.stars;
                  return (
                    <Star
                      key={num}
                      className={`w-10 h-10 sm:w-11 sm:h-11 transition-transform duration-300 ${
                        earned
                          ? 'text-amber-400 fill-amber-400 drop-shadow-xs scale-105'
                          : 'text-slate-200 fill-slate-100 dark:text-slate-700 dark:fill-slate-800'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-center gap-2">
                {isExcellent && <Award className="w-6 h-6 text-amber-500 dark:text-amber-400" />}
                <h2
                  data-testid="result-rating-title"
                  className={`text-2xl sm:text-3xl font-extrabold ${
                    isExcellent ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {evaluation.stars} {evaluation.stars === 1 ? 'Estrela' : 'Estrelas'} — {evaluation.rating}
                </h2>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
                {evaluation.encouragement}
              </p>
            </div>
          )}
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5 text-center">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Precisão</div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              {evaluation.accuracy}%
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {evaluation.errors === 0 ? 'Zero erros!' : `${evaluation.errors} erro(s)`}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5 text-center">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Tempo</div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              {evaluation.elapsedSeconds}s
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isPressureFree
                ? 'Ritmo livre'
                : evaluation.inTime
                  ? `Meta: ${evaluation.timeLimitSeconds}s ✓`
                  : `Meta era ${evaluation.timeLimitSeconds}s`}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5 text-center">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Velocidade</div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              {evaluation.wpm}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">palavras/min</div>
          </div>
        </div>

        {/* Weak Keys Report + 30s Personalized Drill CTA */}
        <div className="mt-5 rounded-2xl bg-indigo-50/75 dark:bg-indigo-950/55 border border-indigo-200/90 dark:border-indigo-800/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-indigo-950 dark:text-indigo-200">
              <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Teclas para Reforçar</span>
            </div>
            <button
              type="button"
              onClick={onStartWeakKeysDrill}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5" />
              Treinar Minhas Teclas (30s)
            </button>
          </div>

          {topWeakKeys.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {topWeakKeys.map((wk) => (
                <span
                  key={wk.key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  <strong className="px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 uppercase">
                    {wk.key}
                  </strong>
                  {wk.errors > 0 ? `${wk.errors} erro(s)` : `${(wk.avgLatencyMs / 1000).toFixed(1)}s p/ achar`}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-indigo-900/80 dark:text-indigo-300/85">
              Excelente firmeza! Nenhuma tecla apresentou hesitação alta ou erro nesta rodada.
            </p>
          )}
        </div>

        {/* Guest Save Progress Prompt */}
        {user.authProvider === 'Guest' && (
          <div className="mt-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-xs text-amber-950 dark:text-amber-100">
              <strong className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Não perca suas estrelas conquistadas!
              </strong>
              <span className="text-amber-900/90 dark:text-amber-200/90">
                Crie uma conta gratuita ou entre com seu Gmail para salvar seu progresso.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Salvar Progresso
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Repetir Lição
          </button>

          {isPressureFree ? (
            <button
              type="button"
              onClick={onSwitchToStarChallenge}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-xs transition cursor-pointer"
            >
              <Star className="w-4 h-4 fill-white" />
              Jogar Valendo 5 Estrelas
            </button>
          ) : (
            hasNextLevel && (
              <button
                type="button"
                onClick={onNextLevel}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-xs transition cursor-pointer"
              >
                Próximo Nível
                <ArrowRight className="w-4 h-4" />
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
