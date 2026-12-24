import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Award,
  Minus,
  RotateCcw,
  Trash2,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react';

export interface Player {
  id: string;
  name: string;
  score: number;
}

export const MAX_PLAYERS = 20;

interface ScoreboardPanelProps {
  open: boolean;
  players: Player[];
  basePoints: number;
  onClose: () => void;
  onAddPlayers: (rawInput: string) => void;
  onAdjustScore: (id: string, delta: number) => void;
  onRemovePlayer: (id: string) => void;
  onSortByScore: () => void;
  onResetScores: () => void;
  onClearPlayers: () => void;
  onOpenPodium: () => void;
}

function getRankMap(players: Player[]): Map<string, number> {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const map = new Map<string, number>();
  let currentRank = 1;
  ranked.forEach((p, idx) => {
    if (idx > 0 && p.score < ranked[idx - 1].score) {
      currentRank = idx + 1;
    }
    map.set(p.id, p.score > 0 ? currentRank : 0);
  });
  return map;
}

function rankBadge(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return '';
}

/**
 * Risograph Scoreboard Panel designed for live host scoring (up to 20 friends).
 * Docks cleanly on the right side on desktop/landscape tablets, and overlays smoothly on narrow screens.
 */
export const ScoreboardPanel: React.FC<ScoreboardPanelProps> = ({
  open,
  players,
  basePoints,
  onClose,
  onAddPlayers,
  onAdjustScore,
  onRemovePlayer,
  onSortByScore,
  onResetScores,
  onClearPlayers,
  onOpenPodium,
}) => {
  const xmasBonusPoints = basePoints + 1;
  const [nameInput, setNameInput] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const [poppedId, setPoppedId] = useState<string | null>(null);

  const rankMap = useMemo(() => getRankMap(players), [players]);
  const isFull = players.length >= MAX_PLAYERS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || isFull) return;
    onAddPlayers(nameInput);
    setNameInput('');
    setConfirmAction(null);
  };

  const handleScoreTap = (id: string, delta: number) => {
    onAdjustScore(id, delta);
    setPoppedId(id);
    window.setTimeout(() => {
      setPoppedId((curr) => (curr === id ? null : curr));
    }, 220);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop only on smaller screens where panel overlays */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-30 bg-black/40 lg:hidden"
      />

      <aside
        aria-label="現場派對計分板"
        className="fixed top-0 right-0 bottom-0 z-40 w-[min(90vw,348px)] lg:static lg:z-20 lg:w-[316px] xl:w-[348px] lg:h-full shrink-0 flex flex-col bg-[var(--bg-card)] border-l-[3px] border-[var(--border-ink)] shadow-[-6px_0px_0px_var(--shadow-ink)] lg:shadow-none"
      >
        {/* Scoreboard Header */}
        <div className="shrink-0 px-4 pt-4 pb-3 border-b-2 border-[var(--border-ink)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
            <h2 className="font-black text-base sm:text-lg tracking-tight whitespace-nowrap">
              計分板
            </h2>
            <span className="text-xs font-black tabular-nums text-[var(--ink-muted)] whitespace-nowrap">
              {players.length} / {MAX_PLAYERS} 位
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {players.length > 0 && (
              <button
                type="button"
                onClick={onOpenPodium}
                title="開啟大螢幕排行榜頒獎台"
                className="riso-btn riso-btn-primary h-8 px-2.5 rounded-lg text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Award className="w-3.5 h-3.5" />
                <span>排行</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="收合計分板"
              title="收合計分板 (快捷鍵 S)"
              className="riso-btn w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Round Scoring Rule Banner */}
        <div className="shrink-0 px-3.5 py-2 border-b-2 border-[var(--border-ink)]/20 bg-[var(--bg-paper)] flex items-center justify-between gap-2 text-xs font-black">
          <span className="text-[var(--ink)] tabular-nums">
            本題 {basePoints} 字：答對{' '}
            <span className="text-[var(--accent-primary)]">+{basePoints} 分</span>
          </span>
          <span className="text-[var(--accent-secondary)] tabular-nums whitespace-nowrap">
            🎄 聖誕詞 +{xmasBonusPoints} 分
          </span>
        </div>

        {/* Add Friends Form */}
        <form
          onSubmit={handleSubmit}
          className="shrink-0 px-3.5 py-3 border-b-2 border-[var(--border-ink)]/20 bg-[var(--bg-card)]"
        >
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              disabled={isFull}
              placeholder={
                isFull
                  ? '已達 20 位上限'
                  : '輸入朋友名字（可用、或空格批次加）'
              }
              aria-label="新增朋友名字"
              className="flex-1 min-w-0 h-10 px-3 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)] text-[var(--ink)] text-sm font-bold placeholder:text-[var(--ink-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isFull || !nameInput.trim()}
              className="riso-btn riso-btn-secondary h-10 px-3 rounded-xl text-sm font-black flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>新增</span>
            </button>
          </div>
          {!isFull && (
            <p className="text-[11px] font-bold text-[var(--ink-muted)] mt-1.5 leading-snug">
              例：輸入「小明、小美、阿傑」可一次加入多位朋友
            </p>
          )}
        </form>

        {/* Quick Toolbar (Sort / Edit Mode) */}
        {players.length > 0 && (
          <div className="shrink-0 px-3.5 py-2 border-b border-[var(--border-ink)]/15 flex items-center justify-between gap-2 bg-[var(--bg-paper)]/50">
            <button
              type="button"
              onClick={onSortByScore}
              className="riso-btn h-7 px-2.5 rounded-lg text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0"
              title="將名單依目前分數由高到低排序"
            >
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>依分數排序</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditMode((v) => !v);
                setConfirmAction(null);
              }}
              className={`riso-btn h-7 px-2.5 rounded-lg text-xs font-black whitespace-nowrap shrink-0 ${
                editMode ? 'riso-btn-active' : ''
              }`}
            >
              {editMode ? '完成管理' : '管理名單'}
            </button>
          </div>
        )}

        {/* Players List (Scrollable cleanly inside the panel, main stage remains 100dvh zero-scroll) */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2.5 space-y-2">
          {players.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 text-[var(--ink-muted)]">
              <Trophy className="w-10 h-10 mb-2.5 opacity-45" />
              <p className="font-black text-base text-[var(--ink)]">
                尚未加入參賽朋友
              </p>
              <p className="text-xs font-bold mt-1 leading-relaxed">
                在上方輸入名字即可建立計分名單（最多 20 位）。依題目字數給 {basePoints} 分，答出聖誕相關詞彙直接點「🎄+{xmasBonusPoints}」額外加 1 分！
              </p>
              <button
                type="button"
                onClick={() => onAddPlayers('小明、小美、阿傑、怡君、冠宇')}
                className="riso-btn riso-btn-secondary mt-4 h-9 px-4 rounded-xl text-xs font-black whitespace-nowrap"
              >
                ✨ 載入示範名單（5 位）
              </button>
            </div>
          ) : (
            players.map((player, index) => {
              const rank = rankMap.get(player.id) ?? 0;
              const medal = rankBadge(rank);
              const isLeader = rank === 1 && player.score > 0;
              const isPopped = poppedId === player.id;

              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 border-[var(--border-ink)] transition-colors ${
                    isLeader
                      ? 'bg-[var(--bg-elevated)] shadow-[3px_3px_0px_var(--shadow-ink)]'
                      : 'bg-[var(--bg-paper)]'
                  }`}
                >
                  {/* Name & Rank */}
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="w-6 text-center font-black text-sm tabular-nums shrink-0 text-[var(--ink-muted)]">
                      {medal || `${index + 1}`}
                    </span>
                    <span
                      title={player.name}
                      className="font-black text-sm sm:text-base truncate text-[var(--ink)]"
                    >
                      {player.name}
                    </span>
                  </div>

                  {/* Scoring Controls or Delete in Edit Mode */}
                  {editMode ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-black text-base tabular-nums text-[var(--ink-muted)]">
                        {player.score} 分
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemovePlayer(player.id)}
                        aria-label={`移除 ${player.name}`}
                        className="riso-btn h-8 px-2.5 rounded-lg text-xs font-black text-[var(--timer-urgent)] flex items-center gap-1 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>移除</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleScoreTap(player.id, -1)}
                        disabled={player.score <= 0}
                        aria-label={`${player.name} 扣 1 分`}
                        title="扣 1 分（誤按修正）"
                        className="riso-btn w-7 h-8 rounded-lg flex items-center justify-center shrink-0"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>

                      <span
                        className={`w-8 text-center font-black text-lg tabular-nums transition-transform duration-150 ${
                          isPopped ? 'scale-125 text-[var(--accent-primary)]' : 'text-[var(--ink)]'
                        }`}
                      >
                        {player.score}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleScoreTap(player.id, basePoints)}
                        aria-label={`${player.name} 一般答對加 ${basePoints} 分`}
                        title={`一般答對（${basePoints} 字題）：+${basePoints} 分`}
                        className="riso-btn riso-btn-primary h-8 px-2 rounded-lg font-black text-xs tabular-nums whitespace-nowrap shrink-0"
                      >
                        +{basePoints}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleScoreTap(player.id, xmasBonusPoints)}
                        aria-label={`${player.name} 聖誕相關答案加 ${xmasBonusPoints} 分`}
                        title={`答出聖誕節相關詞彙：${basePoints} 分 + 聖誕加碼 1 分 = +${xmasBonusPoints} 分`}
                        className="riso-btn riso-btn-secondary h-8 px-2 rounded-lg font-black text-xs tabular-nums whitespace-nowrap shrink-0"
                      >
                        🎄+{xmasBonusPoints}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Management Actions (Two-step inline confirmation — no window.confirm) */}
        {players.length > 0 && (
          <div className="shrink-0 px-3.5 py-2.5 border-t-2 border-[var(--border-ink)] bg-[var(--bg-elevated)] flex items-center justify-between gap-2">
            {confirmAction ? (
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[var(--timer-urgent)]">
                  {confirmAction === 'reset' ? '確定將所有人分數歸零？' : '確定清空所有名單？'}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="riso-btn h-8 px-2.5 rounded-lg text-xs font-black"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'reset') {
                        onResetScores();
                      } else {
                        onClearPlayers();
                        setEditMode(false);
                      }
                      setConfirmAction(null);
                    }}
                    className="riso-btn riso-btn-primary h-8 px-3 rounded-lg text-xs font-black"
                  >
                    確定
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setConfirmAction('reset')}
                  className="riso-btn h-8 px-3 rounded-lg text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>分數歸零</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction('clear')}
                  className="riso-btn h-8 px-3 rounded-lg text-xs font-black flex items-center gap-1 text-[var(--timer-urgent)] whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清空名單</span>
                </button>
              </>
            )}
          </div>
        )}
      </aside>
    </>
  );
};

interface LeaderboardModalProps {
  open: boolean;
  players: Player[];
  onClose: () => void;
}

/**
 * Big-Screen Presentation Leaderboard Podium Modal (displays up to 20 friends cleanly on TV/projector)
 */
export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  open,
  players,
  onClose,
}) => {
  const sorted = useMemo(() => {
    const list = [...players].sort((a, b) => b.score - a.score);
    let currentRank = 1;
    return list.map((p, idx) => {
      if (idx > 0 && p.score < list[idx - 1].score) {
        currentRank = idx + 1;
      }
      return { ...p, rank: currentRank };
    });
  }, [players]);

  if (!open) return null;

  const topThree = sorted.slice(0, 3);
  const restPlayers = sorted.slice(3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="大螢幕即時排行榜"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-reveal riso-panel relative w-full max-w-4xl max-h-[88dvh] rounded-3xl flex flex-col overflow-hidden"
      >
        {/* Top festive stripe */}
        <div className="h-4 w-full border-b-2 border-[var(--border-ink)] shrink-0 stripe-candy" />

        {/* Header */}
        <div className="shrink-0 px-6 py-4 flex items-center justify-between gap-3 border-b-2 border-[var(--border-ink)]/20">
          <div className="flex items-center gap-3">
            <Trophy className="w-7 h-7 text-[var(--accent-gold)]" />
            <div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                🎄 聖誕派對即時排行榜
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[var(--ink-muted)]">
                共 {players.length} 位參賽朋友
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉排行榜"
            className="riso-btn w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-5">
          {/* Top 3 Podium Cards */}
          {topThree.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {topThree.map((p) => {
                const isFirst = p.rank === 1 && p.score > 0;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border-[3px] border-[var(--border-ink)] p-4 text-center shadow-[4px_4px_0px_var(--shadow-ink)] ${
                      isFirst
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-fg)]'
                        : 'bg-[var(--bg-elevated)] text-[var(--ink)]'
                    }`}
                  >
                    <div className="text-3xl sm:text-4xl mb-1">
                      {p.score > 0 ? rankBadge(p.rank) || `#${p.rank}` : `#${p.rank}`}
                    </div>
                    <div className="font-black text-xl sm:text-2xl truncate">
                      {p.name}
                    </div>
                    <div
                      className={`font-black text-3xl sm:text-4xl tabular-nums mt-1 ${
                        isFirst ? '' : 'text-[var(--accent-primary)]'
                      }`}
                    >
                      {p.score}
                      <span className="text-sm font-bold ml-1 opacity-80">分</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Remaining Ranks (Clean Multi-Column Grid for up to 20 Players) */}
          {restPlayers.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {restPlayers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-black tabular-nums text-[var(--ink-muted)] shrink-0">
                      #{p.rank}
                    </span>
                    <span className="font-black text-sm sm:text-base truncate">
                      {p.name}
                    </span>
                  </div>
                  <span className="font-black text-base sm:text-lg tabular-nums text-[var(--accent-primary)] shrink-0">
                    {p.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
