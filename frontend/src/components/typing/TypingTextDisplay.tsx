import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
import type { FontScaleMode, TypingMode } from '../../types/typing';

interface TypingTextDisplayProps {
  targetText: string;
  cursorIndex: number;
  errorIndices: Set<number>;
  capsLockActive: boolean;
  lastWrongKey: string | null;
  mode: TypingMode;
  elapsedSeconds: number;
  remainingSeconds: number;
  timeLimitSeconds: number;
  isOverTime: boolean;
  hasStarted: boolean;
  activeStoryTitle?: string;
  fontScale?: FontScaleMode;
}

export const TypingTextDisplay: React.FC<TypingTextDisplayProps> = ({
  targetText,
  cursorIndex,
  errorIndices,
  capsLockActive,
  lastWrongKey,
  mode,
  elapsedSeconds,
  remainingSeconds,
  timeLimitSeconds,
  isOverTime,
  hasStarted,
  activeStoryTitle,
  fontScale = 'normal',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const currentCharRef = useRef<HTMLSpanElement | null>(null);

  const isLongText = targetText.length > 160;
  const progressPct = Math.min(100, Math.round((cursorIndex / Math.max(1, targetText.length)) * 100));
  const timePct =
    mode === 'pressure-free'
      ? 100
      : Math.max(0, Math.min(100, Math.round((remainingSeconds / Math.max(1, timeLimitSeconds)) * 100)));

  useEffect(() => {
    const container = containerRef.current;
    const activeEl = currentCharRef.current;
    if (!container || !activeEl || !isLongText) return;

    const targetScrollTop = activeEl.offsetTop - container.offsetTop - container.clientHeight / 2 + 20;
    container.scrollTo({
      top: Math.max(0, targetScrollTop),
      behavior: 'smooth',
    });
  }, [cursorIndex, isLongText]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 transition-colors">
      {/* Friendly Caps Lock warning */}
      {capsLockActive && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-3 rounded-xl bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 px-4 py-3 text-amber-950 dark:text-amber-100"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <strong className="font-bold">Atenção: a tecla Caps Lock (Fixa) está ligada!</strong>
            <p className="text-amber-900/90 dark:text-amber-200/90 mt-0.5">
              Suas letras vão sair todas MAIÚSCULAS. Aperte uma vez a tecla <strong>Fixa (Caps)</strong> no lado
              esquerdo do teclado (ao lado da letra A) para desligá-la.
            </p>
          </div>
        </div>
      )}

      {/* Top status bar: Progress + Calm Timer */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          {activeStoryTitle && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-violet-50 dark:bg-violet-950/75 text-violet-800 dark:text-violet-200 border border-violet-200 dark:border-violet-800">
              📖 {activeStoryTitle}
            </span>
          )}
          {!hasStarted ? (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/75 border border-indigo-200 dark:border-indigo-800 px-3 py-1 rounded-full">
              ✨ Digite a primeira letra destacada abaixo para iniciar o relógio
            </span>
          ) : (
            <span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
              Progresso: <strong className="text-slate-900 dark:text-slate-100">{progressPct}%</strong> ({cursorIndex}/
              {targetText.length} caracteres)
            </span>
          )}
        </div>

        {mode === 'pressure-free' ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Modo Sem Pressão · Tempo livre ({elapsedSeconds}s)
          </div>
        ) : (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold border ${
              isOverTime
                ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {isOverTime ? (
              <span>Tempo extra (+{elapsedSeconds - timeLimitSeconds}s) · Conclua no seu ritmo!</span>
            ) : (
              <span>
                Tempo restante: <strong>{remainingSeconds}s</strong> / {timeLimitSeconds}s
              </span>
            )}
          </div>
        )}
      </div>

      {/* Smooth non-anxious time bar */}
      {mode !== 'pressure-free' && (
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isOverTime ? 'bg-amber-400' : timePct > 25 ? 'bg-indigo-500' : 'bg-amber-500'
            }`}
            style={{ width: `${isOverTime ? 100 : timePct}%` }}
          />
        </div>
      )}

      {/* Main readable character stream (auto-scrolls smoothly on long stories) */}
      <div
        ref={containerRef}
        data-testid="typing-text-box"
        className={`relative rounded-xl bg-slate-50/90 dark:bg-slate-950/85 border-2 border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 font-mono-typing select-none break-words transition-colors ${
          isLongText
            ? fontScale === 'xlarge'
              ? 'text-2xl sm:text-3xl leading-[2.05] max-h-[265px] overflow-y-auto pr-3'
              : fontScale === 'large'
                ? 'text-xl sm:text-2xl leading-[2.0] max-h-[235px] overflow-y-auto pr-3'
                : 'text-lg sm:text-xl leading-[1.95] max-h-[205px] overflow-y-auto pr-3'
            : fontScale === 'xlarge'
              ? 'text-3xl sm:text-4xl leading-[2.05] tracking-wide'
              : fontScale === 'large'
                ? 'text-2xl sm:text-3xl leading-[2.0] tracking-wide'
                : 'text-xl sm:text-2xl leading-[1.95] tracking-wide'
        }`}
      >
        {Array.from(targetText).map((char, idx) => {
          const isCompleted = idx < cursorIndex;
          const isCurrent = idx === cursorIndex;
          const hadError = errorIndices.has(idx);

          if (char === '\n') {
            return (
              <React.Fragment key={idx}>
                <span
                  ref={isCurrent ? currentCharRef : undefined}
                  className={`inline-flex items-center mx-1 px-2 py-0.5 rounded-lg text-sm font-sans font-bold align-middle border ${
                    isCurrent
                      ? 'bg-indigo-600 text-white border-indigo-700 ring-4 ring-indigo-200 dark:ring-indigo-500/40 animate-pulse'
                      : isCompleted
                        ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  ↵ Enter
                </span>
                <br />
              </React.Fragment>
            );
          }

          if (char === '⌫') {
            return (
              <span
                key={idx}
                ref={isCurrent ? currentCharRef : undefined}
                className={`inline-flex items-center mx-1.5 px-2.5 py-0.5 rounded-lg text-sm font-sans font-bold align-middle border ${
                  isCurrent
                    ? 'bg-rose-600 text-white border-rose-700 ring-4 ring-rose-200 dark:ring-rose-500/40 animate-pulse'
                    : isCompleted
                      ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                }`}
              >
                ⌫ Apagar (Backspace)
              </span>
            );
          }

          let charClasses = 'text-slate-400 dark:text-slate-500';
          if (isCompleted) {
            charClasses = hadError
              ? 'text-amber-700 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/75 rounded-sm'
              : 'text-emerald-700 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-950/65 rounded-sm';
          } else if (isCurrent) {
            charClasses = lastWrongKey
              ? 'bg-red-500 text-white rounded-md px-0.5 ring-4 ring-red-200 dark:ring-red-500/40'
              : 'bg-indigo-600 text-white rounded-md px-0.5 ring-4 ring-indigo-200 dark:ring-indigo-500/45 shadow-xs';
          }

          if (char === ' ') {
            return (
              <span
                key={idx}
                ref={isCurrent ? currentCharRef : undefined}
                className={`inline-block min-w-[0.65em] text-center mx-[0.5px] ${charClasses}`}
              >
                {isCurrent ? '␣' : ' '}
              </span>
            );
          }

          return (
            <span
              key={idx}
              ref={isCurrent ? currentCharRef : undefined}
              className={`inline transition-colors duration-100 ${charClasses}`}
            >
              {char}
            </span>
          );
        })}
      </div>

      {/* Gentle wrong-key feedback toast */}
      <div className="mt-3 min-h-[1.5rem] flex items-center justify-between text-xs sm:text-sm">
        {lastWrongKey ? (
          <span className="text-red-600 dark:text-red-400 font-semibold">
            Ops! Você apertou <strong>"{lastWrongKey}"</strong>. Olhe a tecla piscando no teclado abaixo e tente de
            novo sem pressa!
          </span>
        ) : (
          <span className="text-slate-500 dark:text-slate-400">
            {isLongText
              ? 'Texto comprido: a caixa rola sozinha conforme você avança nas linhas.'
              : 'Dica: mantenha os ombros relaxados e evite apertar as teclas com força.'}
          </span>
        )}
      </div>
    </div>
  );
};
