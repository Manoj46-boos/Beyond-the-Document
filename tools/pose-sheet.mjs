/**
 * pose-sheet.mjs — the character model-sheet renderer (U8, §P1).
 *
 * Renders the film's pose vocabulary in a labeled grid with a chosen head
 * style, exports the full 1920 sheet AND its 320px feed twin — the A/B the
 * silhouette test runs on. The head style is the sheet's only variable;
 * everything else is the film's own draw path.
 *
 * Usage:
 *   node tools/pose-sheet.mjs --head-style becker --out sheets/becker
 *   node tools/pose-sheet.mjs --head-style classic --out sheets/classic
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');

// ── args ──────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const flag = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const headStyle = flag('head-style', 'becker'); // 'classic' | 'thin' | 'becker'
const outDir = path.resolve(ROOT, flag('out', `sheets/${headStyle}`));

// ── canvas + polyfills (same rig as render-harness) ───────────────────────────
const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0)); },
});
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length) {
    return { sampleRate: 48000, length, numberOfChannels: channels, getChannelData: () => new Float32Array(length) };
  }
};
for (const [file, fam] of [
  ['Playfair-700.ttf', 'Playfair Display'], ['Playfair-800.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

// ── engine bundle ─────────────────────────────────────────────────────────────
const BUNDLE = path.join(ROOT, '.harness', 'pose-entry.cjs');
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'pipe' },
);
const E = require(BUNDLE);

// ── the sheet ─────────────────────────────────────────────────────────────────
const POSE_KEYS = [
  'idle', 'idleMirror', 'talkA', 'talkB', 'talkC', 'pointR', 'present', 'think',
  'shrug', 'wave', 'count2', 'aha', 'shock', 'leanIn', 'thumbsUp', 'heroPresent',
];
const COLS = 4;
const CELL_W = 480, CELL_H = 560;
const canvas = createCanvas(1920, Math.ceil(POSE_KEYS.length / COLS) * CELL_H + 120);
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#10141E';
ctx.fillRect(0, 0, canvas.width, canvas.height);
ctx.fillStyle = '#D9B224';
ctx.font = '800 44px "Playfair Display"';
ctx.fillText(`THE STEWARD — MODEL SHEET · headStyle: ${headStyle.toUpperCase()}`, 60, 70);
ctx.font = '500 24px Inter';
ctx.fillStyle = '#8FA0BC';
ctx.fillText('the silhouette test runs on the 320px twin — nameable in three seconds', 60, 106);

POSE_KEYS.forEach((key, i) => {
  const cx = 40 + (i % COLS) * (CELL_W + 8) + CELL_W / 2;
  const cy = 150 + Math.floor(i / COLS) * CELL_H + CELL_H - 60;
  const col = Math.floor(i / COLS) % 2 === 0 ? '#131A28' : '#101826';
  ctx.fillStyle = col;
  ctx.fillRect(40 + (i % COLS) * (CELL_W + 8), 150 + Math.floor(i / COLS) * CELL_H, CELL_W, CELL_H - 12);
  E.drawStickmanV2(ctx, cx, cy, 1.55, 4000 + i * 137, {
    pose: E.POSES[key],
    look: 0.72,
    scarf: true,
    faceScale: 1.2,
    beatT: 900,
    hostBody: true,
    subject: true,
    figureTag: `sheet-${key}`,
    headStyle,
  }, 5 + i);
  ctx.fillStyle = '#8FA0BC';
  ctx.font = '700 22px Inter';
  ctx.textAlign = 'center';
  ctx.fillText(key, cx, cy + 40);
  ctx.textAlign = 'left';
});

fs.mkdirSync(outDir, { recursive: true });
const full = path.join(outDir, `pose-sheet-${headStyle}.png`);
fs.writeFileSync(full, canvas.toBuffer('image/png'));
// THE 320 TWIN — the judge that matters (U18's law, applied to the sheet)
const twin = createCanvas(320, Math.round((canvas.height * 320) / canvas.width));
const tctx = twin.getContext('2d');
tctx.drawImage(canvas, 0, 0, twin.width, twin.height);
const twinPath = path.join(outDir, `pose-sheet-${headStyle}-TWIN320.png`);
fs.writeFileSync(twinPath, twin.toBuffer('image/png'));
console.log(`pose sheet (${headStyle}): ${full}`);
console.log(`320 twin: ${twinPath}`);
