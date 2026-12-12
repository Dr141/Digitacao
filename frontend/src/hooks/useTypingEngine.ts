import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { resolveKeyStepInstruction } from '../data/abnt2Layout';
import { evaluateAttempt } from '../data/levels';
import type { StarEvaluation, TypingMode, WeakKeyStat } from '../types/typing';

const IGNORED_MODIFIER_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'AltGraph',
  'CapsLock',
  'Meta',
  'Tab',
  'Escape',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
]);

const SIMULATED_ACCENT_COMPOSE: Record<string, Record<string, string>> = {
  '´': { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' },
  '`': { a: 'à', A: 'À' },
  '~': { a: 'ã', o: 'õ', A: 'Ã', O: 'Õ' },
  '^': { a: 'â', e: 'ê', o: 'ô', A: 'Â', E: 'Ê', O: 'Ô' },
};

interface UseTypingEngineOptions {
  targetText: string;
  timeLimitSeconds: number;
  mode: TypingMode;
  isPaused?: boolean;
  onKeyHitSound: () => void;
  onDeadKeySound: () => void;
  onKeyErrorSound: () => void;
  onComplete: (evaluation: StarEvaluation, sessionWeakKeys: WeakKeyStat[]) => void;
}

export function useTypingEngine({
  targetText,
  timeLimitSeconds,
  mode,
  isPaused = false,
  onKeyHitSound,
  onDeadKeySound,
  onKeyErrorSound,
  onComplete,
}: UseTypingEngineOptions) {
  const [cursorIndex, setCursorIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [errorIndices, setErrorIndices] = useState<Set<number>>(() => new Set());
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [deadKeyPending, setDeadKeyPending] = useState(false);
  const [lastWrongKey, setLastWrongKey] = useState<string | null>(null);

  const simulatedAccentRef = useRef<string | null>(null);
  const lastKeystrokeAtRef = useRef<number | null>(null);
  const keyStatsRef = useRef<Record<string, { errors: number; totalLatencyMs: number; samples: number }>>({});
  const wrongKeyTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const reset = useCallback(() => {
    setCursorIndex(0);
    setErrors(0);
    setErrorIndices(new Set());
    setStartedAt(null);
    setElapsedSeconds(0);
    setIsFinished(false);
    setDeadKeyPending(false);
    setLastWrongKey(null);
    simulatedAccentRef.current = null;
    lastKeystrokeAtRef.current = null;
    keyStatsRef.current = {};
    completedRef.current = false;
  }, []);

  useEffect(() => {
    reset();
  }, [targetText, mode, reset]);

  useEffect(() => {
    if (!startedAt || isFinished || isPaused) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(interval);
  }, [startedAt, isFinished, isPaused]);

  const currentChar = targetText[cursorIndex] ?? '';

  const stepInstruction = useMemo(
    () => resolveKeyStepInstruction(currentChar, deadKeyPending),
    [currentChar, deadKeyPending]
  );

  const buildSessionWeakKeys = useCallback((): WeakKeyStat[] => {
    return Object.entries(keyStatsRef.current)
      .map(([key, stat]) => {
        const avgLatencyMs = stat.samples > 0 ? Math.round(stat.totalLatencyMs / stat.samples) : 0;
        const latencyPenalty = avgLatencyMs > 950 ? (avgLatencyMs - 950) / 400 : 0;
        const difficultyScore = Math.round((stat.errors * 3 + latencyPenalty) * 10) / 10;
        return {
          key,
          errors: stat.errors,
          avgLatencyMs,
          samples: stat.samples,
          difficultyScore,
        };
      })
      .filter((item) => item.errors > 0 || item.avgLatencyMs > 1100)
      .sort((a, b) => b.difficultyScore - a.difficultyScore);
  }, []);

  useEffect(() => {
    if (isPaused || isFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }

      if (typeof e.getModifierState === 'function') {
        setCapsLockActive(e.getModifierState('CapsLock'));
      }

      if (e.ctrlKey || e.metaKey) return;

      // OS native dead key pressed (e.g. ´, ~, ^, ` on ABNT2)
      if (e.key === 'Dead') {
        e.preventDefault();
        if (!startedAt) {
          setStartedAt(Date.now());
          lastKeystrokeAtRef.current = Date.now();
        }
        setDeadKeyPending(true);
        onDeadKeySound();
        return;
      }

      if (IGNORED_MODIFIER_KEYS.has(e.key)) {
        return;
      }

      // Prevent browser scrolling on Space or navigating back on Backspace
      if (e.key === ' ' || e.key === 'Backspace' || e.key === 'Enter') {
        e.preventDefault();
      }

      const now = Date.now();
      let effectiveStart = startedAt;
      if (!effectiveStart) {
        effectiveStart = now;
        setStartedAt(now);
      }

      const expected = targetText[cursorIndex];
      if (!expected) return;

      // Support fallback 2-step accent composition on keyboards where ´/~ are not OS dead keys
      if (!deadKeyPending && SIMULATED_ACCENT_COMPOSE[e.key] && stepInstruction.deadKeyChar) {
        e.preventDefault();
        simulatedAccentRef.current = e.key;
        setDeadKeyPending(true);
        onDeadKeySound();
        return;
      }

      let candidateKey = e.key;
      if (simulatedAccentRef.current) {
        const composed = SIMULATED_ACCENT_COMPOSE[simulatedAccentRef.current]?.[e.key];
        simulatedAccentRef.current = null;
        if (composed) {
          candidateKey = composed;
        }
      }

      setDeadKeyPending(false);

      const isMatch =
        (expected === '\n' && candidateKey === 'Enter') ||
        (expected === '⌫' && candidateKey === 'Backspace') ||
        candidateKey === expected;

      const statKey = expected === ' ' ? 'Espaço' : expected === '\n' ? 'Enter' : expected === '⌫' ? 'Backspace' : expected.toLowerCase();
      if (!keyStatsRef.current[statKey]) {
        keyStatsRef.current[statKey] = { errors: 0, totalLatencyMs: 0, samples: 0 };
      }

      if (isMatch) {
        const latency = lastKeystrokeAtRef.current ? Math.min(4000, now - lastKeystrokeAtRef.current) : 350;
        lastKeystrokeAtRef.current = now;
        keyStatsRef.current[statKey].totalLatencyMs += latency;
        keyStatsRef.current[statKey].samples += 1;

        setLastWrongKey(null);
        onKeyHitSound();

        const nextIndex = cursorIndex + 1;
        setCursorIndex(nextIndex);

        if (nextIndex >= targetText.length && !completedRef.current) {
          completedRef.current = true;
          const finalElapsed = Math.max(1, Math.round((now - effectiveStart) / 1000));
          setElapsedSeconds(finalElapsed);
          setIsFinished(true);
          const evaluation = evaluateAttempt(targetText.length, errors, finalElapsed, timeLimitSeconds);
          onComplete(evaluation, buildSessionWeakKeys());
        }
      } else {
        // If user presses Backspace out of habit when not asked, don't harshly punish if they haven't typed anything wrong,
        // otherwise count the error gently and guide them
        keyStatsRef.current[statKey].errors += 1;
        const nextErrors = errors + 1;
        setErrors(nextErrors);
        setErrorIndices((prev) => {
          const copy = new Set(prev);
          copy.add(cursorIndex);
          return copy;
        });

        const displayPressed =
          candidateKey === ' '
            ? 'Espaço'
            : candidateKey === 'Enter'
              ? 'Enter'
              : candidateKey === 'Backspace'
                ? 'Backspace'
                : candidateKey;
        setLastWrongKey(displayPressed);
        if (wrongKeyTimerRef.current) {
          window.clearTimeout(wrongKeyTimerRef.current);
        }
        wrongKeyTimerRef.current = window.setTimeout(() => setLastWrongKey(null), 900);
        onKeyErrorSound();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPaused,
    isFinished,
    startedAt,
    targetText,
    cursorIndex,
    deadKeyPending,
    stepInstruction.deadKeyChar,
    errors,
    timeLimitSeconds,
    onKeyHitSound,
    onDeadKeySound,
    onKeyErrorSound,
    onComplete,
    buildSessionWeakKeys,
  ]);

  const liveAccuracy = useMemo(() => {
    const total = cursorIndex + errors;
    if (total === 0) return 100;
    return Math.round((cursorIndex / total) * 100);
  }, [cursorIndex, errors]);

  const liveWpm = useMemo(() => {
    if (!startedAt || elapsedSeconds === 0 || cursorIndex === 0) return 0;
    return Math.round(cursorIndex / 5 / (elapsedSeconds / 60));
  }, [startedAt, elapsedSeconds, cursorIndex]);

  const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);
  const isOverTime = mode !== 'pressure-free' && elapsedSeconds > timeLimitSeconds;

  return {
    cursorIndex,
    currentChar,
    errors,
    errorIndices,
    elapsedSeconds,
    remainingSeconds,
    isOverTime,
    hasStarted: startedAt !== null,
    isFinished,
    capsLockActive,
    deadKeyPending,
    lastWrongKey,
    stepInstruction,
    liveAccuracy,
    liveWpm,
    reset,
  };
}
