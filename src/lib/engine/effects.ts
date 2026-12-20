/**
 * Light premium effects: bokeh particle field, floating motes, light rays,
 * film grain tile, soft vignette (bright edges), sparkle bursts, K motif glow.
 */

import { clamp01, drift, easeOutBack, easeOutCubic, hash01, hashRange, springTo } from './easing';
import { PALETTE, rgba, glowBlob, hexLerp } from './theme';
import { AMP, HERO, K3D } from './perception';

// ── v3 (panel P1-2): parallax camera state ─────────────────────────────────────
// cameraV2 scaled the whole frame uniformly — bokeh, cards and host all
// moved at the same rate, so a push-in read as the picture "breathing". The
// background planes now counter-drift so they move at ~BG_PARALLAX of the
// camera — instant depth, deterministically. Written by director.cameraV2
// once per frame BEFORE the scene drawer runs; a pure function of (gt,
// groupDur) so scrub-determinism is preserved exactly.
export const camState = {
  dx: 0, dy: 0, scale: 1,
  /** F-19 (THE CARD OWNS THE FRAME): 0..1 veil while a chapter card is up —
   *  the incoming scene's host draws at 1-veil alpha so the overlay never
   *  traps a half-veiled figure. Published by director.drawFrame. */
  cardVeil: 0,
  /** PHASE 3 (audit §8 — THE CHARACTER EXIT): the fourth exit grammar.
   *  director.cameraV2 publishes the exit progress (0..1) when the group's
   *  rotation lands on exitStyle 3; scenes-host walks the host OFF the
   *  stage on it (the host walks the scene, taking the last word with
   *  him) while the camera HOLDS — camera-only exits are why scene changes
   *  felt like slide transitions. 0 = no character exit this frame. */
  exitCharP: 0,
};
// BLUEPRINT Phase 5: the GUARD camera — the steady-state transform the
// collision guard asserts against (pre-reaction: the 1.2s emotional beats
// are punch-class transients, exempt exactly like scalePunch). Published
// by director.cameraV2 alongside camState.
export const guardCamState = { dx: 0, dy: 0, scale: 1 };

/** Background planes move at this fraction of camera motion (0 = frozen bg). */
export const BG_PARALLAX = 0.45;

/**
 * 100-JUDGE PANEL / Phase 3 item 5 — PLANE SEPARATION BEYOND HOSTS (report
 * §6 Phase 3, p.17: "Extend the parallax differential to the K, hero racks,
 * and chart columns (they already ride camState; add per-object depth
 * factors in the scene drawers). Most frames gain a second depth cue.").
 *
 * depthShift(): the per-object parallax offset for a given depth factor —
 * camera motion COMPLEMENT (an object at depth d travels at d× the camera;
 * the background counter-drifts at BG_PARALLAX, mid objects sit between).
 * Pure function of camState; call sites translate by the returned delta
 * BEFORE drawing, and the guard registers the shifted rect (the guard
 * camera publish happens after the drawers — depth factors ride inside
 * the frame's own guard pass).
 */
export function depthShift(depth: number): { dx: number; dy: number; scale: number } {
  // PLAYBOOK T3 (report §8.5 — PARALLAX ON THE DATA PLANES): the
  // differential was invisible whenever the camera move itself was small,
  // because both terms scaled with the same quiet motion. The depth factor
  // now AMPLIFIES with the camera's own gesture: when camState reports a
  // big move (hero beats, reaction windows — |scale-1| large or |dx| big),
  // planes separate exactly then (0.4 × the hero amplitude, the report's
  // number); when the camera is quiet, planes hold (no idle shimmer).
  // Pure function of camState — scrub-determinism preserved exactly.
  const heroAmt = Math.min(1, Math.abs(camState.scale - 1) / 0.12 + Math.abs(camState.dx) / 90);
  const boost = 1 + 0.4 * heroAmt;
  const f = (depth - BG_PARALLAX) * boost; // motion RELATIVE to the background plane
  return {
    dx: camState.dx * f,
    dy: camState.dy * f,
    scale: 1 + (camState.scale - 1) * depth,
  };
}

// ── Grain (pre-rendered tiles, drawn once per frame at low alpha) ─────────────
// AUDIT-2 / 0.5 (report §10.1, M7): THREE-TILE FLICKER. One static tile
// stamped every frame read (the panel's word) as a paper texture overlay —
// "double-treating" the already-light composite. Real film grain is a
// different random field every frame: three pre-generated tiles cycled on
// a quantized clock restore the flicker for zero marginal render cost.
// Determinism survives because the tile choice is a pure function of t.
const GRAIN_TILES: Array<HTMLCanvasElement | OffscreenCanvas> = [];
const GRAIN_TILE_N = 3;

function getGrainTiles(size = 192): Array<HTMLCanvasElement | OffscreenCanvas> {
  if (GRAIN_TILES.length) return GRAIN_TILES;
  for (let k = 0; k < GRAIN_TILE_N; k++) {
    const c =
      typeof document !== 'undefined'
        ? document.createElement('canvas')
        : new OffscreenCanvas(size, size);
    c.width = size;
    c.height = size;
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    const img = g.createImageData(size, size);
    // BLUEPRINT Phase 4 (report §11): the grain's register rises to
    // GENUINELY VISIBLE on ivory plates — the tiles widen ±64 -> ±80 so
    // the three-tile flicker survives the platform transcode on a phone
    // (the audit measured the old stack at ~1-3 luminance levels:
    // "texture tax, no flicker seen"). The mechanism stays: three tiles,
    // overlay composite, quantized flicker clock.
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (hash01(i / 4 + k * 9241) - 0.5) * 160;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 96;
    }
    g.putImageData(img, 0, 0);
    GRAIN_TILES.push(c);
  }
  return GRAIN_TILES;
}

export function drawGrain(ctx: CanvasRenderingContext2D, W: number, H: number, alpha = 0.5, t = 0): void {
  const tiles = getGrainTiles();
  // tile cycles on a ~16.7ms quantized clock — a NEW random field every
  // frame at both 30 and 60 fps (frameIndex modulo three, by time): the
  // flicker the film needed.
  const tile = tiles[Math.floor(t / 16.67) % GRAIN_TILE_N] ?? tiles[0];
  ctx.save();
  ctx.globalAlpha = alpha;
  // AUDIT-2 / 0.5: composite switches soft-light → OVERLAY. Soft-light on
  // the film's near-white plates is arithmetically a no-op (sub-1/255 —
  // the same trap the report flagged in lightRays); overlay of a
  // 128±64-centred tile at these alphas lands the grain at
  // perceptible-but-barely AND makes the three-tile flicker measurable.
  ctx.globalCompositeOperation = 'overlay';
  const pat = ctx.createPattern(tile as CanvasImageSource, 'repeat');
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// ── Bokeh / mote particle field (parallax layers, deterministic) ─────────────
// AUDIT-2 / §10.4 (report Phase 3): the field is re-engineered, not
// supplemented — HALF the count (34 → 17), every disc CAMERA-SCALED
// (radius × camState.scale: the world zooms and the lens artifacts zoom
// with it — the flat-read fix), depth coupling kept. Fewer, larger, moving
// WITH the camera reads as a lens; many static rings read as a stencil.
export function bokehField(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: { intensity?: number; seed?: number; gold?: number } = {}
): void {
  const { intensity = 1, seed = 3 } = opts;
  // PHASE 3 (Fix 3): the `gold` param is accepted for call-site
  // compatibility but RETIRED — the gold bokeh lived in the sub-gate far
  // band (deleted below) and the frame's bright mass is its ONE gold hero
  // accent (the value-structure rule), never bokeh confetti.
  // BLUEPRINT Phase 4 (report §11): HALVE the count again (17 -> 9) and
  // DOUBLE the speed — few, confident, MOVING discs read as a lens;
  // many slow rings read as stamped confetti. The ring alpha floor
  // rises 0.26 -> 0.40 so the survivors register after the transcode.
  // 100-JUDGE AUDIT (Part 12.2): count lifted 9 → 14 — premium 2D
  // PREMIUM UPGRADE FIX 6 (100-judge critique §5.2): 14 → 36 — at 14 discs the
  // visible count at the 320px feed was ~5; at 36 it is ~12, the minimum at
  // which a lens-artifact field reads as a lens rather than confetti. Each disc
  // still gets a depth band, still camera-scaled, still varies by hash; only
  // the count rises.
  // PHASE 3 (Fix 3 — THE FURNITURE WHITELIST): 36 → 24 — the far-band third
  // (12 sub-gate fragments) is deleted; the two surviving bands still read
  // as a lens (≈8 visible at the 320px feed) without the noise tier.
  // P2 U11 (HALVE THE ATMOSPHERE — ONE BOKEH BAND): the two-band field
  // with chart-fragment interiors is deleted wholesale — the audit's
  // verdict ("soap bubbles over data") covers BOTH the fragment grammar
  // and the two-band stack. What survives: ONE band of large, very-low
  // alpha defocused discs (the classic lens read, no hard edges, no
  // fragment interiors), half the count. Vignette + grain continue on
  // figure frames — the atmosphere system is halved.
  const N = 10;
  // v3 (panel P1-2): motes counter-shift by the camera motion the background
  // did NOT follow, so the bokeh slides against the scene plane at ~0.45×.
  const camX2 = camState.dx * (1 - BG_PARALLAX);
  const camY2 = camState.dy * (1 - BG_PARALLAX);
  // AUDIT-ROUND-2 (fix 23 — BOKEH DEPTH BANDS): the ring alpha band was
  // 0.55-0.62 across ALL discs — a 7-percent spread the eye flattens; the
  // panel read the field as "the same stock circles pasted on every frame:
  // one size, one opacity, zero depth layering" / "UI watermarks, not
  // motion". THREE explicit depth bands now — NEAR (r≈60, alpha 0.75,
  // slight blur fill), MID (r≈40, alpha 0.50), FAR (r≈22, alpha 0.25, gold
  // rare) — one texture becomes a legible depth stack.
  // PHASE 3 VISUAL AUDIT (Fix 3 — THE FURNITURE WHITELIST): "any background
  // element that cannot survive the 320px gate is deleted." The FAR band
  // measures r 19-25px at 1080p → 3-4px at the 320px feed at 0.07 alpha —
  // sub-gate by every measure (size AND value): after the transcode it is
  // codec noise shaped like circles. DELETED, not faded — the field keeps
  // its two legible depth bands (near/mid) and drops 36 → 24 fragments.
  // The gold bokeh dies with the far band it lived in; the frame's bright
  // mass is the ONE gold hero accent (Fix 2's value structure — bokeh
  // never competes for brightness).
  for (let i = 0; i < N; i++) {
    const band = 0;                        // the ONE band (U11)
    const depth = 0.95;
    const speed = 16;
    const bx = (hash01(i * 3.7 + seed) * W + drift(t / 9000 + i * 3, i) * 40 * depth - camX2 * depth + W) % W;
    const by =
      (hash01(i * 7.1 + seed * 5) * H - (t / 1000) * speed - camY2 * depth + Math.sin(t / 5000 + i) * 20 + H * 4) % H;
    // v8: on a white canvas only the GOLD motes are visible — at 0.45
    // ratio they read as 'aged paper stains' (panel verdict). v8.1 recheck:
    // even capped at 0.28 the large gold motes still read as smudges — the
    // cap drops to 0.18 AND gold motes render at 0.72× radius with a
    // dimmer alpha ceiling: gold is a rare sparkle, never a stain. The
    // field itself is carried by teal-white.
    // PHASE 3 (Fix 3): gold bokeh RETIRED with the far band — the `gold`
    // param stays accepted for call-site compatibility but no longer draws
    // (the one-bright-mass rule: gold belongs to the frame's hero accent).
    const isGold = false;
    // AUDIT-2: every radius multiplies by camState.scale — the field now
    // participates in the camera (the "world zooms and the effects do
    // not" flat-read, fixed at every call site from one factor).
    const r = Math.min(
      (band === 0 ? 54 + hash01(i * 2.3) * 14 : 36 + hash01(i * 2.3) * 10)
        * (isGold ? 0.72 : 1),
      isGold ? 14 : 1e9
    ) * camState.scale;
    // the soft defocused disc — radial gradient, no hard edges, no
    // fragment interiors (U11: the fragments are deleted; the disc is
    // atmosphere at <=0.09 alpha, present at the feed, never a bubble
    // over the data — it sits in the frame's far air, camera-coupled)
    const discA = 0.085 * intensity;
    const g2 = ctx.createRadialGradient(bx, by, r * 0.15, bx, by, r);
    g2.addColorStop(0, rgba('#D8CBB0', discA));
    g2.addColorStop(0.75, rgba('#D8CBB0', discA * 0.6));
    g2.addColorStop(1, rgba('#D8CBB0', 0));
    ctx.save();
    ctx.translate(bx, by);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ── AUDIT-3 / §3.5 (report Phase 3.5 — DEPTH PAYOFF): FOREGROUND BOKEH ───────
/**
 * Two or three LARGE defocused discs drifting IN FRONT of the scene — the
 * Kurzgesagt depth-stack move the report describes: "a foreground leaf
 * passes over the subject". The background bokehField is a ring field
 * behind the content; this is its foreground partner — filled (defocused
 * = no hard edges), very low alpha (0.05–0.09 — atmosphere, never a
 * screen), large (60–110px), riding 1.35× the camera motion so the
 * foreground plane separates on every push and truck. Called by the
 * director AFTER the scene drawer and BEFORE the captions, so it passes
 * over the world but never over the reading surfaces. Pure function of
 * (t, camState) — scrub-determinism preserved.
 */
export function fgBokeh(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: { seed?: number; count?: number } = {}
): void {
  // 100-JUDGE AUDIT (Part 11.2 + 12.2 — MULTI-LAYER DEPTH-OF-FIELD).
  // Three foreground discs over a 20-minute video is too few. Premium
  // composition uses 8-12 foreground elements at varied depths, speeds
  // and sizes. PREMIUM UPGRADE FIX 6 (100-judge critique §5.2): 10 → 18
  // foreground discs so the lens-artifact field reads as a foreground plane.
  // Each disc gets a varied depth (0.75-1.25), varied speed coupling, and a
  // soft radial gradient fill (defocus, not hard stencil). The blur filter
  // is applied via offscreen canvas in the director's depth stack (see
  // drawFrame); here we just draw more varied discs.
  const { seed = 5, count = 18 } = opts;
  // 1.35× camera: foreground objects move MORE than the midground stage —
  // the differential the parallax planes were missing on the near side.
  const camX = camState.dx * 1.35;
  const camY = camState.dy * 1.35;
  // F28 (visual review — BOKEH OFF THE READING SURFACES): the discs were
  // free to bloom anywhere — at 0.075-0.13 alpha a 60-140px disc over a
  // card corner or headline read as a soap bubble ON the data (2:07, 7:57).
  // Discs now confine to the outer MARGINS: |x| keeps 260px from the
  // left/right edges' inner band and the bottom caption band never hosts
  // a disc. The lens plane survives; the reading surfaces stay clean.
  const MARGIN_X = 260;
  for (let i = 0; i < count; i++) {
    const depth = 0.75 + hash01(i * 3.1 + seed) * 0.5;
    const r = (62 + hash01(i * 7.7 + seed * 3) * 48) * depth * camState.scale;
    // slow diagonal drift + camera coupling; wraps at the frame edge
    let bx = (hash01(i * 5.9 + seed) * (W + 240) + Math.sin(t / 6400 + i * 2.1) * 34 - camX * depth + W + 240) % (W + 240) - 120;
    let by = (hash01(i * 11.3 + seed * 2) * (H + 240) + Math.cos(t / 7100 + i * 1.7) * 26 - camY * depth + H + 240) % (H + 240) - 120;
    // margin confinement: fold any disc that drifts into the central
    // reading zone onto the nearer margin band
    if (bx > MARGIN_X && bx < W - MARGIN_X) {
      bx = bx - MARGIN_X < W - MARGIN_X - bx ? MARGIN_X - (i % 3) * 60 : W - MARGIN_X + (i % 3) * 60;
    }
    if (by > H - 300) by = H - 300 - (i % 4) * 46;
    // BLUEPRINT Phase 4 (report Table 5 — "foreground bokeh: invisible
  // after transcode, no foreground plane felt"): the register rises
  // 0.05-0.09 -> 0.075-0.13 — the near lens plane finally READS on the
  // sparse host/walk frames (the feed panel's two weakest cells), while
  // staying under the captions and off the reading surfaces.
  const a = 0.075 + hash01(i * 13.7 + seed) * 0.055;
    const isGold = hash01(i * 4.3 + seed * 5) < 0.3;
    const g = ctx.createRadialGradient(bx, by, r * 0.25, bx, by, r);
    if (isGold) {
      g.addColorStop(0, rgba(PALETTE.gold, a * 0.9));
      g.addColorStop(1, rgba(PALETTE.gold, 0));
    } else {
      g.addColorStop(0, rgba('#CFC2A6', a));
      g.addColorStop(1, rgba('#CFC2A6', 0));
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    // the defocused edge — one soft ring, no hard stroke (defocus has no
    // hard edges; that is what makes it read as LENS, not drawing)
    ctx.strokeStyle = isGold ? rgba(PALETTE.gold, a * 0.55) : rgba('#CFC2A6', a * 0.55);
    ctx.lineWidth = Math.max(2, r * 0.10);
    ctx.beginPath();
    ctx.arc(bx, by, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// ── Soft light rays from top corner ─────────────────────────────────────────
export function lightRays(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opts: { alpha?: number; x?: number; hostX?: number; hostR?: number } = {}
): void {
  const { alpha = 0.5, x = W * 0.86, hostX = -1, hostR = 160 } = opts;
  // 100-JUDGE PANEL / Phase 3 item 4 — LIGHT SHAFTS THAT SUBJECTS CROSS
  // (report §6 Phase 3, p.17: "Move lightRays to scene-relative geometry
  // and darken the plate on one side when the host passes the shaft; one
  // gradient mask, no blur needed. Light becomes an event, not
  // wallpaper.").
  // SCENE-RELATIVE: the beam's anchor x is an argument (call sites pass
  // the ROOM's fixed light position in scene coords, e.g. the host
  // stage's window), and the beam now rides the camera's counter-drift —
  // lightRays paints INSIDE the scene transform in the drawers, so the
  // shaft moves with the room instead of being stamped on the screen.
  // THE CROSS EVENT: when the host's body (hostX ± hostR) overlaps the
  // shaft's ground band, the plate DARKENS on the far side of the
  // shaft — one linear gradient mask across the beam's land, deepest
  // at the beam foot, fading to clear at the frame edge. The host
  // visibly walks through light, and the room answers.
  const crossing = hostX >= 0 && Math.abs(hostX - x) < hostR + W * 0.09;
  if (crossing) {
    // the shadow plate on the far side of the shaft (the side the host
    // moves toward): a gradient from the beam line outward, cool slate
    // at 0.14 alpha at the beam fading to 0 by the edge — one mask, no
    // blur. The side is whichever the host has MORE of behind him.
    const shadowSide = hostX < x ? x : x; // plate starts at the beam either way
    const dir = hostX < x ? -1 : 1; // extend toward the far edge
    const edge = dir < 0 ? 0 : W;
    const plate = ctx.createLinearGradient(x, 0, edge, 0);
    plate.addColorStop(0, rgba(PALETTE.shadow, 0.14 * (alpha / 0.5)));
    plate.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.save();
    ctx.fillStyle = plate;
    ctx.beginPath();
    ctx.rect(Math.min(shadowSide, edge), 0, Math.abs(edge - shadowSide), H);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rot = -0.5 + Math.sin(t / 8000) * 0.04;
  ctx.translate(x, -80);
  ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    const wRay = 90 + i * 70;
    // AURUM: the shafts draw through 'screen' so they ADD warm light to the
    // dark field (overlay barely registers on navy); the register stays
    // gentle — candlelight through a library window, never a spotlight.
    const a = (0.16 + hash01(i) * 0.06) * alpha;
    const g = ctx.createLinearGradient(0, 0, 0, H * 1.3);
    g.addColorStop(0, rgba('#FFEFC9', a));
    g.addColorStop(1, rgba('#FFEFC9', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-wRay / 2, 0);
    ctx.lineTo(wRay / 2, 0);
    ctx.lineTo(wRay * 1.6 + 200, H * 1.3);
    ctx.lineTo(-wRay * 1.6 + 60, H * 1.3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ── 100-JUDGE PANEL / Phase 3 item 3 — DEPTH OF FIELD ON REACTION WINDOWS ────
// Report §6 Phase 3, p.17: "Render the background layer to a 960x540
// offscreen buffer, blur (stackblur-style, ~10px), composite under the
// sharp host during the three reaction windows." Implementation: the
// frame is DOWN-SAMPLED to 960x540 and blurred by the canvas pipeline's
// own smoothing (the stackblur-style approximation — a 3-tap pyramid:
// 1/2 → 1/4 → 1/8, each draw smoothing further, ~10px equivalent at
// full size), then composited back through a RADIAL MASK that leaves a
// clear disc over the host's head zone (the subject stays sharp; the
// world behind him collapses). One cached offscreen (960x540, exactly
// the report's buffer size); strength rides the reaction envelope's
// own clock, so the DOF breathes in with the push and out with it.
// Deterministic: a pure function of the pixels + (t, rP).
let DOF_BUF: HTMLCanvasElement | OffscreenCanvas | null = null;
function getDofBuf(): HTMLCanvasElement | OffscreenCanvas {
  if (DOF_BUF) return DOF_BUF;
  DOF_BUF =
    typeof document !== 'undefined'
      ? document.createElement('canvas')
      : new OffscreenCanvas(960, 540);
  DOF_BUF.width = 960;
  DOF_BUF.height = 540;
  return DOF_BUF;
}

export function dofPass(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  strength: number,
  subject: { x: number; y: number; r: number }
): void {
  const k = clamp01(strength);
  if (k < 0.02) return;
  const buf = getDofBuf();
  const g = buf.getContext('2d') as CanvasRenderingContext2D;
  // downsample (tap 1), then a smoothing re-draw pass (tap 2): the
  // pyramid blur — ~10px equivalent at full size, stackblur-style
  g.clearRect(0, 0, 960, 540);
  g.imageSmoothingQuality = 'high';
  g.drawImage(ctx.canvas, 0, 0, W, H, 0, 0, 960, 540);
  g.drawImage(buf, 0, 0, 960, 540, 0, 0, 480, 270);
  g.drawImage(buf, 0, 0, 480, 270, 0, 0, 960, 540);
  // composite the blurred world back, EXCLUDING the subject's disc
  // (the radial mask's clear core is the sharp host)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.arc(subject.x, subject.y, subject.r, 0, Math.PI * 2, true);
  ctx.clip('evenodd');
  ctx.globalAlpha = 0.85 * k;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(buf, 0, 0, 960, 540, 0, 0, W, H);
  // the soft edge: the same blurred field once more through the
  // transition annulus at a graded alpha ramp — inside the annulus the
  // blur fades from strong to none approaching the subject's disc, so
  // the transition reads as a lens, not a cutout. The ramp is drawn as
  // successive annulus bands (5 steps), each at descending alpha —
  // cheap, deterministic, no composite tricks that darken the plate.
  const STEPS = 5;
  for (let i = 0; i < STEPS; i++) {
    const rInner = subject.r + (subject.r * 1.2) * (i / STEPS);
    const rOuter = subject.r + (subject.r * 1.2) * ((i + 1) / STEPS);
    ctx.globalAlpha = 0.85 * k * (1 - i / STEPS);
    ctx.save();
    ctx.beginPath();
    ctx.arc(subject.x, subject.y, rOuter, 0, Math.PI * 2);
    ctx.arc(subject.x, subject.y, rInner, 0, Math.PI * 2, true);
    ctx.clip();
    ctx.drawImage(buf, 0, 0, 960, 540, 0, 0, W, H);
    ctx.restore();
  }
  ctx.restore();
}

// The bright-edge vignette (white at edges) is replaced with a standard
// dark-edge vignette (shadow at edges). The eye is drawn to the brightest
// part of the frame; darkening the edges pushes attention inward, toward
// the subject. The bright-edge read as "flash photography"; the dark-edge
// reads as cinematic focus. Uses PALETTE.shadow (cool slate-teal) at 0.25
// alpha — felt, not heavy.
export function lightVignette(ctx: CanvasRenderingContext2D, W: number, H: number, strength = 1): void {
  // PREMIUM UPGRADE FIX 4 (100-judge critique §5.1): vignette tightened.
  // Inner stop 0.6 → 0.45 of half-diagonal (starts earlier), corner alpha
  // 0.28 → 0.55 (visible cinematic focus on a phone screen in daylight,
  // where ambient wash reduces contrast another 30-40%). Restores the
  // attention-pushing dark-edge read.
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, rgba(PALETTE.shadow, 0));
  g.addColorStop(0.45, rgba(PALETTE.shadow, 0));
  // 100-JUDGE REPORT fix C2: corner alpha 0.55 → 0.62 — the edges carry
  // more of the frame's value structure (the film used 40 of its 255
  // luminance levels; the range is the point, not darkness).
  // PHASE-2 (report §11 Phase 2): corner alpha CUT 0.62 → 0.42 — the
  // report's prescribed 0.40-0.45 band. The corners stop drying the frame
  // into the grey-sage fog; the drawn alpha is this constant × the
  // call-site strength (the director's post-pass).
  // B6 (market review — TRANSCODE-SAFE VIGNETTE): 0.42 → 0.30 — on the
  // light ivory palette the 0.42 ring reads as dirt after the platform
  // re-encode; 0.30 keeps the pushed-in focus without the fog.
  g.addColorStop(1, rgba(PALETTE.shadow, 0.42 * strength)); // U9: corner depth lifted (0.30 → 0.42) — still subtle at strength 0.38-0.48
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ── Sparkle burst (count-up completions, record moments) ────────────────────
// AURUM: the burst particles are four-point star GLINTS in champagne gold —
// tiny struck-light sparks, not letterforms. Count capped at 10 per burst;
// radius and size ride camState.scale like everything else in the world.
export function sparkles(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  t0: number,
  opts: { count?: number; radius?: number; gold?: boolean } = {}
): void {
  const { count = 14, radius = 120, gold = true } = opts;
  const n = Math.min(count, 10); // ≤10 per burst
  const age = t - t0;
  logEvent(t0, t0 + 900, 'sparkles'); // U15: the burst's window
  if (age < 0 || age > 900) return;
  const p = age / 900;
  const cam = camState.scale;
  for (let i = 0; i < n; i++) {
    const ang = hash01(i * 12.9) * Math.PI * 2;
    const dist = radius * cam * (0.3 + hash01(i * 4.4) * 0.7) * easeOutCubic(p);
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist - p * 30 * cam;
    const a = (1 - p) * 0.85;
    const s = (5 + hash01(i * 7.7) * 6) * (1 - p * 0.6) * cam;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.rotate(hash01(i * 3.1) * Math.PI + p * 1.2);
    drawGlint(ctx, 0, 0, s, gold ? PALETTE.goldDisplay : PALETTE.upVivid);
    ctx.restore();
  }
}

// ── U15 (Frame Audit — THE EVENT GRID AS A RENDER GATE) ────────────────────
// Every visible event (data lands, rings, spark bursts, statement slams,
// shakes) registers its ACTIVE WINDOW here. The qa-sweep gate drains this
// log after a full-timeline pass and fails the render if any 2.5s window
// runs dark — the pacing law from the audit report, enforced by the engine.
export interface EngineEvent { from: number; to: number; kind: string }
const EVENT_LOG: EngineEvent[] = [];
/** U15: the ABSOLUTE film time of the frame currently being drawn — the
 *  scene drawers and effects run on beat-local clocks, so every logEvent
 *  input is a LOCAL offset that this clock converts to film time. Set by
 *  director.drawFrame at the top of every frame. */
let EVENT_CLOCK = 0;
export function setEventClock(absMs: number): void {
  EVENT_CLOCK = absMs;
}
export function logEvent(localFrom: number, localTo: number, kind: string): void {
  if (localTo > localFrom) EVENT_LOG.push({ from: EVENT_CLOCK + localFrom, to: EVENT_CLOCK + localTo, kind });
}
export function drainEventLog(): EngineEvent[] {
  const out = EVENT_LOG.slice();
  EVENT_LOG.length = 0;
  return out;
}
export function resetEventLog(): void {
  EVENT_LOG.length = 0;
}

/** A four-point star glint — the AURUM celebration particle. */
function drawGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  col: string
): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.18, y - s * 0.18, x + s, y);
  ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.18, x, y + s);
  ctx.quadraticCurveTo(x - s * 0.18, y + s * 0.18, x - s, y);
  ctx.quadraticCurveTo(x - s * 0.18, y - s * 0.18, x, y - s);
  ctx.closePath();
  ctx.fill();
}

// ── The watermark emblem (brand mark, background layer) ─────────────────────
/**
 * ONE crisp emblem — the fluted column, the film's mark of estate and
 * stewardship — top-right at whisper alpha with a one-light offset shadow.
 * Scenes that already carry their own brand object pass alpha = 0 (the
 * "or nothing" branch).
 */
export function kMotifs(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  alpha = 0.16
): void {
  if (alpha <= 0.01) return; // "or nothing" — the frame already carries the brand
  ctx.save();
  const x = Math.min(W - 300, W * 0.86 + Math.sin(t / 7000) * 8
    - camState.dx * (1 - BG_PARALLAX) * 0.6);
  const y = H * 0.20 + Math.cos(t / 6000) * 6;
  ctx.globalAlpha = alpha;
  drawEmblem3D(ctx, x, y, 56, 1, t, false);
  ctx.restore();
}

/**
 * 100-JUDGE PANEL / Phase 4 item 3 — THE COMPLEMENTARY CHAPTER ACCENT
 * (report §6 Phase 4, p.18: "Raise the chapter washes ... with a
 * complementary accent object per chapter (gold K, coral gauge, teal
 * racks). Room changes become narrative events."). chapterAccent draws
 * the chapter's OWN complement object at low alpha in the room's corner:
 * the gold chapters get a GOLD K (the brand object, far corner), the
 * coral (down) chapters get a tiny CORAL GAUGE dial, the teal (up)
 * chapters get a TEAL BARS motif, neutral chapters get a soft GREY K.
 * It rides the background plane (camera counter-drift), registers as
 * background with the guard, and its alpha (0.16) keeps every reading
 * surface clean. A pure function of (t, camState, tone).
 */
export function chapterAccent(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  tone: 'up' | 'down' | 'gold' | 'neutral'
): void {
  ctx.save();
  const x = Math.min(W - 300, W * 0.84 + Math.sin(t / 7000) * 8
    - camState.dx * (1 - BG_PARALLAX) * 0.6);
  const y = H * 0.72 + Math.cos(t / 6000) * 6;
  // F-23 (the brand mark appeared 3-4x per minute: watermark + chapter
  // card + this accent). The accent drops one alpha register - it stays
  // a per-chapter identity wink without doubling the emblem's voice.
  const ACCENT_ALPHA = 0.09; // F-23: was 0.16
  if (tone === 'down') {
    // the coral GAUGE — a small dial with a needle at the chapter's mood
    ctx.globalAlpha = ACCENT_ALPHA;
    ctx.strokeStyle = PALETTE.down;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.stroke();
    // the needle, sweeping low (the recession mood reads in the dial)
    const ang = Math.PI * 0.62 + Math.sin(t / 5000) * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * 38, y + Math.sin(ang) * 38);
    ctx.stroke();
  } else if (tone === 'up') {
    // the teal RACKS/BARS — three rising bars (the market chapters)
    ctx.globalAlpha = ACCENT_ALPHA;
    ctx.fillStyle = PALETTE.up;
    for (let i = 0; i < 3; i++) {
      const bw = 22;
      const bh = 34 + i * 22;
      ctx.fillRect(x - 40 + i * (bw + 12), y + 44 - bh, bw, bh);
    }
  } else {
    // the gold emblem (gold chapters) / soft steel emblem (neutral) — the
    // brand object as the room's own furniture, far corner, background plane
    ctx.globalAlpha = 0.16;
    drawEmblem3D(ctx, x, y - 40, 46, 1, t, false);
  }
  ctx.restore();
}

/** P1-6 (report) — the soft radial SUBJECT HALO: a wide, barely-there warm
 *  radial gradient placed behind a scene's subject (the host, the emblem)
 *  that lifts it off the dark field. A halo reads as "subject lit in a
 *  room". Pure add, drawn BEFORE the subject, zero cost. */
export function subjectHalo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  strength = 0.5
): void {
  // U11 (§P1 — MAKE THE ROOM VISIBLE): the halo becomes the WARM KEY-LIGHT
  // POOL — widened 1.18x (a pool of lamp-light, not a rim glow) and warmed
  // one step (#F2DDB0). With E1's alpha cut the figure reads as LIT IN the
  // room; never fog over the reading surfaces.
  const rr = r * 1.18;
  const g = ctx.createRadialGradient(cx, cy, rr * 0.12, cx, cy, rr);
  g.addColorStop(0, rgba('#F2DDB0', 0.34 * strength));
  g.addColorStop(0.55, rgba('#F2DDB0', 0.16 * strength));
  g.addColorStop(1, rgba('#F2DDB0', 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, rr, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * The signature emblem — a fluted classical COLUMN (estate · stewardship ·
 * the load-bearing structure of a family's wealth). `grow` builds it
 * plinth → shaft → capital; `lineWidth` is the shaft width; drawn flat in
 * one tone. The film's brand mark everywhere a small emblem is needed.
 */
export function drawK(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  lineWidth: number,
  color = PALETTE.ink,
  grow = 1
): void {
  ctx.save();
  ctx.fillStyle = color;
  const g1 = clamp01(grow * 3);            // the plinth
  const g2 = clamp01((grow - 0.3) / 0.5);  // the shaft
  const g3 = clamp01((grow - 0.8) / 0.2);  // the capital
  const shaftW = Math.max(2, lineWidth);
  const capW = shaftW * 2.5;
  const capH = Math.max(2.5, s * 0.085);
  const baseW = shaftW * 2.9;
  const baseH = Math.max(2.5, s * 0.11);
  const shaftTop = y - s + capH + s * 0.05;
  const shaftBot = y + s - baseH - s * 0.02;
  const shaftH = Math.max(2, shaftBot - shaftTop);
  // the plinth — two steps
  if (g1 > 0) {
    const w1 = baseW * (0.55 + 0.45 * g1);
    ctx.beginPath();
    ctx.roundRect(x - w1 / 2, y + s - baseH, w1, baseH, Math.min(baseH * 0.3, w1 / 2));
    ctx.fill();
    const w2 = shaftW * 1.7 * g1;
    const h2 = Math.max(2, s * 0.06);
    ctx.beginPath();
    ctx.roundRect(x - w2 / 2, y + s - baseH - h2, w2, h2, Math.min(h2 * 0.4, w2 / 2));
    ctx.fill();
  }
  // the shaft — a tapered column with three flute grooves once grown
  if (g2 > 0) {
    const h = shaftH * g2;
    const wTop = shaftW * 0.84;
    ctx.beginPath();
    ctx.moveTo(x - wTop / 2, shaftBot - h);
    ctx.lineTo(x + wTop / 2, shaftBot - h);
    ctx.lineTo(x + shaftW / 2, shaftBot);
    ctx.lineTo(x - shaftW / 2, shaftBot);
    ctx.closePath();
    ctx.fill();
    if (g2 > 0.92 && shaftW > 10) {
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = Math.max(1.2, shaftW * 0.07);
      ctx.lineCap = 'round';
      for (const fx of [-0.42, 0, 0.42]) {
        ctx.beginPath();
        ctx.moveTo(x + shaftW * fx * 0.9, shaftTop + shaftH * 0.06);
        ctx.lineTo(x + shaftW * fx, shaftBot - shaftH * 0.03);
        ctx.stroke();
      }
    }
  }
  // the capital — abacus slab + echinus bead
  if (g3 > 0) {
    ctx.beginPath();
    ctx.roundRect(x - (capW * g3) / 2, y - s, capW * g3, capH, Math.min(capH * 0.3, capW / 2));
    ctx.fill();
    const eW = shaftW * 1.5 * g3;
    const eH = Math.max(2, s * 0.055);
    ctx.beginPath();
    ctx.roundRect(x - eW / 2, y - s + capH, eW, eH, eH * 0.45);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * PANEL-12 / P3.1 (report §15.1) — a TRUE oblique extrusion for the K.
 *
 * AUDIT-ROUND-2 (fix 16 — ONE EXTRUSION AXIS): per-stroke convergence
 * toward a single vanishing point was mathematically true perspective and
 * perceptually a DEFECT — the trained eye read "the stem's depth face
 * offsets left while the upper diagonal's flips right… two flat letters
 * glued at different offsets". All three strokes now extrude along ONE
 * FIXED depth vector — down-left, 30° off the horizontal (K3D.axisDeg),
 * away from the film's upper-right light — with the upper arm's depth
 * foreshortened 12%. Solidity first, perspective second: one consistent
 * axis reads as a solid; convergence at these sizes reads as a mistake.
 */
export function extrudeStroke(
  ctx: CanvasRenderingContext2D,
  x0: number, y0: number, x1: number, y1: number,   // stroke segment
  w: number, depth: number, colLit: string, colShadow: string,
  d: { x: number; y: number }                        // AUDIT-ROUND-2: the ONE fixed depth vector
): void {
  const nx = -(y1 - y0), ny = x1 - x0;
  const L = Math.hypot(nx, ny) || 1;
  const ux = (nx / L) * (w / 2), uy = (ny / L) * (w / 2); // width normal
  // inset by half the stroke width so the squared wall ends stay inside
  // the face's round caps (no ghost corners poking past the letterform)
  const tx = ((x1 - x0) / L) * (w / 2), ty = ((y1 - y0) / L) * (w / 2);
  const ax = x0 + tx, ay = y0 + ty, bx = x1 - tx, by = y1 - ty;
  const dx = d.x, dy = d.y;
  // B9 FIX (100-Judge report — THE K-TURN'S MID-STATE BREAKS THE
  // LETTERFORM): at the turn's steep axis the depth vector runs nearly
  // PARALLEL to the stroke (the stem at 95°), so the wall quad's far edge
  // traveled ~depth PAST the letterform's round cap — the yellow spike the
  // mid-turn frames shipped. The near edge is inset w/2 along the stroke;
  // the far edge now carries the SAME treatment: the depth vector's own
  // projection along the stroke axis shortens the far end so the wall
  // terminates inside the face's cap at every axis angle.
  const uxAxis = (x1 - x0) / L, uyAxis = (y1 - y0) / L;
  const dProj = dx * uxAxis + dy * uyAxis; // depth's slide along the stroke
  const farInx = uxAxis * dProj, farIny = uyAxis * dProj;
  const bx2 = bx - farInx, by2 = by - farIny;
  // AUDIT-2 / D3: which +normal wall faces the light? Light from upper
  // right ≈ (0.7, −0.7): positive dot ⇒ lit tone, else shadow tone.
  const litP = ux * 0.7 + uy * -0.7 >= 0;
  // P2-1 (100-judge audit, Table 4 — "light it properly: gradient
  // walls"): each wall was ONE flat solid tone ("faux-3D — extrusion
  // with no lighting system... 2.5D cosplay"). Real extruded objects
  // shade: every wall is now a 3-STOP LINEAR GRADIENT along the depth
  // vector — base tone at the face, mid at 55%, BRIGHTER at the outer
  // edge (the edge catches the light). The lit wall rides
  // shadow→lit→bright-lit; the shadow wall dark→shadow→lit-deep.
  const wall = (sx: number, sy: number, stops: [number, string][]): void => {
    const gx0 = ax + sx, gy0 = ay + sy;
    const g = ctx.createLinearGradient(gx0, gy0, gx0 + dx, gy0 + dy);
    for (const [o, c] of stops) g.addColorStop(o, c);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ax + sx, ay + sy);
    ctx.lineTo(bx2 + sx, by2 + sy);
    ctx.lineTo(bx2 + sx + dx, by2 + sy + dy);
    ctx.lineTo(ax + sx + dx, ay + sy + dy);
    ctx.closePath();
    ctx.fill();
  };
  // AUDIT-ROUND-3 (Fix 5 — THE K FINALLY SITS IN ONE LIGHT): the external
  // panel read the shipped K as "a flat gold decal with an offset darker
  // copy... no core shadow on the side faces". Two causes: the shadow
  // wall's gradient ENDED in #A8851B (the face's own gold — the wall
  // vanished into the face), and the floor shadow floated at 0.30 alpha.
  // The shadow wall now runs DARK end to end (#3F3208 ambient floor →
  // #5F4A0E deep → #8F6E12 lit-edge catch) and the floor shadow commits
  // (below). Oblique projection is forgiven; a shadow that contradicts
  // the object never is.
  const SHADOW_WALL: Array<[number, string]> = [[0, '#3F3208'], [0.6, '#5F4A0E'], [1, colShadow]];
  wall(ux, uy, litP
    ? [[0, '#A8851B'], [0.5, colLit], [1, '#E9C94A']]
    : SHADOW_WALL);
  wall(-ux, -uy, litP
    ? SHADOW_WALL
    : [[0, '#A8851B'], [0.5, colLit], [1, '#E9C94A']]);
}

/**
 * THE EMBLEM IN DEPTH — the fluted column rendered as a lit solid.
 * ONE fixed depth axis (down-left, 30° off horizontal, away from the
 * upper-right key light); the depth wall is two offset silhouette passes
 * (goldDeep → mid tone), then an ink outline, the champagne face, and a
 * hard-split lit zone on the light's half. The `turn` event sweeps the
 * axis toward the lens once per act (chapter cards) — the emblem becomes
 * mass exactly then, and stays a painted two-tone mark at rest.
 */
export function drawEmblem3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  grow: number,
  t: number,
  face = true,
  turn = 0
): void {
  void face;
  ctx.save();
  const wPh = Math.sin(t / AMP.kWobblePeriodMs);
  // the floor shadow — one-light offset, catches the emblem, AO at the foot
  if (grow > 0.15) {
    const shX = x - 4 + wPh * s * 0.04;
    const shY = y + 8 + s * 1.18;
    const a = 0.5 * clamp01(grow * 1.35);
    const g = ctx.createRadialGradient(shX, shY, 2, shX, shY, s * 0.8);
    g.addColorStop(0, rgba(PALETTE.shadow, a));
    g.addColorStop(0.45, rgba(PALETTE.shadow, a * 0.55));
    g.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(shX, shY, s * 0.72 * (0.88 + 0.12 * grow), s * 0.16 * (0.88 + 0.12 * grow), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(PALETTE.shadow, 0.45);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shX - s * 0.4, shY);
    ctx.lineTo(shX + s * 0.4, shY);
    ctx.stroke();
    const ao = ctx.createRadialGradient(shX, shY, 1, shX, shY, s * 0.3);
    ao.addColorStop(0, rgba(PALETTE.shadow, Math.min(0.62, a * 1.3)));
    ao.addColorStop(0.6, rgba(PALETTE.shadow, a * 0.7));
    ao.addColorStop(1, rgba(PALETTE.shadow, 0));
    ctx.fillStyle = ao;
    ctx.beginPath();
    ctx.ellipse(shX, shY, s * 0.34, s * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // the rest-state wobble — physical objects at rest breathe
  const pivY = y + s * 0.05;
  ctx.translate(x, pivY);
  ctx.rotate(wPh * AMP.kWobbleDeg * Math.PI / 180);
  ctx.translate(-x, -pivY);

  const depth = s * K3D.depthFrac * (0.9 + 0.1 * clamp01(grow)) * (0.85 + 0.15 * camState.scale);
  const axis = (K3D.axisDeg + (80 - K3D.axisDeg) * easeOutCubic(clamp01(turn))) * Math.PI / 180;
  const d = { x: -Math.cos(axis) * depth, y: Math.sin(axis) * depth };
  const W_SHAFT = Math.max(10, s * 0.36);

  // the lit rim — a wide soft gold pass UNDER everything (the edge catch)
  drawK(ctx, x + d.x * 0.5, y + d.y * 0.5, s, W_SHAFT + 14, rgba(PALETTE.gold, 0.30), grow);
  // the depth wall — two offset silhouette passes: deep shadow, then mid
  drawK(ctx, x + d.x, y + d.y, s, W_SHAFT, PALETTE.goldDeep, grow);
  drawK(ctx, x + d.x * 0.55, y + d.y * 0.55, s, W_SHAFT, '#B08D46', grow);
  // the ink outline — a silhouette edge that survives any room tone
  drawK(ctx, x, y, s, W_SHAFT + 7, PALETTE.ink, grow);
  // the face — champagne gold
  drawK(ctx, x, y, s, W_SHAFT, PALETTE.goldDisplay, grow);
  // the lit zone — one flat bright tone on the light's upper half
  ctx.save();
  ctx.beginPath();
  const L = s * 4;
  ctx.rect(x - L, y - L * 3.2, L * 2, L * 3.2);
  ctx.clip();
  drawK(ctx, x, y, s, W_SHAFT, '#F3DC9E', grow);
  ctx.restore();
  // F3: capital + two-step plinth — the emblem reads as ARCHITECTURE (a
  // fluted column with base and abacus), not as a giant serif '1'. The
  // audit's frame-0 ambiguity fix; the film's own audit moved the mark
  // left of the wordmark but the numeral read survived.
  if (grow > 0.1) {
    const ga = clamp01((grow - 0.1) / 0.5);
    const capW = W_SHAFT * 1.75, plW1 = W_SHAFT * 2.0, plW2 = W_SHAFT * 2.4;
    const capH = s * 0.11, plH = s * 0.10;
    ctx.save();
    ctx.globalAlpha *= ga;
    for (const [pw, ph, pyy, fill] of [
      [capW, capH, -s * 1.02, PALETTE.goldDisplay],
      [plW1, plH, s * 0.94, '#B08D46'],
      [plW2, plH, s * 1.06, PALETTE.goldDeep],
    ] as const) {
      ctx.fillStyle = fill;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3;
      const rx = x - pw / 2, ry = y + pyy;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(rx, ry, pw, ph, 4) : ctx.rect(rx, ry, pw, ph);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  // the glint — one specular bead on the shaft
  if (grow > 0.8) {
    ctx.globalAlpha *= clamp01((grow - 0.8) / 0.2);
    const gl = ctx.createRadialGradient(x - s * 0.08, y - s * 0.45, 0.5, x - s * 0.08, y - s * 0.45, s * 0.14);
    gl.addColorStop(0, 'rgba(255, 250, 230, 0.9)');
    gl.addColorStop(1, 'rgba(255, 250, 230, 0)');
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.ellipse(x - s * 0.08, y - s * 0.45, s * 0.14, s * 0.09, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Back-compat alias — legacy import sites keep working. */
export function drawK3D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  grow: number,
  t: number,
  face = true,
  turn = 0
): void {
  drawEmblem3D(ctx, x, y, s, grow, t, face, turn);
}

// ── Scene entry helpers (consistent motion grammar) ──────────────────────────
// P3 (100-judge audit §13 — THE ENTRANCES GET A POP): every card/element
// entrance previously decelerated to a dead stop at exactly 1.0 — "shrink-in,
// not arrival" was the panel's read, and the film's rhythm ran metronomic on
// it. Both helpers now land on the engine's own spring: the element rises
// ~10% PAST its final position and settles back (slide), or overshoots to
// ~1.04 and settles (pop) — the settle that separates premium motion from
// template motion. Scrub-safe: springTo is a pure function of elapsed ms.
export function slideUp(t: number, dur = 620, dist = 46): { dy: number; a: number } {
  // D3 FIX (100-Judge report Track D — ANTICIPATION BEFORE EVERY REVEAL):
  // the bigText recoil had a wind-up; slideUp entrances didn't — cards
  // launched without anticipation, the weakest half of the classical pair.
  // Every slideUp now opens with a 250ms pre-move: the element dips 8px
  // DOWN (the coil) before the spring rise — the same minus-then-settle
  // shape the recoil uses. The total window grows 250ms; callers key their
  // beats to the arrival, so the coil borrows from the dead zone before it.
  const ANT = 250;
  const e = springTo(0, 1, Math.min(Math.max(t - ANT, 0), dur), 200, 18);
  // U5 (visual audit — ANTICIPATION YOU CAN SEE): the coil dip doubled
  // 8 → 16px. At feed scale the 8px pre-move was sub-perceptual — the
  // anticipation half of the classical pair existed only in code. 16px
  // reads as a wind-up at the 320 twin; the spring rise is unchanged.
  const coil = t < ANT ? Math.sin((t / ANT) * Math.PI) * 16 : 0;
  const p = clamp01(t / (dur + ANT));
  return { dy: (1 - e) * dist + coil, a: Math.min(1, p * 2.4) };
}

export function popIn(t: number, dur = 560): { s: number; a: number } {
  const p = clamp01(t / dur);
  return { s: 0.86 + 0.14 * springTo(0, 1, Math.min(Math.max(p, 0) * dur, dur), 170, 21), a: Math.min(1, p * 2) };
}

// U9 (frame audit — ENTRANCE VOCABULARY ROTATION): the coil-slide was the
// film's only entrance family (~150 elements). Two more closed-form,
// scrub-safe families join it, rotated by sceneKey hash at the call sites
// that own element lists. Benchmark: report U9.
/** (a) drop-settle: the element falls 18px and settles with a 9% easeOutBack. */
export function dropSettle(t: number, dur = 560, dist = 18): { dy: number; a: number } {
  const e = easeOutBack(clamp01(t / dur));
  return { dy: (1 - e) * dist, a: Math.min(1, (t / dur) * 2.2) };
}
/** (b) wipe-on: a gold rule sweeps the element's top edge, then it fades up. */
export function wipeOn(t: number, dur = 560): { w: number; a: number } {
  const p = easeOutCubic(clamp01(t / dur));
  return { w: p, a: Math.min(1, p * 1.9) };
}

/** Soft radial flash used on hard cuts / reveals.
 *  @deprecated v1 strobe — use softBloom (PATCH 5) at new call sites. */
export function flash(ctx: CanvasRenderingContext2D, W: number, H: number, age: number, dur = 340): void {
  if (age < 0 || age > dur) return;
  const p = age / dur;
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.5;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/**
 * v2 soft bloom (PATCH 5) — replaces flash() at cut call sites.
 * The v1 50%-alpha full-screen white frame read as a strobe on a bright
 * theme (exactly the pattern photosensitivity guidance says to avoid) and
 * barely read as "impact" on a light palette anyway. v2 is a 12% warm
 * ivory-gold wash decaying over 180ms — felt, not seen.
 */
export function softBloom(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  age: number,
  dur = 180
): void {
  if (age < 0 || age > dur) return;
  const p = age / dur;
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.12;
  ctx.fillStyle = '#FFF3D6'; // warm ivory-gold, not white
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/**
 * v2 scale punch for hard cuts (PATCH 5) — 3.5% overshoot decaying over
 * 200ms (v8: was 2%/160ms — the panel found 2% below perception next to
 * the new 5% camera moves; the punch must clear the camera or it reads
 * as nothing). Multiply into the camera scale right after a cut.
 * PANEL-12 / P2-3 (report §14.3): `amp` — bigText and stampCard land the
 * film's loudest words, so their cut-punch runs 0.035 → 0.05.
 */
export function scalePunch(age: number, dur = 200, amp = 0.035): number {
  if (age < 0 || age > dur) return 1;
  const p = age / dur;
  return 1 + amp * Math.sin(p * Math.PI) * (1 - p);
}

// ── THE SILK SWEEP — the brand-owned chapter transition ─────────────────────
// C4 FIX (market review §2.1 — VERTICAL WIPE BARS READ AS POWERPOINT): the
// ribbon swept perfectly VERTICAL — two hard-edged vertical bright bands at
// feed scale, the exact grammar the report convicted. The silk now sweeps
// on a 14° DIAGONAL (cloth falls on the bias; a diagonal light sweep reads
// as a banner through candlelight, never as a slide wipe), the leading
// edge's falloff widens 14 → 44px (no hard band edge survives), and the
// glints stay. Deterministic.
export function kWipe(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tMs: number,
  dur = 420
): void {
  if (tMs < 0 || tMs > dur) return;
  const p = tMs / dur;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const a = Math.sin(p * Math.PI);
  const cx = -W * 0.25 + e * W * 1.5;
  const ribbonW = W * 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  // the 14° bias — the silk falls diagonally
  ctx.translate(W / 2, H / 2);
  ctx.rotate(0.244);
  ctx.translate(-W / 2, -H / 2);
  // the silk ribbon — a soft-edged diagonal band of champagne light
  const g = ctx.createLinearGradient(cx - ribbonW / 2, 0, cx + ribbonW / 2, 0);
  g.addColorStop(0, rgba(PALETTE.gold, 0));
  g.addColorStop(0.35, rgba(PALETTE.gold, 0.14 * a));
  g.addColorStop(0.55, rgba('#F2E2B8', 0.20 * a));
  g.addColorStop(0.8, rgba(PALETTE.gold, 0.12 * a));
  g.addColorStop(1, rgba(PALETTE.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - ribbonW / 2, -H * 0.25, ribbonW, H * 1.5);
  // the leading edge — one bright ivory line, the silk's fold (a 44px
  // falloff: the edge glows, it never hard-cuts)
  const edgeX = cx + ribbonW * 0.42;
  const eg = ctx.createLinearGradient(edgeX - 44, 0, edgeX + 44, 0);
  eg.addColorStop(0, rgba('#FFF6DC', 0));
  eg.addColorStop(0.5, rgba('#FFF6DC', 0.34 * a));
  eg.addColorStop(1, rgba('#FFF6DC', 0));
  ctx.fillStyle = eg;
  ctx.fillRect(edgeX - 44, -H * 0.25, 88, H * 1.5);
  // the trailing glints — five sparks in the wake
  for (let i = 0; i < 5; i++) {
    const gy = H * (0.12 + hash01(i * 7.7) * 0.76);
    const gx = cx - ribbonW * (0.3 + hash01(i * 3.1) * 0.5);
    const gs = (10 + hash01(i * 9.3) * 12) * a;
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.beginPath();
    ctx.moveTo(gx, gy - gs);
    ctx.quadraticCurveTo(gx + gs * 0.2, gy - gs * 0.2, gx + gs, gy);
    ctx.quadraticCurveTo(gx + gs * 0.2, gy + gs * 0.2, gx, gy + gs);
    ctx.quadraticCurveTo(gx - gs * 0.2, gy + gs * 0.2, gx - gs, gy);
    ctx.quadraticCurveTo(gx - gs * 0.2, gy - gs * 0.2, gx, gy - gs);
    ctx.closePath();
    ctx.fill();
  }
  // R14 (F-1001 — THE BRAND MARK MUST READ AS ITS LETTER): the silk swept
  // the frame as a light streak — the strip evidence called it "the K
  // nobody could see". The mark now RIDES the ribbon: a solid champagne K
  // (serif 800, 0.34H) with an ink contour pass, alpha peaking mid-sweep —
  // legible for ~260ms, gone with the silk. Same rotation as the ribbon,
  // so the letter falls with the silk.
  if (a > 0.25) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, (a - 0.25) / 0.45) * 0.94;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(0.244);
    const ks = H * 0.34;
    ctx.font = `800 ${ks}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#20262F';
    ctx.fillText('K', cx + 7, 7);
    ctx.fillStyle = PALETTE.goldDisplay;
    ctx.fillText('K', cx, 0);
    ctx.restore();
  }
  ctx.restore();
}

/** Deterministic floating gold coins (for pump / wealth scenes).
 *  PANEL-12 / P2-5 (report §14.5): coins, not bubbles — an edge ring
 *  (goldDeep stroke) gives each disc a struck-metal rim, and a spin
 *  (scaleX = cos(t/260 + i), floored at ±0.18 so the coin never vanishes
 *  edge-on) with the highlight riding the spin converts flat circles
 *  into tumbling coins. Three lines of geometry, same determinism.
 *  AUDIT-2 / §10.4: coin radius rides camState.scale — the effect layer
 *  finally participates in the camera. */
export function floatCoins(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  n = 5,
  spread = 90
): void {
  const cam = camState.scale;
  for (let i = 0; i < n; i++) {
    const ph = (t / 1600 + hash01(i * 3.3)) % 1;
    const a = Math.sin(ph * Math.PI) * 0.7;
    const x = cx + hashRange(i * 9.1, -spread, spread) * cam;
    const y = cy - ph * 130 * cam;
    const r = (10 + hash01(i * 4.7) * 8) * cam;
    const spin = Math.cos(t / 260 + i);
    const sx = Math.abs(spin) < 0.18 ? (spin < 0 ? -0.18 : 0.18) : spin;
    // AUDIT-3 / Finding 9 (report Phase 2.5 adjacent — "coins read as
    // PowerPoint clipart next to otherwise designed figures"): the flat
    // gold fill + 2px rim is replaced by a STRUCK COIN — radial-gradient
    // face, beveled rim, embossed inner ring, specular crescent — plus a
    // two-ghost SPIN TRAIL so each coin reads as money in motion, the
    // same "there is mass and air here" language as the scarf fix.
    // 1) the spin trail: two fading echoes of the rim at wider/flatter
    //    scaleX — velocity the eye reads before the coin itself
    if (a > 0.18) {
      for (const [gsx, ga] of [[sx * 1.55, 0.20], [sx * 1.95, 0.10]] as Array<[number, number]>) {
        ctx.save();
        ctx.globalAlpha = a * ga;
        ctx.translate(x, y);
        ctx.scale(gsx, 1);
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = Math.max(1.2, r * 0.10);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.scale(sx, 1);
    // 2) struck face — light catches the upper-left of the relief
    const face = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.15);
    face.addColorStop(0, '#E8CB6B');
    face.addColorStop(0.55, PALETTE.gold);
    face.addColorStop(1, '#9F7D16');
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    // 3) beveled rim — the edge catch-light (bottom-right) vs shadow
    ctx.strokeStyle = 'rgba(255, 244, 204, 0.85)';
    ctx.lineWidth = Math.max(1.4, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, r - ctx.lineWidth * 0.55, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.goldDeep;
    ctx.lineWidth = Math.max(1.2, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r - ctx.lineWidth * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    // 4) embossed inner ring — the struck relief, scales with the coin
    if (r > 11) {
      ctx.strokeStyle = 'rgba(143, 110, 18, 0.55)';
      ctx.lineWidth = Math.max(1, r * 0.09);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      // the currency bar — a short embossed mark inside the ring
      ctx.strokeStyle = 'rgba(143, 110, 18, 0.5)';
      ctx.lineWidth = Math.max(1, r * 0.12);
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, r * 0.28);
      ctx.lineTo(r * 0.22, r * 0.28);
      ctx.stroke();
    }
    // 5) specular crescent — the one bright thing on the coin
    ctx.strokeStyle = 'rgba(255, 252, 235, 0.9)';
    ctx.lineWidth = Math.max(1, r * 0.13);
    ctx.beginPath();
    ctx.arc(-r * 0.18, -r * 0.16, r * 0.72, Math.PI * 1.08, Math.PI * 1.55);
    ctx.stroke();
    ctx.restore();
  }
}

// ── AUDIT-2 / §10.4 (report Phase 3): THE IMPACT GRAMMAR ────────────────────
/**
 * Micro-shake — a 2px, 80ms camera jitter on data reveals. Deterministic
 * per quantized frame (pure function of t). Apply to ctx.translate BEFORE
 * the scene draws.
 * AUDIT-PHASE-4: duration 80 -> 60ms, amplitude via AMP.microShakePx 9 -> 18.
 * Faster + harder = impact; slower + smaller = camera drift.
 * 100-JUDGE DOSSIER (P3 — hero register): optional `amp` override — the
 * hero slams pass HERO.shakePx (2.3× ambient). Default stays ambient.
 */
export function microShake(t: number, t0: number, amp?: number): { dx: number; dy: number } {
  logEvent(t0, t0 + 450, 'microShake'); // U15
  const age = t - t0;
  // F-S18: the gate now MATCHES the decay window (80ms) — the old 60ms
  // gate cut the shake while the sine was still at ~0.71 amplitude and
  // every reveal stopped mid-shake with a 1-frame pop.
  if (age < 0 || age > 80) return { dx: 0, dy: 0 };
  const decay = Math.sin((age / 80) * Math.PI);
  const f = Math.floor(t / 33.33);
  const a = amp ?? AMP.microShakePx;
  return {
    dx: (hash01(f * 13.7 + 0.5) - 0.5) * a * 2 * decay,
    dy: (hash01(f * 29.3 + 5.5) - 0.5) * a * 2 * decay,
  };
}

/** Impact ring — an expanding gold ring from the numeral, ~520ms, decaying
 *  stroke. The second member of the impact grammar (shake + ring + one
 *  double-radius glow frame at the strike).
 *  AUDIT-PHASE-4: 520ms -> 380ms, stroke 14px -> 22px. A faster, thicker
 *  ring reads as a slam; a slower, thinner ring reads as a ripple.
 *  100-JUDGE DOSSIER (P3 — hero register): optional `scale` multiplier —
 *  hero slams pass HERO.ringScale (radius ×1.7, stroke ×1.4, echo ring). */
export function impactRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  t0: number,
  r = 150,
  scale = 1,
  col: string = PALETTE.gold
): void {
  const age = t - t0;
  logEvent(t0, t0 + 380, 'impactRing'); // U15
  if (age < 0 || age > 380) return;
  const p = age / 380;
  // re-review calibration: the first pass fired at 0.55 peak alpha and
  // read "near-invisible against the pale plate" — the ring opens to 0.85
  // with a thicker decaying stroke so the slam COMMUNICATES.
  ctx.save();
  ctx.globalAlpha = (1 - p) * 0.85;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(2.5, 22 * (1 - p)) * (scale > 1 ? 1.4 : 1);
  ctx.beginPath();
  ctx.arc(cx, cy, r * scale * (0.22 + 0.78 * easeOutCubic(p)), 0, Math.PI * 2);
  ctx.stroke();
  // the hero echo — a second ring one beat behind, half weight: the slam
  // propagates instead of popping once (dossier P3: the hero moment must
  // move 2-3× the ambient, and one ring is the ambient's own grammar)
  if (scale > 1 && age > 130) {
    const p2 = (age - 130) / 380;
    ctx.globalAlpha = (1 - p2) * 0.45;
    ctx.lineWidth = Math.max(2, 14 * (1 - p2));
    ctx.beginPath();
    ctx.arc(cx, cy, r * scale * (0.22 + 0.78 * easeOutCubic(p2)) * 1.25, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * C3 FIX (market review §2.1 — ANTICIPATION AND FOLLOW-THROUGH ARE MISSING
 * AT SCENE LEVEL): the film's OBJECTS landed with no follow-through event —
 * the reveal popped, the frame went still, and the hero register
 * (14px shake / strikeMul 2.4) sat in perception.ts firing on a handful of
 * beats (the bigText call sites even DISCARDED microShake's offset — the
 * follow-through literally no-op'd). heroImpact is the one-call follow-
 * through for every hero reveal: the double impact ring, a debris burst of
 * gold shards that fly OUT and decay (deterministic), and a REAL hero shake
 * (220ms decay at AMP.shakePx) returned for the caller to translate its
 * content with. Wind-up stays scene-side (the camera's anticipation recoil
 * + the reveal's own overshoot curve).
 */
export function heroImpact(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  t0: number,
  opts: { r?: number; col?: string; debris?: number; shakeAmp?: number; ring?: boolean } = {}
): { dx: number; dy: number } {
  const r = opts.r ?? 320;
  const col = opts.col ?? PALETTE.gold;
  const nDebris = opts.debris ?? 9;
  // the double ring — the strike + its echo
  // U-8e (this review): impact rings read around a POINT (a numeral, a
  // card) — fired around a 3-line statement block the ring rendered as a
  // random decorative oval enclosing the text (the k-450s frame). Call
  // sites can now suppress the ring and keep the debris + shake.
  if (opts.ring !== false) impactRing(ctx, cx, cy, t, t0, r, 1.3, col);
  const age = t - t0;
  // the debris — gold shards fly out on eased radial paths, decaying
  if (age >= 0 && age < 460) {
    const p = age / 460;
    ctx.save();
    for (let i = 0; i < nDebris; i++) {
      const a = hash01(i * 11.3) * Math.PI * 2;
      const dist = (0.25 + 0.75 * easeOutCubic(p)) * r * (0.55 + hash01(i * 5.1) * 0.5);
      const x = cx + Math.cos(a) * dist;
      const y = cy + Math.sin(a) * dist * 0.7;
      const s = (7 + hash01(i * 7.7) * 8) * (1 - p);
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.fillStyle = i % 3 === 0 ? PALETTE.goldDisplay : col;
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + s * 0.7, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - s * 0.7, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // the REAL hero shake — 220ms decay at the hero register (the old call
  // sites dropped microShake's 60ms offset entirely: a no-op follow-through)
  {
    const a2 = t - t0;
    if (a2 >= 0 && a2 < 220) {
      const decay = 1 - a2 / 220;
      const f = Math.floor(t / 33.33);
      const amp = opts.shakeAmp ?? HERO.shakePx;
      return {
        dx: (hash01(f * 17.3 + 0.5) - 0.5) * amp * 2 * decay,
        dy: (hash01(f * 31.9 + 5.5) - 0.5) * amp * 1.4 * decay,
      };
    }
  }
  return { dx: 0, dy: 0 };
}

/** AUDIT-2 / §10.4 (report Phase 3, D2): ATMOSPHERIC PERSPECTIVE — the
 *  cheapest depth upgrade available and the one the panel asked for in
 *  three separate passes ("no horizon fade, no gradient falloff"). Two
 *  soft overlay fills order the planes: a 4% background-tone wash over the
 *  rearmost band and an 8% band mid-scene. Draw AFTER far content, BEFORE
 *  the subject — whatever the band covers reads as further away. */
export function hazeBands(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: { rearY?: number; midY?: number; tone?: string } = {}
): void {
  const { rearY = H * 0.3, midY = H * 0.52, tone = PALETTE.bgSoft } = opts;
  ctx.save();
  // rear band — 4%: the far elements sink into the air
  // AUDIT-PHASE-3: rear haze 0.05 -> 0.12 — the rear band becomes visible
  // atmospheric recession; far racks now read as further away, not at the
  // same plane as the near content.
  let g = ctx.createLinearGradient(0, rearY - H * 0.17, 0, rearY + H * 0.05);
  g.addColorStop(0, rgba(tone, 0));
  g.addColorStop(0.72, rgba(tone, 0.12));
  g.addColorStop(1, rgba(tone, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, rearY - H * 0.17, W, H * 0.22);
  // mid band — 8%: the depth seam between mid-ground and fore
  // AUDIT-PHASE-3: mid haze 0.09 -> 0.20 — the depth seam between the
  // rack field and the stat cards becomes a real atmospheric break.
  g = ctx.createLinearGradient(0, midY - H * 0.075, 0, midY + H * 0.075);
  g.addColorStop(0, rgba(tone, 0));
  g.addColorStop(0.5, rgba(tone, 0.20));
  g.addColorStop(1, rgba(tone, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, midY - H * 0.075, W, H * 0.15);
  ctx.restore();
}
