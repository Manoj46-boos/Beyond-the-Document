/**
 * qa-sweep.mjs — two QA passes without opening a browser:
 *  1. `frames`: render a frame every N seconds across the film and assert each
 *     one draws (mean luminance inside the AURUM band, not blank, not stuck).
 *  2. `thumbs`: render the four 1280×720 thumbnail posters to PNG.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;

globalThis.OffscreenCanvas = new Proxy(class {}, {
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
});
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length, rate = 48000) {
    const chans = Array.from({ length: channels }, () => new Float32Array(length));
    return { sampleRate: rate, length, numberOfChannels: channels, getChannelData: (i) => chans[i] };
  }
};
for (const [file, fam] of [
  ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-700.ttf', 'Playfair Display'],
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const engine = require(BUNDLE);
const THUMB = require(path.join(ROOT, '.harness', 'thumb.cjs'));

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, '.render-assets/tts/manifest.json'), 'utf8'));
const tl = engine.buildTimeline(manifest, 30);
const opts = {
  captions: 'karaoke',
  channelName: 'Beyond the Document',
  nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will',
  watermark: true,
  progressBar: true,
};

const mode = process.argv[2] ?? 'frames';

if (mode === 'thumbs') {
  const outDir = path.join(ROOT, 'harness-frames');
  fs.mkdirSync(outDir, { recursive: true });
  for (let v = 0; v < 4; v++) {
    const c = createCanvas(1280, 720);
    THUMB.drawThumbnail(c.getContext('2d'), 1280, 720, v);
    fs.writeFileSync(path.join(outDir, `thumb-${v}.png`), c.toBuffer('image/png'));
    console.log(`thumb-${v}.png`);
  }
  process.exit(0);
}

// frames sweep
const step = Number(process.argv[3] ?? 15000);
const outDir = path.join(ROOT, '.harness', 'sweep');
fs.mkdirSync(outDir, { recursive: true });
let bad = 0;
let lastSig = '';
let stuckRun = 0;
const report = [];
for (let t = 0; t < tl.durationMs - 500; t += step) {
  const canvas = createCanvas(1920, 1080);
  const ctx = canvas.getContext('2d');
  try {
    engine.drawFrame(ctx, tl, t, opts);
  } catch (e) {
    bad++;
    report.push(`t=${(t / 1000).toFixed(0)}s DRAW ERROR: ${e.message}`);
    continue;
  }
  // measure: downscale to 64×36, read mean + variance
  const small = createCanvas(64, 36);
  const sctx = small.getContext('2d');
  sctx.drawImage(canvas, 0, 0, 64, 36);
  const d = sctx.getImageData(0, 0, 64, 36).data;
  let sum = 0, sum2 = 0;
  const n = 64 * 36;
  for (let i = 0; i < n; i++) {
    const lum = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
    sum += lum; sum2 += lum * lum;
  }
  const mean = sum / n;
  const rms = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  const sig = `${mean.toFixed(0)}|${rms.toFixed(1)}`;
  let flag = '';
  if (mean < 18 || mean > 90) flag += ' MEAN-OUT-OF-BAND';
  if (rms < 8) flag += ' FLAT-FRAME';
  // stuck-frame detection: same signature 3× in a row
  if (sig === lastSig) { stuckRun++; if (stuckRun >= 2) flag += ' STUCK?'; }
  else stuckRun = 0;
  lastSig = sig;
  if (flag) bad++;
  report.push(`t=${(t / 1000).toFixed(0).padStart(4)}s mean=${mean.toFixed(1).padStart(5)} rms=${rms.toFixed(1).padStart(4)}${flag}`);
}
console.log(report.join('\n'));
console.log(`\nsweep done: ${report.length} frames · ${bad} flagged`);
process.exit(bad > 0 ? 1 : 0);
