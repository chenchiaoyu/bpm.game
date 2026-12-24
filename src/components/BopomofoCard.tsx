import React from 'react';
import { SantaHatBadge } from './ChristmasDecorations';
import type { ThemePack } from '../data/wordBanks';

interface BopomofoCardProps {
  symbol: string;
  index: number;
  total: number;
  compact: boolean;
  spinning: boolean;
  themePack: ThemePack;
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
  themePack,
  darkMode,
  dealKey,
}) => {
  const isChristmas = themePack === 'christmas';

  // Top stripe class alternates cleanly by card index
  const stripeClass = isChristmas
    ? index % 2 === 0
      ? 'stripe-candy'
      : 'stripe-pine-gold'
    : index % 2 === 0
      ? 'stripe-classic-blue'
      : 'stripe-classic-ochre';

  // Responsive card dimensions optimized for 2~6 cards on tablets, laptops, and 16:9 TVs
  const sizeClass = compact
    ? total <= 3
      ? 'w-24 h-28 sm:w-32 sm:h-36 md:w-36 md:h-40'
      : total === 4
        ? 'w-20 h-26 sm:w-28 sm:h-32 md:w-32 md:h-36'
        : total === 5
          ? 'w-17 h-24 sm:w-24 sm:h-30 md:w-28 md:h-34'
          : 'w-14 h-22 sm:w-20 sm:h-28 md:w-24 md:h-32'
    : total <= 2
      ? 'w-40 h-52 sm:w-52 sm:h-68 md:w-60 md:h-76 lg:w-64 lg:h-80'
      : total === 3
        ? 'w-32 h-44 sm:w-44 sm:h-60 md:w-52 md:h-68 lg:w-56 lg:h-72'
        : total === 4
          ? 'w-26 h-38 sm:w-36 sm:h-52 md:w-44 md:h-56 lg:w-48 lg:h-64'
          : total === 5
            ? 'w-22 h-34 sm:w-30 sm:h-44 md:w-36 md:h-52 lg:w-42 lg:h-58'
            : 'w-18 h-30 sm:w-26 sm:h-40 md:w-32 md:h-48 lg:w-36 lg:h-54';

  const glyphSizeClass = compact
    ? total <= 3
      ? 'text-5xl sm:text-6xl md:text-7xl'
      : total === 4
        ? 'text-4xl sm:text-5xl md:text-6xl'
        : total === 5
          ? 'text-3xl sm:text-5xl md:text-6xl'
          : 'text-3xl sm:text-4xl md:text-5xl'
    : total <= 2
      ? 'text-8xl sm:text-[7.5rem] md:text-[8.75rem] lg:text-[9.5rem]'
      : total === 3
        ? 'text-7xl sm:text-8xl md:text-[7.5rem] lg:text-[8.5rem]'
        : total === 4
          ? 'text-6xl sm:text-7xl md:text-8xl lg:text-[7.5rem]'
          : total === 5
            ? 'text-5xl sm:text-6xl md:text-7xl lg:text-8xl'
            : 'text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem]';

  // Alternate accent glyph ink on subtle editorial cards while preserving high WCAG contrast
  const glyphColor =
    isChristmas
      ? index % 2 === 0
        ? 'text-[var(--accent-primary)]'
        : 'text-[var(--accent-secondary)]'
      : index % 2 === 0
        ? 'text-[var(--ink)]'
        : 'text-[var(--accent-primary)]';

  return (
    <div
      key={`${dealKey}-${index}`}
      style={{ animationDelay: spinning ? '0ms' : `${index * 45}ms` }}
      className={`relative shrink-0 transition-all duration-300 ease-out ${
        spinning ? 'animate-slot-spin' : 'animate-card-deal'
      }`}
    >
      {/* Cute Santa hat perched on top-left corner of first card in Christmas mode */}
      {isChristmas && index === 0 && (
        <SantaHatBadge darkMode={darkMode} compact={compact} />
      )}

      <div
        className={`riso-card relative flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl ${sizeClass}`}
      >
        {/* Top Diagonal Stripe Band */}
        <div
          className={`shrink-0 w-full border-b-[2.5px] border-[var(--border-ink)] ${stripeClass} ${
            compact ? 'h-3 sm:h-3.5' : 'h-4 sm:h-5'
          }`}
        />

        {/* Card Body with Center Bopomofo Glyph */}
        <div className="flex-1 flex flex-col items-center justify-center relative px-1">
          {/* Subtle corner editorial index */}
          <span
            className={`absolute top-1.5 right-2.5 font-black tabular-nums text-[var(--ink-muted)] opacity-65 ${
              compact ? 'text-[10px]' : 'text-xs sm:text-sm'
            }`}
          >
            {index + 1}
          </span>

          <span
            className={`font-black leading-none tracking-tight select-none transition-all duration-200 ${glyphSizeClass} ${glyphColor}`}
          >
            {symbol}
          </span>
        </div>
      </div>
    </div>
  );
};
