import type { LevelProgress, StarEvaluation, UserProfile, WeakKeyStat } from '../types/typing';

const STORAGE_KEYS = {
  USER: 'digitacao:user:v1',
  PROGRESS: 'digitacao:progress:v1',
  WEAK_KEYS: 'digitacao:weakkeys:v1',
  GUEST_TOKEN: 'digitacao:guest_token:v1',
};

const DEFAULT_GUEST: UserProfile = {
  id: 'guest',
  name: 'Visitante',
  email: '',
  authProvider: 'Guest',
  preferVoiceNarration: false,
  preferSoundEffects: true,
};

export function getOrCreateGuestToken(): string {
  let token = localStorage.getItem(STORAGE_KEYS.GUEST_TOKEN);
  if (!token) {
    token = crypto.randomUUID ? crypto.randomUUID() : `guest-${Date.now()}`;
    localStorage.setItem(STORAGE_KEYS.GUEST_TOKEN, token);
  }
  return token;
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) return DEFAULT_GUEST;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return DEFAULT_GUEST;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profile));
}

export function logoutToGuest(): UserProfile {
  saveUserProfile(DEFAULT_GUEST);
  return DEFAULT_GUEST;
}

export function loadProgressMap(): Record<number, LevelProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return {};
    return JSON.parse(raw) as Record<number, LevelProgress>;
  } catch {
    return {};
  }
}

export function saveLevelAttemptProgress(
  levelId: number,
  evaluation: StarEvaluation,
  countStars: boolean
): Record<number, LevelProgress> {
  const currentMap = loadProgressMap();
  const existing = currentMap[levelId];

  if (!countStars) {
    return currentMap;
  }

  const isBetterStars = !existing || evaluation.stars > existing.bestStars;
  const isSameStarsFaster =
    existing && evaluation.stars === existing.bestStars && evaluation.elapsedSeconds < existing.bestTimeSeconds;

  currentMap[levelId] = {
    levelId,
    bestStars: existing ? Math.max(existing.bestStars, evaluation.stars) : evaluation.stars,
    bestRating: isBetterStars ? evaluation.rating : existing?.bestRating ?? evaluation.rating,
    bestAccuracy: existing ? Math.max(existing.bestAccuracy, evaluation.accuracy) : evaluation.accuracy,
    bestWpm: existing ? Math.max(existing.bestWpm, evaluation.wpm) : evaluation.wpm,
    bestTimeSeconds:
      isBetterStars || isSameStarsFaster
        ? evaluation.elapsedSeconds
        : existing?.bestTimeSeconds ?? evaluation.elapsedSeconds,
    attemptsCount: (existing?.attemptsCount ?? 0) + 1,
  };

  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(currentMap));
  return currentMap;
}

export function loadWeakKeysProfile(): WeakKeyStat[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WEAK_KEYS);
    if (!raw) return [];
    return JSON.parse(raw) as WeakKeyStat[];
  } catch {
    return [];
  }
}

export function mergeSessionWeakKeys(sessionStats: WeakKeyStat[]): WeakKeyStat[] {
  const existing = loadWeakKeysProfile();
  const map = new Map<string, WeakKeyStat>();

  for (const item of existing) {
    map.set(item.key, { ...item });
  }

  for (const s of sessionStats) {
    const prev = map.get(s.key);
    if (!prev) {
      map.set(s.key, { ...s });
    } else {
      const totalSamples = prev.samples + s.samples;
      const avgLatencyMs =
        totalSamples > 0
          ? Math.round((prev.avgLatencyMs * prev.samples + s.avgLatencyMs * s.samples) / totalSamples)
          : s.avgLatencyMs;
      const errors = prev.errors + s.errors;
      const difficultyScore = Math.round((prev.difficultyScore * 0.6 + s.difficultyScore) * 10) / 10;
      map.set(s.key, {
        key: s.key,
        errors,
        avgLatencyMs,
        samples: totalSamples,
        difficultyScore,
      });
    }
  }

  const merged = Array.from(map.values())
    .sort((a, b) => b.difficultyScore - a.difficultyScore)
    .slice(0, 8);

  localStorage.setItem(STORAGE_KEYS.WEAK_KEYS, JSON.stringify(merged));
  return merged;
}
