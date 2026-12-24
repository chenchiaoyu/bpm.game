import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Dices,
  Eye,
  EyeOff,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Trophy,
} from 'lucide-react';
import {
  ALL_PARTY_QUESTIONS,
  LEVEL_LABELS,
  PARTY_BANK,
  RANDOM_INITIALS_POOL,
  type LevelKey,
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

type TimerDuration = 30 | 45 | 60;

const TIMER_DURATIONS: readonly TimerDuration[] = [30, 45, 60];
const LEVEL_KEYS: readonly LevelKey[] = [1, 2, 3, 4, 'random'];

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

function getQuestionsForLevel(lv: LevelKey) {
  return lv === 'random' ? ALL_PARTY_QUESTIONS : PARTY_BANK[lv];
}

export default function App() {
  // Always-on festive Christmas dark projection, snowfall, and built-in Web Audio sound
  const darkMode = true;
  const soundEnabled = true;

  const [isFullscreen, setIsFullscreen] = useState(false);

  // Game navigation state (Lv.1–Lv.4 + unified all-level random mode)
  const [level, setLevel] = useState<LevelKey>(1);
  const [deckOrder, setDeckOrder] = useState<number[]>(() =>
    buildSequentialDeck(PARTY_BANK[1].length)
  );
  const [deckCursor, setDeckCursor] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [dealCounter, setDealCounter] = useState(0);

  // Random slot-machine roll animation played on EVERY question deal
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinPreviewInitials, setSpinPreviewInitials] = useState<string[]>(
    () => PARTY_BANK[1][0].initials
  );
  const spinTimerRef = useRef<number | null>(null);

  // Countdown timer state (30s / 45s / 60s)
  const [timerDuration, setTimerDuration] = useState<TimerDuration>(30);
  const [timerLeft, setTimerLeft] = useState<number>(30);
  const [timerRunning, setTimerRunning] = useState(false);

  // Scoreboard state (persisted in localStorage, up to 20 friends)
  const [players, setPlayers] = useState<Player[]>(() => loadSavedPlayers());
  const [scoreboardOpen, setScoreboardOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1200 : true
  );
  const [podiumOpen, setPodiumOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
    } catch {
      // Ignore storage quota errors
    }
  }, [players]);

  const isRandomMode = level === 'random';

  // Enforce Christmas dark projection theme on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.themePack = 'christmas';
    root.classList.add('dark');
  }, []);

  // Track fullscreen status changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Current question list & active question (works identically for Lv.1–4 AND Random!)
  const currentQuestions = useMemo(() => getQuestionsForLevel(level), [level]);

  const currentQuestion = useMemo(() => {
    if (currentQuestions.length === 0) return null;
    const safeIdx = deckOrder[deckCursor] ?? 0;
    return currentQuestions[safeIdx] ?? currentQuestions[0];
  }, [currentQuestions, deckOrder, deckCursor]);

  const activeInitials = isSpinning
    ? spinPreviewInitials
    : currentQuestion?.initials ?? [];

  // Score rule: 2 symbols = 2 pts, 3 = 3 pts, 4 = 4 pts, 5 = 5 pts (+1 for Christmas-related answer)
  const basePoints = Math.max(2, (currentQuestion?.initials.length ?? activeInitials.length) || 2);

  // Reset countdown timer to selected duration
  const resetTimer = useCallback(
    (duration: TimerDuration = timerDuration) => {
      setTimerRunning(false);
      setTimerLeft(duration);
    },
    [timerDuration]
  );

  // Play snappy random slot-machine roll animation before landing on the dealt question
  const startDealSpin = useCallback(
    (targetLen: number, withAudio: boolean = true) => {
      if (spinTimerRef.current !== null) {
        window.clearInterval(spinTimerRef.current);
        spinTimerRef.current = null;
      }

      setRevealed(false);
      setHintVisible(false);
      setIsSpinning(true);
      setSpinPreviewInitials(pickRandomInitials(targetLen));

      let tick = 0;
      const totalTicks = 8;
      spinTimerRef.current = window.setInterval(() => {
        tick += 1;
        setSpinPreviewInitials(pickRandomInitials(targetLen));
        if (withAudio) {
          playSlotTickSound(soundEnabled, tick);
        }

        if (tick >= totalTicks) {
          if (spinTimerRef.current !== null) {
            window.clearInterval(spinTimerRef.current);
            spinTimerRef.current = null;
          }
          setIsSpinning(false);
          setDealCounter((c) => c + 1);
          if (withAudio) {
            playSlotLandSound(soundEnabled);
          }
        }
      }, 52);
    },
    [soundEnabled]
  );

  // Play initial random roll animation once on mount so the very first question also rolls in
  useEffect(() => {
    startDealSpin(PARTY_BANK[1][0].initials.length, false);
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearInterval(spinTimerRef.current);
        spinTimerRef.current = null;
      }
    };
  }, [startDealSpin]);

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

  // Question navigation handlers (every new deal plays random slot-machine animation!)
  const handlePrev = useCallback(() => {
    if (currentQuestions.length === 0) return;
    const nextCursor =
      deckCursor > 0 ? deckCursor - 1 : Math.max(0, deckOrder.length - 1);
    const targetQuestion = currentQuestions[deckOrder[nextCursor] ?? 0];
    setDeckCursor(nextCursor);
    resetTimer(timerDuration);
    startDealSpin(targetQuestion?.initials.length ?? 2, true);
  }, [
    currentQuestions,
    deckCursor,
    deckOrder,
    resetTimer,
    timerDuration,
    startDealSpin,
  ]);

  const handleNext = useCallback(() => {
    if (currentQuestions.length === 0) return;

    let nextOrder = deckOrder;
    let nextCursor = 0;

    if (deckCursor + 1 < deckOrder.length) {
      nextCursor = deckCursor + 1;
    } else if (isRandomMode) {
      const lastShownIdx = deckOrder[deckCursor];
      nextOrder = buildShuffledDeck(currentQuestions.length, lastShownIdx);
      setDeckOrder(nextOrder);
      nextCursor = 0;
    } else {
      nextCursor = 0;
    }

    const targetQuestion = currentQuestions[nextOrder[nextCursor] ?? 0];
    setDeckCursor(nextCursor);
    resetTimer(timerDuration);
    startDealSpin(targetQuestion?.initials.length ?? 2, true);
  }, [
    currentQuestions,
    deckCursor,
    deckOrder,
    isRandomMode,
    resetTimer,
    timerDuration,
    startDealSpin,
  ]);

  const handleSelectLevel = useCallback(
    (nextLevel: LevelKey) => {
      if (nextLevel === level) {
        // Re-tapping Random spins a fresh random question immediately
        if (nextLevel === 'random') {
          handleNext();
        }
        return;
      }

      const list = getQuestionsForLevel(nextLevel);
      const nextDeck =
        nextLevel === 'random'
          ? buildShuffledDeck(list.length)
          : buildSequentialDeck(list.length);
      const firstQuestion = list[nextDeck[0] ?? 0];

      setLevel(nextLevel);
      setDeckOrder(nextDeck);
      setDeckCursor(0);
      resetTimer(timerDuration);
      startDealSpin(firstQuestion?.initials.length ?? 2, true);
    },
    [level, handleNext, resetTimer, timerDuration, startDealSpin]
  );

  const handleToggleReveal = useCallback(() => {
    if (isSpinning || !currentQuestion) return;
    setRevealed((prev) => {
      const next = !prev;
      if (next) {
        setTimerRunning(false);
        setHintVisible(false);
        playRevealSound(soundEnabled, true);
      } else {
        playSoftClickSound(soundEnabled);
      }
      return next;
    });
  }, [isSpinning, currentQuestion, soundEnabled]);

  const handleToggleHint = useCallback(() => {
    if (isSpinning || !currentQuestion) return;
    setHintVisible((prev) => {
      const next = !prev;
      if (next) {
        setRevealed(false);
        playHintSound(soundEnabled);
      } else {
        playSoftClickSound(soundEnabled);
      }
      return next;
    });
  }, [isSpinning, currentQuestion, soundEnabled]);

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

  // Global keyboard & presentation clicker shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && podiumOpen) {
        e.preventDefault();
        setPodiumOpen(false);
        return;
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

      if (podiumOpen) return;

      if (e.code === 'ArrowRight' || e.code === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft' || e.code === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.code === 'Space' || e.code === 'Enter') {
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

  const hintsList = currentQuestion?.hints?.length
    ? currentQuestion.hints
    : currentQuestion
      ? [currentQuestion.hint]
      : [];

  return (
    <div className="riso-paper relative flex h-dvh w-screen overflow-hidden">
      {/* =====================================================================
          CHRISTMAS SVG DECORATIONS & LAYERED SNOWFALL (ALWAYS ON, DARK MODE)
          ===================================================================== */}
      <ChristmasLightsString darkMode={darkMode} />
      <MistletoeCorner side="left" darkMode={darkMode} />
      {!scoreboardOpen && <MistletoeCorner side="right" darkMode={darkMode} />}
      <ChristmasTreeCorner darkMode={darkMode} />
      {!scoreboardOpen && <CandyCaneGiftsCorner darkMode={darkMode} />}
      <SnowCanvas enabled={true} darkMode={darkMode} />

      {/* LEFT / MAIN 16:9 PRESENTATION STAGE */}
      <div className="relative z-20 flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        {/* ===================================================================
            STREAMLINED SINGLE-ROW 16:9 HEADER BAR
            =================================================================== */}
        <header className="relative z-20 shrink-0 w-full px-4 sm:px-6 xl:px-8 pt-7 sm:pt-8 pb-2 flex flex-wrap items-center justify-between gap-2.5">
          {/* Zone 1: Compact Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center justify-center w-9 h-9 xl:w-11 xl:h-11 rounded-xl font-black text-base sm:text-lg xl:text-xl border-[2.5px] border-[var(--border-ink)] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] shadow-[2px_2px_0px_var(--shadow-ink)]">
              注
            </span>
            <h1 className="font-black text-base sm:text-lg xl:text-xl 2xl:text-2xl tracking-tight whitespace-nowrap">
              注音聲符聯想挑戰
            </h1>
          </div>

          {/* Zone 2: Clean Unified Level Track (Lv.1 ~ Lv.4 + 🎲 隨機) */}
          <nav
            aria-label="難度層級選擇"
            className="inline-flex items-center p-1 xl:p-1.5 rounded-2xl border-[2.5px] border-[var(--border-ink)] bg-[var(--bg-elevated)] shadow-[3px_3px_0px_var(--shadow-ink)]"
          >
            {LEVEL_KEYS.map((key) => {
              const active = level === key;
              const meta = LEVEL_LABELS[key];
              return (
                <button
                  key={String(key)}
                  type="button"
                  onClick={() => handleSelectLevel(key)}
                  aria-pressed={active}
                  title={`${meta.short} · ${meta.detail}`}
                  className={`px-3 sm:px-4 xl:px-5 py-1.5 xl:py-2 rounded-xl text-xs sm:text-sm xl:text-base 2xl:text-lg font-black whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] shadow-[1px_1px_0px_var(--shadow-ink)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {meta.short}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Minimal Host Controls (Timer 30/45/60s, Scoreboard, Fullscreen) */}
          <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
            {/* Unified Split Timer Control (Duration 30/45/60s + Start/Pause) */}
            <div className="inline-flex items-center rounded-xl border-[2.5px] border-[var(--border-ink)] bg-[var(--bg-card)] shadow-[3px_3px_0px_var(--shadow-ink)] overflow-hidden">
              <button
                type="button"
                onClick={handleCycleTimerDuration}
                title="點擊切換倒數秒數（30s / 45s / 60s）"
                className="h-9 xl:h-11 px-2.5 xl:px-3.5 text-xs sm:text-sm xl:text-base font-black tabular-nums flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer border-r-2 border-[var(--border-ink)]/30"
              >
                <Timer className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                <span>{timerDuration}s</span>
              </button>
              <button
                type="button"
                onClick={handleToggleTimer}
                title="開始／暫停倒數計時 (快捷鍵 T)"
                className={`h-9 xl:h-11 px-2.5 sm:px-3.5 xl:px-4 text-xs sm:text-sm xl:text-base font-black tabular-nums flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  isUrgent
                    ? 'bg-[var(--timer-urgent)] text-white animate-urgent'
                    : timerRunning
                      ? 'bg-[var(--accent-secondary)] text-[var(--accent-secondary-fg)]'
                      : 'text-[var(--ink)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                {timerRunning ? (
                  <Pause className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                ) : timerLeft === 0 ? (
                  <RotateCcw className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                ) : (
                  <Play className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                )}
                <span>{timerLeft === 0 ? '重來' : `${timerLeft}s`}</span>
              </button>
            </div>

            {/* Scoreboard Toggle */}
            <button
              type="button"
              onClick={handleToggleScoreboard}
              aria-pressed={scoreboardOpen}
              title="開關現場計分板 (快捷鍵 S)"
              className={`riso-btn h-9 xl:h-11 px-3 xl:px-4 rounded-xl text-xs sm:text-sm xl:text-base font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                scoreboardOpen ? 'riso-btn-primary' : ''
              }`}
            >
              <Trophy className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
              <span>計分</span>
              {players.length > 0 && (
                <span className="tabular-nums opacity-90">({players.length})</span>
              )}
            </button>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? '退出全螢幕' : '全螢幕投影'}
              title="切換 16:9 全螢幕投影 (快捷鍵 F)"
              className="riso-btn w-9 h-9 xl:w-11 xl:h-11 rounded-xl flex items-center justify-center shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 xl:w-5 xl:h-5" />
              ) : (
                <Maximize2 className="w-4 h-4 xl:w-5 xl:h-5" />
              )}
            </button>
          </div>
        </header>

        {/* ===================================================================
            MAIN 16:9 PRESENTATION STAGE (CONTAINER-SCALED TO FILL VIEWPORT)
            =================================================================== */}
        <main className="relative z-20 flex-1 min-h-0 w-full [container-type:size] px-4 sm:px-8 xl:px-12 py-1 flex flex-col items-center justify-center gap-[clamp(10px,2.2cqh,28px)]">
          {/* Single Minimal Round Status Line */}
          <div className="shrink-0 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm sm:text-base xl:text-xl 2xl:text-2xl font-bold text-[var(--ink-muted)]">
            {isSpinning ? (
              <span className="font-black text-[var(--accent-gold)] tracking-wide">
                🎲 隨機出題中…
              </span>
            ) : (
              <>
                <span className="font-black text-[var(--ink)] tabular-nums">
                  {isRandomMode
                    ? `隨機第 ${deckCursor + 1} / ${currentQuestions.length} 題`
                    : `第 ${deckCursor + 1} / ${currentQuestions.length} 題`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-black text-[var(--accent-secondary)] tabular-nums">
                  {basePoints}字 · 答對 +{basePoints} 分（🎄聖誕 +{basePoints + 1}）
                </span>
              </>
            )}
          </div>

          {/* GIANT FLUID BOPOMOFO CARDS STAGE */}
          <section
            aria-label="注音聲符題目卡片"
            className={`shrink-0 w-full flex items-center justify-center transition-all duration-300 ${
              revealed || hintVisible
                ? 'gap-[clamp(8px,1.5cqw,24px)] py-0.5'
                : 'gap-[clamp(10px,2.2cqw,40px)] py-1'
            }`}
          >
            {activeInitials.map((sym, idx) => (
              <BopomofoCard
                key={`${idx}-${activeInitials.length}`}
                symbol={sym}
                index={idx}
                total={activeInitials.length}
                compact={revealed || hintVisible}
                spinning={isSpinning}
                darkMode={darkMode}
                dealKey={`${dealCounter}-${level}`}
              />
            ))}
          </section>

          {/* ANSWER / MULTI-HINT REVEAL STAGE (SCALES CLEANLY FOR 16:9 FULLSCREEN) */}
          {(!isSpinning && (revealed || hintVisible) && currentQuestion) && (
            <section
              aria-live="polite"
              className="w-full max-w-[min(94cqw,1440px)] max-h-[54cqh] flex flex-col items-center justify-center"
            >
              {revealed ? (
                <div className="animate-reveal riso-panel w-full max-h-full overflow-y-auto rounded-3xl px-5 sm:px-7 xl:px-9 py-4 sm:py-5 xl:py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 xl:mb-4">
                    <div className="flex items-baseline gap-3">
                      <h2 className="font-black text-lg sm:text-xl xl:text-2xl 2xl:text-3xl text-[var(--accent-primary)]">
                        參考答案
                      </h2>
                      <span className="text-sm sm:text-base xl:text-lg font-black tabular-nums text-[var(--ink-muted)]">
                        共 {currentQuestion.answers.length} 個
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm xl:text-base font-bold text-[var(--ink-muted)]">
                      符合聲符即 +{basePoints} 分 · 🎄答出聖誕相關詞彙額外 +1 分
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3 xl:gap-3.5">
                    {currentQuestion.answers.map((word, idx) => (
                      <span
                        key={word}
                        style={{ animationDelay: `${idx * 24}ms` }}
                        className={`animate-reveal px-4 sm:px-5 xl:px-6 py-2 sm:py-2.5 xl:py-3 rounded-xl xl:rounded-2xl border-2 border-[var(--border-ink)] font-black text-lg sm:text-2xl xl:text-3xl 2xl:text-4xl tracking-wide shadow-[2px_2px_0px_var(--shadow-ink)] ${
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
                <div className="animate-reveal riso-panel w-full max-h-full overflow-y-auto rounded-3xl px-5 sm:px-7 xl:px-9 py-4 sm:py-5 bg-[var(--bg-elevated)]">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <div className="flex items-baseline gap-2.5">
                      <h2 className="font-black text-lg sm:text-xl xl:text-2xl text-[var(--accent-primary)]">
                        💡 聯想提示
                      </h2>
                      <span className="text-xs sm:text-sm xl:text-base font-black tabular-nums text-[var(--ink-muted)]">
                        共 {hintsList.length} 個線索
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm xl:text-base font-bold text-[var(--ink-muted)]">
                      依線索聯想對應注音的繁體中文詞彙
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 xl:gap-3">
                    {hintsList.map((clue, idx) => {
                      const isLastOdd =
                        hintsList.length % 2 === 1 && idx === hintsList.length - 1;
                      return (
                        <div
                          key={`${currentQuestion.id}-hint-${idx}`}
                          style={{ animationDelay: `${idx * 35}ms` }}
                          className={`animate-reveal flex items-start gap-3 px-3.5 sm:px-4 xl:px-5 py-2.5 xl:py-3 rounded-xl xl:rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-card)] shadow-[2px_2px_0px_var(--shadow-ink)] ${
                            isLastOdd ? 'sm:col-span-2' : ''
                          }`}
                        >
                          <span className="inline-flex items-center justify-center w-6 h-6 xl:w-7 xl:h-7 rounded-lg bg-[var(--accent-secondary)] text-[var(--accent-secondary-fg)] font-black text-xs xl:text-sm tabular-nums shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="font-bold text-sm sm:text-base xl:text-xl 2xl:text-2xl text-[var(--ink)] leading-snug">
                            {clue}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>

        {/* ===================================================================
            SLIM COUNTDOWN PROGRESS BAR
            =================================================================== */}
        <div className="relative z-20 shrink-0 w-full px-4 sm:px-8 xl:px-12 pb-2">
          <div className="max-w-[1440px] mx-auto flex items-center gap-3">
            <div className="flex-1 h-2.5 xl:h-3 rounded-full bg-[var(--bg-elevated)] border-2 border-[var(--border-ink)] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ease-linear ${timerBarColor}`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
            <span
              className={`w-28 xl:w-32 text-right text-xs sm:text-sm xl:text-base font-black tabular-nums whitespace-nowrap ${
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
                    : `${timerDuration} 秒`}
            </span>
          </div>
        </div>

        {/* ===================================================================
            UNIFIED BOTTOM TOUCH CONTROL DOCK (LARGE 16:9 PROPORTIONS)
            =================================================================== */}
        <footer className="relative z-20 shrink-0 w-full px-4 sm:px-8 pb-4 sm:pb-5 xl:pb-6 pt-1">
          <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-3 sm:gap-4 xl:gap-5">
            {/* Previous Question */}
            <button
              type="button"
              onClick={handlePrev}
              className="riso-btn min-h-[52px] sm:min-h-[58px] xl:min-h-[66px] px-4 sm:px-6 xl:px-8 rounded-2xl font-black text-sm sm:text-lg xl:text-xl 2xl:text-2xl flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 xl:w-7 xl:h-7" />
              <span>上一題</span>
            </button>

            {/* Peek Hint (enabled in BOTH Lv.1–4 AND Random!) */}
            <button
              type="button"
              disabled={isSpinning}
              onClick={handleToggleHint}
              aria-pressed={hintVisible}
              className={`riso-btn min-h-[52px] sm:min-h-[58px] xl:min-h-[66px] px-4 sm:px-6 xl:px-8 rounded-2xl font-black text-sm sm:text-lg xl:text-xl 2xl:text-2xl flex items-center gap-2 whitespace-nowrap shrink-0 ${
                hintVisible ? 'riso-btn-secondary' : ''
              }`}
            >
              <Lightbulb className="w-5 h-5 xl:w-6 xl:h-6" />
              <span>{hintVisible ? '隱藏提示' : '偷看提示'}</span>
            </button>

            {/* Reveal / Hide Reference Answers (Primary Focal CTA) */}
            <button
              type="button"
              data-role="reveal-primary"
              disabled={isSpinning}
              onClick={handleToggleReveal}
              className="riso-btn riso-btn-primary min-h-[52px] sm:min-h-[58px] xl:min-h-[66px] px-6 sm:px-10 xl:px-12 rounded-2xl font-black text-base sm:text-xl xl:text-2xl 2xl:text-3xl flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              {revealed ? (
                <>
                  <EyeOff className="w-5 h-5 sm:w-6 sm:h-6 xl:w-7 xl:h-7" />
                  <span>隱藏答案</span>
                </>
              ) : (
                <>
                  <Eye className="w-5 h-5 sm:w-6 sm:h-6 xl:w-7 xl:h-7" />
                  <span>揭曉答案</span>
                </>
              )}
            </button>

            {/* Next Question / Draw Next Random Question */}
            <button
              type="button"
              onClick={handleNext}
              className="riso-btn min-h-[52px] sm:min-h-[58px] xl:min-h-[66px] px-4 sm:px-6 xl:px-8 rounded-2xl font-black text-sm sm:text-lg xl:text-xl 2xl:text-2xl flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {isRandomMode ? (
                <>
                  <Dices className="w-5 h-5 sm:w-6 sm:h-6 xl:w-7 xl:h-7" />
                  <span>抽下一題</span>
                </>
              ) : (
                <>
                  <span>下一題</span>
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 xl:w-7 xl:h-7" />
                </>
              )}
            </button>
          </div>
        </footer>
      </div>

      {/* RIGHT-SIDE SCOREBOARD PANEL */}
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
    </div>
  );
}
