import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Dices,
  ExternalLink,
  Gamepad2,
  Keyboard,
  Link2,
  Play,
  Sparkles,
  Timer,
  Trophy,
  X,
} from 'lucide-react';

interface GuideModalProps {
  open: boolean;
  isChristmas: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: '← / →', alt: 'PageUp / PageDown', desc: '上一題 ／ 下一題（支援簡報筆）' },
  { keys: 'Space / Enter', alt: '', desc: '揭曉或隱藏參考答案（純隨機模式為拉霸抽牌）' },
  { keys: 'H', alt: '', desc: '偷看或隱藏聯想提示' },
  { keys: 'T', alt: '', desc: '開始或暫停倒數計時器' },
  { keys: 'S', alt: '', desc: '展開或收合 20 人派對計分板' },
  { keys: 'F', alt: '', desc: '切換大螢幕全螢幕投影模式' },
  { keys: '?', alt: 'Esc 關閉', desc: '開啟或關閉本完整說明頁' },
] as const;

export const GuideModal: React.FC<GuideModalProps> = ({
  open,
  isChristmas,
  onClose,
}) => {
  const [copiedTarget, setCopiedTarget] = useState<'game' | 'guide' | null>(null);

  const { gameUrl, guideUrl } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { gameUrl: '', guideUrl: '' };
    }
    const base = `${window.location.origin}${window.location.pathname}`;
    return {
      gameUrl: base,
      guideUrl: `${base}#guide`,
    };
  }, [open]);

  const handleCopy = async (url: string, target: 'game' | 'guide') => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((curr) => (curr === target ? null : curr));
      }, 2000);
    } catch {
      // Fallback copy via temporary input for restricted iframe contexts
      try {
        const el = document.createElement('textarea');
        el.value = url;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopiedTarget(target);
        window.setTimeout(() => {
          setCopiedTarget((curr) => (curr === target ? null : curr));
        }, 2000);
      } catch {
        // Ignore if clipboard blocked
      }
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="完整玩法與使用說明頁"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-reveal riso-panel relative w-full max-w-4xl max-h-[90dvh] rounded-3xl flex flex-col overflow-hidden"
      >
        {/* Top Festive / Editorial Stripe */}
        <div
          className={`h-4 w-full border-b-2 border-[var(--border-ink)] shrink-0 ${
            isChristmas ? 'stripe-candy' : 'stripe-classic-blue'
          }`}
        />

        {/* Header */}
        <div className="shrink-0 px-5 sm:px-7 py-4 border-b-2 border-[var(--border-ink)]/20 bg-[var(--bg-elevated)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] shrink-0">
              <BookOpen className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight truncate">
                注音聲符聯想挑戰 — 完整使用說明頁
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[var(--ink-muted)] truncate">
                大螢幕聖誕派對簡報版 · 平板主持與多人搶答操作手冊
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉說明頁"
            className="riso-btn w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-7 py-5 space-y-6">
          {/* 1. LIVE WEB PREVIEW & DIRECT LAUNCH LINKS */}
          <section className="rounded-2xl border-[2.5px] border-[var(--border-ink)] bg-[var(--bg-elevated)] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-[var(--accent-primary)]" />
                <h3 className="text-base sm:text-lg font-black">
                  網頁預覽與直接使用連結
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="riso-btn riso-btn-primary h-10 px-4 rounded-xl text-sm font-black flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4" />
                <span>立即開始預覽與遊玩</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Main Game Link */}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--bg-card)]">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[var(--ink-muted)]">
                    遊戲主畫面連結（直接開啟投影使用）
                  </div>
                  <a
                    href={gameUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-black text-[var(--accent-primary)] hover:underline truncate mt-0.5"
                  >
                    {gameUrl}
                  </a>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(gameUrl, 'game')}
                    className="riso-btn h-8 px-3 rounded-lg text-xs font-black flex items-center gap-1 whitespace-nowrap"
                  >
                    {copiedTarget === 'game' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                        <span>已複製</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>複製連結</span>
                      </>
                    )}
                  </button>
                  <a
                    href={gameUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="riso-btn h-8 px-2.5 rounded-lg text-xs font-black flex items-center gap-1 whitespace-nowrap"
                    title="在新分頁開啟遊戲"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>開啟</span>
                  </a>
                </div>
              </div>

              {/* Direct Guide Page Link */}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)]/50 bg-[var(--bg-paper)]">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[var(--ink-muted)]">
                    本說明頁直達連結（可提前傳給派對朋友看規則）
                  </div>
                  <a
                    href={guideUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-bold text-[var(--ink)] hover:underline truncate mt-0.5"
                  >
                    {guideUrl}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(guideUrl, 'guide')}
                  className="riso-btn h-8 px-3 rounded-lg text-xs font-black flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  {copiedTarget === 'guide' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
                      <span>已複製</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>複製說明頁</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* 2. CORE GAMEPLAY & SCORING RULES */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-[var(--accent-primary)]" />
              <h3 className="text-lg font-black">一、核心玩法與難度計分規則</h3>
            </div>
            <p className="text-sm sm:text-base font-bold leading-relaxed text-[var(--ink)]">
              大螢幕上會顯示一組繁體中文「注音聲符」卡片（2～6 張），現場觀眾依序聯想出每個字開頭注音皆符合的繁體中文詞彙或藝名。字數越多越難想，因此依注音符號數量給分，答出聖誕相關詞彙再額外加碼！
            </p>

            {/* Clear Scoring Formula Card */}
            <div className="p-4 rounded-2xl border-[2.5px] border-[var(--border-ink)] bg-[var(--bg-elevated)] space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                {[
                  { chars: '2 個注音', pts: '2 分' },
                  { chars: '3 個注音', pts: '3 分' },
                  { chars: '4 個注音', pts: '4 分' },
                  { chars: '5 個注音', pts: '5 分' },
                  { chars: '6 個注音', pts: '6 分' },
                ].map((tier) => (
                  <div
                    key={tier.chars}
                    className="px-2.5 py-2 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--bg-card)]"
                  >
                    <div className="text-xs font-bold text-[var(--ink-muted)]">
                      {tier.chars}
                    </div>
                    <div className="text-lg font-black text-[var(--accent-primary)] tabular-nums">
                      +{tier.pts}
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-3.5 py-2 rounded-xl border-2 border-[var(--border-ink)] bg-[var(--accent-secondary)] text-[var(--accent-secondary-fg)] text-sm font-black text-center">
                🎄 聖誕彩蛋加分：只要答題者說出與「聖誕節」相關的詞彙，該題分數再額外 +1 分！
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)]">
                <div className="text-xs font-black text-[var(--accent-primary)] mb-1">
                  範例 1 · 2字題（基本 +2 分，聖誕詞 +3 分）
                </div>
                <div className="text-lg font-black tracking-widest mb-1">
                  「ㄕ」「ㄉ」
                </div>
                <p className="text-sm font-bold text-[var(--ink-muted)]">
                  答「商店、書店」得 2 分；答「聖誕」與聖誕節相關直接得 3 分！
                </p>
              </div>
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)]">
                <div className="text-xs font-black text-[var(--accent-secondary)] mb-1">
                  範例 2 · 台灣藝人題（3字題基本 +3 分）
                </div>
                <div className="text-lg font-black tracking-widest mb-1">
                  「ㄓ」「ㄐ」「ㄌ」
                </div>
                <p className="text-sm font-bold text-[var(--ink-muted)]">
                  可答：周杰倫、張鈞甯、鍾佳伶… 藝人本名、藝名、樂團皆算分！
                </p>
              </div>
            </div>
          </section>

          {/* 3. THEME BANKS & LEVELS */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Dices className="w-5 h-5 text-[var(--accent-secondary)]" />
              <h3 className="text-lg font-black">二、兩大精選題庫（共 300 題）與純隨機拉霸</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm font-bold">
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)] space-y-1">
                <div className="font-black text-base text-[var(--accent-primary)]">
                  🎄 聖誕經典綜合（200 題）
                </div>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  將「聖誕祝福」與「經典生活日常」合併交錯出題，Lv.1～Lv.5 每層級多達 40 題！答出聖誕相關詞彙即可觸發額外 +1 分。
                </p>
              </div>
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)] space-y-1">
                <div className="font-black text-base text-[var(--accent-secondary)]">
                  🎤 台灣藝人題庫（100 題）
                </div>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  涵蓋台灣歌手、影星、主持人、獨立樂團、經典台綜與金曲歌詞，Lv.1～Lv.5 每層級各 20 題，3 字題更是明星本名大對決！
                </p>
              </div>
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)] space-y-1">
                <div className="font-black text-base text-[var(--accent-gold)]">
                  🎲 純隨機抽牌模式
                </div>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  可自由切換 2～6 字並啟動拉霸抽牌動畫，計分板會自動依抽取字數同步調整按鈕分數（+2～+6 與聖誕加分）。
                </p>
              </div>
            </div>
          </section>

          {/* 4. 20-PLAYER SCOREBOARD GUIDE */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[var(--accent-gold)]" />
              <h3 className="text-lg font-black">三、派對計分板（支援最多 20 位朋友）</h3>
            </div>
            <div className="p-4 rounded-2xl border-2 border-[var(--border-ink)] bg-[var(--bg-paper)] space-y-2 text-sm font-bold leading-relaxed text-[var(--ink)]">
              <p>
                · <span className="font-black">快速建立名單</span>：點擊右上角「🏆 計分板」（或按 <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-ink)] text-xs font-black">S</kbd>），輸入單一名字或用「、」／空格一次批次新增多位朋友（例如：<span className="text-[var(--accent-primary)]">小明、小美、阿傑、小華</span>），最多支援 20 位。
              </p>
              <p>
                · <span className="font-black">智慧一鍵計分</span>：計分板會自動對應目前題目字數顯示按鈕——一般答對按 <span className="text-[var(--accent-primary)]">+2～+6</span>，答出聖誕節相關詞彙直接按 <span className="text-[var(--accent-secondary)]">🎄+3～+7</span>（自動多加 1 分！按錯可按 <span className="font-black">-1</span> 修正），名單與分數皆自動保存於瀏覽器。
              </p>
              <p>
                · <span className="font-black">大螢幕頒獎台</span>：隨時點擊計分板上方的「排行」按鈕，即可彈出前三名 🥇🥈🥉 頒獎台與全場名次總覽，炒熱派對氣氛！
              </p>
            </div>
          </section>

          {/* 5. HOST TOOLS & PROJECTION TIPS */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Timer className="w-5 h-5 text-[var(--accent-primary)]" />
              <h3 className="text-lg font-black">四、主持人輔助工具與投影建議</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-bold text-[var(--ink-muted)]">
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)]/40 bg-[var(--bg-paper)] space-y-1.5">
                <div className="font-black text-[var(--ink)] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[var(--accent-gold)]" />
                  <span>計時、音效與出題模式</span>
                </div>
                <p>
                  上方可切換 <span className="text-[var(--ink)]">15s / 30s / 60s</span> 倒數（最後 5 秒自動變色警示音）、切換「順序／隨機不重複出題」，並提供飄雪開關與靜音控制。
                </p>
              </div>
              <div className="p-3.5 rounded-2xl border-2 border-[var(--border-ink)]/40 bg-[var(--bg-paper)] space-y-1.5">
                <div className="font-black text-[var(--ink)] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[var(--accent-secondary)]" />
                  <span>平板與電視投影設定</span>
                </div>
                <p>
                  建議平板橫向連接電視或 AirPlay 投影，點擊右上角「⛶ 全螢幕」；現場關燈氣氛時可切換「🌙 深色投影模式」（暖調墨綠護眼高對比）。
                </p>
              </div>
            </div>
          </section>

          {/* 6. KEYBOARD & CLICKER SHORTCUTS */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-[var(--accent-secondary)]" />
              <h3 className="text-lg font-black">五、鍵盤與簡報筆快捷鍵</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SHORTCUTS.map((item) => (
                <div
                  key={item.keys}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border-2 border-[var(--border-ink)]/40 bg-[var(--bg-paper)]"
                >
                  <div className="flex items-center gap-1.5 shrink-0">
                    <kbd className="px-2 py-0.5 rounded-lg border-2 border-[var(--border-ink)] bg-[var(--bg-card)] text-xs sm:text-sm font-black shadow-[1px_1px_0px_var(--shadow-ink)]">
                      {item.keys}
                    </kbd>
                    {item.alt && (
                      <span className="text-[11px] font-bold text-[var(--ink-muted)]">
                        {item.alt}
                      </span>
                    )}
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-right text-[var(--ink)]">
                    {item.desc}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer CTA */}
        <div className="shrink-0 px-5 sm:px-7 py-3.5 border-t-2 border-[var(--border-ink)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-bold text-[var(--ink-muted)]">
            隨時按鍵盤 <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-ink)] text-xs font-black">?</kbd> 或點擊頂部「📖 說明」即可重新檢視本頁
          </span>
          <button
            type="button"
            onClick={onClose}
            className="riso-btn riso-btn-primary h-10 px-6 rounded-xl text-sm sm:text-base font-black whitespace-nowrap shrink-0"
          >
            回到遊戲畫面
          </button>
        </div>
      </div>
    </div>
  );
};
