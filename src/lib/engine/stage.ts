/**
 * stage.ts — THE AURUM STAGE WORLD.
 *
 * The old film's empty light field became "the desk". This film's field
 * becomes THE PRIVATE OFFICE AT DUSK — a three-plane stage world that every
 * scene inherits (called from paintBg, so it is structural, not per-scene):
 *
 *   1. THE FLOOR PLANE — the room's floor: a warm-dark plane below the
 *      horizon with a champagne horizon crest and perspective board lines
 *      (gold whisper). Figures STAND ON a ground; the frame gains depth.
 *   2. THE ARCHITECTURE BAND — tall wall paneling silhouettes in the upper
 *      field with champagne edge highlights: the office wall behind every
 *      scene. Tuned per family (data rooms quieter than host rooms).
 *   3. THE DESK EDGE — a soft foreground rail at the frame's foot with a
 *      gold rim: the camera looks over a desk edge.
 *
 * VALUE DISCIPLINE: on the dark field the furniture draws as LIGHT (gold /
 * ivory strokes at 4-10% alpha over the navy) — structure, never a competing
 * mass. Scrub-safe: every position is a pure function of (W, H) and a
 * family-seeded hash.
 */

import { rgba, PALETTE } from './theme';
import { hash01 } from './easing';
import { frameContext, type FrameFamily } from './composition';

/** per-family stage tuning: [horizonY, panelCount, panelAlpha, floorAlpha]
 *  B5 FIX (market review §2.1 — THE STAGE IS A VOID): the "private office at
 *  dusk" shipped at 4–11% alpha and was invisible at feed scale — the figure
 *  floated on a thin line in a dark field. Every register rises to the band
 *  where the room READS on the 320px twin: panels ~2x, floors ~2x. The value
 *  law still holds (furniture is LIGHT, never a competing mass) — these are
 *  the premiums the film's own design system promised on screen. */
const STAGE_TABLE: Record<FrameFamily, {
  horizonY: number;      // fraction of H where the floor begins
  panels: number;        // how many wall panels
  panelAlpha: number;    // the wall band's alpha ceiling
  floorAlpha: number;    // the floor plane's lightening
  floorLines: number;    // perspective lines on the floor
}> = {
  // A14/U5 (audit — THE VOID ROOM): every register rises one step and each
  // family gains a committed furniture kit (the shelf + book masses, and a
  // window-light parallelogram on the floor) — the office must EXIST at the
  // 320px twin, not hover as a void with a lamp dot. Still sub-contention:
  // the room is structure at 0.30-0.44 alpha, never a competing mass.
  host:      { horizonY: 0.70, panels: 5, panelAlpha: 0.62, floorAlpha: 0.46, floorLines: 4 }, // U5: the office reads at feed scale
  data:      { horizonY: 0.72, panels: 4, panelAlpha: 0.48, floorAlpha: 0.38, floorLines: 3 }, // U5
  statement: { horizonY: 0.74, panels: 3, panelAlpha: 0.42, floorAlpha: 0.36, floorLines: 2 }, // U5
};

/** scenes that own their own ground keep the atmosphere, yield the lines
 *  B5: the floor lightening rises with the table — these rooms stop
 *  reading as voids behind their set pieces. */
const STAGE_SCENE_OVERRIDES: Record<string, Partial<{ floorLines: number; floorAlpha: number; horizonY: number }>> = {
  balanceScale: { floorLines: 2, floorAlpha: 0.11 },
  stackDiagram: { floorLines: 0, floorAlpha: 0.09 },
  trioColumns: { floorLines: 0, floorAlpha: 0.09 },
  scorecard: { floorLines: 0, floorAlpha: 0.09 },
  stateMap: { floorLines: 0, floorAlpha: 0.09 },
};

export function drawStageWorld(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number
): void {
  const family = frameContext().family;
  const sceneType = frameContext().sceneType;
  const ov = STAGE_SCENE_OVERRIDES[sceneType] ?? {};
  const base = STAGE_TABLE[family];
  const st = {
    horizonY: ov.horizonY ?? base.horizonY,
    panels: base.panels,
    panelAlpha: base.panelAlpha,
    floorAlpha: ov.floorAlpha ?? base.floorAlpha,
    floorLines: ov.floorLines ?? base.floorLines,
  };
  const horizonY = H * st.horizonY;

  // ── 1. THE FLOOR PLANE ────────────────────────────────────────────────
  // the floor LIGHTENS gently below the horizon (a lit plane in a dark room)
  let g = ctx.createLinearGradient(0, horizonY - H * 0.02, 0, H);
  g.addColorStop(0, rgba('#3A4763', 0));
  g.addColorStop(0.28, rgba('#3A4763', st.floorAlpha));
  g.addColorStop(1, rgba('#2E3A54', st.floorAlpha * 0.9));
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY - H * 0.02, W, H - horizonY + H * 0.02);
  // the horizon crest — a champagne line the room is lit by (18px band,
  // never a hard 1px rule: a band is a PLANE)
  g = ctx.createLinearGradient(0, horizonY - H * 0.014, 0, horizonY + H * 0.004);
  g.addColorStop(0, rgba(PALETTE.gold, 0));
  g.addColorStop(0.6, rgba(PALETTE.gold, 0.16));
  g.addColorStop(1, rgba(PALETTE.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY - H * 0.014, W, H * 0.018);
  // perspective floor lines — champagne whisper, converging under frame centre
  const vpx = W * 0.5;
  const vpy = horizonY;
  ctx.strokeStyle = rgba(PALETTE.gold, st.floorAlpha * 0.9);
  ctx.lineWidth = Math.max(3, W * 0.0022);
  for (let i = 0; i < st.floorLines; i++) {
    const spread = 0.28 + hash01(i * 7.3 + 11) * 0.9;
    const footX = W * (0.06 + spread * 0.88);
    ctx.beginPath();
    ctx.moveTo(vpx + (footX - vpx) * 0.18, vpy + H * 0.008);
    ctx.lineTo(footX, H);
    ctx.stroke();
  }

  // ── 1b. THE FURNITURE KIT (A14/U5 — THE ROOM EXISTS) ────────────────────
  // One committed shelf with five book masses on the upper-left wall, and
  // a window-light parallelogram on the floor — the two pieces that turn
  // "a field" into "a private office at dusk". Deterministic per family,
  // static (no per-frame drift), sub-contention alpha.
  {
    const shelfY = H * 0.205;
    const shelfX0 = W * 0.052, shelfW = W * 0.155;
    const shelfA = family === 'statement' ? 0.16 : 0.22;
    // the shelf line
    ctx.strokeStyle = rgba(PALETTE.gold, shelfA);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(shelfX0, shelfY);
    ctx.lineTo(shelfX0 + shelfW, shelfY);
    ctx.stroke();
    // five book masses — heights/colors from the family hash, leaning one
    ctx.fillStyle = rgba('#3A4763', shelfA);
    const bh2 = H * 0.052;
    for (let bi = 0; bi < 5; bi++) {
      const bw2 = shelfW / 7.2;
      const bx2 = shelfX0 + shelfW * 0.10 + bi * (bw2 * 1.34);
      const hMul = 0.78 + hash01(bi * 17.3 + (family === 'host' ? 5 : 9)) * 0.34;
      ctx.fillRect(bx2, shelfY - bh2 * hMul, bw2, bh2 * hMul);
    }
    // the leaning book — a thin rotated mass at the row's end
    ctx.save();
    ctx.translate(shelfX0 + shelfW * 0.92, shelfY);
    ctx.rotate(-0.16);
    ctx.fillRect(0, -bh2 * 0.9, shelfW / 11, bh2 * 0.9);
    ctx.restore();
    // the window-light parallelogram on the floor — the room's second light
    const wlY = horizonY + H * 0.055;
    const wlA = family === 'host' ? 0.10 : 0.07;
    ctx.fillStyle = rgba('#C9A25E', wlA);
    ctx.beginPath();
    ctx.moveTo(W * 0.615, wlY);
    ctx.lineTo(W * 0.785, wlY);
    ctx.lineTo(W * 0.865, H * 0.955);
    ctx.lineTo(W * 0.655, H * 0.955);
    ctx.closePath();
    ctx.fill();
  }

  // ── 2. THE ARCHITECTURE BAND ──────────────────────────────────────────
  // the office wall behind every scene: tall panel silhouettes with a lit
  // champagne edge. Deterministic placement, sub-contention alphas.
  const bandTop = H * 0.10;
  const bandBottom = horizonY - H * 0.03;
  for (let i = 0; i < st.panels; i++) {
    const u = hash01(i * 13.7 + 3);
    const wBand = W * (0.05 + hash01(i * 5.1 + 29) * 0.035);
    const x = W * (0.10 + u * 0.80) - wBand / 2;
    const a = st.panelAlpha * (0.75 + hash01(i * 3.3) * 0.5);
    const breathe = Math.sin(t / 7000 + i * 2.1) * 0.010;
    // the panel mass
    g = ctx.createLinearGradient(0, bandTop, 0, bandBottom);
    g.addColorStop(0, rgba('#2E3A54', 0));
    g.addColorStop(0.35, rgba('#2E3A54', Math.max(0, a + breathe)));
    g.addColorStop(0.85, rgba('#26314A', a * 0.5));
    g.addColorStop(1, rgba('#26314A', 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, bandTop, wBand, bandBottom - bandTop);
    // the lit edge — one champagne hairline on the panel's left
    ctx.strokeStyle = rgba(PALETTE.gold, a * 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 1, bandTop + (bandBottom - bandTop) * 0.12);
    ctx.lineTo(x + 1, bandBottom - (bandBottom - bandTop) * 0.10);
    ctx.stroke();
  }

  // ── 3. THE DESK EDGE ──────────────────────────────────────────────────
  // the frame's foot: a foreground rail with a gold rim
  g = ctx.createLinearGradient(0, H - H * 0.075, 0, H);
  g.addColorStop(0, rgba(PALETTE.shadow, 0));
  g.addColorStop(1, rgba(PALETTE.shadow, 0.42));
  ctx.fillStyle = g;
  ctx.fillRect(0, H - H * 0.075, W, H * 0.075);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.10);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H - H * 0.072);
  ctx.lineTo(W, H - H * 0.072);
  ctx.stroke();
}
