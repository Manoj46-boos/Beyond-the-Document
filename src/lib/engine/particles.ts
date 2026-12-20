/**
 * THE AURUM PARTICLE LAYER — deterministic world atmosphere between the
 * scene drawer and the captions. Every particle is a closed-form function
 * of (t, i, seed) — no integrator, scrub-deterministic, camera-coupled.
 *
 * The AURUM emitters:
 *   'gold'  — champagne dust motes drifting UP through candlelight
 *             (evidence / wealth rooms — the estate register);
 *   'mist'  — slow cool mist falling and swaying (the gravity chapters —
 *             the myth, the rollback, the risk beats);
 *   'ember' — sparse warm embers rising fast (statement slams, the close —
 *             the "conviction" register);
 *   'dust'  — foot-level kicks along the walk lines (host walk scenes).
 * The 120-particle cap stays structural. Pure f(t, camState).
 */

import { hash01, drift } from './easing';
import { PALETTE, rgba } from './theme';
import { camState } from './effects';

export const PARTICLE_CAP = 60;
export type EmitterKind = 'gold' | 'mist' | 'ember' | 'dust' | 'none';

const SCENE_KIND: Record<string, EmitterKind> = {
  // E1 FIX (market review §2.2 — THE FOG FLATTENS THE MID-FIELD): every
  // frame stacked grain + 10 bg bokeh + up to 18 fg discs + vignette +
  // subject halo — the atmosphere stack diluted the engine's own law
  // (ONE dark mass + ONE bright mass) into mush. The fg bokeh pass is
  // already cut (B19) and the grain sits below the feed floor; the
  // remaining fog is THIS emitter layer: 46 gold discs at up to 0.52
  // alpha over the data scenes. Premium dark-field work is HIGH
  // CONTRAST — the emitters halve in count and drop one full alpha
  // register: they stay as a whisper of room air, never as fog over the
  // reading surfaces.
  // the estate register — gold dust in the wealth/data rooms
  statCards: 'gold',
  barsCompare: 'gold',
  splitNumbers: 'gold',
  pieChart: 'gold',
  dotGrid: 'gold',
  stackDiagram: 'gold',
  trioColumns: 'gold',
  balanceScale: 'gold',
  stateMap: 'gold',
  twinNumbers: 'ember',
  scorecard: 'gold',
  // the gravity register — cool mist
  stampCard: 'mist',
  quoteCard: 'mist',
  // the conviction register — warm embers
  // F-S11/U4 (market review): statement frames still own the frame, but a
  // sparse cool-mist register keeps 6-9s holds alive (MonitorYT: life on
  // holds, not churn) — mist is the lowest-alpha emitter by design.
  bigText: 'mist',
  takeaways: 'ember',
  endScreen: 'ember',
  commentPrompt: 'gold',
  // the walk scenes — foot-level dust
  host: 'dust',
};

export function emitterKindFor(sceneType: string): EmitterKind {
  return SCENE_KIND[sceneType] ?? 'none';
}

/** Draw one emitter's particles for this frame. */
export function drawParticles(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  kind: EmitterKind,
  seed: number
): void {
  if (kind === 'none') return;
  const camX = camState.dx * (1 - 0.45);
  const camY = camState.dy * (1 - 0.45);
  // E1: the fog register — halved counts, one alpha register down
  // S16 (frame audit — COST WITHOUT READ): the sub-gate far band retires
  // (composition law: an element that cannot survive the 320px gate is
  // deleted, not faded); counts drop, the surviving motes grow one step so
  // the atmosphere actually reads.
  const counts: Record<string, number> = { dust: 8, gold: 9, mist: 6, ember: 4 };
  const N = counts[kind] ?? 0;
  ctx.save();
  for (let i = 0; i < N; i++) {
    // S16: two bands — near 0.95 / mid 0.6 (the 0.3 far band retired)
    const band = i % 2;
    const depth = band === 0 ? 0.95 : 0.6;
    // R22 (F-1202 — EMITTERS ABOVE THE FEED NOISE FLOOR): the motes at
    // 0.09-0.26 alpha and 3.2-4.6px radius compressed to nothing at the
    // 320 twin — render cost paid per frame, effect delivered to nobody.
    // One register up: the near band now survives the transcode (the
    // rubric's twin probe shows moving motes) while the count stays
    // halved (no churn).
    // F-13: one more register up on the NEAR band (radius +15%, alpha
    // +25% below) - the motes must pixel-diff on a 2s clip without
    // pulling focus from the data. Far band unchanged.
    const r = (band === 0 ? 6.2 : 3.8) * camState.scale;
    let x: number, y: number, a: number, col: string;
    if (kind === 'gold') {
      // rising champagne dust, 5.2s cycle, gentle thermal wobble
      const ph = ((t / 5200) * (0.7 + hash01(i * 3.3) * 0.6) + hash01(i)) % 1;
      x = (hash01(i * 5.1 + seed) * W + drift(t / 8000 + i, i) * 30 - camX * depth + W) % W;
      y = (H * (1.05 - ph) - camY * depth + H * 2) % H;
      a = (0.26 + hash01(i * 7.9) * 0.17) * Math.sin(ph * Math.PI) * depth; // F-13
      col = hash01(i * 11.1) < 0.75 ? PALETTE.goldDisplay : '#E8DCC0';
    } else if (kind === 'mist') {
      // falling cool mist, 9s cycle, sine sway
      const ph = ((t / 9000) * (0.6 + hash01(i * 2.9) * 0.8) + hash01(i * 1.7)) % 1;
      x = (hash01(i * 6.7 + seed) * W + Math.sin(t / 4600 + i) * 46 - camX * depth + W) % W;
      y = (H * ph - camY * depth + H * 2) % H;
      a = (0.18 + hash01(i * 9.7) * 0.10) * Math.sin(ph * Math.PI) * depth; // F-13
      col = '#8FA0BC';
    } else if (kind === 'ember') {
      // fast warm embers, 3.4s cycle
      const ph = ((t / 3400) * (0.8 + hash01(i * 4.1) * 0.5) + hash01(i * 2.3)) % 1;
      x = (hash01(i * 8.3 + seed) * W + drift(t / 5200 + i * 2, i) * 44 - camX * depth + W) % W;
      y = (H * (1.08 - ph) - camY * depth + H * 2) % H;
      a = (0.26 + hash01(i * 5.7) * 0.14) * Math.sin(ph * Math.PI) * depth;
      col = hash01(i * 13.3) < 0.6 ? '#E9C97E' : '#C96A4E';
    } else {
      // foot-level dust kicks — 640ms life, mostly dead air between
      const cyc = 2400;
      const ph = ((t + i * 380) % cyc) / cyc;
      if (ph > 0.27) continue;
      const kick = Math.sin((ph / 0.27) * Math.PI);
      x = (hash01(i * 9.2 + seed) * W + kick * 30 * (hash01(i) < 0.5 ? -1 : 1) - camX * depth + W) % W;
      y = H * 0.86 - kick * 26 * depth - camY * depth;
      a = 0.12 * kick * depth;
      col = '#9D947E';
    }
    ctx.globalAlpha = Math.max(0, Math.min(0.6, a));
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
    g.addColorStop(0, rgba(col, 1));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
