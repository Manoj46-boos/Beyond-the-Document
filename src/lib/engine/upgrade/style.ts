/**
 * upgrade/style.ts — THE ONE STYLE SYSTEM (U-04). Palette + type scale +
 * 12-column grid + safe margins + staging lanes (minFigureMargin = the clip
 * law) + motion tokens + the one-bright-mass checker. theme.ts re-exports
 * PALETTE from here; scenes read LAYOUT instead of W-scalars.
 */

export const C = {
  bgTop: '#0E1420', bgBottom: '#1C2536', bgSoft: '#243044',
  ink: '#EFE8D8', inkSoft: '#C3C9D4', inkFaint: '#8B95A8',
  card: '#1A2334', cardBorder: '#3D495E', shadow: '#070B12',
  grid: '#39445A', track: '#2B3549', sage: '#5E7266',
  gold: '#C9A25E', goldDeep: '#96763B', goldInk: '#DCBB78', goldDisplay: '#E4C47E',
  up: '#4E9C7F', upVivid: '#6FCBA4', down: '#B23C35', downVivid: '#D06A5C',
  inkDeep: '#F8F4E9', white: '#F6F3EA',
  stewardVest: '#C9A25E', stewardScarf: '#C0524A',
} as const;

export const T = {
  display: { size: 96, weight: 800, font: 'Playfair Display, serif' },
  h1: { size: 64, weight: 700, font: 'Playfair Display, serif' },
  h2: { size: 52, weight: 700, font: 'Playfair Display, serif' },
  stat: { size: 76, weight: 800, font: 'Playfair Display, serif' },
  body: { size: 40, weight: 500, font: 'Inter, sans-serif' },
  label: { size: 34, weight: 600, font: 'Inter, sans-serif' },
  kicker: { size: 34, weight: 700, font: 'Inter, sans-serif', tracking: 0.06 },
  caption: { size: 42, weight: 600, font: 'Inter, sans-serif' },
} as const;

export const TYPE_FLOOR = 40;
export const LABEL_FLOOR = 34;

export const LAYOUT = {
  W: 1920, H: 1080,
  marginX: 110, marginTop: 96, marginBottom: 108,
  captionZoneTop: 800,
  titleY: 150, sourceY: 1012, captionY: 952,
  cols: 12, gutter: 24,
  contentTop: 210, contentBottom: 790,
  staging: {
    laneLeftX: 0.215, laneRightX: 0.775,
    readingColX: [0.42, 0.44, 0.055],
    groundY: 0.665,
    minFigureMargin: 90,   // THE CLIP LAW — figure bbox stays >= 90px off the edges
  },
} as const;

/** 12-column grid: returns [x, w] for columns [c, c+span). */
export function gridCol(c: number, span: number): { x: number; w: number } {
  const inner = LAYOUT.W - LAYOUT.marginX * 2;
  const colW = (inner - LAYOUT.gutter * (LAYOUT.cols - 1)) / LAYOUT.cols;
  const x = LAYOUT.marginX + c * (colW + LAYOUT.gutter);
  return { x, w: span * colW + (span - 1) * LAYOUT.gutter };
}

export const MOTION = {
  cut: { punchMs: 200, punch: 0.05 },
  enter: { durMs: 520, staggerMs: 90 },
  exit: { durMs: 420 },
  settle: { riseMs: 66, decayMs: 160 },
  spring: { stiffness: 170, damping: 21 },
  hold: { maxStillMs: 2400 },
  eventBudget: { minGapMs: 1800, per10sMin: 2 },
  easings: {
    in: (t: number) => t * t,
    out: (t: number) => t * (2 - t),
    inOut: (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    spring: (from: number, to: number, tMs: number) => {
      const { stiffness, damping } = MOTION.spring;
      const w0 = Math.sqrt(stiffness), zeta = damping / (2 * w0), t = tMs / 1000;
      if (zeta < 1) {
        const wd = w0 * Math.sqrt(1 - zeta * zeta), dec = Math.exp(-zeta * w0 * t);
        return to + (from - to) * dec * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
      }
      return to + (from - to) * (1 + w0 * t) * Math.exp(-w0 * t);
    },
  },
} as const;

/** The one-bright-mass law as a checker: exactly ONE mass must dominate. */
export function valueMass(masses: { name: string; luma: number }[]): string | null {
  const sorted = [...masses].sort((a, b) => b.luma - a.luma);
  if (sorted.length < 2) return sorted[0]?.name ?? null;
  const [first, second] = sorted;
  return first.luma - second.luma >= 12 ? first.name : null;
}

/**
 * clampFigureX (F-08, the clip law enforced): clamp a staging x so the
 * figure's envelope stays inside [minFigureMargin, W - minFigureMargin].
 */
export function clampFigureX(x: number, envelopeHalfW: number, W = LAYOUT.W): number {
  const m = LAYOUT.staging.minFigureMargin;
  return Math.max(m + envelopeHalfW, Math.min(W - m - envelopeHalfW, x));
}
