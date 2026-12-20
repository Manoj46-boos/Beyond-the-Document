/**
 * host3d — the U-01 upgrade: composite the rigged 3D Steward into the film.
 *
 * The plates are pre-rendered 1080x1080 transparent PNGs of the rigged
 * character (Blender kit: download/btd3d/) carrying the film's identity kit —
 * egg head, round ink glasses, crimson scarf, gold vest, ivory shirt, watch
 * fob — lit by the same warm-key/cool-fill/rim logic as the 2D light pools.
 *
 * Opt-in via BTD_3D_HOST=1 (node harness / Kaggle render): every steward()
 * call site routes through here for its HOLD pose; walk-in arrivals and
 * contact/IK beats keep the 2D figure (a static plate cannot walk or solve
 * a fingertip onto a moving target — an honest limitation, listed in the
 * review). Flag off = byte-identical 2D film (the default and the gate path).
 *
 * Plate geometry (measured from the rendered plates' alpha bbox):
 *   content top 0.012H, bottom 0.999H, x-center 0.5125W — the figure fills
 *   ~98.7% of the plate height, feet at the bottom edge.
 */
import { rgba } from '../theme';
import { logEvent } from '../effects';
import { noteFigureRect } from '../collision';

interface Plate { img: unknown; w: number; h: number }
let PLATES: Record<string, Plate> | null = null;
let LOADED = false;

export function host3dEnabled(): boolean {
  return typeof process !== 'undefined' && process.env?.BTD_3D_HOST === '1';
}

/** Map the engine's gesture vocabulary onto the four rendered plates. */
export function plateForGesture(gesture: string | undefined): string {
  const g = gesture ?? 'present';
  if (g.startsWith('point')) return 'point';
  if (g === 'think') return 'think';
  if (g === 'palmOpen' || g === 'palm') return 'palm';
  return 'present';
}

/** Load the plates synchronously in node; returns false in the browser. */
export function loadHost3DPlates(dir?: string): boolean {
  if (PLATES) return Object.keys(PLATES).length > 0;
  if (LOADED) return false;
  LOADED = true;
  if (process.env.BTD_3D_DEBUG === '1') console.log('[host3d] loader running, cwd=', process.cwd());
  try {
    // dynamic require keeps the browser (Next studio) bundle clean. The
    // INDIRECT-eval form failed in the CJS harness (indirect eval runs in
    // global scope where `require` does not exist) - a direct typeof check
    // inside module scope is the reliable pattern: the CJS harness bundle
    // has `require`; a browser ESM bundle does not, and the typeof guard
    // keeps it safe at runtime.
    const req: NodeRequire | null =
      typeof require === 'function' ? require : null;
    if (!req) return false;
    const path = req('node:path');
    const fs2 = req('node:fs');
    const napi = req('@napi-rs/canvas');
    const base = dir ?? path.join(process.cwd(), 'assets', 'host3d');
    const out: Record<string, Plate> = {};
    for (const pose of ['present', 'point', 'think', 'palm']) {
      const p = path.join(base, `steward-${pose}.png`);
      if (!fs2.existsSync(p)) continue;
      const img = new napi.Image();
      img.src = fs2.readFileSync(p);
      out[pose] = { img, w: img.width, h: img.height };
    }
    PLATES = out;
    return Object.keys(out).length > 0;
  } catch (e) {
    if (process.env.BTD_3D_DEBUG === '1') console.log('[host3d] loader FAILED:', String(e).slice(0, 200));
    PLATES = null;
    return false;
  }
}

/**
 * Draw the 3D Steward plate so its feet land on groundY and its height
 * matches the 2D rig convention (258 px per rig unit). Returns true when a
 * plate was drawn; the caller falls back to the 2D figure otherwise.
 */
export function drawHost3D(
  ctx: CanvasRenderingContext2D,
  pose: string,
  x: number,
  groundY: number,
  scale: number,
  alpha = 1,
): boolean {
  if (!loadHost3DPlates()) return false;
  const plate = PLATES![pose] ?? PLATES!.present;
  if (!plate) return false;
  // 2D rig height at this scale (stickman-v2 convention) → plate draw size
  const figH2d = 258 * scale;
  const drawH = figH2d / 0.987;             // figure fills 98.7% of plate height
  const drawW = drawH * (plate.w / plate.h); // square plates → drawW = drawH
  const dx = x - 0.5125 * drawW;            // figure center in the plate
  const dy = groundY - 0.999 * drawH;       // feet at the plate's bottom edge
  if (process.env.BTD_3D_DEBUG === '1') {
    console.log(`[host3d] drew ${pose} x=${Math.round(x)} gy=${Math.round(groundY)} scale=${scale} -> ${Math.round(drawW)}x${Math.round(drawH)} @(${Math.round(dx)},${Math.round(dy)})`);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(plate.img as CanvasImageSource, dx, dy, drawW, drawH);
  // a whisper contact shadow under the plate feet (the plate carries its own
  // soft shadow, but the composited edge needs the floor line to seat it)
  ctx.globalAlpha = alpha * 0.5;
  ctx.fillStyle = rgba('#070B12', 0.5);
  ctx.beginPath();
  ctx.ellipse(x, groundY + 6, drawW * 0.18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // B-01: the composited host joins the frame-end figure-vs-text QC
  noteFigureRect(dx, dy, drawW, drawH);
  logEvent(0, 33, 'host3d-plate');
  return true;
}
