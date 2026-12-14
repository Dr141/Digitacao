import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Accessibility,
  BookOpen,
  BookText,
  Database,
  Flame,
  Keyboard,
  LogOut,
  Map,
  Moon,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Star,
  Sun,
  TrendingUp,
  UserCheck,
  UserPlus,
  Volume2,
  VolumeX,
  Speech,
  Square,
  FileText,
} from 'lucide-react';
import { ADVANCED_INFORMATICS_STORIES, INITIAL_LEVELS, generatePersonalizedWeakKeysDrill } from './data/levels';
import { useAccessibility } from './hooks/useAccessibility';
import { useDarkMode } from './hooks/useDarkMode';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useVoiceNarrator } from './hooks/useVoiceNarrator';
import { useTypingEngine } from './hooks/useTypingEngine';
import {
  getOrCreateGuestToken,
  loadProgressMap,
  loadUserProfile,
  loadWeakKeysProfile,
  mergeSessionWeakKeys,
  saveLevelAttemptProgress,
  saveUserProfile,
} from './services/storageService';
import {
  buildLocalFallbackDashboard,
  fetchBootstrapData,
  fetchEvolutionDashboard,
  fetchPersonalizedWeakKeysDrillFromApi,
  logoutFromApi,
  submitAttemptToApi,
  syncUserPreferencesToApi,
} from './services/apiClient';
import { VirtualKeyboardAbnt2 } from './components/keyboard/VirtualKeyboardAbnt2';
import { HandsPostureGuide } from './components/keyboard/HandsPostureGuide';
import { TypingTextDisplay } from './components/typing/TypingTextDisplay';
import { ResultModal } from './components/stars/ResultModal';
import { AuthModal } from './components/auth/AuthModal';
import { EvolutionDashboardView } from './components/evolution/EvolutionDashboardView';
import { CertificateModal } from './components/certificate/CertificateModal';
import { AccessibilityModal } from './components/accessibility/AccessibilityModal';
import type {
  EvolutionDashboardData,
  LevelDefinition,
  LevelProgress,
  StarEvaluation,
  TypingMode,
  UserProfile,
  WeakKeyStat,
} from './types/typing';

const CLASSIC_LOREM_SAMPLE =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.';

export const App: React.FC = () => {
  useState(() => getOrCreateGuestToken());
  const { isDark, setIsDark, toggleDarkMode } = useDarkMode();
  const { a11y, updateA11y, resetA11y } = useAccessibility(setIsDark);
  const [levels, setLevels] = useState<LevelDefinition[]>(INITIAL_LEVELS);
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile>(() => loadUserProfile());
  const [progressMap, setProgressMap] = useState<Record<number, LevelProgress>>(() => loadProgressMap());
  const [weakKeysProfile, setWeakKeysProfile] = useState<WeakKeyStat[]>(() => loadWeakKeysProfile());

  const [activeView, setActiveView] = useState<'classroom' | 'roadmap' | 'evolution'>('classroom');
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [selectedStoryId, setSelectedStoryId] = useState<string>(ADVANCED_INFORMATICS_STORIES[0].id);
  const [mode, setMode] = useState<TypingMode>('star-challenge');
  const [useLoremVariant, setUseLoremVariant] = useState(false);
  const [customDrill, setCustomDrill] = useState<{
    title: string;
    targetText: string;
    focusKeys: string[];
    timeLimitSeconds: number;
  } | null>(null);

  const [completedResult, setCompletedResult] = useState<{
    evaluation: StarEvaluation;
    sessionWeakKeys: WeakKeyStat[];
  } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isA11yModalOpen, setIsA11yModalOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState<EvolutionDashboardData | null>(null);
  const [isDashboardLoading, setIsDashboardLoading] = useState(false);

  const refreshDashboard = useCallback(async () => {
    setIsDashboardLoading(true);
    const serverDash = await fetchEvolutionDashboard();
    if (serverDash) {
      setDashboardData(serverDash);
      setApiConnected(true);
    }
    setIsDashboardLoading(false);
  }, []);

  useEffect(() => {
    void fetchBootstrapData().then((bootstrap) => {
      if (!bootstrap) return;
      setApiConnected(bootstrap.apiOnline);
      if (bootstrap.levels.length > 0) {
        setLevels(bootstrap.levels);
      }
      setProgressMap(bootstrap.progressMap);
      if (bootstrap.weakKeys.length > 0) {
        setWeakKeysProfile(bootstrap.weakKeys);
      }
      if (bootstrap.verifiedUser) {
        setUser(bootstrap.verifiedUser);
      }
    });
  }, []);

  useEffect(() => {
    if (activeView === 'evolution') {
      void refreshDashboard();
    }
  }, [activeView, refreshDashboard, user.id]);

  const currentLevel = useMemo(
    () => levels.find((l) => l.id === selectedLevelId) ?? levels[0],
    [levels, selectedLevelId]
  );

  const activeStory = useMemo(() => {
    if (!currentLevel.storyOptions || currentLevel.storyOptions.length === 0) return null;
    return currentLevel.storyOptions.find((s) => s.id === selectedStoryId) ?? currentLevel.storyOptions[0];
  }, [currentLevel, selectedStoryId]);

  const effectiveTargetText = useMemo(() => {
    if (mode === 'weak-keys-drill' && customDrill) {
      return customDrill.targetText;
    }
    if (activeStory && !useLoremVariant) {
      return activeStory.text;
    }
    if (useLoremVariant) {
      return currentLevel.alternateLoremIpsumText ?? CLASSIC_LOREM_SAMPLE;
    }
    return currentLevel.targetText;
  }, [mode, customDrill, activeStory, useLoremVariant, currentLevel]);

  const effectiveTimeLimit = useMemo(() => {
    if (mode === 'weak-keys-drill' && customDrill) {
      return customDrill.timeLimitSeconds;
    }
    if (activeStory && !useLoremVariant) {
      return activeStory.timeLimitSeconds;
    }
    return currentLevel.timeLimitSeconds;
  }, [mode, customDrill, activeStory, useLoremVariant, currentLevel]);

  const { playKeyHit, playDeadKeyStep, playKeyError, playCompletionChime } = useSoundEffects(user.preferSoundEffects);
  const { speak, stop: stopVoice, isSpeaking, isSupported: voiceSupported } = useVoiceNarrator();

  const handleLessonComplete = useCallback(
    (localEvaluation: StarEvaluation, sessionWeakKeys: WeakKeyStat[]) => {
      playCompletionChime(mode === 'pressure-free' ? 4 : localEvaluation.stars);

      const localWeak = mergeSessionWeakKeys(sessionWeakKeys);
      setWeakKeysProfile(localWeak);
      if (mode === 'star-challenge') {
        const localProg = saveLevelAttemptProgress(currentLevel.id, localEvaluation, true);
        setProgressMap({ ...localProg });
      }
      setCompletedResult({ evaluation: localEvaluation, sessionWeakKeys });

      void submitAttemptToApi({
        levelId: mode === 'weak-keys-drill' ? null : currentLevel.id,
        storyId: activeStory && !useLoremVariant ? activeStory.id : undefined,
        mode,
        totalChars: effectiveTargetText.length,
        errors: localEvaluation.errors,
        elapsedSeconds: localEvaluation.elapsedSeconds,
        timeLimitSeconds: effectiveTimeLimit,
        sessionWeakKeys,
      }).then((serverResult) => {
        if (!serverResult) return;
        setApiConnected(true);
        setProgressMap(serverResult.progressMap);
        if (serverResult.weakKeys.length > 0) {
          setWeakKeysProfile(serverResult.weakKeys);
        }
        setCompletedResult((prev) =>
          prev ? { ...prev, evaluation: serverResult.evaluation } : null
        );
      });
    },
    [
      playCompletionChime,
      mode,
      currentLevel.id,
      activeStory,
      useLoremVariant,
      effectiveTargetText.length,
      effectiveTimeLimit,
    ]
  );

  const engine = useTypingEngine({
    targetText: effectiveTargetText,
    timeLimitSeconds: effectiveTimeLimit,
    mode,
    isPaused:
      isAuthModalOpen ||
      isCertificateOpen ||
      isA11yModalOpen ||
      completedResult !== null ||
      activeView !== 'classroom',
    onKeyHitSound: playKeyHit,
    onDeadKeySound: playDeadKeyStep,
    onKeyErrorSound: playKeyError,
    onComplete: handleLessonComplete,
  });

  const totalStarsEarned = useMemo(
    () => Object.values(progressMap).reduce((acc, item) => acc + (item.bestStars ?? 0), 0),
    [progressMap]
  );
  const maxPossibleStars = levels.length * 5;

  const effectiveDashboard = useMemo(
    () => dashboardData ?? buildLocalFallbackDashboard(user, levels, progressMap, weakKeysProfile),
    [dashboardData, user, levels, progressMap, weakKeysProfile]
  );

  const toggleSound = () => {
    const updated = { ...user, preferSoundEffects: !user.preferSoundEffects };
    setUser(updated);
    saveUserProfile(updated);
    void syncUserPreferencesToApi(updated.preferSoundEffects, updated.preferVoiceNarration);
  };

  const handleQuickThemeToggle = () => {
    if (a11y.contrastMode !== 'normal') {
      updateA11y({ contrastMode: 'normal' });
    }
    toggleDarkMode();
  };

  const hasCustomA11yActive =
    a11y.contrastMode !== 'normal' ||
    a11y.fontScale !== 'normal' ||
    a11y.dyslexiaFont ||
    a11y.reduceMotion ||
    a11y.simplifiedKeyboardColors ||
    a11y.autoNarrate;

  // Global keyboard shortcut Alt + A to open/close Accessibility Center (and Escape to close)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsA11yModalOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isA11yModalOpen) {
        setIsA11yModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isA11yModalOpen]);

  // Automatic voice narration when autoNarrate is enabled
  useEffect(() => {
    if (!a11y.autoNarrate || !voiceSupported || activeView !== 'classroom') return;
    const narration = activeStory
      ? `${currentLevel.voiceNarrationText} História selecionada: ${activeStory.title}.`
      : currentLevel.voiceNarrationText;
    speak(narration);
  }, [a11y.autoNarrate, voiceSupported, activeView, currentLevel.id, activeStory, currentLevel.voiceNarrationText, speak]);

  const handleLogout = async () => {
    const guest = await logoutFromApi();
    setUser(guest);
    setProgressMap({});
    setWeakKeysProfile([]);
    setDashboardData(null);
  };

  const handleSpeakInstruction = () => {
    if (isSpeaking) {
      stopVoice();
    } else {
      const narration = activeStory
        ? `${currentLevel.voiceNarrationText} História selecionada: ${activeStory.title}. ${activeStory.summary}`
        : currentLevel.voiceNarrationText;
      speak(narration);
    }
  };

  const handleStartLevel = (levelId: number, targetMode: TypingMode = 'star-challenge') => {
    stopVoice();
    setCompletedResult(null);
    setCustomDrill(null);
    setUseLoremVariant(false);
    setSelectedLevelId(levelId);
    setMode(targetMode);
    setActiveView('classroom');
  };

  const handleJumpToAdvancedStories = () => {
    const advancedStoryLevel = levels.find((l) => l.storyOptions && l.storyOptions.length > 0);
    if (advancedStoryLevel) {
      handleStartLevel(advancedStoryLevel.id, mode === 'weak-keys-drill' ? 'star-challenge' : mode);
    }
  };

  const handlePickRandomStory = () => {
    if (!currentLevel.storyOptions || currentLevel.storyOptions.length <= 1) return;
    const others = currentLevel.storyOptions.filter((s) => s.id !== selectedStoryId);
    const picked = others[Math.floor(Math.random() * others.length)];
    setUseLoremVariant(false);
    setCustomDrill(null);
    setSelectedStoryId(picked.id);
  };

  const handleStartWeakKeysDrill = async () => {
    stopVoice();
    const apiDrill = await fetchPersonalizedWeakKeysDrillFromApi();
    const drill =
      apiDrill ??
      generatePersonalizedWeakKeysDrill(
        completedResult?.sessionWeakKeys.length ? completedResult.sessionWeakKeys : weakKeysProfile
      );
    setCompletedResult(null);
    setCustomDrill(drill);
    setMode('weak-keys-drill');
    setActiveView('classroom');
  };

  const nextLevel = levels.find((l) => l.orderIndex === currentLevel.orderIndex + 1);
  const isAdvancedStoriesActive =
    activeView === 'classroom' && Boolean(currentLevel.storyOptions?.length) && mode !== 'weak-keys-drill';

  const predictedStars = useMemo(() => {
    if (mode === 'pressure-free') return null;
    if (engine.errors === 0 && !engine.isOverTime) return 5;
    if ((engine.liveAccuracy >= 96 && !engine.isOverTime) || (engine.errors === 0 && engine.isOverTime)) return 4;
    if (engine.liveAccuracy >= 90) return 3;
    if (engine.liveAccuracy >= 80) return 2;
    return 1;
  }, [mode, engine.errors, engine.isOverTime, engine.liveAccuracy]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 py-2.5 xl:py-0 xl:h-16 flex flex-wrap xl:flex-nowrap items-center justify-between gap-y-2.5 gap-x-3">
          {/* 1. Brand / Logo */}
          <div className="order-1 flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Keyboard className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-lg tracking-tight text-slate-900 dark:text-slate-100 leading-none whitespace-nowrap">
                  Dedos no Teclado
                </span>
                {apiConnected && (
                  <span
                    title="Conectado à API .NET 10 + PostgreSQL + Redis"
                    className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0"
                  >
                    <Database className="w-2.5 h-2.5" />
                    Online
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden 2xl:inline whitespace-nowrap">
                Escola de Digitação para Iniciantes · ABNT2
              </span>
            </div>
          </div>

          {/* 2. Right Controls: Stars, Dark Mode, Sound, Auth (stays on Row 1 right side on small screens, moves to order-3 on xl:) */}
          <div className="order-2 xl:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('evolution')}
              title="Ver painel de evolução e certificado"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/65 hover:bg-amber-100 dark:hover:bg-amber-950 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-extrabold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 fill-amber-400 shrink-0" />
              <span data-testid="header-total-stars" className="whitespace-nowrap">
                {totalStarsEarned}
                <span className="hidden sm:inline text-amber-700/70 dark:text-amber-300/70 font-semibold">
                  {' '}
                  / {maxPossibleStars}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsA11yModalOpen(true)}
              data-testid="open-accessibility-btn"
              aria-label="Abrir opções de acessibilidade e contraste"
              title="Acessibilidade, Alto Contraste e Tamanho da Letra (Alt + A)"
              className={`relative inline-flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-2 rounded-xl border text-xs font-bold transition cursor-pointer shrink-0 ${
                hasCustomA11yActive
                  ? 'bg-indigo-600 border-indigo-700 text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Accessibility className="w-4 h-4 shrink-0" />
              <span className="hidden 2xl:inline">Acessibilidade</span>
              {hasCustomA11yActive && (
                <span className="w-2 h-2 rounded-full bg-amber-300 border border-indigo-900 absolute -top-0.5 -right-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleQuickThemeToggle}
              data-testid="toggle-dark-mode"
              aria-label={isDark ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
              title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
              className={`p-1.5 sm:p-2 rounded-xl border text-xs font-semibold transition cursor-pointer shrink-0 ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleSound}
              title={user.preferSoundEffects ? 'Sons das teclas ativados' : 'Sons silenciados'}
              className={`p-1.5 sm:p-2 rounded-xl border text-xs font-semibold transition cursor-pointer shrink-0 ${
                user.preferSoundEffects
                  ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              {user.preferSoundEffects ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {user.authProvider === 'Guest' ? (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>
                  Entrar<span className="hidden 2xl:inline"> / Criar Conta</span>
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/65 border border-emerald-200 dark:border-emerald-800 shrink-0">
                <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="text-xs leading-tight hidden sm:block max-w-[130px]">
                  <div className="font-bold text-emerald-950 dark:text-emerald-100 truncate">{user.name}</div>
                  <div className="text-[10px] text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                    {user.authProvider === 'Google' ? 'Conta Gmail' : 'Conta Local'}
                  </div>
                </div>
                <button
                  type="button"
                  title="Sair da conta"
                  onClick={() => void handleLogout()}
                  className="p-1.5 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 transition cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 3. Navigation Tabs (full-width clean grid without scrollbar on <xl, centered inline pill bar on xl:) */}
          <nav className="order-3 xl:order-2 w-full xl:w-auto grid grid-cols-2 sm:grid-cols-4 xl:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveView('classroom')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                activeView === 'classroom' && !isAdvancedStoriesActive
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Sala de Aula</span>
            </button>
            <button
              type="button"
              onClick={handleJumpToAdvancedStories}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                isAdvancedStoriesActive
                  ? 'bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <BookText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Historinhas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('roadmap')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                activeView === 'roadmap'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Map className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Níveis ({levels.length})</span>
            </button>
            <button
              type="button"
              data-testid="nav-evolution-tab"
              onClick={() => setActiveView('evolution')}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap ${
                activeView === 'evolution'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Minha Evolução</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="no-print flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {activeView === 'classroom' && (
          <div className="space-y-4">
            {/* Classroom Control Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 transition-colors">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {mode === 'weak-keys-drill'
                      ? 'Reforço Personalizado'
                      : `Nível ${currentLevel.orderIndex} de ${levels.length} · ${currentLevel.difficulty}`}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {currentLevel.moduleName}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                  {mode === 'weak-keys-drill' && customDrill ? customDrill.title : currentLevel.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  {currentLevel.postureInstruction}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {voiceSupported && (
                  <button
                    type="button"
                    onClick={handleSpeakInstruction}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      isSpeaking
                        ? 'bg-rose-50 dark:bg-rose-950/75 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isSpeaking ? <Square className="w-3.5 h-3.5 fill-rose-600" /> : <Speech className="w-4 h-4" />}
                    {isSpeaking ? 'Parar Voz' : 'Ouvir Instrução'}
                  </button>
                )}

                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomDrill(null);
                      setMode('star-challenge');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      mode === 'star-challenge'
                        ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    Valendo Estrelas
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomDrill(null);
                      setMode('pressure-free');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      mode === 'pressure-free'
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Sem Pressão
                  </button>
                </div>

                {!activeStory && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomDrill(null);
                      setUseLoremVariant((v) => !v);
                    }}
                    title="Alternar entre texto da aula e texto clássico Lorem Ipsum"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      useLoremVariant
                        ? 'bg-violet-50 dark:bg-violet-950/75 border-violet-300 dark:border-violet-700 text-violet-800 dark:text-violet-200'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {useLoremVariant ? 'Usando Lorem Ipsum' : 'Lorem Ipsum'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={engine.reset}
                  title="Recomeçar texto atual"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar
                </button>
              </div>
            </div>

            {/* Long Stories Picker Panel (Visible on Advanced Test / Level 9) */}
            {isAdvancedStoriesActive && currentLevel.storyOptions && (
              <div className="bg-gradient-to-r from-violet-50 via-indigo-50/70 to-slate-50 dark:from-violet-950/45 dark:via-indigo-950/35 dark:to-slate-900 rounded-2xl border border-violet-200 dark:border-violet-800/75 p-4 sm:p-5 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <BookText className="w-4 h-4 text-violet-700 dark:text-violet-400" />
                      <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                        Escolha uma Historinha sobre Informática ({currentLevel.storyOptions.length} textos compridos)
                      </h2>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Textos longos treinam resistência, pontuação, acentos e ritmo real de leitura e escrita.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handlePickRandomStory}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    Sortear Outra História
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {currentLevel.storyOptions.map((story) => {
                    const isCurrentStory = activeStory?.id === story.id && !useLoremVariant;
                    return (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => {
                          setUseLoremVariant(false);
                          setCustomDrill(null);
                          setSelectedStoryId(story.id);
                        }}
                        className={`text-left rounded-xl p-3 border transition cursor-pointer flex flex-col justify-between ${
                          isCurrentStory
                            ? 'bg-white dark:bg-slate-800 border-violet-500 ring-2 ring-violet-200 dark:ring-violet-500/35 shadow-xs'
                            : 'bg-white/80 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 hover:border-violet-300 dark:hover:border-violet-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                isCurrentStory
                                  ? 'bg-violet-100 dark:bg-violet-950 text-violet-800 dark:text-violet-300'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {story.category}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              {story.text.length} letras · ⏱ {story.timeLimitSeconds}s
                            </span>
                          </div>
                          <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 mt-1.5">
                            {story.title}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {story.summary}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Side-by-Side Pedagogical Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-8 flex flex-col gap-5">
                <TypingTextDisplay
                  targetText={effectiveTargetText}
                  cursorIndex={engine.cursorIndex}
                  errorIndices={engine.errorIndices}
                  capsLockActive={engine.capsLockActive}
                  lastWrongKey={engine.lastWrongKey}
                  mode={mode}
                  elapsedSeconds={engine.elapsedSeconds}
                  remainingSeconds={engine.remainingSeconds}
                  timeLimitSeconds={effectiveTimeLimit}
                  isOverTime={engine.isOverTime}
                  hasStarted={engine.hasStarted}
                  activeStoryTitle={isAdvancedStoriesActive && activeStory ? activeStory.title : undefined}
                  fontScale={a11y.fontScale}
                />

                <VirtualKeyboardAbnt2
                  instruction={engine.stepInstruction}
                  lastWrongKey={engine.lastWrongKey}
                  showFingerColors={!a11y.simplifiedKeyboardColors}
                />
              </div>

              <div className="xl:col-span-4 flex flex-col gap-5">
                <div className="flex-1">
                  <HandsPostureGuide instruction={engine.stepInstruction} targetChar={engine.currentChar} />
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Desempenho Nesta Aula
                    </span>
                    {predictedStars !== null && (
                      <div className="flex items-center gap-1" title="Estrelas previstas mantendo este ritmo">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= predictedStars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200 fill-slate-100 dark:text-slate-700 dark:fill-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Precisão</div>
                      <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                        {engine.liveAccuracy}%
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Erros</div>
                      <div
                        className={`text-lg font-extrabold ${
                          engine.errors === 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {engine.errors}
                      </div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 p-2.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">PPM</div>
                      <div className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{engine.liveWpm}</div>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    ⭐ <strong>Meta 5 Estrelas (Excelente):</strong> concluir todo o texto com{' '}
                    <strong>0 erros</strong> antes de <strong>{effectiveTimeLimit}s</strong>.
                  </p>

                  {weakKeysProfile.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleStartWeakKeysDrill()}
                      className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 text-indigo-800 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 text-xs font-bold transition cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      Treino Rápido 30s ({weakKeysProfile
                        .slice(0, 3)
                        .map((k) => k.key.toUpperCase())
                        .join(', ')})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView === 'roadmap' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
                  Trilha Passo a Passo de Digitação
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Comece pela posição das mãos na fileira base (ASDF JKLÇ) e avance no seu ritmo até as historinhas
                  compridas sobre informática.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleStartWeakKeysDrill()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer shrink-0"
              >
                <Flame className="w-4 h-4" />
                Mini-Treino Personalizado (30s)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {levels.map((lvl) => {
                const record = progressMap[lvl.id];
                const bestStars = record?.bestStars ?? 0;
                const isSelected = lvl.id === selectedLevelId;

                return (
                  <div
                    key={lvl.id}
                    className={`bg-white dark:bg-slate-900 rounded-2xl border p-5 flex flex-col justify-between transition shadow-2xs hover:shadow-md ${
                      isSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-100 dark:ring-indigo-500/30'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          Nível {lvl.orderIndex} · {lvl.difficulty}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {lvl.storyOptions && lvl.storyOptions.length > 0
                            ? `${lvl.storyOptions.length} textos longos`
                            : `⏱ ${lvl.timeLimitSeconds}s`}
                        </span>
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{lvl.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{lvl.subtitle}</p>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {lvl.focusKeys.map((fk) => (
                          <span
                            key={fk}
                            className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/75 text-indigo-800 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 text-[11px] font-mono-typing font-bold uppercase"
                          >
                            {fk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= bestStars
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-200 fill-slate-100 dark:text-slate-700 dark:fill-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            bestStars === 5 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {record ? record.bestRating : 'Ainda não jogado'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartLevel(lvl.id, 'star-challenge')}
                          className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
                        >
                          Valendo Estrelas
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartLevel(lvl.id, 'pressure-free')}
                          className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                        >
                          Treino Livre
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeView === 'evolution' && (
          <EvolutionDashboardView
            data={effectiveDashboard}
            isLoading={isDashboardLoading}
            onOpenCertificate={() => setIsCertificateOpen(true)}
            onStartWeakKeysDrill={() => void handleStartWeakKeysDrill()}
            onJumpToRoadmap={() => setActiveView('roadmap')}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}
      </main>

      {/* Completion Result Modal */}
      {completedResult && (
        <ResultModal
          evaluation={completedResult.evaluation}
          mode={mode}
          levelTitle={activeStory ? `${currentLevel.title} · ${activeStory.title}` : currentLevel.title}
          sessionWeakKeys={completedResult.sessionWeakKeys}
          user={user}
          hasNextLevel={Boolean(nextLevel)}
          reduceMotion={a11y.reduceMotion}
          onRetry={() => {
            setCompletedResult(null);
            engine.reset();
          }}
          onNextLevel={() => {
            if (nextLevel) {
              handleStartLevel(nextLevel.id, 'star-challenge');
            }
          }}
          onStartWeakKeysDrill={() => void handleStartWeakKeysDrill()}
          onSwitchToStarChallenge={() => {
            setCompletedResult(null);
            setMode('star-challenge');
          }}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />
      )}

      {/* Printable A4 Certificate Modal */}
      <CertificateModal
        isOpen={isCertificateOpen}
        summary={effectiveDashboard.summary}
        onClose={() => setIsCertificateOpen(false)}
        onOpenAuth={() => {
          setIsCertificateOpen(false);
          setIsAuthModalOpen(true);
        }}
      />

      {/* Accessibility & Contrast Modal */}
      <AccessibilityModal
        isOpen={isA11yModalOpen}
        settings={a11y}
        soundEnabled={user.preferSoundEffects}
        voiceSupported={voiceSupported}
        onUpdate={updateA11y}
        onToggleSound={toggleSound}
        onReset={resetA11y}
        onClose={() => setIsA11yModalOpen(false)}
      />

      {/* Auth Modal (Normal Account + Gmail backed by .NET 10 API) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        totalGuestStars={totalStarsEarned}
        currentUser={user}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthenticated={(profile, serverProgress, serverWeakKeys) => {
          setUser(profile);
          saveUserProfile(profile);
          setApiConnected(true);
          if (serverProgress) {
            setProgressMap(serverProgress);
          }
          if (serverWeakKeys && serverWeakKeys.length > 0) {
            setWeakKeysProfile(serverWeakKeys);
          }
          void refreshDashboard();
        }}
      />
    </div>
  );
};

export default App;
