export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'left-thumb'
  | 'right-thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type TypingMode = 'star-challenge' | 'pressure-free' | 'weak-keys-drill';

export type DifficultyTier = 'Iniciante' | 'Básico' | 'Intermediário' | 'Avançado';

export interface KeyDescriptor {
  id: string;
  label: string;
  shiftLabel?: string;
  altGrLabel?: string;
  finger: FingerId;
  widthRem?: number;
  hasTactileBump?: boolean;
  isModifier?: boolean;
}

export interface KeyStepInstruction {
  keysToHighlight: string[];
  primaryFinger: FingerId;
  secondaryFinger?: FingerId;
  helperBanner?: string;
  deadKeyChar?: string;
  baseCharAfterDeadKey?: string;
}

export interface StoryOption {
  id: string;
  title: string;
  category: string;
  summary: string;
  text: string;
  timeLimitSeconds: number;
}

export interface LevelDefinition {
  id: number;
  orderIndex: number;
  moduleName: string;
  title: string;
  subtitle: string;
  postureInstruction: string;
  voiceNarrationText: string;
  targetText: string;
  alternateLoremIpsumText?: string;
  storyOptions?: StoryOption[];
  timeLimitSeconds: number;
  difficulty: DifficultyTier;
  focusKeys: string[];
}

export interface WeakKeyStat {
  key: string;
  errors: number;
  avgLatencyMs: number;
  samples: number;
  difficultyScore: number;
}

export interface StarEvaluation {
  stars: number;
  rating: string;
  accuracy: number;
  wpm: number;
  inTime: boolean;
  elapsedSeconds: number;
  timeLimitSeconds: number;
  errors: number;
  correctKeystrokes: number;
  encouragement: string;
}

export interface LevelProgress {
  levelId: number;
  bestStars: number;
  bestRating: string;
  bestAccuracy: number;
  bestWpm: number;
  bestTimeSeconds: number;
  attemptsCount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  authProvider: 'Guest' | 'Local' | 'Google';
  preferVoiceNarration: boolean;
  preferSoundEffects: boolean;
}

export interface AttemptHistoryItem {
  id: string;
  levelId: number | null;
  title: string;
  mode: string;
  starsEarned: number;
  rating: string;
  accuracy: number;
  wpm: number;
  errorCount: number;
  elapsedSeconds: number;
  completedInTime: boolean;
  createdAtUtc: string;
}

export interface EvolutionTrendPoint {
  index: number;
  label: string;
  wpm: number;
  accuracy: number;
  starsEarned: number;
  mode: string;
  createdAtUtc: string;
}

export type KeyMasteryStatus = 'mastered' | 'attention' | 'needs-practice';

export interface KeyHeatmapEntry {
  keyId: string;
  status: KeyMasteryStatus;
  difficultyScore: number;
  errors: number;
}

export interface EvolutionSummary {
  studentName: string;
  isGuest: boolean;
  totalStars: number;
  maxPossibleStars: number;
  completedLevelsCount: number;
  totalLevelsCount: number;
  excellentLevelsCount: number;
  totalAttempts: number;
  totalPracticeSeconds: number;
  bestWpm: number;
  averageWpm: number;
  averageAccuracy: number;
  certificateUnlocked: boolean;
  certificateCode: string;
  issuedAtUtc: string;
}

export interface EvolutionDashboardData {
  summary: EvolutionSummary;
  trendPoints: EvolutionTrendPoint[];
  keyHeatmap: KeyHeatmapEntry[];
  recentAttempts: AttemptHistoryItem[];
}

export type ContrastMode = 'normal' | 'high-dark' | 'high-light';
export type FontScaleMode = 'normal' | 'large' | 'xlarge';

export interface AccessibilitySettings {
  contrastMode: ContrastMode;
  fontScale: FontScaleMode;
  dyslexiaFont: boolean;
  reduceMotion: boolean;
  simplifiedKeyboardColors: boolean;
  autoNarrate: boolean;
}
