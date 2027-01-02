import type { ReactNode } from 'react';

/**
 * The pieces every picture is drawn from. A picture is a 960 × 540 drawing on a soft,
 * flowing wash: frosted cards joined by curved wires. The accent colour comes from the picture's
 * tone, so pieces draw with `currentColor` and never name a colour of their own.
 */

/** Label colour on the light cards. */
export const INK = '#0E1838';
/** Supporting text on the light cards. */
export const SOFT = '#4C5B86';
/** Wires, dots and highlights. Set by the frame from the picture's tone. */
export const ACCENT = 'currentColor';

export const tones = {
  blue: { wash: ['#E6EDFF', '#AEC4FF', '#7093FF'], accent: '#2F62F5' },
  sky: { wash: ['#E2F5FF', '#A8DAFF', '#62A9F2'], accent: '#2F62F5' },
  violet: { wash: ['#EEEBFF', '#C3BBFF', '#8E88F5'], accent: '#2F62F5' },
  mint: { wash: ['#E3F8F2', '#A9E6D6', '#5CC2AE'], accent: '#0B7F6E' },
  rose: { wash: ['#FDECF3', '#F8C3D8', '#E58BB0'], accent: '#B3326F' },
  amber: { wash: ['#FFF4DC', '#FFDFA3', '#F2B457'], accent: '#1B2340' },
  coral: { wash: ['#FFEEE8', '#FFCBB8', '#F39A80'], accent: '#C9432A' },
} as const;

export type Tone = keyof typeof tones;

export type CoverPicture = {
  tone: Tone;
  /** One sentence saying what the picture shows, read out in place of the drawing. */
  about: string;
  Picture: () => ReactNode;
};

type Box = { x: number; y: number; w: number; h: number };

/** A frosted card: a solid face inside a wider, fainter edge. */
export function Glass({ x, y, w, h, children }: Box & { children?: ReactNode }) {
  const radius = Math.min(20, h / 2);
  return (
    <g>
      <rect
        x={x - 8}
        y={y - 8}
        width={w + 16}
        height={h + 16}
        rx={radius + 8}
        fill="rgb(255 255 255 / 30%)"
      />
      <rect x={x} y={y} width={w} height={h} rx={radius} fill="rgb(255 255 255 / 90%)" />
      {children}
    </g>
  );
}

/** A card with one centred word. */
export function Chip({ label, ...box }: Box & { label: string }) {
  return (
    <Glass {...box}>
      <text
        x={box.x + box.w / 2}
        y={box.y + box.h / 2 + 6}
        textAnchor="middle"
        fontSize="20"
        fontWeight="600"
        fill={INK}
      >
        {label}
      </text>
    </Glass>
  );
}

/** A curved connector with a dot at each end. It leaves sideways, or downwards if `down`. */
export function Wire({
  from,
  to,
  down = false,
}: {
  from: [number, number];
  to: [number, number];
  down?: boolean;
}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const middle = down ? (y1 + y2) / 2 : (x1 + x2) / 2;
  const curve = down
    ? `M${x1} ${y1}C${x1} ${middle} ${x2} ${middle} ${x2} ${y2}`
    : `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`;

  return (
    <g>
      <path d={curve} fill="none" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" />
      <circle cx={x1} cy={y1} r="6" fill={ACCENT} stroke="#fff" strokeWidth="3" />
      <circle cx={x2} cy={y2} r="6" fill={ACCENT} stroke="#fff" strokeWidth="3" />
    </g>
  );
}

export function Title({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize="27" fontWeight="600" letterSpacing="-0.5" fill={INK}>
      {children}
    </text>
  );
}

export function Note({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize="18" fill={SOFT}>
      {children}
    </text>
  );
}
