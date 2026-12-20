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

import { rgba, PALETTE, roundRect } from './theme';
import { hash01, hashStr } from './easing';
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
  // R13 (X2): the per-beat variant seed — every arrangement term below
  // (floor-line feet, book masses, shelf band, chair spacing) re-seeds from
  // (sceneKey, beatIndex) so consecutive beats render different rooms.
  const beatSeed = hashStr(String(frameContext().sceneKey) + ':' + (frameContext().beatIndex ?? 0));
  const beatSeedFloor = beatSeed;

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
    const spread = 0.28 + hash01(i * 7.3 + 11 + beatSeedFloor * 131) * 0.9;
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
  // U6 fix (visual-quality fix pass — THE ROOM ROTATES): one room rendered
  // behind all 94 beats for 22.5 minutes (review §Role 2/8). The stage now
  // rotates THREE room silhouettes per act from the SAME palette tokens —
  // office (the default), library (acts I-II evidence: stacked shelves +
  // ladder), boardroom (acts IV/VI decisions: table edge + chair backs) —
  // so act changes read as locations, never as a new color. Same alphas,
  // same light law; the brand never drifts.
  {
    const chapter = frameContext().chapter ?? 0;
    // R13 (X2 — THE PER-BEAT FURNITURE SEED): the room kit re-arranges per
    // beat from (sceneKey, beatIndex) — beatSeed/beatSeedFloor are defined
    // above with the floor plane. Same kit, same alphas, same light law.
    const roomKind = chapter === 1 || chapter === 2 ? 'library'
      : chapter === 4 || chapter === 6 ? 'boardroom' : 'office';
    const shelfY = H * 0.205;
    const shelfX0 = W * (0.052 + beatSeed * 0.035), shelfW = W * 0.155;
    // F11 FIX (visual review — THE INVISIBLE ROOM ROTATION): the three-room
    // kit shipped within a few luminance points of the field (shelf alpha
    // 0.16-0.22, book mass #3A4763 at that alpha) — flipping between act
    // frames showed no location change (review sheets 3-9, High). Every
    // register lifts one CLEAR value step: shelves 0.34/0.28, book mass
    // #46547A at 0.44, boardroom table/chairs +1 step, ladder 0.32. Same
    // tokens, same light law — the rotation finally reads as locations.
    // Benchmark: "the chapter reset must be visible at phone brightness"
    // (review Part 2 F11; art-direction role law).
    const shelfA = family === 'statement' ? 0.28 : 0.34;
    // REVIEW U9 residual (independent panel): the top shelf hairline drew in
    // EVERY room, so the boardroom still shared the library's shelf-wall
    // shell (ch1 vs ch6 read as one set re-graded). The hairline now belongs
    // to the shelved rooms only; the boardroom stands on table + chairs.
    if (roomKind !== 'boardroom') {
      ctx.strokeStyle = rgba(PALETTE.gold, shelfA);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(shelfX0, shelfY);
      ctx.lineTo(shelfX0 + shelfW, shelfY);
      ctx.stroke();
    }
    // five book masses — heights/colors from the family hash, leaning one
    ctx.fillStyle = 'rgba(70, 84, 122, 0.44)';
    const bh2 = H * 0.052;
    if (roomKind === 'boardroom') {
      // the boardroom: no wall shelf — a long table edge at the horizon
      // with three chair-back silhouettes behind it
      const tY = horizonY + H * 0.012;
      ctx.fillStyle = 'rgba(38, 49, 74, 0.62)';
      ctx.fillRect(W * 0.16, tY, W * 0.80, H * 0.030);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(W * 0.16, tY);
      ctx.lineTo(W * 0.96, tY);
      ctx.stroke();
      // F12: the table's contact band — a soft floor shadow under the
      // table edge so the mass anchors to the floor plane instead of
      // floating (review F12, Medium).
      ctx.fillStyle = 'rgba(7, 11, 18, 0.35)';
      ctx.fillRect(W * 0.16, tY + H * 0.030, W * 0.80, H * 0.014);
      for (let ci = 0; ci < 3; ci++) {
        const cx2 = W * (0.30 + ci * 0.22 + (beatSeed - 0.5) * 0.06);
        const cw2 = W * 0.052, ch2 = H * 0.075;
        ctx.fillStyle = 'rgba(46, 58, 84, 0.58)';
        roundRect(ctx, cx2 - cw2 / 2, tY - ch2, cw2, ch2, 12);
        ctx.fill();
        ctx.strokeStyle = rgba(PALETTE.gold, 0.34);
        ctx.lineWidth = 1.8;
        roundRect(ctx, cx2 - cw2 / 2, tY - ch2, cw2, ch2, 12);
        ctx.stroke();
      }
    } else {
      const bookRows = roomKind === 'library' ? 2 : 1;
      for (let row = 0; row < bookRows; row++) {
        const sy = shelfY + row * H * 0.115;
        const books = roomKind === 'library' ? 8 : 5;
        for (let bi = 0; bi < books; bi++) {
          const bw2 = shelfW / (books + 2.2);
          const bx2 = shelfX0 + shelfW * 0.10 + bi * (bw2 * 1.30);
          const hMul = 0.78 + hash01(bi * 17.3 + row * 31 + beatSeed * 97 + (family === 'host' ? 5 : 9)) * 0.34;
          ctx.fillRect(bx2, sy - bh2 * hMul, bw2, bh2 * hMul);
        }
        // the leaning book — a thin rotated mass at the row's end
        ctx.save();
        ctx.translate(shelfX0 + shelfW * 0.92, sy);
        ctx.rotate(-0.16);
        ctx.fillRect(0, -bh2 * 0.9, shelfW / 11, bh2 * 0.9);
        ctx.restore();
        // the shelf line under each row (the library's second band)
        if (row > 0) {
          ctx.strokeStyle = rgba(PALETTE.gold, shelfA);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(shelfX0, sy);
          ctx.lineTo(shelfX0 + shelfW, sy);
          ctx.stroke();
        }
      }
      if (roomKind === 'library') {
        // the ladder — two rails + rungs leaning at the shelf's right end
        const lX = shelfX0 + shelfW + W * 0.012;
        ctx.strokeStyle = rgba(PALETTE.gold, 0.32); // F11: lifted from 0.20 — the ladder must read as furniture
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lX, shelfY + H * 0.24);
        ctx.lineTo(lX + W * 0.035, shelfY - H * 0.02);
        ctx.moveTo(lX + W * 0.052, shelfY + H * 0.24);
        ctx.lineTo(lX + W * 0.087, shelfY - H * 0.02);
        for (let ri = 0; ri < 4; ri++) {
          const u = 0.2 + ri * 0.22;
          const ry2 = shelfY + H * 0.24 - H * 0.26 * u;
          ctx.moveTo(lX + W * 0.035 * u, ry2);
          ctx.lineTo(lX + W * 0.035 * u + W * 0.052, ry2);
        }
        ctx.stroke();
      }
    }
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
    // R20 (F-1203 — THE LIGHT HAS A SOURCE): the floor parallelogram was
    // unmotivated — a bright trapezoid from nowhere. The window it falls
    // FROM now exists on the wall above it: a tall arched frame with two
    // mullions, warm glass at the same whisper register. Alphas live in the
    // fills (not multiplied into globalAlpha — the shipped double-multiply
    // rendered the window at ~0.04 effective, invisible on the probe).
    {
      const wx0 = W * 0.625, wx1 = W * 0.775, wTop = horizonY - H * 0.175;
      // the glass
      ctx.fillStyle = rgba('#D8B577', 0.20);
      ctx.beginPath();
      ctx.moveTo(wx0, horizonY - H * 0.02);
      ctx.lineTo(wx0, wTop + H * 0.045);
      ctx.quadraticCurveTo((wx0 + wx1) / 2, wTop - H * 0.02, wx1, wTop + H * 0.045);
      ctx.lineTo(wx1, horizonY - H * 0.02);
      ctx.closePath();
      ctx.fill();
      // the frame + mullions
      ctx.strokeStyle = rgba(PALETTE.gold, 0.50);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx0, horizonY - H * 0.02);
      ctx.lineTo(wx0, wTop + H * 0.045);
      ctx.quadraticCurveTo((wx0 + wx1) / 2, wTop - H * 0.02, wx1, wTop + H * 0.045);
      ctx.lineTo(wx1, horizonY - H * 0.02);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo((wx0 + wx1) / 2, wTop + H * 0.008);
      ctx.lineTo((wx0 + wx1) / 2, horizonY - H * 0.02);
      ctx.moveTo(wx0 + (wx1 - wx0) * 0.32, wTop + H * 0.06);
      ctx.lineTo(wx0 + (wx1 - wx0) * 0.32, horizonY - H * 0.02);
      ctx.moveTo(wx0 + (wx1 - wx0) * 0.68, wTop + H * 0.06);
      ctx.lineTo(wx0 + (wx1 - wx0) * 0.68, horizonY - H * 0.02);
      ctx.stroke();
      // the sill — one gold hairline the pool falls from
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx0 - W * 0.008, horizonY - H * 0.02);
      ctx.lineTo(wx1 + W * 0.008, horizonY - H * 0.02);
      ctx.stroke();
    }
  }

  // ── 1c. H1 fix (visual-quality fix pass): THE STATEMENT ROOM'S DESK ────
  // The statement frames (bigText payoffs, stamps, quotes) staged a bare
  // right-lower floor: half the stage empty behind 84-100px serif (the
  // review's H-1: "bigText scenes leave large dead margins"). A foreground
  // desk edge with a closed ledger and a fountain pen — the film's own
  // subject — now owns that corner at sub-contention alpha: props match
  // the finance idea (the ledger IS the document), furniture stays LIGHT
  // per the value-discipline law. Deterministic per family; static.
  if (family === 'statement') {
    const dx0 = W * 0.635, dy0 = H * 0.845, dw = W * 0.30, dh = H * 0.115;
    // the desk slab — a gold-rimmed edge like the frame-foot rail
    // REVIEW FIX (independent-review residual): the slab's gold rim at 0.30
    // read as an EMPTY UI CARD at the caption row (174s pair). Furniture
    // register: quieter rim, lighter fill.
    ctx.fillStyle = rgba('#26314A', 0.40);
    roundRect(ctx, dx0, dy0, dw, dh, 10);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.16);
    ctx.lineWidth = 2.4;
    roundRect(ctx, dx0, dy0, dw, dh, 10);
    ctx.stroke();
    // the closed ledger — navy cover, ivory page block, gold ribbon
    const lx = dx0 + dw * 0.16, ly = dy0 - H * 0.052, lw2 = dw * 0.30, lh2 = H * 0.058;
    // REVIEW FIX: the ledger shipped cover-on-slab dark-on-dark — at feed
    // scale it read as an EMPTY plate. One value step up on the cover, a
    // visible page block and two gold title rules: the prop reads as the
    // document it is (props match the finance idea).
    ctx.fillStyle = rgba('#33415F', 0.96);
    roundRect(ctx, lx, ly, lw2, lh2, 6);
    ctx.fill();
    ctx.fillStyle = rgba('#EFE8D8', 0.72); // the page block peeking at the fore-edge
    ctx.fillRect(lx + lw2 - 6, ly + 3, 5, lh2 - 6);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
    ctx.lineWidth = 2;
    roundRect(ctx, lx, ly, lw2, lh2, 6);
    ctx.stroke();
    ctx.strokeStyle = rgba(PALETTE.goldInk, 0.5); // the cover's title rules
    ctx.lineWidth = 3;
    for (const tr of [0.32, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(lx + 12, ly + lh2 * tr);
      ctx.lineTo(lx + lw2 * 0.62, ly + lh2 * tr);
      ctx.stroke();
    }
    // the ribbon marker
    ctx.fillStyle = rgba(PALETTE.down, 0.5);
    ctx.fillRect(lx + lw2 * 0.62, ly + lh2, 7, lh2 * 0.34);
    // the fountain pen — one ivory barrel, one gold nib line
    const px0 = dx0 + dw * 0.56, py0 = dy0 + dh * 0.30;
    ctx.save();
    ctx.translate(px0, py0);
    ctx.rotate(-0.10);
    ctx.fillStyle = rgba('#EFE8D8', 0.5);
    roundRect(ctx, 0, 0, dw * 0.26, 7, 3.5);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dw * 0.26, 3.5);
    ctx.lineTo(dw * 0.26 + 14, 3.5);
    ctx.stroke();
    ctx.restore();
  }

  // ── 1d. ART-1 FIX (independent panel round 2 — THE DEAD QUADRANT) ─────
  // The host and bigText frames left the bottom-right corner as bare floor
  // (right of the caption pill: only the window-light parallelogram's tail —
  // no furniture ink; the panel's near-empty quadrant at 56s / 190s). A
  // RIGHT-SIDE READING TABLE with a ledger stack mirrors the left furniture
  // language — light-gold hairlines + navy masses, same background register
  // (this runs inside paintBg, so it is behind every scene's content) — so
  // the corner carries committed mass on exactly the two scene types the
  // panel sampled. Deterministic per (W, H); static; sub-contention alpha.
  // sceneType comes from frameContext() (already read above) — no signature
  // change, no caller edits.
  if (sceneType === 'host' || sceneType === 'bigText') {
    const rx0 = W * 0.735, rx1 = W * 0.925; // the tabletop's span
    const rTop = H * 0.80;                  // the top surface's back edge
    const rFoot = H * 0.935;                // where the legs meet the floor
    // the tabletop — a slight perspective trapezoid (front edge wider),
    // lighter than the field like the floor plane's lit band
    ctx.fillStyle = rgba('#2E3A54', 0.55);
    ctx.beginPath();
    ctx.moveTo(rx0 + W * 0.008, rTop);
    ctx.lineTo(rx1 - W * 0.008, rTop);
    ctx.lineTo(rx1 + W * 0.006, rTop + 22);
    ctx.lineTo(rx0 - W * 0.006, rTop + 22);
    ctx.closePath();
    ctx.fill();
    // the front edge — navy band with the gold rim the desk-edge rail uses
    ctx.fillStyle = rgba('#26314A', 0.62);
    ctx.fillRect(rx0 - W * 0.006, rTop + 22, rx1 - rx0 + W * 0.012, 12);
    ctx.strokeStyle = rgba(PALETTE.gold, 0.42);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(rx0 - W * 0.006, rTop + 22);
    ctx.lineTo(rx1 + W * 0.006, rTop + 22);
    ctx.stroke();
    // legs — gold hairlines like the shelf/bench language, contact shadows
    ctx.strokeStyle = rgba(PALETTE.gold, 0.30);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx0 + W * 0.010, rTop + 34);
    ctx.lineTo(rx0 + W * 0.014, rFoot);
    ctx.moveTo(rx1 - W * 0.010, rTop + 34);
    ctx.lineTo(rx1 - W * 0.014, rFoot);
    ctx.stroke();
    ctx.fillStyle = rgba('#070B12', 0.35);
    for (const fx of [rx0 + W * 0.014, rx1 - W * 0.014]) {
      ctx.beginPath();
      ctx.ellipse(fx, rFoot + 4, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // the LEDGER STACK — three closed ledgers on the tabletop's right half;
    // the statement desk's ledger language (navy cover, ivory page block,
    // gold rim, title rules + ribbon on the top ledger)
    const lw3 = W * 0.082;
    for (let li = 0; li < 3; li++) {
      const lbw = lw3 - li * W * 0.008;
      const lbx = rx1 - lbw - W * 0.012 + li * W * 0.004;
      const lby = rTop + 14 - (li + 1) * 13;
      const lbh = 15;
      ctx.fillStyle = rgba('#33415F', 0.88);
      roundRect(ctx, lbx, lby, lbw, lbh, 4);
      ctx.fill();
      ctx.fillStyle = rgba('#EFE8D8', 0.6); // the page block at the fore-edge
      ctx.fillRect(lbx + lbw - 5, lby + 2, 4, lbh - 4);
      ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
      ctx.lineWidth = 1.8;
      roundRect(ctx, lbx, lby, lbw, lbh, 4);
      ctx.stroke();
      if (li === 2) {
        // the top ledger's title rules + ribbon marker
        ctx.strokeStyle = rgba(PALETTE.goldInk, 0.5);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lbx + 10, lby + 6);
        ctx.lineTo(lbx + lbw * 0.6, lby + 6);
        ctx.stroke();
        ctx.fillStyle = rgba(PALETTE.down, 0.5);
        ctx.fillRect(lbx + lbw * 0.55, lby + lbh, 6, 8);
      }
    }
    // the pen cup — one navy cup, two gold pen hairlines (the desk's pen)
    const pcx = rx0 + W * 0.030;
    ctx.fillStyle = rgba('#26314A', 0.62);
    roundRect(ctx, pcx, rTop - 12, 26, 24, 5);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.gold, 0.4);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pcx + 8, rTop - 12);
    ctx.lineTo(pcx + 5, rTop - 30);
    ctx.moveTo(pcx + 17, rTop - 12);
    ctx.lineTo(pcx + 21, rTop - 27);
    ctx.stroke();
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
