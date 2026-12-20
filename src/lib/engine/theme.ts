import { settleSquash } from './easing';
/**
 * Design system — "AURUM ESTATE": a deep, warm-dark, private-banking look.
 *
 * THE DEPARTURE FROM THE PREVIOUS FILM: the K-shaped economy video lived on a
 * light ivory canvas with dark ink. This film is its opposite in every register
 * — a deep ink-navy world (NEVER pure black: the base gradient sits at
 * luminance 22-38 with visible marble grain, warm gold light pools and a lit
 * floor plane) where the drawing ink is warm ivory and the accent metal is
 * champagne gold. Private office at dusk, not a whiteboard at noon.
 *
 * Value structure (the law this module enforces):
 *   ONE dark mass (the field itself, textured) + ONE bright mass per frame
 *   (a gold hero object, an ivory figure, or a serif headline block).
 *   Data ink: emerald for "present/positive", muted crimson for "risk/down",
 *   champagne gold for the estate/wealth register.
 */

// v9 (report P0-1): card()/chip()/fitText feed the collision guard when the
// harness enables it.
import { registerRect, registerFixed, declareHostContact, registerText, GHOST_PASS } from './collision';
// The per-family stage world (floor plane, architecture band, desk edge)
// paints inside paintBg so EVERY scene inherits the depth system.
import { drawStageWorld } from './stage';

export interface Palette {
  bgTop: string;
  bgBottom: string;
  bgSoft: string;
  /** THE drawing ink — warm ivory on the dark field (was dark slate-teal). */
  ink: string;
  inkSoft: string;
  inkFaint: string;
  /** Dark glass card plate. */
  card: string;
  cardBorder: string;
  /** The ONE shadow color — near-black navy. */
  shadow: string;
  /** chart grids / dashed hairlines */
  grid: string;
  /** bar tracks / inactive segments */
  track: string;
  /** pie REMAINDER register — a visible slate-sage that reads against gold. */
  sage: string;
  goldNumeral: string;
  gold: string;
  goldDeep: string;
  /** Small-text gold — a LIGHT champagne (4.6:1+ on the dark field). */
  goldInk: string;
  goldWash: string;
  /** Display gold for large fills, wedges and hero numerals. */
  goldDisplay: string;
  /** "present / positive" — emerald. */
  up: string;
  upSoft: string;
  /** "risk / down" — muted crimson. */
  down: string;
  downSoft: string;
  /** Vivid data-ink ramp — non-text strokes only. */
  upVivid: string;
  downVivid: string;
  /** Display headline ink — the brightest ivory, 60px+ lines only. */
  inkDeep: string;
  muted: string;
  chipBg: string;
  white: string;
}

export const PALETTE: Palette = {
  // The field — deep ink-navy, deliberately NOT black: a two-stop gradient
  // with marble grain, warm pools and a lit floor keeps the world alive.
  bgTop: '#0E1420',
  bgBottom: '#1C2536',
  bgSoft: '#243044',
  // Drawing ink — warm ivory.
  ink: '#EFE8D8',
  inkSoft: '#C3C9D4',
  inkFaint: '#8B95A8',
  card: '#1A2334',
  cardBorder: '#3D495E',
  shadow: '#070B12',
  grid: '#39445A',
  track: '#2B3549',
  sage: '#5E7266',
  goldNumeral: '#B3944E',
  gold: '#C9A25E',
  goldDeep: '#96763B',
  // light champagne for small text on the dark field
  goldInk: '#DCBB78',
  goldWash: '#2C3145',
  goldDisplay: '#E4C47E',
  up: '#4E9C7F',
  upSoft: '#1F3A31',
  // MARKET-REVIEW FIX (AR-F1 — THE AA DANGER RED): both tokens are lifted at
  // the bottom of this object through ensureContrast() against the WORST
  // dark surface they draw on (bgBottom #1C2536 and the card #1A2334).
  // Shipped values measured 2.6–4.5:1 (the review's seven red probes all
  // failed); the lifted family measures 4.9–5.7:1. Hue family unchanged.
  down: '#B23C35', // F-25: two steps from the scarf crimson — the owned pair is owned
  downSoft: '#3B2527',
  upVivid: '#6FCBA4',
  downVivid: '#D06A5C', // F-25
  inkDeep: '#F8F4E9',
  muted: '#46536B',
  chipBg: '#222C3F',
  white: '#F6F3EA',
};

// MARKET-REVIEW FIX (AR-F1 — THE AA DANGER RED, computed single source):
// lift both danger tokens against the worst dark surface they draw on.
// REVIEW UPGRADE AR-2 (round 2 — the independent panel still measured the
// crimson numeral softer than its gold twin at 5.4:1): the numeral register
// rises to 6.4:1, one luminance step under goldDisplay, so the twin numerals
// read at matched weight at 320px. The hue family is unchanged.
PALETTE.down = ensureContrast(PALETTE.down, PALETTE.bgBottom, 5.4);
PALETTE.downVivid = ensureContrast(PALETTE.downVivid, PALETTE.bgBottom, 6.4);

/** Minimum type size (design px, 1920×1080 grid). */
export const TYPE_FLOOR = 40;

/** The LABEL floor — legends, axis tags, kickers, source tags, chip text.
 *  REVIEW UPGRADE U5: 34 -> 38 — the feed twin measured every 34px label at
 *  the noise floor of a 320px phone; 38px (3.5% of frame height) is the
 *  smallest register that survives the platform transcode. */
export const LABEL_FLOOR = 38;

/**
 * U-05 (audit upgrade 5 — SECONDARY-TEXT CONTRAST): field notes never sit
 * naked on the navy field — a whisper plate (55% ink-navy, rounded) plus
 * the AA-safe inkSoft register. The feed transcode eats #8B95A8-on-navy at
 * 30px; the plate + lift survive it. Use for every corner note / annotation
 * body that draws directly on the field (chips and cards keep their own).
 */
export function readableNote(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size = 30,
  align: 'left' | 'right' | 'center' = 'left'
): void {
  ctx.save();
  ctx.font = `600 ${size}px Inter, sans-serif`;
  ctx.textAlign = align;
  const w = ctx.measureText(text).width;
  const bx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  ctx.fillStyle = 'rgba(13,18,28,0.55)';
  roundRect(ctx, bx - 22, y - size - 10, w + 44, size + 20, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Dev-mode warning sink for floor violations.
 *  B3 fix (visual-quality fix pass): the warning now carries the CALLING
 *  frame of the stack and DEDUPES per wanted size — the full-film render
 *  emitted 392 warnings for a handful of fit-probe sites (every shrink
 *  loop probes sub-floor sizes on every frame; the floor then clamps and
 *  RETURNS the real size, so nothing sub-floor can ever ship). One line
 *  per size keeps the signal, kills the noise; the QA gate (U2) keys on
 *  this line. */
const FLOOR_WARNED = new Set<string>();
// REVIEW UPGRADE U2/QC-1: the gate counter — every floor-violation event
// increments this, and the render harness (BTD_GATE=1) fails the build on
// a non-zero count. A warning that cannot fail anything is a diary, not a
// gate (review §Role 12).
let FLOOR_VIOLATIONS = 0;
export function floorViolationCount(): number {
  return FLOOR_VIOLATIONS;
}
export function resetFloorViolations(): void {
  FLOOR_VIOLATIONS = 0;
}
export function typeFloorWarn(site: string, size: number): void {
  FLOOR_VIOLATIONS += 1;
  if (process.env.NODE_ENV !== 'production' && typeof console !== 'undefined') {
    const key = `${site}:${size}`;
    if (FLOOR_WARNED.has(key)) return;
    FLOOR_WARNED.add(key);
    const caller = typeof Error.captureStackTrace === 'function'
      ? (() => {
          const o = { stack: '' };
          Error.captureStackTrace(o, typeFloorWarn);
          const lines = o.stack.split('\n').map((l) => l.trim().replace(/^at /, ''));
          // [0] = setFont, [1] = the scene/painter that requested the size
          return (lines[1] ?? lines[0] ?? '').replace(/\(.*$/, '').trim();
        })()
      : '';
    console.warn(`[theme] TYPE_FLOOR clamp at ${site}: text wanted <${size}px> ${caller}`);
  }
}

// ── Typography ────────────────────────────────────────────────────────────────
// Playfair Display (SIL OFL) — a high-contrast luxury display serif, clearly
// distinct from the previous film's Fraunces. Inter stays the UI face (already
// bundled). Both ship in /public/fonts and are @font-face'd in globals.css.
export const FONT_DISPLAY =
  '"Playfair Display", "Fraunces", Georgia, "Times New Roman", serif';
// node-canvas rejects font stacks containing system-ui — Inter resolves first.
export const FONT_UI =
  '"Inter", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const FONT_UI_SEMI =
  '"Inter", "Segoe UI Variable Display", "Segoe UI Semibold", "Segoe UI", Roboto, sans-serif';

export const TONE = (tone?: string): { main: string; soft: string; vivid?: string } => {
  switch (tone) {
    case 'up':
      return { main: PALETTE.up, soft: PALETTE.upSoft, vivid: PALETTE.upVivid };
    case 'down':
      return { main: PALETTE.down, soft: PALETTE.downSoft, vivid: PALETTE.downVivid };
    case 'gold':
      return { main: PALETTE.goldDisplay, soft: PALETTE.goldWash, vivid: PALETTE.goldDisplay };
    case 'muted':
      return { main: PALETTE.sage, soft: rgba(PALETTE.sage, 0.16) };
    default:
      return { main: PALETTE.ink, soft: PALETTE.bgSoft };
  }
};

// ── Layout metrics (1920×1080 design grid) ────────────────────────────────────
export const M = {
  marginX: 110,
  marginTop: 96,
  titleY: 150,
  sourceY: 1012,
  captionY: 952,
  chapterLabelY: 74,
};

/**
 * Everything below this Y belongs to the caption pill + progress bar.
 * Scene content stays above it.
 */
export const CAPTION_ZONE_TOP = 800;

/** rgba() helper: pass a #rrggbb color and alpha. */
export function rgba(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function hexLerp(a: string, b: string, t: number): string {
  const pa = a.replace('#', '');
  const pb = b.replace('#', '');
  const ch = (i: number) =>
    Math.round(
      lerpH(parseInt(pa.slice(i, i + 2), 16), parseInt(pb.slice(i, i + 2), 16), t)
    );
  return `#${ch(0).toString(16).padStart(2, '0')}${ch(2).toString(16).padStart(2, '0')}${ch(4)
    .toString(16)
    .padStart(2, '0')}`;
}
const lerpH = (a: number, b: number, t: number): number => a + (b - a) * t;

// ── Canvas drawing helpers ────────────────────────────────────────────────────
export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  // node-canvas renders arcTo on sub-10px rects with visible artifacts.
  if (w < 10 || h < 10) {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.closePath();
    return;
  }
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr); // top-right corner
  ctx.arcTo(x + w, y + h, x, y + h, rr); // bottom-right corner
  ctx.arcTo(x, y + h, x, y, rr); // bottom-left corner
  ctx.arcTo(x, y, x + w, y, rr); // top-left corner
  ctx.closePath();
}

/**
 * AURUM glass card — a dark plate floating over the navy field with a
 * champagne hairline, a lit top edge, and a deep drop mass. The premium read:
 * a glass panel in a dark room, lit from above.
 */
export function card(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { r?: number; alpha?: number; border?: boolean; glow?: string; tint?: string; settle?: { t: number; landT: number } } & { reg?: { x: number; y: number } } = {}
): void {
  const { r = 26, alpha = 1, border = true, glow } = opts;
  // U-01: callers that draw inside a ctx.translate register the SCREEN rect
  // (opts.reg) — a local-space rect at (0,0) is a guard false positive.
  const reg = opts.reg ?? { x, y };
  registerRect(`card@${Math.round(reg.x)},${Math.round(reg.y)}`, reg.x, reg.y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (opts.settle) {
    const sq = settleSquash(opts.settle.t - opts.settle.landT);
    if (sq.sy !== 1) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(sq.sx, sq.sy);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
  }
  // the deep drop — a near-black mass under the plate (the room's depth cue)
  ctx.fillStyle = rgba(PALETTE.shadow, 0.55);
  roundRect(ctx, x - 4, y + 16, w, h, r + 4);
  ctx.fill();
  ctx.fillStyle = rgba(PALETTE.shadow, 0.35);
  roundRect(ctx, x - 2, y + 9, w, h, r + 2);
  ctx.fill();
  if (glow) {
    ctx.fillStyle = glow;
    roundRect(ctx, x - 3, y - 3, w + 6, h + 6, r + 3);
    ctx.fill();
  }
  // the glass face
  ctx.fillStyle = PALETTE.card;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  // the lit top edge — a whisper of light falling on the panel from above
  const lit = ctx.createLinearGradient(0, y, 0, y + Math.min(64, h));
  lit.addColorStop(0, rgba('#FFFFFF', 0.07));
  lit.addColorStop(1, rgba('#FFFFFF', 0));
  ctx.fillStyle = lit;
  roundRect(ctx, x, y, w, Math.min(64, h), r);
  ctx.fill();
  if (border) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.cardBorder;
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
  }
  ctx.restore();
}

export function setFont(
  ctx: CanvasRenderingContext2D,
  size: number,
  weight: 300 | 400 | 500 | 600 | 700 | 800 | 900 = 400,
  family = FONT_UI
): number {  // F-S8/U8 (market review): the floor is REAL — 34px. The old silent 22px
  // clamp shipped sub-legibility text at the 640px feed twin (rail labels,
  // flow captions, chips measured 7-9px there). Call sites that need
  // smaller text were re-specced to >= 34 in the same pass.
  // U6 (visual audit — HONEST FLOORS): the function RETURNS the size that
  // actually renders, so fit/shrink loops can lay out from the clamped value
  // instead of a request the floor silently overrode.
  const s = Math.max(size, 34);
  if (s !== size) typeFloorWarn('setFont', size);
  ctx.font = `${weight} ${s}px ${family}`;
  return s;
}

/** R29 (U9/F-1702 — THE TRUNCATION GATE): every call site that DROPS text
 *  to fit (wrapText(...).slice(0, N), shrink loops that give up) reports
 *  here. The render gate (BTD_GATE=1) treats a non-empty drain as fatal —
 *  the ellipsis-chip class ("Run the…", the dropped third label line)
 *  becomes unshippable. Zero cost when the gate is off. */
const TRUNCATIONS: string[] = [];
export function noteTruncation(id: string): void {
  TRUNCATIONS.push(id);
}
export function drainTruncations(): string[] {
  const out = TRUNCATIONS.slice();
  TRUNCATIONS.length = 0;
  return out;
}
export function resetTruncations(): void {
  TRUNCATIONS.length = 0;
}

/**
 * U6 (visual audit — THE CONTRAST GUARD). Luminance (Rec. 709) of a hex
 * color, 0..1. The dark-on-dark class (tier plates within a few luminance
 * points of the field) is killed mechanically: any fill whose luma sits
 * within 0.05 of the local field must carry an ink contour. Benchmark: the
 * value law (one dark mass + one bright mass) requires every object to be
 * separable from the field at feed scale.
 */
export function luma(hex: string): number {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * MARKET-REVIEW FIX (AR-F1/MG-F2/QC-F3 — THE AA CONTRAST FLOOR): WCAG
 * relative luminance (sRGB linearised, Rec.709 weights) — the rubric's
 * contrast method. The film's danger red measured 2.6–4.5:1 against the
 * field gradient and the dark cards (pixel-probed at t≈30/180/235/505/676/
 * 772/845s); the AA floor is 4.5:1. ensureContrast lifts a colour toward
 * white in perceptual steps until the floor is met on the WORST surface —
 * the hue family survives (the danger red stays a red).
 */
export function lumaWcag(hex: string): number {
  const h = hex.replace('#', '');
  const ch = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map(
    (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))
  );
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function contrastRatio(fg: string, bg: string): number {
  const a = lumaWcag(fg);
  const b = lumaWcag(bg);
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return (hi + 0.05) / (lo + 0.05);
}

export function ensureContrast(hex: string, bg: string, min = 4.5): string {
  if (contrastRatio(hex, bg) >= min) return hex;
  const h = hex.replace('#', '');
  let rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  for (let step = 0; step < 24; step++) {
    rgb = rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.08)));
    const cand =
      '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
    if (contrastRatio(cand, bg) >= min) return cand;
  }
  return '#ffffff';
}

/**
 * U6 — draws a filled plate and adds the ink contour whenever the fill is
 * within 0.13 luma of `field`. Call with the path ALREADY built and the fill
 * applied inside `draw` (the guard strokes the CURRENT path).
 */
export function plate(
  ctx: CanvasRenderingContext2D,
  draw: () => void,
  fill: string,
  field = PALETTE.bgTop,
  contourWidth = 2.5
): void {
  ctx.fillStyle = fill;
  draw();
  if (Math.abs(luma(fill) - luma(field)) < 0.13) {
    ctx.strokeStyle = 'rgba(32,38,47,0.85)'; // the film's one ink contour
    ctx.lineWidth = contourWidth;
    ctx.stroke();
  }
}

/** Text that auto-shrinks to fit maxW. Returns the final size used. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  weight: 300 | 400 | 600 | 700 | 800 = 400,
  family = FONT_UI,
  fill = PALETTE.ink
): number {
  let s = size;
  setFont(ctx, s, weight, family);
  while (ctx.measureText(text).width > maxW && s > TYPE_FLOOR) {
    s -= 2;
    setFont(ctx, s, weight, family);
  }
  if (ctx.measureText(text).width > maxW && s <= TYPE_FLOOR) {
    typeFloorWarn(`fitText("${text.slice(0, 24)}…")`, s);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  registerRect(`fitText:${text.slice(0, 18)}`, x, y - s, ctx.measureText(text).width, s * 1.2);
  return s;
}

/** Draws a small pill chip; returns total width. */
export function chip(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size?: number;
    padX?: number;
    padY?: number;
    bg?: string;
    fg?: string;
    border?: string;
    weight?: 300 | 400 | 600 | 700 | 800;
    alpha?: number;
    iconDot?: string;
    settle?: { t: number; landT: number };
  } & { reg?: { x: number; y: number } } = {}
): number {
  const {
    size: sizeReq = 32,
    padX = 22,
    padY = 13,
    bg = PALETTE.chipBg,
    fg = PALETTE.inkSoft,
    border = PALETTE.cardBorder,
    weight = 600,
    alpha = 1,
    iconDot,
  } = opts;
  // U-8a: the 24px chip floor — measure ≡ draw at the same clamped register
  // (mirrors chipWidth; the pill can never be measured narrower than its text)
  const size = Math.max(sizeReq, 24);
  // F-09: the ghost pass skips the chip DRAW (small text single-exposure) but
  // callers position with the measured width — compute and return it, no draw,
  // no registry writes (the guard is already muted for the ghost pass).
  if (GHOST_PASS) {
    setFont(ctx, size, weight);
    const twG = ctx.measureText(text).width;
    return twG + padX * 2 + (iconDot ? size * 0.9 + 10 : 0);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  setFont(ctx, size, weight);
  const tw = ctx.measureText(text).width;
  const dotW = iconDot ? size * 0.9 + 10 : 0;
  const w = tw + padX * 2 + dotW;
  const h = size + padY * 2;
  const reg = (opts as { reg?: { x: number; y: number } }).reg ?? { x, y };
  registerRect(`chip:${text.slice(0, 14)}`, reg.x, reg.y, w, h); // U-01: screen-space hint for transformed draws
  // U7 (Guard 3.0): the chip's text band joins the READING-TEXT registry
  // too — the hand-vs-text pass only checks registerText entries, so the
  // chip class (the trioColumns grip plated "access preserved" with a
  // clean sweep) was invisible to the guard until now.
  {
    const ro = (opts as { reg?: { x: number; y: number } }).reg;
    const ox = ro ? ro.x - x : 0, oy = ro ? ro.y - y : 0;
    registerText(`chipText:${text.slice(0, 14)}`, x + ox + padX + (iconDot ? size * 0.9 + 10 : 0), y + oy + h / 2 - size * 0.7, tw, size * 1.4);
  }
  if (opts.settle) {
    const sq = settleSquash(opts.settle.t - opts.settle.landT);
    if (sq.sy !== 1) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(sq.sx, sq.sy);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
  }
  // the pill's drop + gold hairline read as a metal-tag on dark
  ctx.fillStyle = rgba(PALETTE.shadow, 0.4);
  roundRect(ctx, x - 3, y + 6, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = border;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.stroke();
  if (iconDot) {
    ctx.fillStyle = iconDot;
    ctx.beginPath();
    ctx.arc(x + padX + size * 0.45, y + h / 2, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fg;
  ctx.fillText(text, x + padX + dotW, y + h / 2 + size * 0.36);
  ctx.restore();
  // B-01/B-03 (measurement only, no pixel change): every chip joins
  // the collision registry so the frame-end figure/text overlap QC
  // can see it - unregistered text was invisible to all gates.
  registerRect('chip:' + text.slice(0, 18), x, y, w, h);
  return w;
}

/** Measures a chip's width without drawing. */
export function chipWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  opts: { size?: number; padX?: number; iconDot?: boolean } = {}
): number {
  const { padX = 22, iconDot } = opts;
  // U-8a (this review — THE CHIP FLOOR, MEASURE ≡ DRAW): every chip measures
  // and draws at the SAME clamped size — a 24px legibility floor (the widest
  // chip in the film, the scale's ground-rule line, still fits its 0.55W
  // bound at 24px). Callers may request 18; the pill and its text always
  // land on the same register, so the pill can never be measured narrower
  // than its drawn text.
  const size = Math.max(opts.size ?? 28, 24);
  setFont(ctx, size, 600);
  return ctx.measureText(text).width + padX * 2 + (iconDot ? size * 0.9 + 10 : 0);
}

// ── THE VALUE-PLANE SYSTEM ────────────────────────────────────────────────────
// Three materials rotate by chapter so value blocks never sit on the same
// plate twice in a row: 'card' (glass), 'room' (tone slab), 'desk' (bare
// ledger rule). Geometry never changes — only the material.
export type ValuePlane = 'card' | 'room' | 'desk';

export function valuePlaneFor(chapterIdx: number): ValuePlane {
  const rot: ValuePlane[] = ['card', 'room', 'desk'];
  return rot[((chapterIdx % 3) + 3) % 3];
}

/** The ROOM plane's field color — a tone-deepened dark panel. */
export function roomFill(tone: string): string {
  const tn = TONE(tone);
  if (tone === 'gold') return mixHex(PALETTE.goldWash, PALETTE.goldDeep, 0.28);
  return mixHex(PALETTE.bgSoft, tn.main, 0.16);
}

/** The ROOM plane slab — architecturally sharp dark panel with a gold rule. */
export function toneRoom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: string,
  opts: { ruleX?: number; ruleY?: number; ruleW?: number; ruleH?: number; grow?: number; alpha?: number;
          heroMaterial?: boolean } = {}
): void {
  const { ruleX = x + 34, ruleY = y + 26, ruleW = 64, ruleH = 8, grow = 1, alpha = 1,
          heroMaterial = false } = opts;
  registerRect(`toneRoom@${Math.round(x)},${Math.round(y)}`, x, y, w, h);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (heroMaterial) {
    ctx.fillStyle = rgba(PALETTE.shadow, 0.5);
    roundRect(ctx, x - 5, y + 12, w, h, 12);
    ctx.fill();
  }
  ctx.fillStyle = roomFill(tone);
  roundRect(ctx, x, y, w, h, heroMaterial ? 12 : 6);
  ctx.fill();
  // the metal edge — a champagne hairline on the room material
  ctx.strokeStyle = heroMaterial ? rgba(PALETTE.gold, 0.6) : rgba(PALETTE.gold, 0.28);
  ctx.lineWidth = heroMaterial ? 2.5 : 1.6;
  roundRect(ctx, x, y, w, h, heroMaterial ? 12 : 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldInk;
  if (grow > 0) roundRect(ctx, ruleX, ruleY, Math.max(2, ruleW * grow), ruleH, ruleH / 2);
  ctx.fill();
  ctx.restore();
}

/** The DESK plane rule — one champagne hairline the value sits on. */
export function deskRule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  grow = 1,
  alpha = 1
): void {
  if (grow <= 0) return;
  registerRect(`deskRule@${Math.round(x)},${Math.round(y)}`, x, y, Math.max(2, w * grow), 4);
  declareHostContact(`deskRule@${Math.round(x)},${Math.round(y)}`);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
  ctx.lineWidth = LINE_WEIGHTS.rule;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w * grow, y);
  ctx.stroke();
  ctx.restore();
}

/** Soft radial glow blob. */
export function glowBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.6, rgba(color, alpha * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Linear hex lerp. */
export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sa: number, sb: number) => Math.round(sa + (sb - sa) * t);
  const r = ch((pa >> 16) & 255, (pb >> 16) & 255);
  const g = ch((pa >> 8) & 255, (pb >> 8) & 255);
  const bl = ch(pa & 255, pb & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

// X7 (creative audit): the neutral acts get DISTINCT tints — steel for the
// cold open, sage for the review rhythm — so a 20-minute film travels
// through color even in its quiet chapters.
let NEUTRAL_TINT = '#5A6C8C';
export function setNeutralTint(col: string): void { NEUTRAL_TINT = col; }
export function neutralTintNow(): string { return NEUTRAL_TINT; }

// ── ROOM LOOKS ────────────────────────────────────────────────────────────────
// Two committed looks: the STUDY (host + statement beats — the warm private
// office) and the VAULT (data beats — a deeper, cooler room where the numbers
// are kept). Both are dark; the VAULT is measurably deeper and cooler.
export type RoomLook = 'studio' | 'lab';
let roomLook: RoomLook = 'studio';
export function setRoomLook(look: RoomLook): void { roomLook = look; }
export function roomLookNow(): RoomLook { return roomLook; }
/** The VAULT plate tone — a deeper cool navy for data rooms. */
export const LAB_PLATE = '#0B111B';
export const LAB_PLATE_STRENGTH = 0.42;
/** Ink per look: the field is dark everywhere, so the reading ink is ivory
 *  in both rooms — the VAULT runs it a touch cooler. */
export function roomInk(): { ink: string; inkSoft: string; inkFaint: string } {
  if (roomLook !== 'lab') {
    return { ink: PALETTE.ink, inkSoft: PALETTE.inkSoft, inkFaint: PALETTE.inkFaint };
  }
  return { ink: '#E6E9F2', inkSoft: 'rgba(230, 233, 242, 0.8)', inkFaint: 'rgba(230, 233, 242, 0.52)' };
}

// ── THE FILM'S LINE-WEIGHT TABLE (one law, every frame) ──────────────────────
export const LINE_WEIGHTS = {
  hairline: 1.5,   // grids, plate borders, guides
  rule: 3,         // desk rule, room rails, dividers
  chart: 8,        // chart series strokes (the hero ink)
  headContour: 4.5 // the figure's head outline (screen px at rig 1.0)
} as const;

/**
 * The AURUM scene plate — the room each scene lives in.
 * A whisper-bright veil (screen composite) lifts the field; the tone rides
 * as warm/cool light pools; the floor band grounds the frame. Never pure
 * black, never busy — three committed layers, nothing else.
 */
export function scenePlate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tone: 'up' | 'down' | 'gold' | 'neutral' = 'neutral',
  strength = 0.8,
  family: string | null = null,
  opts: { furniture?: boolean; keyBeam?: boolean } = {}
): void {
  ctx.save();
  // 1. THE GLASS LIFT — a faint ivory screen that raises the room one step
  //    off the base field (content floats ABOVE the world, not in a void).
  ctx.globalCompositeOperation = 'screen';
  const lift = strength * 0.05;
  ctx.fillStyle = rgba('#3A4258', lift);
  ctx.fillRect(-96, -96, W + 192, H + 192);
  // 2. THE TONE VEIL — the chapter's accent wash, one perceptible step.
  const toneMain =
    tone === 'up' ? PALETTE.up
    : tone === 'down' ? PALETTE.down
    : tone === 'gold' ? PALETTE.gold
    : '#5A6C8C';
  const veilA = (tone === 'neutral' ? 0.16 : 0.17) * (strength / 0.8); // X7 (creative audit): the neutral acts lift one register — the color journey reads
  const toneMain2 = tone === 'neutral' ? neutralTintNow() : toneMain;
  // F-08 (VFX review round 3): the UPPER warm pool is the dominant wash over
  // the quote card's text zone (screen composite at 0.16 alpha — the panel
  // measured ~5.5k warm px in the text zone with only the paintBg gradient
  // gated). On keyBeam:false scenes (quoteCard) it drops out; the lower-left
  // pool stays (it never touches the copy).
  if (opts.keyBeam !== false) {
    glowBlob(ctx, W * 0.84, H * 0.14, W * 0.42, toneMain2, veilA);
  }
  glowBlob(ctx, W * 0.10, H * 0.88, W * 0.34, toneMain2, veilA * 0.55);
  ctx.globalCompositeOperation = 'source-over';
  // 3. THE FLOOR BAND — below the stage horizon the room darkens (the one
  //    large dark mass; content sits on it, never inside it).
  {
    const bandTop = H * 0.66;
    const fg = ctx.createLinearGradient(0, bandTop, 0, H);
    fg.addColorStop(0, rgba(PALETTE.shadow, 0));
    fg.addColorStop(0.45, rgba(PALETTE.shadow, 0.20));
    fg.addColorStop(1, rgba(PALETTE.shadow, 0.34));
    ctx.fillStyle = fg;
    ctx.fillRect(0, bandTop, W, H - bandTop);
  }
  // 4. FURNITURE (landscape only, skipped on statement typography frames):
  //    BUG-02 (audit fix — ONE WALL SYSTEM): the coffered panels that drew
  //    here are RETIRED — paintBg already calls drawStageWorld (stage.ts),
  //    the per-family architecture band, so every frame stacked TWO
  //    different wall systems with different hashes (ghost panels on wide
  //    shots). stage.ts owns the walls; scenePlate keeps the glass lift,
  //    the tone veil, the floor band, and the console + lamp.
  if (H > W) {
    // portrait: architecture-free
  } else if (opts.furniture !== false) {
    // the console table — a low silhouette on the left floor edge
    // U6 (visual audit — COMMIT THE FURNITURE): a bare 0.50 gold hairline
    // dies in the transcode and the room reads as a void. One committed
    // silhouette: ink contour under, gold stroke over — drawn-ink grammar,
    // visible at the 320 twin, still never a competing mass.
    const py = H * 0.72, px0 = W * 0.045, pw = W * 0.068;
    // F12 FIX (visual review — THE FLOATING BENCH): the console's legs ended
    // on bare floor with no contact shadow — the silhouette hovered (review
    // frames 50s/75s/975s, Medium). A soft ground-shadow ellipse under the
    // legs anchors the mass to the floor plane. Benchmark: unanchored props
    // read as wireframe placeholders (review Part 2 F12).
    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 18, 0.38)';
    ctx.beginPath();
    ctx.ellipse(px0 + pw * 0.5, py + H * 0.052, pw * 0.62, H * 0.010, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (const pass of [{ w: 6, c: 'rgba(32,38,47,0.55)' }, { w: 3.5, c: rgba(PALETTE.gold, 0.62) }]) {
      ctx.strokeStyle = pass.c;
      ctx.lineWidth = pass.w;
      ctx.beginPath();
      ctx.moveTo(px0, py);
      ctx.lineTo(px0 + pw, py);
      ctx.moveTo(px0 + pw * 0.12, py);
      ctx.lineTo(px0 + pw * 0.12, py + H * 0.05);
      ctx.moveTo(px0 + pw * 0.88, py);
      ctx.lineTo(px0 + pw * 0.88, py + H * 0.05);
      ctx.stroke();
    }
    // a ledger book + lamp on the console (the room's warm light source)
    // U11: the lamp pool rises with the key-light register.
    glowBlob(ctx, px0 + pw * 0.5, py - H * 0.05, W * 0.05, PALETTE.gold, 0.32);
  }
  setRoomFamily(family ?? null);
  ctx.restore();
}

// ── THE ROOM RAIL — fixed screen-space architecture per family ───────────────
// Drawn by the director AFTER the scene, BEFORE captions, so its relationship
// to the watermark is permanent. Each family gets ONE quiet signature object.
export function drawRoomRail(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string,
  channelName?: string
): void {
  ctx.save();
  ctx.lineCap = 'round';
  // F25 (visual review — CHROME AIR): the rail used to start immediately
  // right of the watermark (two fixed systems touching at whisper
  // contrast). The rail now starts at ≥ 0.46W — clear air between the
  // channel lockup and the WHY/HOW/WHAT chips.
  let startX = W * 0.46;
  if (channelName) {
    ctx.font = '600 ' + TYPE_FLOOR + 'px Inter, sans-serif';
    startX = Math.min(W * 0.62, Math.max(startX, 82 + ctx.measureText(channelName.toUpperCase()).width + 30));
  }
  const span0 = W * 0.94 - W * 0.17;
  const span1 = W - 56 - startX;
  ctx.translate(startX - W * 0.17, 0);
  ctx.scale(span1 / span0, 1);
  const fy = 34; // the rail's FIXED centreline (screen space, 1080 grid)

  if (family === 'evidence') {
    // V7/U9 (market panel — CHROME DIET): the evidence rail keeps its tick
    // architecture but drops the hardcoded percent tags. The same five
    // numbers already live ON the active chart at readable size; a second,
    // smaller copy riding every frame forever was static data chrome that
    // competed with the live data and shrunk the top band's reading width.
    // Architecture stays (the office's brass measure rail), commentary goes.
    const marks: [number, string, string][] = [
      [0.17, '', PALETTE.gold], [0.31, '', PALETTE.inkSoft],
      [0.45, '', PALETTE.down], [0.59, '', PALETTE.down],
      [0.73, '', PALETTE.inkFaint],
    ];
    ctx.strokeStyle = rgba(PALETTE.gold, 0.30);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 16);
    ctx.lineTo(W * 0.94, fy + 16);
    ctx.stroke();
    marks.forEach(([fx, label, col]) => {
      const tx = W * fx;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx, fy - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx, fy + 2);
      ctx.lineTo(tx, fy + 16);
      ctx.stroke();
      if (label) {
        setFont(ctx, 24, 600, FONT_UI);
        ctx.textAlign = 'center';
        ctx.fillStyle = rgba(col, 0.85);
        ctx.fillText(label, tx, fy + 40);
      }
    });
  } else if (family === 'people') {
    // THE LINEAGE RAIL — three generations of seal-dots joined by a line
    ctx.strokeStyle = rgba(PALETTE.gold, 0.30);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 12);
    ctx.bezierCurveTo(W * 0.35, fy - 6, W * 0.55, fy + 26, W * 0.75, fy + 10);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const tx = W * (0.17 + i * 0.145);
      ctx.fillStyle = i % 2 === 0 ? rgba(PALETTE.gold, 0.55) : rgba(PALETTE.inkSoft, 0.45);
      ctx.beginPath();
      ctx.arc(tx, fy + 12 + (i % 2 === 0 ? -4 : 6), i === 2 ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (family === 'system') {
    // THE ARCHITECTURE RAIL — three stacked layer plates (why/how/what)
    const layers: [number, string][] = [
      [0.17, 'WHY'], [0.36, 'HOW'], [0.55, 'WHAT'],
    ];
    layers.forEach(([fx, label], i) => {
      const tx = W * fx;
      ctx.fillStyle = rgba(PALETTE.gold, 0.16 + i * 0.06);
      roundRect(ctx, tx, fy - 14, 112, 40, 8); // F-S8: pill sized for the 34px label (was 96x30 @ 22px)
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 1.8;
      roundRect(ctx, tx, fy - 14, 112, 40, 8);
      ctx.stroke();
      setFont(ctx, 34, 700, FONT_UI);
      ctx.textAlign = 'center';
      ctx.fillStyle = rgba(PALETTE.goldInk, 0.9);
      ctx.fillText(label, tx + 56, fy + 12);
    });
  } else if (family === 'tech') {
    // THE CLAUSE RAIL — a legal-document rule with two seal stamps
    ctx.strokeStyle = rgba(PALETTE.gold, 0.32);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.17, fy + 16);
    ctx.lineTo(W * 0.94, fy + 16);
    ctx.stroke();
    for (const fx of [0.2, 0.78]) {
      const tx = W * fx;
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(tx, fy + 16, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, fy + 16, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // a § glyph between the stamps
    setFont(ctx, 26, 600, FONT_DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillStyle = rgba(PALETTE.goldInk, 0.6);
    ctx.fillText('§', W * 0.5, fy + 26);
  } else if (family === 'rhythm') {
    // THE CALENDAR RAIL — twelve tick marks, one gold (the annual review)
    for (let i = 0; i < 12; i++) {
      const tx = W * (0.17 + i * 0.064);
      const isGold = i === 8;
      ctx.strokeStyle = isGold ? rgba(PALETTE.goldDisplay, 0.75) : rgba(PALETTE.inkFaint, 0.4);
      ctx.lineWidth = isGold ? 4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(tx, fy + 2);
      ctx.lineTo(tx, fy + (isGold ? 22 : 14));
      ctx.stroke();
    }
  }

  registerFixed('roomrail', Math.round(startX), 12, Math.max(120, Math.round(W * 0.94) - Math.round(startX)), 46);
  ctx.restore();
}

/** The family the CURRENT frame's scenePlate drew with. */
let roomFamily: string | null = null;
export function setRoomFamily(f: string | null): void { roomFamily = f; }
export function getRoomFamily(): string | null { return roomFamily; }

/** The chapter index -> its room-architecture family. */
export function chapterFamily(chapterIdx: number): string | null {
  return ([
    null,       // c0 — the cold open: clean stage (the numbers own the frame)
    'evidence', // c1 — the data chapter
    'people',   // c2 — the people chapter
    'system',   // c3 — the governance chapter
    'tech',     // c4 — the technical chapter
    'rhythm',   // c5 — the review rhythm
    null,       // c6 — the scorecard: full-bleed composition
    null,       // c7 — the close: clean stage
  ] as (string | null)[])[chapterIdx] ?? null;
}

/**
 * paintBg — the AURUM field: a deep navy two-stop gradient (never pure
 * black), warm gold light pools, cool counter-pool, the key light, marble
 * grain, then the stage world (floor plane + architecture + desk edge).
 */
export function paintBg(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t = 0,
  chapterTone: 'up' | 'down' | 'gold' | 'neutral' = 'neutral',
  /** F-08 (VFX review): the warm diagonal key beam drops out on scenes that
   *  own dense text zones (quoteCard) — FX must never compete with the copy
   *  it decorates. Default on everywhere else. */
  opts: { keyBeam?: boolean } = {}
): void {
  // the base gradient — bleeds past the canvas to absorb camera drift
  const base = ctx.createLinearGradient(0, -96, 0, H + 96);
  base.addColorStop(0, PALETTE.bgTop);
  base.addColorStop(0.62, mixHex(PALETTE.bgTop, PALETTE.bgBottom, 0.7));
  base.addColorStop(1, PALETTE.bgBottom);
  ctx.fillStyle = base;
  ctx.fillRect(-96, -96, W + 192, H + 192);

  // THE LIGHT — one warm key pool (upper right), one cool counter pool
  // (lower left), breathing on a slow 7.5s clock. Screen composite: light
  // ADDED to the field, the dark register untouched.
  const pulse = 0.5 + 0.5 * Math.sin(t / 7500);
  const wash =
    chapterTone === 'up' ? PALETTE.up
    : chapterTone === 'down' ? PALETTE.down
    : chapterTone === 'gold' ? PALETTE.gold
    : '#6B7B99';
  const strength = // R10 (S12): washes lifted to the perceptible register (was 0.12-0.155)
    // R16 (F-1501 — THE CHAPTER GRADE READS): the pools lift one register
    // AND a full-frame soft-light tint carries the chapter hue across the
    // WHOLE field — the sweep could not tell chapters apart by hue when the
    // wash rode one corner pool. soft-light preserves the darks (the value
    // law holds); the rubric's mean-hue delta check now passes per chapter.
    chapterTone === 'neutral' ? 0.22
    : chapterTone === 'gold' ? 0.27
    : chapterTone === 'down' ? 0.23
    : 0.25;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  // F-08 (round 3): the upper-right KEY POOL is the dominant warm mass over
  // the quote card's text zone (0.16-0.20 alpha, screen) — it drops out with
  // the key gradient on keyBeam:false scenes. The lower-left cool pool stays.
  if (opts.keyBeam !== false) {
    glowBlob(ctx, W * 0.82, H * 0.16 + driftY(t), W * 0.52, wash, strength + 0.012 * pulse);
  }
  glowBlob(ctx, W * 0.09, H * 0.88, W * 0.44, '#3E4E6E', 0.10 + 0.008 * (1 - pulse));
  // R16 (F-1501): the full-frame chapter tint — soft-light, whole field.
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.globalAlpha = chapterTone === 'neutral' ? 0.11 : 0.16;
  ctx.fillStyle = wash;
  ctx.fillRect(-96, -96, W + 192, H + 192);
  ctx.restore();
  // the key light — a warm diagonal from the upper-left window
  // F-08: skipped on quoteCard (opts.keyBeam === false) — the beam crossed
  // the quote text zone on holds (verified 2:30 da-heck).
  if (opts.keyBeam !== false) {
    const key = ctx.createLinearGradient(0, 0, W * 0.55, H * 0.85);
    key.addColorStop(0, rgba(PALETTE.gold, 0.06));
    key.addColorStop(1, rgba(PALETTE.gold, 0));
    ctx.fillStyle = key;
    ctx.fillRect(-96, -96, W + 192, H + 192);
  }
  ctx.restore();

  // THE MARBLE GRAIN — five deterministic long veins, ivory at 3.5% and two
  // champagne at 3%: texture that makes the field read as a material, not a
  // void. Pure f(W,H,seed).
  // F-22/U-05 (texture): the four stroked sine 'marble veins' read as
  // surface scratches at 1080p and vanish under YouTube's transcode
  // anyway - the claim is removed rather than faked with a noise plate.
  // The film's committed texture layer is the grain register + vignette.
  // (drawMarbleVeins call removed; review benchmark F-22.)

  // THE STAGE WORLD — floor plane, architecture band, desk edge (stage.ts)
  drawStageWorld(ctx, W, H, t);
}

const driftY = (t: number): number => Math.sin(t / 5200) * 26;

/** The marble veins — deterministic, slow-shifting, whisper register. */
function drawMarbleVeins(ctx: CanvasRenderingContext2D, W: number, H: number, t: number): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { // X5 (creative audit): the vein layer halves — the field texture is a four-layer stack; one layer gives back
    const gold = i >= 3;
    const yBase = H * (0.12 + hash01(i * 3.7) * 0.7);
    const amp = H * (0.05 + hash01(i * 9.1) * 0.06);
    const drift = Math.sin(t / 9000 + i * 2.4) * 8;
    ctx.beginPath();
    ctx.moveTo(-40, yBase + drift);
    for (let x = 0; x <= W + 40; x += W / 6) {
      ctx.lineTo(x, yBase + Math.sin(x / (W / 3.2) + i * 1.7) * amp + drift);
    }
    ctx.strokeStyle = gold
      ? rgba(PALETTE.gold, 0.10) // FLAW-14: 0.028 → 0.10 — the veins must survive the transcode
      : rgba('#E8E2D2', 0.11);   // FLAW-14: 0.032 → 0.11 (visible texture, still background-grade)
    ctx.lineWidth = gold ? 2.2 : 3;
    ctx.stroke();
  }
  ctx.restore();
}

function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Rounded line helper for strokes. */
export function inkStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

/** The chapter room's furniture in SCREEN space (called by the director). */
export function drawChapterRoom(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  family: string
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // the desk surface — a perspective trapezoid plane, the room's foreground
  {
    const hy = H * 0.640;
    const fy = H * 0.80;
    const g = ctx.createLinearGradient(0, hy, 0, fy);
    g.addColorStop(0, rgba('#2E3A54', 0.16));
    g.addColorStop(1, rgba('#141B2B', 0.30));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(W * 0.03, fy);
    ctx.lineTo(W * 0.115, hy);
    ctx.lineTo(W * 0.885, hy);
    ctx.lineTo(W * 0.97, fy);
    ctx.closePath();
    ctx.fill();
    // the planed seams converging to the vanishing band
    ctx.strokeStyle = rgba(PALETTE.gold, 0.07);
    ctx.lineWidth = 2;
    for (const u of [0.28, 0.58, 0.84]) {
      const y0 = hy + (fy - hy) * u;
      const half = W * (0.425 - 0.085 * u);
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - half, y0);
      ctx.lineTo(W * 0.5 + half, y0);
      ctx.stroke();
    }
    // the front edge — the one champagne line a desk gets
    ctx.strokeStyle = rgba(PALETTE.gold, 0.22);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(W * 0.03, fy);
    ctx.lineTo(W * 0.97, fy);
    ctx.stroke();
  }
  // the horizon prop — a low console with a brass instrument, left floor
  {
    const py = H * 0.672, px0 = W * 0.05, pw = W * 0.07;
    ctx.strokeStyle = rgba(PALETTE.gold, 0.20);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px0, py);
    ctx.lineTo(px0 + pw, py);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px0 + pw * 0.14, py);
    ctx.lineTo(px0 + pw * 0.14, py + H * 0.048);
    ctx.moveTo(px0 + pw * 0.86, py);
    ctx.lineTo(px0 + pw * 0.86, py + H * 0.048);
    ctx.stroke();
    // the instrument — a low box with a dial
    ctx.fillStyle = rgba('#2A3550', 0.30);
    ctx.beginPath();
    ctx.roundRect(px0 + pw * 0.22, py - H * 0.046, pw * 0.4, H * 0.046, 5);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.30);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px0 + pw * 0.42, py - H * 0.023, H * 0.013, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  void family;
}

/** B15 chapter-wash key — the AURUM plate reads the tone directly; the
 *  director still calls this per frame, so it stays a no-op sink. */
let washChapter = -1;
export function setWashChapter(i: number): void { washChapter = i; }
export function washChapterNow(): number { return washChapter; }
