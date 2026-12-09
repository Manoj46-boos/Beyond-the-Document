/**
 * upgrade-demo.mjs — renders the Part-3 upgrade proof frames at 1080p:
 *   after-01  scarf V2 close-up: shipped knot vs the readable signature
 *   after-02  windup → strike pose pair (anticipation + 22% overshoot)
 *   after-03  the semantic bar row (neutral → slate, never green)
 *   after-04  stewardAct (aim-at + hold-card verb + arrival squash)
 * Usage: node tools/upgrade-demo.mjs <outdir>
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
});
for (const [f, fam] of [
  ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-700.ttf', 'Playfair Display'],
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', f);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

const BUNDLE = path.join(ROOT, '.harness', 'upgrade.cjs');
execSync(
  `npx esbuild tools/upgrade-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const U = require(BUNDLE);

const outDir = process.argv[2] ?? '/home/z/my-project/audit/after';
fs.mkdirSync(outDir, { recursive: true });

const W = 1920, H = 1080;
function newFrame() {
  const c = createCanvas(W, H);
  return { c, ctx: c.getContext('2d') };
}
function room(ctx, tone = 'neutral') {
  U.paintBg(ctx, W, H, 6000, tone);
  U.scenePlate(ctx, W, H, tone, 0.8, null, { furniture: true });
}

// ── after-01: scarf V2 close-up — shipped rig, upgraded signature ────────────
{
  const { c, ctx } = newFrame();
  room(ctx, 'gold');
  // two stewards at the editorial rig: the shipped scarf (scarf:false +
  // drawScarfV2 skipped on the left copy) vs the V2 scarf on the right copy
  const pose = U.Stickman.poseAt(6000, { gesture: 'present', speaking: true, sentenceId: 'demo-1', prevSentenceId: 'demo-0', sentenceT: 800 });
  // LEFT: shipped look (scarf:false — no knot/tail)
  U.drawStickmanV2(ctx, W * 0.30, H * 0.74, 2.4, 6300, { pose, scarf: false, faceScale: 1.25, look: 0.6 }, 3);
  // RIGHT: shipped rig + the V2 scarf drawn over the neck anchor
  U.drawStickmanV2(ctx, W * 0.70, H * 0.74, 2.4, 6300, { pose, scarf: false, faceScale: 1.25, look: 0.6 }, 3);
  // the V2 scarf's neck anchor (rig-local → scene): neck sits ~180 rig units up
  const nx = W * 0.70, ny = H * 0.74 - 180 * 2.4;
  U.drawScarfV2(ctx, nx, ny, 0.08, 6300, 3, 1);
  fs.writeFileSync(path.join(outDir, 'after-01-scarf-v2.png'), c.toBuffer('image/png'));
}

// ── after-02: windup → strike pair ───────────────────────────────────────────
{
  const { c, ctx } = newFrame();
  room(ctx, 'neutral');
  const base = U.Stickman.poseAt(6000, { gesture: 'idle', speaking: false });
  // LEFT: the windup coil (k = 1)
  const coil = U.windup(base, 1, 1);
  U.drawStickmanV2(ctx, W * 0.30, H * 0.72, 2.2, 6300, { pose: coil, scarf: true, faceScale: 1.2, look: 0.6 }, 3);
  // RIGHT: the strike release (k = 0.5 — inside the overshoot band)
  const hit = U.strike(base, 0.5, 1);
  U.drawStickmanV2(ctx, W * 0.72, H * 0.72, 2.2, 6300, { pose: hit, scarf: true, faceScale: 1.2, look: 0.6 }, 3);
  fs.writeFileSync(path.join(outDir, 'after-02-windup-strike.png'), c.toBuffer('image/png'));
}

// ── after-03: the semantic bar row — neutral is slate, never green ───────────
{
  const { c, ctx } = newFrame();
  room(ctx, 'neutral');
  const x0 = W * 0.30, w0 = W * 0.52;
  // two rows: gold (high-confidence) and neutral (low-confidence) — the
  // neutral row now renders SLATE, so it reads as "the other value", not
  // as positive data
  U.styledBarRow(ctx, x0, H * 0.34, w0, 'high-confidence families', 93, 100, 1, 'gold');
  U.styledBarRow(ctx, x0, H * 0.52, w0, 'low-confidence families', 61, 100, 1, 'neutral');
  fs.writeFileSync(path.join(outDir, 'after-03-semantic-bars.png'), c.toBuffer('image/png'));
}

// ── after-04: stewardAct — aim + hold-card verb + arrival squash ─────────────
{
  const { c, ctx } = newFrame();
  room(ctx, 'gold');
  // a hero card the steward holds up with real content
  const cardX = W * 0.42, cardY = H * 0.30, cardW = 660, cardH = 380;
  U.card(ctx, cardX, cardY, cardW, cardH, { r: 30, glow: U.rgba(U.PALETTE.gold, 0.14) });
  U.setFont(ctx, 218, 800, U.FONT_DISPLAY);
  ctx.fillStyle = U.PALETTE.goldDisplay;
  ctx.fillText('44%', cardX + 44, cardY + 270);
  U.setFont(ctx, 40, 500, U.FONT_UI);
  ctx.fillStyle = U.PALETTE.inkSoft;
  ctx.fillText('asset titling coordinated — the BNY gap', cardX + 44, cardY + 330);
  U.stewardAct(ctx, {
    x: W * 0.26, groundY: H * 0.74, scale: 1.9,
    t: 6300, beatT: 1500,
    speaking: true, sentenceT: 700,
    verb: 'hold', target: { x: cardX + cardW * 0.5, y: cardY + cardH * 0.5 },
    prop: 'holdCard', holdCardData: { value: '44%', label: 'titling coordinated' },
    gesture: 'present', walkFrom: W * 0.06, walkMs: 900,
  });
  fs.writeFileSync(path.join(outDir, 'after-04-steward-act.png'), c.toBuffer('image/png'));
}

console.log('upgrade demo frames →', outDir);
