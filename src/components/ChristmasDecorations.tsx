import React from 'react';

interface DecorProps {
  darkMode: boolean;
}

/**
 * 1. Top Edge Twinkling Christmas Lights String
 */
export const ChristmasLightsString: React.FC<DecorProps> = ({ darkMode }) => {
  const strokeInk = darkMode ? '#EBDDC2' : '#1C2320';
  const bulbs = [
    { x: 75, y: 15, color: '#D93B2B', phase: 'a' },
    { x: 185, y: 22, color: '#F0B83D', phase: 'b' },
    { x: 295, y: 16, color: '#2B8559', phase: 'a' },
    { x: 405, y: 22, color: '#FFF2C6', phase: 'b' },
    { x: 515, y: 15, color: '#D93B2B', phase: 'a' },
    { x: 625, y: 21, color: '#F0B83D', phase: 'b' },
    { x: 735, y: 15, color: '#2B8559', phase: 'a' },
    { x: 845, y: 22, color: '#D93B2B', phase: 'b' },
    { x: 955, y: 16, color: '#FFF2C6', phase: 'a' },
    { x: 1065, y: 22, color: '#F0B83D', phase: 'b' },
    { x: 1175, y: 15, color: '#2B8559', phase: 'a' },
    { x: 1285, y: 21, color: '#D93B2B', phase: 'b' },
    { x: 1385, y: 15, color: '#F0B83D', phase: 'a' },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-10 h-9 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 42"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        {/* Draped hand-drawn wire */}
        <path
          d="M 0,6 Q 180,26 360,12 T 720,12 T 1080,14 T 1440,6"
          fill="none"
          stroke={strokeInk}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {bulbs.map((b, i) => (
          <g key={i} transform={`translate(${b.x}, ${b.y})`}>
            {/* Socket */}
            <rect
              x="-3.5"
              y="-4"
              width="7"
              height="6"
              rx="1.5"
              fill={strokeInk}
            />
            {/* Glowing bulb */}
            <path
              d="M -5,2 C -6.5,8 -3.5,14 0,15 C 3.5,14 6.5,8 5,2 Z"
              fill={b.color}
              stroke={strokeInk}
              strokeWidth="1.8"
              style={{ color: b.color }}
              className={b.phase === 'a' ? 'bulb-twinkle-a' : 'bulb-twinkle-b'}
            />
            {/* Highlight dot */}
            <circle cx="-1.5" cy="6.5" r="1.3" fill="#FFFDF8" opacity="0.85" />
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * 2. Top-Left & Top-Right Hand-Drawn Mistletoe & Holly Berries
 */
export const MistletoeCorner: React.FC<{ side: 'left' | 'right'; darkMode: boolean }> = ({
  side,
  darkMode,
}) => {
  const ink = darkMode ? '#EBDDC2' : '#1C2320';
  const pine = darkMode ? '#2E8C5F' : '#1E5D40';
  const pineLight = darkMode ? '#43AE7A' : '#2E7D57';
  const berry = darkMode ? '#EE5949' : '#C83B2B';
  const gold = darkMode ? '#F2BD4B' : '#D4941E';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-7 z-10 w-24 sm:w-28 md:w-32 opacity-90 select-none ${
        side === 'left' ? 'left-0' : 'right-0 -scale-x-100'
      }`}
    >
      <svg viewBox="0 0 130 105" className="w-full h-auto overflow-visible">
        {/* Left holly leaf */}
        <path
          d="M 18,18 C 30,6 54,10 66,24 C 54,28 52,36 58,44 C 42,40 34,46 28,54 C 22,40 12,32 18,18 Z"
          fill={pine}
          stroke={ink}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M 24,24 Q 40,28 52,34" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />

        {/* Lower mistletoe sprig */}
        <path
          d="M 14,26 C 6,46 14,72 32,84 C 36,68 44,64 52,64 C 40,52 38,40 34,28 Z"
          fill={pineLight}
          stroke={ink}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M 22,34 Q 24,54 30,72" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />

        {/* Small accent leaf */}
        <path
          d="M 48,14 C 66,4 88,8 96,20 C 80,26 68,26 52,22 Z"
          fill={pineLight}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Golden ribbon bow */}
        <path
          d="M 18,22 C 6,14 2,26 14,28 M 24,24 C 14,34 6,36 16,38"
          fill="none"
          stroke={gold}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Cluster of 3 crimson berries */}
        <circle cx="34" cy="30" r="7" fill={berry} stroke={ink} strokeWidth="2.4" />
        <circle cx="46" cy="26" r="6.5" fill={berry} stroke={ink} strokeWidth="2.4" />
        <circle cx="40" cy="40" r="6.5" fill={berry} stroke={ink} strokeWidth="2.4" />
        {/* Risograph specular dots */}
        <circle cx="32" cy="28" r="1.8" fill="#FFFDF8" />
        <circle cx="44" cy="24" r="1.7" fill="#FFFDF8" />
        <circle cx="38" cy="38" r="1.7" fill="#FFFDF8" />
      </svg>
    </div>
  );
};

/**
 * 3. Bottom-Left Hand-Drawn Christmas Tree & Gift Boxes
 */
export const ChristmasTreeCorner: React.FC<DecorProps> = ({ darkMode }) => {
  const ink = darkMode ? '#EBDDC2' : '#1C2320';
  const pine = darkMode ? '#298359' : '#1E5D40';
  const pineDark = darkMode ? '#1F6947' : '#164730';
  const red = darkMode ? '#E65545' : '#C83B2B';
  const gold = darkMode ? '#F2BD4B' : '#D4941E';
  const cream = darkMode ? '#F5EFE2' : '#FFFDF8';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-16 left-2 sm:left-4 z-0 w-24 sm:w-32 md:w-40 opacity-85 hidden md:block select-none"
    >
      <svg viewBox="0 0 175 185" className="w-full h-auto overflow-visible">
        {/* Trunk */}
        <rect x="64" y="138" width="18" height="28" rx="3" fill="#8C5A34" stroke={ink} strokeWidth="2.8" />

        {/* Tree Tier 3 (Bottom) */}
        <path
          d="M 73,74 L 22,142 Q 73,150 124,142 Z"
          fill={pineDark}
          stroke={ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Tree Tier 2 (Middle) */}
        <path
          d="M 73,46 L 32,106 Q 73,113 114,106 Z"
          fill={pine}
          stroke={ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Tree Tier 1 (Top) */}
        <path
          d="M 73,20 L 44,68 Q 73,74 102,68 Z"
          fill={pine}
          stroke={ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Garland swags */}
        <path
          d="M 52,58 Q 73,68 94,58 M 40,96 Q 73,108 106,96 M 32,130 Q 73,144 114,130"
          fill="none"
          stroke={gold}
          strokeWidth="2.6"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />

        {/* Star topper */}
        <polygon
          points="73,4 77,14 88,14 79,21 82,31 73,25 64,31 67,21 58,14 69,14"
          fill={gold}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Ornaments */}
        <circle cx="62" cy="54" r="5" fill={red} stroke={ink} strokeWidth="2" />
        <circle cx="84" cy="84" r="5.5" fill={gold} stroke={ink} strokeWidth="2" />
        <circle cx="54" cy="118" r="5.5" fill={red} stroke={ink} strokeWidth="2" />
        <circle cx="92" cy="122" r="5" fill={cream} stroke={ink} strokeWidth="2" />

        {/* Gift Box 1 (Red with Gold ribbon) */}
        <g transform="translate(96, 134)">
          <rect x="0" y="8" width="46" height="34" rx="4" fill={red} stroke={ink} strokeWidth="2.8" />
          <rect x="-3" y="4" width="52" height="10" rx="3" fill={red} stroke={ink} strokeWidth="2.8" />
          <rect x="19" y="4" width="8" height="38" fill={gold} stroke={ink} strokeWidth="2.2" />
          <path
            d="M 23,4 C 15,-6 8,0 16,4 M 23,4 C 31,-6 38,0 30,4"
            fill="none"
            stroke={gold}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>

        {/* Gift Box 2 (Small Cream with Pine ribbon) */}
        <g transform="translate(18, 145)">
          <rect x="0" y="4" width="32" height="26" rx="3" fill={cream} stroke={ink} strokeWidth="2.6" />
          <rect x="13" y="4" width="6" height="26" fill={pine} stroke={ink} strokeWidth="2" />
          <rect x="0" y="14" width="32" height="6" fill={pine} stroke={ink} strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};

/**
 * 4. Bottom-Right Hand-Drawn Gift Boxes & Candy Cane
 */
export const CandyCaneGiftsCorner: React.FC<DecorProps> = ({ darkMode }) => {
  const ink = darkMode ? '#EBDDC2' : '#1C2320';
  const pine = darkMode ? '#298359' : '#1E5D40';
  const red = darkMode ? '#E65545' : '#C83B2B';
  const gold = darkMode ? '#F2BD4B' : '#D4941E';
  const cream = darkMode ? '#F5EFE2' : '#FFFDF8';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-16 right-2 sm:right-4 z-0 w-24 sm:w-32 md:w-40 opacity-85 hidden md:block select-none"
    >
      <svg viewBox="0 0 175 165" className="w-full h-auto overflow-visible">
        {/* Candy Cane (Tilted) */}
        <g transform="translate(96, 12) rotate(14)">
          <path
            d="M 18,124 L 18,32 C 18,10 52,10 52,32 C 52,42 40,42 40,32 C 40,22 30,22 30,32 L 30,124 Z"
            fill={cream}
            stroke={ink}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Red stripes on candy cane */}
          <path d="M 18,46 L 30,38 M 18,64 L 30,56 M 18,82 L 30,74 M 18,100 L 30,92 M 18,116 L 30,108" stroke={red} strokeWidth="6" strokeLinecap="butt" />
          <path d="M 28,16 L 36,24 M 44,18 L 48,28" stroke={red} strokeWidth="5.5" strokeLinecap="round" />
          {/* Re-stroke outline for crisp Risograph ink */}
          <path
            d="M 18,124 L 18,32 C 18,10 52,10 52,32 C 52,42 40,42 40,32 C 40,22 30,22 30,32 L 30,124 Z"
            fill="none"
            stroke={ink}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>

        {/* Big Green Gift Box */}
        <g transform="translate(24, 96)">
          <rect x="0" y="10" width="66" height="48" rx="5" fill={pine} stroke={ink} strokeWidth="3" />
          <rect x="-4" y="4" width="74" height="12" rx="3" fill={pine} stroke={ink} strokeWidth="3" />
          <rect x="28" y="4" width="10" height="54" fill={red} stroke={ink} strokeWidth="2.4" />
          <path
            d="M 33,4 C 21,-10 10,-2 22,4 M 33,4 C 45,-10 56,-2 44,4"
            fill={red}
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </g>

        {/* Small Gold Gift Box stacked slightly in front */}
        <g transform="translate(80, 118)">
          <rect x="0" y="6" width="44" height="32" rx="4" fill={gold} stroke={ink} strokeWidth="2.8" />
          <rect x="18" y="6" width="8" height="32" fill={cream} stroke={ink} strokeWidth="2.2" />
          <rect x="0" y="18" width="44" height="7" fill={cream} stroke={ink} strokeWidth="2.2" />
          <path
            d="M 22,6 C 14,-3 9,1 16,6 M 22,6 C 30,-3 35,1 28,6"
            fill="none"
            stroke={red}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * 5. Cute Tilted Santa Hat perched on the top-left corner of the first Bopomofo card
 */
export const SantaHatBadge: React.FC<{ darkMode: boolean; compact?: boolean }> = ({
  darkMode,
  compact = false,
}) => {
  const ink = darkMode ? '#EBDDC2' : '#1C2320';
  const red = darkMode ? '#E65545' : '#C83B2B';
  const cream = '#FFFDF8';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 select-none transition-all duration-200 -rotate-16 ${
        compact
          ? '-top-[14%] -left-[10%] w-[34%] min-w-[44px] max-w-[78px]'
          : '-top-[11%] -left-[10%] w-[34%] min-w-[60px] max-w-[140px]'
      }`}
    >
      <svg viewBox="0 0 110 90" className="w-full h-auto overflow-visible drop-shadow-[2px_2px_0px_rgba(28,35,32,0.45)]">
        {/* Hat body */}
        <path
          d="M 22,58 C 28,22 60,8 92,30 C 78,34 74,44 76,58 Z"
          fill={red}
          stroke={ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Subtle fold line */}
        <path
          d="M 50,24 Q 62,28 70,38"
          fill="none"
          stroke={ink}
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.6"
        />
        {/* Fluffy pom-pom */}
        <circle cx="94" cy="34" r="10.5" fill={cream} stroke={ink} strokeWidth="3.2" />
        {/* Fluffy white brim */}
        <rect
          x="12"
          y="53"
          width="74"
          height="19"
          rx="9.5"
          fill={cream}
          stroke={ink}
          strokeWidth="3.5"
        />
      </svg>
    </div>
  );
};
