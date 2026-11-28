/**
 * twin-sweep.mjs — THE FREE TEST LOOP (U18, §P2).
 *
 * "After every change: render 20 frames with the harness across all 8
 * chapters, downscale each to 320px, and look at the twins side by side —
 * the feed twin is the judge that matters."
 *
 * Usage:
 *   node tools/twin-sweep.mjs --out sweep/            (20 default frames)
 *   node tools/twin-sweep.mjs --t 12000 --t 45000 ... (custom set)
 *
 * Renders each frame at 1920 via the engine's own draw path, then writes:
 *   twin-<sec>s.png      the 1920 frame and its 320 twin, side by side
 *   contact-sheet.jpg    all 20 twins on one sheet (the 2-minute look)
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const napi = require('@napi-rs/canvas');

const args = process.argv.slice(2);
const outDir = path.resolve(ROOT, (() => {
  const i = args.indexOf('--out');
  return i >= 0 ? args[i + 1] : 'sweep';
})());

// 20 frames, evenly spaced across the 1196.8s film — deterministic, and the
// spacing guarantees every one of the 8 chapters is sampled (U18's law).
const FILM_MS = 1196800;
const times = [];
for (let i = 0; i < 20; i++) {
  const j = args.indexOf('--t');
  if (j >= 0) { times.push(parseInt(args[j + 1], 10)); args.splice(j, 2); }
  else times.push(Math.round(((i + 0.5) * FILM_MS) / 20 / 1000) * 1000);
}

const rawDir = path.join(outDir, 'raw');
fs.rmSync(rawDir, { recursive: true, force: true });
fs.mkdirSync(rawDir, { recursive: true });
const harness = path.join(ROOT, 'tools', 'render-harness.mjs');
const tArgs = times.flatMap((t) => ['--t', String(t)]);
const r = spawnSync('node', [harness, ...tArgs, '--out', rawDir], { cwd: ROOT, encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stdout, r.stderr); process.exit(1); }

const frames = fs.readdirSync(rawDir).filter((f) => f.endsWith('.png')).sort();
console.log(`frames: ${frames.length}`);

const sheetCols = 4;
const TW = 320, TH = 180;
const cellW = TW * 2 + 12;
const rows = Math.ceil(frames.length / sheetCols);
const sheet = napi.createCanvas(sheetCols * (cellW + 8) + 8, rows * (TH + 30) + 40);
const sctx = sheet.getContext('2d');
sctx.fillStyle = '#0C0F16';
sctx.fillRect(0, 0, sheet.width, sheet.height);
sctx.fillStyle = '#D9B224';
sctx.font = '700 20px Inter';
sctx.fillText('TWIN SWEEP — 1920 frame | 320 feed twin · the twin is the judge', 10, 24);

frames.forEach((f, i) => {
  const full = napi.createCanvas(1920, 1080);
  const fctx = full.getContext('2d');
  const img = new napi.Image();
  img.src = fs.readFileSync(path.join(rawDir, f));
  fctx.drawImage(img, 0, 0, 1920, 1080);
  const x = 8 + (i % sheetCols) * (cellW + 8);
  const y = 40 + Math.floor(i / sheetCols) * (TH + 30);
  // the 1920 frame, scaled into the cell's left half
  sctx.drawImage(full, 0, 0, 1920, 1080, x, y, TW, TH);
  // the 320 TWIN — the pixel-downscale the feed sees
  const twin = napi.createCanvas(TW, TH);
  const tctx = twin.getContext('2d');
  tctx.drawImage(full, 0, 0, TW, TH);
  sctx.drawImage(twin, x + TW + 12, y, TW, TH);
  sctx.fillStyle = '#8FA0BC';
  sctx.font = '600 13px Inter';
  sctx.fillText(f.replace('.png', ''), x, y + TH + 16);
});

const sheetPath = path.join(outDir, 'contact-sheet.jpg');
fs.writeFileSync(sheetPath, sheet.toBuffer('image/jpeg', 72));
console.log(`contact sheet: ${sheetPath}`);
