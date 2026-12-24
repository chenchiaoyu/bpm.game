import React from 'react';
import { SantaHatBadge } from './ChristmasDecorations';

interface BopomofoCardProps {
  symbol: string;
  index: number;
  total: number;
  compact: boolean;
  spinning: boolean;
  darkMode: boolean;
  dealKey: string;
}

/**
 * Giant Risograph-styled Bopomofo Initial Card.
 * Automatically scales gracefully based on card count (2-6) and compact mode (when answers are revealed)
 * so the 100dvh presentation stage never overflows.
 */
export const BopomofoCard: React.FC<BopomofoCardProps> = ({
  symbol,
  index,
  total,
  compact,
  spinning,
  darkMode,
  dealKey,
}) => {
  // Always preserve Christmas festive stripes & Santa hat aesthetic across all question banks
  const stripeClass = index % 2 === 0 ? 'stripe-candy' : 'stripe-pine-gold';

  // Fluid container-proportional dimensions (scales seamlessly with <main> container on 16:9 TVs & Fullscreen)
  const sizeClass = compact
    ? total <= 3
      ? 'w-[min(22cqw,30cqh)] h-[min(26cqw,36cqh)] min-w-[88px] min-h-[104px]'
      : total === 4
        ? 'w-[min(18.5cqw,28cqh)] h-[min(22cqw,34cqh)] min-w-[76px] min-h-[96px]'
        : 'w-[min(15.5cqw,26cqh)] h-[min(19cqw,32cqh)] min-w-[64px] min-h-[88px]'
    : total <= 2
      ? 'w-[min(37cqw,62cqh)] h-[min(46cqw,76cqh)] min-w-[148px] min-h-[188px]'
      : total === 3
        ? 'w-[min(27.5cqw,60cqh)] h-[min(34cqw,74cqh)] min-w-[116px] min-h-[156px]'
        : total === 4
          ? 'w-[min(21cqw,56cqh)] h-[min(26cqw,70cqh)] min-w-[92px] min-h-[132px]'
          : 'w-[min(16.4cqw,52cqh)] h-[min(20.5cqw,66cqh)] min-w-[74px] min-h-[112px]';

  // Alternate Christmas red and pine green ink while preserving high WCAG contrast
  const glyphColor =
    index % 2 === 0
      ? 'text-[var(--accent-primary)]'
      : 'text-[var(--accent-secondary)]';

  return (
    <div
      key={`${dealKey}-${index}`}
      style={{ animationDelay: spinning ? '0ms' : `${index * 45}ms` }}
      className={`relative shrink-0 transition-all duration-300 ease-out ${sizeClass} ${
        spinning ? 'animate-slot-spin' : 'animate-card-deal'
      }`}
    >
      {/* Cute Santa hat perched on top-left corner of first card */}
      {index === 0 && (
        <SantaHatBadge darkMode={darkMode} compact={compact} />
      )}

      <div className="riso-card relative flex flex-col w-full h-full overflow-hidden rounded-2xl sm:rounded-3xl xl:rounded-[2rem]">
        {/* Top Diagonal Stripe Band (scales softly with card height) */}
        <div
          className={`shrink-0 w-full border-b-[2.5px] xl:border-b-[3px] border-[var(--border-ink)] ${stripeClass} ${
            compact ? 'h-[9%] min-h-[10px]' : 'h-[8%] min-h-[14px]'
          }`}
        />

        {/* Card Body with Container-Scaled Giant Bopomofo Glyph */}
        <div className="flex-1 w-full [container-type:size] flex flex-col items-center justify-center relative px-1">
          {/* Subtle corner editorial index */}
          <span
            className={`absolute top-[4%] right-[7%] font-black tabular-nums text-[var(--ink-muted)] opacity-65 ${
              compact ? 'text-[10px] xl:text-xs' : 'text-xs sm:text-sm xl:text-lg'
            }`}
          >
            {index + 1}
          </span>

          <span
            className={`font-black leading-none tracking-tight select-none transition-all duration-200 text-[length:min(68cqw,68cqh)] ${glyphColor}`}
          >
            {symbol}
          </span>
        </div>
      </div>
    </div>
  );
};
