import type {
  EvolutionDashboardData,
  LevelDefinition,
  LevelProgress,
  StarEvaluation,
  TypingMode,
  UserProfile,
  WeakKeyStat,
} from '../types/typing';
import {
  getOrCreateGuestToken,
  loadProgressMap,
  logoutToGuest,
  saveUserProfile,
} from './storageService';

const TOKEN_KEY = 'digitacao:jwt:v1';
const REFRESH_KEY = 'digitacao:refresh:v1';
const PROGRESS_KEY = 'digitacao:progress:v1';
const WEAK_KEYS_KEY = 'digitacao:weakkeys:v1';

export function getStoredJwt(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function setStoredTokens(token: string, refreshToken: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function buildHeaders(includeJson = true): HeadersInit {
  const headers: Record<string, string> = {
    'X-Guest-Token': getOrCreateGuestToken(),
  };
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const jwt = getStoredJwt();
  if (jwt) {
    headers['Authorization'] = `Bearer ${jwt}`;
  }
  return headers;
}

function persistServerSnapshot(
  progressMap?: Record<number, LevelProgress>,
  weakKeys?: WeakKeyStat[]
) {
  if (progressMap) {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressMap));
  }
  if (weakKeys) {
    localStorage.setItem(WEAK_KEYS_KEY, JSON.stringify(weakKeys));
  }
}

export interface AuthConfigDto {
  googleClientId: string;
  allowDevGoogleLogin: boolean;
}

export interface AuthSuccessPayload {
  token: string;
  refreshToken: string;
  user: UserProfile;
  progressMap: Record<number, LevelProgress>;
  weakKeys: WeakKeyStat[];
}

export async function fetchAuthConfig(): Promise<AuthConfigDto> {
  const res = await fetch('/api/auth/config', { headers: buildHeaders(false) });
  if (!res.ok) {
    return { googleClientId: '', allowDevGoogleLogin: true };
  }
  return (await res.json()) as AuthConfigDto;
}

export async function fetchBootstrapData(): Promise<{
  levels: LevelDefinition[];
  progressMap: Record<number, LevelProgress>;
  weakKeys: WeakKeyStat[];
  verifiedUser: UserProfile | null;
  apiOnline: boolean;
} | null> {
  try {
    const levelsRes = await fetch('/api/levels', { headers: buildHeaders(false) });
    if (!levelsRes.ok) return null;

    const data = (await levelsRes.json()) as {
      levels: LevelDefinition[];
      progressMap: Record<number, LevelProgress>;
      weakKeys: WeakKeyStat[];
    };

    let verifiedUser: UserProfile | null = null;
    if (getStoredJwt()) {
      const meRes = await fetch('/api/auth/me', { headers: buildHeaders(false) });
      if (meRes.ok) {
        const meData = (await meRes.json()) as {
          user: UserProfile;
          progressMap: Record<number, LevelProgress>;
          weakKeys: WeakKeyStat[];
        };
        verifiedUser = meData.user;
        saveUserProfile(meData.user);
        data.progressMap = meData.progressMap;
        data.weakKeys = meData.weakKeys;
      } else if (meRes.status === 401) {
        clearStoredTokens();
        verifiedUser = logoutToGuest();
      }
    }

    persistServerSnapshot(data.progressMap, data.weakKeys);
    return {
      levels: data.levels,
      progressMap: data.progressMap ?? {},
      weakKeys: data.weakKeys ?? [],
      verifiedUser,
      apiOnline: true,
    };
  } catch {
    return null;
  }
}

export async function registerLocalAccount(
  name: string,
  email: string,
  password: string
): Promise<AuthSuccessPayload> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: buildHeaders(true),
    body: JSON.stringify({
      name,
      email,
      password,
      guestToken: getOrCreateGuestToken(),
      clientProgress: loadProgressMap(),
    }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? 'Não foi possível criar a conta.');
  }

  const payload = (await res.json()) as AuthSuccessPayload;
  setStoredTokens(payload.token, payload.refreshToken);
  saveUserProfile(payload.user);
  persistServerSnapshot(payload.progressMap, payload.weakKeys);
  return payload;
}

export async function loginLocalAccount(email: string, password: string): Promise<AuthSuccessPayload> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: buildHeaders(true),
    body: JSON.stringify({
      email,
      password,
      guestToken: getOrCreateGuestToken(),
      clientProgress: loadProgressMap(),
    }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('E-mail ou senha incorretos.');
    }
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? 'Falha ao entrar na conta.');
  }

  const payload = (await res.json()) as AuthSuccessPayload;
  setStoredTokens(payload.token, payload.refreshToken);
  saveUserProfile(payload.user);
  persistServerSnapshot(payload.progressMap, payload.weakKeys);
  return payload;
}

export async function loginGoogleAccount(params: {
  idToken?: string;
  devEmail?: string;
  devName?: string;
}): Promise<AuthSuccessPayload> {
  const res = await fetch('/api/auth/google', {
    method: 'POST',
    headers: buildHeaders(true),
    body: JSON.stringify({
      ...params,
      guestToken: getOrCreateGuestToken(),
      clientProgress: loadProgressMap(),
    }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message ?? 'Não foi possível autenticar com Google.');
  }

  const payload = (await res.json()) as AuthSuccessPayload;
  setStoredTokens(payload.token, payload.refreshToken);
  saveUserProfile(payload.user);
  persistServerSnapshot(payload.progressMap, payload.weakKeys);
  return payload;
}

export async function submitAttemptToApi(params: {
  levelId: number | null;
  storyId?: string;
  mode: TypingMode;
  totalChars: number;
  errors: number;
  elapsedSeconds: number;
  timeLimitSeconds: number;
  sessionWeakKeys: WeakKeyStat[];
}): Promise<{
  evaluation: StarEvaluation;
  progressMap: Record<number, LevelProgress>;
  weakKeys: WeakKeyStat[];
} | null> {
  try {
    const res = await fetch('/api/progress/attempts', {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify(params),
    });

    if (!res.ok) return null;

    const payload = (await res.json()) as {
      evaluation: StarEvaluation;
      progressMap: Record<number, LevelProgress>;
      weakKeys: WeakKeyStat[];
    };
    persistServerSnapshot(payload.progressMap, payload.weakKeys);
    return payload;
  } catch {
    return null;
  }
}

export async function fetchPersonalizedWeakKeysDrillFromApi(): Promise<{
  title: string;
  targetText: string;
  focusKeys: string[];
  timeLimitSeconds: number;
} | null> {
  try {
    const res = await fetch('/api/progress/weak-keys-drill', {
      headers: buildHeaders(false),
    });
    if (!res.ok) return null;
    return (await res.json()) as {
      title: string;
      targetText: string;
      focusKeys: string[];
      timeLimitSeconds: number;
    };
  } catch {
    return null;
  }
}

export async function syncUserPreferencesToApi(
  preferSoundEffects: boolean,
  preferVoiceNarration: boolean
): Promise<void> {
  if (!getStoredJwt()) return;
  try {
    await fetch('/api/auth/preferences', {
      method: 'PATCH',
      headers: buildHeaders(true),
      body: JSON.stringify({ preferSoundEffects, preferVoiceNarration }),
    });
  } catch {
    // ignore offline
  }
}

export async function logoutFromApi(): Promise<UserProfile> {
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    // ignore
  }
  clearStoredTokens();
  localStorage.removeItem(PROGRESS_KEY);
  localStorage.removeItem(WEAK_KEYS_KEY);
  return logoutToGuest();
}

export function buildLocalFallbackDashboard(
  user: UserProfile,
  levels: LevelDefinition[],
  progressMap: Record<number, LevelProgress>,
  weakKeys: WeakKeyStat[]
): EvolutionDashboardData {
  const entries = Object.values(progressMap).filter((p) => p.bestStars > 0);
  const totalStars = entries.reduce((acc, p) => acc + p.bestStars, 0);
  const completedLevelsCount = entries.length;
  const excellentLevelsCount = entries.filter((p) => p.bestStars >= 5).length;
  const totalAttempts = entries.reduce((acc, p) => acc + Math.max(1, p.attemptsCount), 0);
  const totalPracticeSeconds = entries.reduce((acc, p) => acc + Math.max(1, p.bestTimeSeconds), 0);
  const bestWpm = entries.reduce((max, p) => Math.max(max, p.bestWpm), 0);
  const averageWpm =
    entries.length > 0 ? Math.round(entries.reduce((s, p) => s + p.bestWpm, 0) / entries.length) : 0;
  const averageAccuracy =
    entries.length > 0
      ? Math.round((entries.reduce((s, p) => s + p.bestAccuracy, 0) / entries.length) * 10) / 10
      : 100;

  const sortedByLevel = [...entries].sort((a, b) => a.levelId - b.levelId);

  return {
    summary: {
      studentName: user.name,
      isGuest: user.authProvider === 'Guest',
      totalStars,
      maxPossibleStars: levels.length * 5,
      completedLevelsCount,
      totalLevelsCount: levels.length,
      excellentLevelsCount,
      totalAttempts,
      totalPracticeSeconds,
      bestWpm,
      averageWpm,
      averageAccuracy,
      certificateUnlocked: levels.length > 0 && completedLevelsCount >= levels.length,
      certificateCode: `DNT-2026-LOC${completedLevelsCount}-${totalStars.toString().padStart(2, '0')}BR`,
      issuedAtUtc: new Date().toISOString(),
    },
    trendPoints: sortedByLevel.map((p, idx) => ({
      index: idx + 1,
      label: `N${p.levelId}`,
      wpm: p.bestWpm,
      accuracy: p.bestAccuracy,
      starsEarned: p.bestStars,
      mode: 'star-challenge',
      createdAtUtc: new Date().toISOString(),
    })),
    keyHeatmap: weakKeys.map((wk) => ({
      keyId: wk.key === 'Espaço' ? 'Space' : wk.key.toLowerCase(),
      status: wk.difficultyScore >= 4.5 ? 'needs-practice' : wk.difficultyScore >= 1.5 ? 'attention' : 'mastered',
      difficultyScore: wk.difficultyScore,
      errors: wk.errors,
    })),
    recentAttempts: [...sortedByLevel].reverse().map((p) => {
      const lvl = levels.find((l) => l.id === p.levelId);
      return {
        id: `local-${p.levelId}`,
        levelId: p.levelId,
        title: lvl?.title ?? `Nível ${p.levelId}`,
        mode: 'star-challenge',
        starsEarned: p.bestStars,
        rating: p.bestRating,
        accuracy: p.bestAccuracy,
        wpm: p.bestWpm,
        errorCount: p.bestAccuracy >= 100 ? 0 : 1,
        elapsedSeconds: p.bestTimeSeconds,
        completedInTime: p.bestStars >= 3,
        createdAtUtc: new Date().toISOString(),
      };
    }),
  };
}

export async function fetchEvolutionDashboard(): Promise<EvolutionDashboardData | null> {
  try {
    const res = await fetch('/api/progress/dashboard', {
      headers: buildHeaders(false),
    });
    if (!res.ok) return null;
    return (await res.json()) as EvolutionDashboardData;
  } catch {
    return null;
  }
}
