/**
 * thumb-test.mjs — THE THUMBNAIL TEST (U16, §P2).
 *
 * Renders each THUMB_VARIANTS spec through the engine's own drawThumbnail,
 * then downscales each to 320px — the read test the feed actually runs.
 * The character on the thumb is the film's constant silhouette (becker
 * head + gold vest — the same figure everywhere).
 *
 * Usage: node tools/thumb-test.mjs --out thumbs/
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
  createBuffer(channels, length) {
    return { sampleRate: 48000, length, numberOfChannels: channels, getChannelData: () => new Float32Array(length) };
  }
};
for (const [file, fam] of [
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

const BUNDLE = path.join(ROOT, '.harness', 'thumb-entry.cjs');
execSync(
  `npx esbuild src/lib/engine/thumbnail.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'pipe' },
);
const T = require(BUNDLE);

const outDir = path.resolve(ROOT, (() => {
  const i = process.argv.indexOf('--out');
  return i >= 0 ? process.argv[i + 1] : 'thumbs';
})());
fs.mkdirSync(outDir, { recursive: true });

for (let v = 0; v < T.THUMB_VARIANTS.length; v++) {
  const canvas = createCanvas(1280, 720);
  const ctx = canvas.getContext('2d');
  T.drawThumbnail(ctx, 1280, 720, v);
  const full = path.join(outDir, `thumb-v${v + 1}.png`);
  fs.writeFileSync(full, canvas.toBuffer('image/png'));
  const twin = createCanvas(320, 180);
  const tctx = twin.getContext('2d');
  tctx.drawImage(canvas, 0, 0, 320, 180);
  const twinPath = path.join(outDir, `thumb-v${v + 1}-TWIN320.png`);
  fs.writeFileSync(twinPath, twin.toBuffer('image/png'));
  console.log(`v${v + 1}: ${full} + 320 twin`);
}
