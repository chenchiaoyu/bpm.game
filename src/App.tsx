import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Dices,
  Eye,
  EyeOff,
  Lightbulb,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Snowflake,
  Sun,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  ListOrdered,
} from 'lucide-react';
import {
  getBankByTheme,
  LEVEL_LABELS,
  RANDOM_INITIALS_POOL,
  type LevelKey,
  type ThemePack,
} from './data/wordBanks';
import { BopomofoCard } from './components/BopomofoCard';
import {
  CandyCaneGiftsCorner,
  ChristmasLightsString,
  ChristmasTreeCorner,
  MistletoeCorner,
} from './components/ChristmasDecorations';
import { SnowCanvas } from './components/SnowCanvas';
import {
  LeaderboardModal,
  MAX_PLAYERS,
  ScoreboardPanel,
  type Player,
} from './components/ScoreboardPanel';
import { GuideModal } from './components/GuideModal';
import {
  playCardFlipSound,
  playHintSound,
  playPodiumFanfare,
  playRevealSound,
  playScoreDownSound,
  playScoreUpSound,
  playSlotLandSound,
  playSlotTickSound,
  playSoftClickSound,
  playTimerFinishSound,
  playTimerTickSound,
} from './utils/sound';

const PLAYERS_STORAGE_KEY = 'bopomofo-party-players-v1';

const DEMO_PLAYERS: Player[] = [
  { id: 'demo-1', name: '小明', score: 0 },
  { id: 'demo-2', name: '小美', score: 0 },
  { id: 'demo-3', name: '阿傑', score: 0 },
  { id: 'demo-4', name: '怡君', score: 0 },
  { id: 'demo-5', name: '冠宇', score: 0 },
];

function loadSavedPlayers(): Player[] {
  try {
    const raw = window.localStorage.getItem(PLAYERS_STORAGE_KEY);
    if (raw === null) return DEMO_PLAYERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEMO_PLAYERS;
    return parsed
      .filter(
        (item): item is Player =>
          item &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.score === 'number'
      )
      .slice(0, MAX_PLAYERS);
  } catch {
    return DEMO_PLAYERS;
  }
}

type OrderMode = 'sequential' | 'shuffle';
type TimerDuration = 15 | 30 | 60;

const TIMER_DURATIONS: readonly TimerDuration[] = [15, 30, 60];
const LEVEL_KEYS: readonly LevelKey[] = [1, 2, 3, 4, 5, 'random'];
const RANDOM_LENGTHS = [2, 3, 4, 5, 6] as const;

function buildSequentialDeck(length: number): number[] {
  return Array.from({ length }, (_, i) => i);
}

function buildShuffledDeck(length: number, avoidFirstIndex?: number): number[] {
  const arr = buildSequentialDeck(length);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (
    avoidFirstIndex !== undefined &&
    arr.length > 1 &&
    arr[0] === avoidFirstIndex
  ) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function pickRandomInitials(count: number): string[] {
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    // Softly prevent 3 identical symbols in a row for better playability
    let candidate =
      RANDOM_INITIALS_POOL[Math.floor(Math.random() * RANDOM_INITIALS_POOL.length)];
    if (i >= 2 && result[i - 1] === candidate && result[i - 2] === candidate) {
      candidate =
        RANDOM_INITIALS_POOL[Math.floor(Math.random() * RANDOM_INITIALS_POOL.length)];
    }
    result.push(candidate);
  }
  return result;
}

export default function App() {
  // Theme & display settings (always keeps festive Christmas visual design)
  const [themePack, setThemePack] = useState<ThemePack>('party');
  const [darkMode, setDarkMode] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Game navigation state
  const [level, setLevel] = useState<LevelKey>(1);
  const [orderMode, setOrderMode] = useState<OrderMode>('sequential');
  const [deckOrder, setDeckOrder] = useState<number[]>(() =>
    buildSequentialDeck(getBankByTheme('party')[1].length)
  );
  const [deckCursor, setDeckCursor] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [dealCounter, setDealCounter] = useState(0);

  // Pure random slot-machine mode
  const [randomLength, setRandomLength] = useState<number>(3);
  const [randomInitials, setRandomInitials] = useState<string[]>(['ㄕ', 'ㄉ', 'ㄎ']);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimerRef = useRef<number | null>(null);

  // Countdown timer state
  const [timerDuration, setTimerDuration] = useState<TimerDuration>(30);
  const [timerLeft, setTimerLeft] = useState<number>(30);
  const [timerRunning, setTimerRunning] = useState(false);

  // Scoreboard state (persisted in localStorage, up to 20 friends)
  const [players, setPlayers] = useState<Player[]>(() => loadSavedPlayers());
  const [scoreboardOpen, setScoreboardOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [podiumOpen, setPodiumOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.location.hash === '#guide' : false
  );

  useEffect(() => {
    const onHashChange = () => {
      setGuideOpen(window.location.hash === '#guide');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
    } catch {
      // Ignore storage quota errors
    }
  }, [players]);

  const isPartyBank = themePack === 'party';
  const isCelebrityBank = themePack === 'celebrity';
  const isRandomMode = level === 'random';

  // Sync dark mode attribute to <html> (always preserves Christmas Risograph palette)
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.themePack = 'christmas';
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Track fullscreen status changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Current question list & item
  const currentQuestions = useMemo(() => {
    if (level === 'random') return [];
    return getBankByTheme(themePack)[level];
  }, [themePack, level]);

  const currentQuestion = useMemo(() => {
    if (level === 'random' || currentQuestions.length === 0) return null;
    const safeIdx = deckOrder[deckCursor] ?? 0;
    return currentQuestions[safeIdx] ?? currentQuestions[0];
  }, [level, currentQuestions, deckOrder, deckCursor]);

  const activeInitials = isRandomMode
    ? randomInitials
    : currentQuestion?.initials ?? [];

  // Score rule: 2 symbols = 2 pts, 3 = 3 pts, 4 = 4 pts, 5 = 5 pts, 6 = 6 pts (+1 for Christmas-related answer)
  const basePoints = Math.max(2, activeInitials.length || 2);

  // Rebuild deck whenever theme, level, or order mode changes
  const resetDeckFor = useCallback(
    (nextTheme: ThemePack, nextLevel: LevelKey, nextOrder: OrderMode) => {
      if (nextLevel === 'random') return;
      const list = getBankByTheme(nextTheme)[nextLevel];
      const nextDeck =
        nextOrder === 'shuffle'
          ? buildShuffledDeck(list.length)
          : buildSequentialDeck(list.length);
      setDeckOrder(nextDeck);
      setDeckCursor(0);
      setRevealed(false);
      setHintVisible(false);
      setDealCounter((c) => c + 1);
    },
    []
  );

  // Reset countdown timer to selected duration
  const resetTimer = useCallback(
    (duration: TimerDuration = timerDuration) => {
      setTimerRunning(false);
      setTimerLeft(duration);
    },
    [timerDuration]
  );

  // Countdown tick loop
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playTimerFinishSound(soundEnabled);
          return 0;
        }
        const nextVal = prev - 1;
        playTimerTickSound(soundEnabled, nextVal <= 5);
        return nextVal;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerRunning, soundEnabled]);

  // Cleanup slot interval on unmount
  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearInterval(spinTimerRef.current);
      }
    };
  }, []);

  // Trigger slot-machine random draw
  const triggerRandomSpin = useCallback(
    (len: number = randomLength) => {
      if (spinTimerRef.current !== null) {
        window.clearInterval(spinTimerRef.current);
      }
      setIsSpinning(true);
      resetTimer(timerDuration);

      let tick = 0;
      const totalTicks = 11;
      spinTimerRef.current = window.setInterval(() => {
        tick += 1;
        setRandomInitials(pickRandomInitials(len));
        playSlotTickSound(soundEnabled, tick);

        if (tick >= totalTicks) {
          if (spinTimerRef.current !== null) {
            window.clearInterval(spinTimerRef.current);
            spinTimerRef.current = null;
          }
          setIsSpinning(false);
          setDealCounter((c) => c + 1);
          playSlotLandSound(soundEnabled);
        }
      }, 58);
    },
    [randomLength, soundEnabled, resetTimer, timerDuration]
  );

  // Question navigation handlers
  const handlePrev = useCallback(() => {
    if (isRandomMode) {
      triggerRandomSpin(randomLength);
      return;
    }
    if (currentQuestions.length === 0) return;
    setDeckCursor((prev) =>
      prev > 0 ? prev - 1 : Math.max(0, deckOrder.length - 1)
    );
    setRevealed(false);
    setHintVisible(false);
    setDealCounter((c) => c + 1);
    resetTimer(timerDuration);
    playCardFlipSound(soundEnabled);
  }, [
    isRandomMode,
    triggerRandomSpin,
    randomLength,
    currentQuestions.length,
    deckOrder.length,
    resetTimer,
    timerDuration,
    soundEnabled,
  ]);

  const handleNext = useCallback(() => {
    if (isRandomMode) {
      triggerRandomSpin(randomLength);
      return;
    }
    if (currentQuestions.length === 0) return;

    if (deckCursor + 1 < deckOrder.length) {
      setDeckCursor((prev) => prev + 1);
    } else if (orderMode === 'shuffle') {
      const lastShownIdx = deckOrder[deckCursor];
      setDeckOrder(buildShuffledDeck(currentQuestions.length, lastShownIdx));
      setDeckCursor(0);
    } else {
      setDeckCursor(0);
    }
    setRevealed(false);
    setHintVisible(false);
    setDealCounter((c) => c + 1);
    resetTimer(timerDuration);
    playCardFlipSound(soundEnabled);
  }, [
    isRandomMode,
    triggerRandomSpin,
    randomLength,
    currentQuestions.length,
    deckCursor,
    deckOrder,
    orderMode,
    resetTimer,
    timerDuration,
    soundEnabled,
  ]);

  const handleToggleReveal = useCallback(() => {
    if (isRandomMode) {
      triggerRandomSpin(randomLength);
      return;
    }
    setRevealed((prev) => {
      const next = !prev;
      if (next) {
        setTimerRunning(false);
        playRevealSound(soundEnabled, true);
      } else {
        playSoftClickSound(soundEnabled);
      }
      return next;
    });
  }, [isRandomMode, triggerRandomSpin, randomLength, soundEnabled]);

  const handleToggleHint = useCallback(() => {
    if (isRandomMode) return;
    setHintVisible((prev) => {
      const next = !prev;
      if (next) {
        playHintSound(soundEnabled);
      } else {
        playSoftClickSound(soundEnabled);
      }
      return next;
    });
  }, [isRandomMode, soundEnabled]);

  const handleToggleTimer = useCallback(() => {
    if (timerRunning) {
      setTimerRunning(false);
      playSoftClickSound(soundEnabled);
    } else {
      if (timerLeft === 0) {
        setTimerLeft(timerDuration);
      }
      setTimerRunning(true);
      playTimerTickSound(soundEnabled, false);
    }
  }, [timerRunning, timerLeft, timerDuration, soundEnabled]);

  const handleCycleTimerDuration = useCallback(() => {
    const idx = TIMER_DURATIONS.indexOf(timerDuration);
    const nextDuration = TIMER_DURATIONS[(idx + 1) % TIMER_DURATIONS.length];
    setTimerDuration(nextDuration);
    setTimerLeft(nextDuration);
    setTimerRunning(false);
    playSoftClickSound(soundEnabled);
  }, [timerDuration, soundEnabled]);

  const handleToggleFullscreen = useCallback(() => {
    playSoftClickSound(soundEnabled);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, [soundEnabled]);

  const handleSelectTheme = (nextTheme: ThemePack) => {
    if (nextTheme === themePack) return;
    setThemePack(nextTheme);
    if (level !== 'random') {
      resetDeckFor(nextTheme, level, orderMode);
    }
    resetTimer(timerDuration);
    playCardFlipSound(soundEnabled);
  };

  const handleSelectLevel = (nextLevel: LevelKey) => {
    if (nextLevel === level) return;
    setLevel(nextLevel);
    resetTimer(timerDuration);
    if (nextLevel === 'random') {
      setRevealed(false);
      setHintVisible(false);
      triggerRandomSpin(randomLength);
    } else {
      resetDeckFor(themePack, nextLevel, orderMode);
      playCardFlipSound(soundEnabled);
    }
  };

  const handleToggleOrderMode = () => {
    const nextOrder: OrderMode =
      orderMode === 'sequential' ? 'shuffle' : 'sequential';
    setOrderMode(nextOrder);
    if (level !== 'random') {
      resetDeckFor(themePack, level, nextOrder);
    }
    playSoftClickSound(soundEnabled);
  };

  const handleSelectRandomLength = (len: number) => {
    setRandomLength(len);
    triggerRandomSpin(len);
  };

  // Scoreboard handlers
  const handleAddPlayers = useCallback(
    (rawInput: string) => {
      const names = rawInput
        .split(/[,，、\n\s]+/)
        .map((n) => n.trim())
        .filter(Boolean);
      if (names.length === 0) return;

      setPlayers((prev) => {
        const remaining = MAX_PLAYERS - prev.length;
        if (remaining <= 0) return prev;
        const toAdd = names.slice(0, remaining).map((name, idx) => ({
          id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
          name: name.slice(0, 14),
          score: 0,
        }));
        return [...prev, ...toAdd];
      });
      playCardFlipSound(soundEnabled);
    },
    [soundEnabled]
  );

  const handleAdjustScore = useCallback(
    (id: string, delta: number) => {
      setPlayers((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, score: Math.max(0, p.score + delta) } : p
        )
      );
      if (delta > 0) {
        playScoreUpSound(soundEnabled, delta);
      } else {
        playScoreDownSound(soundEnabled);
      }
    },
    [soundEnabled]
  );

  const handleRemovePlayer = useCallback(
    (id: string) => {
      setPlayers((prev) => prev.filter((p) => p.id !== id));
      playSoftClickSound(soundEnabled);
    },
    [soundEnabled]
  );

  const handleSortByScore = useCallback(() => {
    setPlayers((prev) => [...prev].sort((a, b) => b.score - a.score));
    playSoftClickSound(soundEnabled);
  }, [soundEnabled]);

  const handleResetScores = useCallback(() => {
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
    playSoftClickSound(soundEnabled);
  }, [soundEnabled]);

  const handleClearPlayers = useCallback(() => {
    setPlayers([]);
    setPodiumOpen(false);
    playSoftClickSound(soundEnabled);
  }, [soundEnabled]);

  const handleToggleScoreboard = useCallback(() => {
    setScoreboardOpen((prev) => !prev);
    playSoftClickSound(soundEnabled);
  }, [soundEnabled]);

  const handleOpenPodium = useCallback(() => {
    setPodiumOpen(true);
    playPodiumFanfare(soundEnabled);
  }, [soundEnabled]);

  const handleSetGuideOpen = useCallback(
    (nextOpen: boolean) => {
      setGuideOpen(nextOpen);
      playSoftClickSound(soundEnabled);
      try {
        const cleanUrl = `${window.location.pathname}${window.location.search}`;
        window.history.replaceState(
          null,
          '',
          nextOpen ? `${cleanUrl}#guide` : cleanUrl
        );
      } catch {
        // Ignore history API restrictions in sandboxed iframes
      }
    },
    [soundEnabled]
  );

  // Global keyboard & presentation clicker shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (guideOpen) {
          e.preventDefault();
          handleSetGuideOpen(false);
          return;
        }
        if (podiumOpen) {
          e.preventDefault();
          setPodiumOpen(false);
          return;
        }
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        handleSetGuideOpen(!guideOpen);
        return;
      }

      if (podiumOpen || guideOpen) return;

      if (e.code === 'ArrowRight' || e.code === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft' || e.code === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        // Avoid double-triggering if user pressed Enter/Space on an explicit non-reveal button
        if (
          target?.tagName === 'BUTTON' &&
          target.dataset.role !== 'reveal-primary'
        ) {
          return;
        }
        e.preventDefault();
        handleToggleReveal();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleToggleHint();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handleToggleTimer();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleToggleScoreboard();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    podiumOpen,
    guideOpen,
    handleSetGuideOpen,
    handleNext,
    handlePrev,
    handleToggleReveal,
    handleToggleHint,
    handleToggleTimer,
    handleToggleFullscreen,
    handleToggleScoreboard,
  ]);

  // Timer visual calculations
  const timerPercent =
    timerDuration > 0 ? Math.max(0, Math.min(100, (timerLeft / timerDuration) * 100)) : 0;
  const isUrgent = timerRunning && timerLeft > 0 && timerLeft <= 5;
  const isTimeUp = timerLeft === 0;
  const timerBarColor =
    isUrgent || isTimeUp
      ? 'bg-[var(--timer-urgent)]'
      : timerLeft <= 10 && timerRunning
        ? 'bg-[var(--accent-gold)]'
        : 'bg-[var(--accent-secondary)]';

  return (
    <div className="riso-paper relative flex h-dvh w-screen overflow-hidden">
      {/* =====================================================================
          CHRISTMAS SVG HAND-DRAWN DECORATIONS & SUBTLE SNOWFALL (ALWAYS ON)
          ===================================================================== */}
      <ChristmasLightsString darkMode={darkMode} />
      <MistletoeCorner side="left" darkMode={darkMode} />
      {!scoreboardOpen && <MistletoeCorner side="right" darkMode={darkMode} />}
      <ChristmasTreeCorner darkMode={darkMode} />
      {!scoreboardOpen && <CandyCaneGiftsCorner darkMode={darkMode} />}
      <SnowCanvas enabled={snowEnabled} darkMode={darkMode} />

      {/* LEFT / MAIN PRESENTATION COLUMN */}
      <div className="relative z-20 flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* ===================================================================
            TOP HEADER BAR: BRAND, BANK SWITCH & HOST TOOLS
            =================================================================== */}
        <header className="relative z-20 shrink-0 w-full px-3 sm:px-6 pt-8 sm:pt-9 pb-1.5 flex flex-wrap items-center justify-between gap-2">
        {/* Zone 1: Brand Title & Question Bank Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl font-black text-lg border-[2.5px] border-[var(--border-ink)] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] shadow-[2px_2px_0px_var(--shadow-ink)]">
              注
            </span>
            <h1 className="font-black text-base sm:text-lg tracking-tight whitespace-nowrap">
              注音聲符聯想挑戰
            </h1>
          </div>

          {/* Question Bank Switch: Merged Christmas+Classic vs Taiwan Celebrity */}
          <div
            role="group"
            aria-label="題庫切換"
            className="flex items-center gap-1 p-0.5 rounded-xl bg-[var(--bg-elevated)] border-2 border-[var(--border-ink)]"
          >
            <button
              type="button"
              onClick={() => handleSelectTheme('party')}
              className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-black whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isPartyBank
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              🎄 聖誕經典綜合
            </button>
            <button
              type="button"
              onClick={() => handleSelectTheme('celebrity')}
              className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-black whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isCelebrityBank
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              🎤 台灣藝人
            </button>
          </div>
        </div>

        {/* Zone 2: Host Tools (Order, Timer, Snow, Sound, Theme, Fullscreen) */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {/* Sequential vs Non-Repeating Shuffle */}
          {!isRandomMode && (
            <button
              type="button"
              onClick={handleToggleOrderMode}
              title={orderMode === 'sequential' ? '目前為順序出題，點擊切換隨機不重複' : '目前為隨機不重複出題，點擊切換順序'}
              className={`riso-btn h-9 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                orderMode === 'shuffle' ? 'riso-btn-secondary' : ''
              }`}
            >
              {orderMode === 'shuffle' ? (
                <>
                  <Shuffle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">隨機出題</span>
                </>
              ) : (
                <>
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">順序出題</span>
                </>
              )}
            </button>
          )}

          {/* Countdown Timer Control Group (15s/30s/60s + Play/Pause) */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCycleTimerDuration}
              title="點擊切換計時秒數 (15s / 30s / 60s)"
              className="riso-btn h-9 px-2.5 rounded-xl text-xs sm:text-sm font-black tabular-nums flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{timerDuration}s</span>
            </button>
            <button
              type="button"
              onClick={handleToggleTimer}
              title="開始／暫停倒數計時 (快捷鍵 T)"
              className={`riso-btn h-9 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-black tabular-nums flex items-center gap-1 whitespace-nowrap shrink-0 ${
                isUrgent
                  ? 'bg-[var(--timer-urgent)] text-white animate-urgent'
                  : timerRunning
                    ? 'riso-btn-secondary'
                    : ''
              }`}
            >
              {timerRunning ? (
                <Pause className="w-3.5 h-3.5" />
              ) : timerLeft === 0 ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>{timerLeft === 0 ? '重來' : `${timerLeft}s`}</span>
            </button>
          </div>

          {/* Scoreboard Toggle Button */}
          <button
            type="button"
            onClick={handleToggleScoreboard}
            aria-pressed={scoreboardOpen}
            title="開關現場計分板 (快捷鍵 S)"
            className={`riso-btn h-9 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              scoreboardOpen ? 'riso-btn-primary' : ''
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>計分板</span>
            {players.length > 0 && (
              <span className="tabular-nums opacity-90">({players.length})</span>
            )}
          </button>

          {/* Complete Guide & Links Page Button */}
          <button
            type="button"
            onClick={() => handleSetGuideOpen(true)}
            aria-pressed={guideOpen}
            title="開啟完整玩法說明與網頁預覽連結 (快捷鍵 ?)"
            className={`riso-btn h-9 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              guideOpen ? 'riso-btn-secondary' : ''
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>說明</span>
          </button>

          {/* Subtle Snow Toggle (always available with Christmas visual style) */}
          <button
            type="button"
            onClick={() => {
              setSnowEnabled((v) => !v);
              playSoftClickSound(soundEnabled);
            }}
            aria-pressed={snowEnabled}
            title="開關柔和飄雪背景"
            className={`riso-btn h-9 px-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1 whitespace-nowrap shrink-0 ${
              snowEnabled ? 'riso-btn-secondary' : ''
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span className="hidden md:inline">飄雪</span>
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playSoftClickSound(true);
            }}
            aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
            title={soundEnabled ? '音效已開啟（點擊靜音）' : '已靜音（點擊開啟音效）'}
            className="riso-btn w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 opacity-55" />
            )}
          </button>

          {/* Light Paper / Dark Projection Toggle */}
          <button
            type="button"
            onClick={() => {
              setDarkMode((v) => !v);
              playSoftClickSound(soundEnabled);
            }}
            aria-label={darkMode ? '切換淺色紙本模式' : '切換深色投影模式'}
            title={darkMode ? '切換淺色紙本模式' : '切換深色投影模式'}
            className="riso-btn w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? '退出全螢幕' : '全螢幕投影'}
            title="切換全螢幕投影 (快捷鍵 F)"
            className="riso-btn w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* =====================================================================
          DIFFICULTY LEVEL TABS (LV.1 ~ LV.5 + PURE RANDOM)
          ===================================================================== */}
      <nav
        aria-label="難度層級選擇"
        className="relative z-20 shrink-0 w-full px-3 sm:px-6 pb-1 flex items-center justify-center"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
          {LEVEL_KEYS.map((key) => {
            const active = level === key;
            const meta = LEVEL_LABELS[key];
            return (
              <button
                key={String(key)}
                type="button"
                onClick={() => handleSelectLevel(key)}
                aria-pressed={active}
                className={`riso-btn px-3 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  active ? 'riso-btn-primary' : ''
                }`}
              >
                <span>{meta.short}</span>
                {key !== 'random' && (
                  <span
                    className={`text-[11px] font-bold ${
                      active ? 'opacity-90' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {meta.detail}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* =====================================================================
          MAIN PRESENTATION STAGE (ZERO-SCROLL CENTERED 100dvh)
          ===================================================================== */}
      <main className="relative z-20 flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-8 py-1 flex flex-col items-center justify-center gap-3 sm:gap-4">
        {/* Clean Editorial Metadata Row / Random Length Selector */}
        <div className="w-full flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
          {isRandomMode ? (
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="text-sm sm:text-base font-bold text-[var(--ink-muted)]">
                抽取字數：
              </span>
              <div className="flex items-center gap-1.5">
                {RANDOM_LENGTHS.map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => handleSelectRandomLength(len)}
                    className={`riso-btn px-3 py-1 rounded-lg text-xs sm:text-sm font-black whitespace-nowrap shrink-0 ${
                      randomLength === len ? 'riso-btn-secondary' : ''
                    }`}
                  >
                    {len}字
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-sm sm:text-base font-bold text-[var(--ink-muted)]">
              <span className="font-black text-[var(--ink)] tabular-nums">
                第 {deckCursor + 1} / {currentQuestions.length} 題
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-black text-[var(--accent-primary)]">
                {currentQuestion?.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-black text-[var(--accent-secondary)] tabular-nums">
                答對 +{basePoints} 分（🎄聖誕相關 +{basePoints + 1}）
              </span>
            </div>
          )}
        </div>

        {/* GIANT BOPOMOFO CARDS STAGE */}
        <section
          aria-label="注音聲符題目卡片"
          className={`w-full flex items-center justify-center transition-all duration-300 ${
            revealed ? 'gap-2.5 sm:gap-4 py-0.5' : 'gap-3 sm:gap-5 md:gap-6 py-2'
          }`}
        >
          {activeInitials.map((sym, idx) => (
            <BopomofoCard
              key={`${idx}-${activeInitials.length}`}
              symbol={sym}
              index={idx}
              total={activeInitials.length}
              compact={revealed || (scoreboardOpen && activeInitials.length >= 5)}
              spinning={isSpinning}
              darkMode={darkMode}
              dealKey={`${dealCounter}-${themePack}-${level}`}
            />
          ))}
        </section>

        {/* COLLAPSIBLE HINT BANNER */}
        {!isRandomMode && hintVisible && currentQuestion && (
          <div className="animate-reveal w-full max-w-3xl px-5 py-2.5 rounded-2xl border-2 border-dashed border-[var(--border-ink)] bg-[var(--bg-elevated)] text-center">
            <span className="font-black text-[var(--accent-primary)] mr-1.5">
              💡 聯想提示：
            </span>
            <span className="font-bold text-base sm:text-lg text-[var(--ink)]">
              {currentQuestion.hint}
            </span>
          </div>
        )}

        {/* ANSWER REVEAL STAGE / VERBAL PLAY PROMPT */}
        <section
          aria-live="polite"
          className="w-full max-w-5xl flex flex-col items-center justify-center"
        >
          {isRandomMode ? (
            <div className="text-center px-6 py-3 rounded-2xl border-2 border-dashed border-[var(--border-ink)]/35 bg-[var(--bg-card)]/70">
              <p className="text-base sm:text-xl font-black text-[var(--ink)]">
                {isSpinning
                  ? '正在隨機抽出注音聲符…'
                  : `純隨機自由聯想！答對 +${basePoints} 分，🎄聖誕相關詞彙 +${basePoints + 1} 分`}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[var(--ink-muted)] mt-1">
                按 Space / Enter 或點擊下方「重抽一組聲符」啟動拉霸抽牌
              </p>
            </div>
          ) : revealed && currentQuestion ? (
            <div className="animate-reveal riso-panel w-full rounded-3xl px-4 sm:px-6 py-3.5 sm:py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <div className="flex items-baseline gap-2.5">
                  <h2 className="font-black text-base sm:text-xl text-[var(--accent-primary)]">
                    參考答案
                  </h2>
                  <span className="text-sm sm:text-base font-black tabular-nums text-[var(--ink-muted)]">
                    共 {currentQuestion.answers.length} 個
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[var(--ink-muted)]">
                  {isCelebrityBank
                    ? `藝人、樂團或符合聲符皆 +${basePoints} 分 · 🎄聖誕相關再 +1 分`
                    : level === 2
                      ? '三字詞合理詞彙、店家或人名皆 +3 分 · 🎄聖誕相關 +4 分'
                      : `符合聲符即 +${basePoints} 分 · 🎄答出聖誕相關詞彙額外 +1 分`}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-2.5">
                {currentQuestion.answers.map((word, idx) => (
                  <span
                    key={word}
                    style={{ animationDelay: `${idx * 24}ms` }}
                    className={`animate-reveal px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl border-2 border-[var(--border-ink)] font-black text-base sm:text-xl md:text-2xl tracking-wide shadow-[2px_2px_0px_var(--shadow-ink)] ${
                      idx === 0
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--ink)]'
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center px-6 py-2.5">
              <p className="text-base sm:text-lg font-black text-[var(--ink-muted)]">
                現場口頭搶答中 · 主持人按 Space 或點擊「揭曉參考答案」
              </p>
              <p className="hidden md:block text-xs font-bold text-[var(--ink-muted)]/80 mt-1">
                快捷鍵：← / → 換題 · Space 揭曉答案 · H 提示 · T 計時 · S 計分板 · ? 說明 · F 全螢幕
              </p>
            </div>
          )}
        </section>
      </main>

      {/* =====================================================================
          SLIM COUNTDOWN PROGRESS BAR
          ===================================================================== */}
      <div className="relative z-20 shrink-0 w-full px-4 sm:px-8 pb-1.5">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-elevated)] border-2 border-[var(--border-ink)] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ease-linear ${timerBarColor}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
          <span
            className={`w-24 text-right text-xs sm:text-sm font-black tabular-nums whitespace-nowrap ${
              isUrgent || isTimeUp
                ? 'text-[var(--timer-urgent)]'
                : 'text-[var(--ink-muted)]'
            }`}
          >
            {isTimeUp
              ? '⏰ 時間到！'
              : isUrgent
                ? `🔥 最後 ${timerLeft} 秒`
                : timerRunning
                  ? `倒數 ${timerLeft} 秒`
                  : `待機 ${timerDuration} 秒`}
          </span>
        </div>
      </div>

      {/* =====================================================================
          BOTTOM TABLET-OPTIMIZED LARGE TOUCH CONTROL DOCK
          ===================================================================== */}
      <footer className="relative z-20 shrink-0 w-full px-3 sm:px-6 pb-3.5 sm:pb-4 pt-1">
        <div className="max-w-5xl mx-auto flex items-center justify-center gap-2.5 sm:gap-4">
          {isRandomMode ? (
            <>
              <button
                type="button"
                data-role="reveal-primary"
                disabled={isSpinning}
                onClick={() => triggerRandomSpin(randomLength)}
                className="riso-btn riso-btn-primary min-h-[52px] sm:min-h-[58px] px-7 sm:px-10 rounded-2xl font-black text-base sm:text-xl flex items-center gap-2.5 whitespace-nowrap shrink-0"
              >
                <Dices className="w-5 h-5 sm:w-6 sm:h-6" />
                <span>{isSpinning ? '抽牌中…' : '重抽一組聲符'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleTimer}
                className="riso-btn min-h-[52px] sm:min-h-[58px] px-5 sm:px-7 rounded-2xl font-black text-base sm:text-lg flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                {timerRunning ? (
                  <>
                    <Pause className="w-5 h-5" />
                    <span>暫停計時</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    <span>開始 {timerDuration}s</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              {/* Previous Question */}
              <button
                type="button"
                onClick={handlePrev}
                className="riso-btn min-h-[52px] sm:min-h-[58px] px-4 sm:px-6 rounded-2xl font-black text-sm sm:text-lg flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                <span>上一題</span>
              </button>

              {/* Peek Hint */}
              <button
                type="button"
                onClick={handleToggleHint}
                aria-pressed={hintVisible}
                className={`riso-btn min-h-[52px] sm:min-h-[58px] px-4 sm:px-6 rounded-2xl font-black text-sm sm:text-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  hintVisible ? 'riso-btn-secondary' : ''
                }`}
              >
                <Lightbulb className="w-5 h-5" />
                <span>{hintVisible ? '隱藏提示' : '偷看提示'}</span>
              </button>

              {/* Reveal / Hide Reference Answers (Primary Focal CTA) */}
              <button
                type="button"
                data-role="reveal-primary"
                onClick={handleToggleReveal}
                className="riso-btn riso-btn-primary min-h-[52px] sm:min-h-[58px] px-6 sm:px-9 rounded-2xl font-black text-base sm:text-xl flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                {revealed ? (
                  <>
                    <EyeOff className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span>隱藏參考答案</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span>揭曉參考答案</span>
                  </>
                )}
              </button>

              {/* Next Question */}
              <button
                type="button"
                onClick={handleNext}
                className="riso-btn min-h-[52px] sm:min-h-[58px] px-4 sm:px-6 rounded-2xl font-black text-sm sm:text-lg flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>下一題</span>
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </>
          )}
        </div>
      </footer>
      </div>

      {/* RIGHT-SIDE SCOREBOARD PANEL (DOCKED ON LARGE SCREENS, DRAWER ON SMALL SCREENS) */}
      <ScoreboardPanel
        open={scoreboardOpen}
        players={players}
        basePoints={basePoints}
        onClose={() => {
          setScoreboardOpen(false);
          playSoftClickSound(soundEnabled);
        }}
        onAddPlayers={handleAddPlayers}
        onAdjustScore={handleAdjustScore}
        onRemovePlayer={handleRemovePlayer}
        onSortByScore={handleSortByScore}
        onResetScores={handleResetScores}
        onClearPlayers={handleClearPlayers}
        onOpenPodium={handleOpenPodium}
      />

      {/* BIG-SCREEN LEADERBOARD PODIUM MODAL */}
      <LeaderboardModal
        open={podiumOpen}
        players={players}
        onClose={() => {
          setPodiumOpen(false);
          playSoftClickSound(soundEnabled);
        }}
      />

      {/* COMPLETE GUIDE & LIVE PREVIEW LINKS PAGE */}
      <GuideModal
        open={guideOpen}
        isChristmas={true}
        onClose={() => handleSetGuideOpen(false)}
      />
    </div>
  );
}
