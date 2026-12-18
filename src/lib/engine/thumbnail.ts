/**
 * Thumbnail generator — "THE PRIVATE-OFFICE POSTER" for Beyond the Document.
 *
 * Poster logic (one hero, one punch, one badge, one emotion — carried over
 * from the previous film's audit-hardened generator, re-skinned for AURUM):
 *  - ONE hero: the giant "53%" numeral (Playfair 900, champagne) — the
 *    packaging spec's own number, on the deep navy field.
 *  - ONE 2-3 word punchline in ivory/gold serif, fit-checked inside the
 *    8% crop margin.
 *  - ONE plated badge (the source line — "BNY · 501 UHNW FAMILIES").
 *  - Emotion at feed size: the Steward reacting (shock / point), head 1.7×.
 *  - The marble grain + the gold light pool keep the field from reading as
 *    a flat dark plate.
 *
 * Four variants for YouTube Test & Compare.
 */

import { PALETTE, FONT_UI, FONT_DISPLAY, rgba, roundRect, setFont } from './theme';
import { POSES } from './stickman';
import { drawStickmanV2 } from './stickman-v2';

export interface ThumbVariant {
  /** punchline lines (rendered top-to-bottom, left-aligned) */
  punch: string[];
  /** per-line color override: 'gold' | 'ivory' | 'down' */
  tone?: Array<'gold' | 'ivory' | 'down'>;
  /** plated number badge */
  badge: { big: string; label: string };
  /** the steward's reaction */
  pose?: 'shock' | 'pointR' | 'wry' | 'think';
}

// ── the fit guard (the invariant: measured width ≤ plate − 8% crop margin) ───
const THUMB_CROP_MARGIN = 0.08;
export function fitCheck(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  startSize: number,
  minSize: number,
  plateW: number,
  family?: string
): number {
  const limit = plateW * (1 - THUMB_CROP_MARGIN);
  let size = startSize;
  setFont(ctx, size, 700, family);
  const widest = (): number => Math.max(...lines.map((l) => ctx.measureText(l).width));
  while (size > minSize && widest() > limit) {
    size -= 2;
    setFont(ctx, size, 700, family);
  }
  return size;
}

export const THUMB_VARIANTS: ThumbVariant[] = [
  // A — the packaging spec verbatim: 53% UNFINISHED + the BNY source badge
  { punch: ['53%', 'UNFINISHED.'], tone: ['gold', 'ivory'], badge: { big: 'BNY', label: '501 UHNW FAMILIES' }, pose: 'shock' },
  // B — the contradiction pair: the cold open's two numbers side by side
  { punch: ['67% CONFIDENT.', '53% UNFINISHED.'], tone: ['gold', 'down'], badge: { big: 'BOTH', label: 'SAME SURVEY' }, pose: 'wry' },
  // C — the verdict: the perception problem
  { punch: ['THE PLAN', 'IS UNFINISHED.'], tone: ['ivory', 'gold'], badge: { big: '53%', label: 'SAY SO THEMSELVES' }, pose: 'pointR' },
  // D — the thesis: distribution solved, continuity not
  { punch: ['WHO INHERITS: SOLVED.', 'WHO RUNS IT: NOT.'], tone: ['ivory', 'down'], badge: { big: '$200M', label: 'THE 2026 COHORT' }, pose: 'think' },
];

/** Deterministic marble veins for the poster field. */
function posterField(ctx: CanvasRenderingContext2D, W: number, H: number): void {
  const base = ctx.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#0E1420');
  base.addColorStop(0.62, '#16202f');
  base.addColorStop(1, '#1C2536');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  // the warm key pool (upper right)
  const g = ctx.createRadialGradient(W * 0.85, H * 0.12, 0, W * 0.85, H * 0.12, W * 0.55);
  g.addColorStop(0, rgba(PALETTE.gold, 0.20));
  g.addColorStop(1, rgba(PALETTE.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // three marble veins
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const yBase = H * (0.25 + i * 0.28);
    ctx.beginPath();
    ctx.moveTo(-20, yBase);
    for (let x = 0; x <= W + 20; x += W / 5) {
      ctx.lineTo(x, yBase + Math.sin(x / 380 + i * 1.9) * 26);
    }
    ctx.strokeStyle = rgba(i === 2 ? PALETTE.gold : '#E8E2D2', 0.05);
    ctx.lineWidth = i === 2 ? 3 : 4;
    ctx.stroke();
  }
  // the vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,7,12,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/** Draw the 1280×720 poster. */
export function drawThumbnail(ctx: CanvasRenderingContext2D, W: number, H: number, variant = 0): void {
  const spec = THUMB_VARIANTS[((variant % THUMB_VARIANTS.length) + THUMB_VARIANTS.length) % THUMB_VARIANTS.length];
  posterField(ctx, W, H);

  // the punch block — left two-thirds, fit-checked
  const plateW = W * 0.60;
  const size = fitCheck(ctx, spec.punch, spec.punch.length > 2 ? 92 : 108, 56, plateW, FONT_DISPLAY);
  const lh = size * 1.16;
  const startY = H * 0.30;
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  spec.punch.forEach((ln, i) => {
    const tone = spec.tone?.[i] ?? 'ivory';
    setFont(ctx, size, 900, FONT_DISPLAY);
    ctx.lineWidth = size * 0.10;
    ctx.strokeStyle = 'rgba(6,9,15,0.9)';
    ctx.strokeText(ln, W * 0.075, startY + i * lh);
    ctx.fillStyle =
      tone === 'gold' ? PALETTE.goldDisplay
      : tone === 'down' ? '#F08A80'
      : PALETTE.inkDeep;
    ctx.fillText(ln, W * 0.075, startY + i * lh);
  });

  // the badge — a plated source chip, bottom-left
  // L1 fix (visual-quality fix pass): the chip width used the LABEL width
  // only, so a wide `big` ("$200M" at 34px/900 ≈ 110px) ran past its 96px
  // gold plate and the label painted OVER the trailing glyphs — the badge
  // read "$200" on the highest-leverage image of the channel. The chip now
  // sizes from BOTH texts, and the big text down-fits so the pair always
  // fits the plate with margins.
  const bY = H * 0.775;
  const bigSize = (() => {
    let s = 34;
    setFont(ctx, s, 900, FONT_UI);
    while (s > 22 && ctx.measureText(spec.badge.big).width > W * 0.17) {
      s -= 2;
      setFont(ctx, s, 900, FONT_UI);
    }
    return s;
  })();
  setFont(ctx, bigSize, 900, FONT_UI);
  const bigW = ctx.measureText(spec.badge.big).width;
  setFont(ctx, 34, 700, FONT_UI);
  const labelW = ctx.measureText(spec.badge.label).width;
  const chipPadX = 20, chipGap = 18, chipRight = 24;
  const badgePlateW = chipPadX + bigW + chipGap + labelW + chipRight;
  const bw = Math.max(badgePlateW, 220);
  const chipW = Math.max(bigW + 24, 96);
  const labelX = W * 0.075 + chipPadX + chipW + chipGap;
  ctx.fillStyle = 'rgba(13,18,28,0.92)';
  roundRect(ctx, W * 0.075, bY, bw, 86, 16);
  ctx.fill();
  ctx.strokeStyle = rgba(PALETTE.gold, 0.75);
  ctx.lineWidth = 3;
  roundRect(ctx, W * 0.075, bY, bw, 86, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldDisplay;
  roundRect(ctx, W * 0.075 + 20, bY + 20, chipW, 46, 10);
  ctx.fill();
  setFont(ctx, bigSize, 900, FONT_UI);
  ctx.fillStyle = '#0B0F18';
  ctx.fillText(spec.badge.big, W * 0.075 + 30, bY + 54);
  setFont(ctx, 34, 700, FONT_UI);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(spec.badge.label, labelX, bY + 55);

  // the steward — right third, reacting
  const pose = POSES[spec.pose ?? 'shock'] ?? POSES.shock;
  // U8 FIX (visual review F9 — THE THUMBNAIL FACE): the shipped draw passed
  // talk: 0.5 + jaw2x 1.35 for EVERY poster, so the wry poster's mouth
  // rendered as a big dark gape — mascot-goofy next to "53% UNFINISHED."
  // Only the shock pose keeps the open-mouth read; the wry/think/point
  // posters draw the closed-mouth confidence register (the report's
  // benchmark: closed mouths photograph premium at feed scale).
  const talkOpen = spec.pose === 'shock' ? 0.5 : 0;
  drawStickmanV2(ctx, W * 0.80, H * 0.86, 1.62, 0, {
    pose,
    faceScale: 1.75,
    talk: talkOpen,
    jaw2x: spec.pose === 'shock' ? 1.35 : 1.0,
    scarf: true,
    look: -0.7,
  }, 11);
}
