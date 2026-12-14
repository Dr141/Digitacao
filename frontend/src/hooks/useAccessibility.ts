import { useCallback, useEffect, useState } from 'react';
import type { AccessibilitySettings } from '../types/typing';

const A11Y_STORAGE_KEY = 'digitacao:a11y:v1';

const DEFAULT_A11Y: AccessibilitySettings = {
  contrastMode: 'normal',
  fontScale: 'normal',
  dyslexiaFont: false,
  reduceMotion: false,
  simplifiedKeyboardColors: false,
  autoNarrate: false,
};

function loadInitialSettings(): AccessibilitySettings {
  if (typeof window === 'undefined') return DEFAULT_A11Y;
  try {
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_A11Y, reduceMotion: prefersReducedMotion };
    }
    return { ...DEFAULT_A11Y, ...(JSON.parse(raw) as Partial<AccessibilitySettings>) };
  } catch {
    return DEFAULT_A11Y;
  }
}

export function useAccessibility(onForceDarkMode?: (dark: boolean) => void) {
  const [a11y, setA11y] = useState<AccessibilitySettings>(loadInitialSettings);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.contrast = a11y.contrastMode;
    root.dataset.fontScale = a11y.fontScale;
    root.dataset.dyslexia = a11y.dyslexiaFont ? 'true' : 'false';
    root.dataset.reduceMotion = a11y.reduceMotion ? 'true' : 'false';

    if (a11y.contrastMode === 'high-dark') {
      onForceDarkMode?.(true);
    } else if (a11y.contrastMode === 'high-light') {
      onForceDarkMode?.(false);
    }

    try {
      localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(a11y));
    } catch {
      // ignore storage errors
    }
  }, [a11y, onForceDarkMode]);

  const updateA11y = useCallback((patch: Partial<AccessibilitySettings>) => {
    setA11y((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetA11y = useCallback(() => {
    setA11y(DEFAULT_A11Y);
  }, []);

  return {
    a11y,
    updateA11y,
    resetA11y,
  };
}
