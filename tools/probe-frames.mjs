/**
 * probe-frames.mjs — render arbitrary timeline moments to ms-labeled PNGs.
 * Unlike render-harness.mjs (second-based filenames), this keeps sub-second
 * probe sequences distinct: t<ms>_<sceneType>.png. QA tool only — the film
 * renderer is unchanged.
 *
 * Usage:
 *   node tools/probe-frames.mjs --t 1000 --t 1300 ... --out dir/
 *   node tools/probe-frames.mjs --seq 48000:150:7 --out dir/   (7 frames from
 *     48000 ms every 150 ms — pose-transition sequences)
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
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0)); },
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
fs.mkdirSync(path.dirname(BUNDLE), { recursive: true });
if (process.env.BTD_SKIP_BUNDLE !== '1') {
  execSync(
    `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
    `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
    { cwd: ROOT, stdio: 'inherit' },
  );
}
const engine = require(BUNDLE);

const realManifest = path.join(ROOT, '.render-assets', 'tts', 'manifest.json');
const manifest = fs.existsSync(realManifest)
  ? JSON.parse(fs.readFileSync(realManifest, 'utf8'))
  : { lines: {} };
const tl = engine.buildTimeline(manifest, 30);
const opts = {
  captions: 'karaoke',
  channelName: 'Beyond the Document',
  nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will',
  watermark: true,
  progressBar: true,
};

const argv = process.argv.slice(2);
let outDir = 'probes';
const times = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--t') times.push(Number(argv[i + 1]));
  if (argv[i] === '--seq') {
    const [from, step, n] = argv[i + 1].split(':').map(Number);
    for (let k = 0; k < n; k++) times.push(from + k * step);
  }
  if (argv[i] === '--out') outDir = argv[i + 1];
}
fs.mkdirSync(outDir, { recursive: true });

const canvas = createCanvas(1920, 1080);
const ctx = canvas.getContext('2d');
for (const t of times) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, 1920, 1080);
  ctx.fillStyle = '#0E1420';
  ctx.fillRect(0, 0, 1920, 1080);
  engine.drawFrame(ctx, tl, t, opts);
  ctx.restore();
  const beat = engine.beatAt(tl, t);
  const name = `t${String(t).padStart(7, '0')}_${beat ? beat.beat.scene.type : 'idle'}.png`;
  fs.writeFileSync(path.join(outDir, name), canvas.toBuffer('image/png'));
  process.stdout.write(`${name}  `);
}
console.log('\nframes written to', outDir);
