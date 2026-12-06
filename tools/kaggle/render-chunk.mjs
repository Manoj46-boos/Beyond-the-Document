// render-chunk.mjs - renders one frame range of the repository's engine to
// an mp4 by piping raw frames straight into ffmpeg. No PNG files are written,
// and every chunk runs in its own short-lived process, which the canvas build
// needs: each full-resolution pixel read leaks native memory (about 8 MB per
// frame in the linux-x64 build used for this report).
//
//   node --expose-gc render-chunk.mjs info --engine .harness/engine.cjs
//   node --expose-gc render-chunk.mjs render --engine .harness/engine.cjs \
//        --from 0 --to 6000 --fps 30 --out chunk.mp4 [--rig]
//
// The engine bundle is the repository's own: tools/harness-entry.ts bundled
// with esbuild (see kaggle_render_video.py). Timing uses synthetic-timeline.mjs
// (word-count timing) unless a voice cache is present, exactly like the
// repository's harness when it finds no voice cache.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';

const argv = process.argv.slice(2);
const mode = argv[0] ?? 'info';
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const enginePath = path.resolve(arg('engine', path.join(process.cwd(), '.harness', 'engine.cjs')));
// the repository is the folder that holds .harness/engine.cjs unless --repo is given
const repo = path.resolve(arg('repo', path.dirname(path.dirname(enginePath))));
const require = createRequire(import.meta.url);
const napi = require(path.join(repo, 'node_modules', '@napi-rs', 'canvas'));
const { createCanvas, GlobalFonts } = napi;
const W = 1920, H = 1080;

globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_t, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
});
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length, rate = 48000) {
    const chans = Array.from({ length: channels }, () => new Float32Array(length));
    return { sampleRate: rate, length, numberOfChannels: channels, getChannelData: (i) => chans[i] };
  }
};
// the same seven font files and family names as the repository's own harness
for (const [file, fam] of [
  ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-700.ttf', 'Playfair Display'],
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(repo, 'public', 'fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

const engine = require(enginePath);
const { buildManifestAndTimeline } = await import('./synthetic-timeline.mjs');
const tl = buildManifestAndTimeline(engine);
const fps = Number(arg('fps', '30'));
const frames = Math.round((tl.durationMs / 1000) * fps);
if (mode === 'info') {
  console.log(JSON.stringify({ durationMs: tl.durationMs, frames, fps, width: W, height: H }));
  process.exit(0);
}

const from = Number(arg('from', '0')), to = Number(arg('to', String(tl.durationMs)));
const out = arg('out', 'chunk.mp4');
const useRig = argv.includes('--rig');
globalThis.__RIG_ON__ = useRig;
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will', watermark: true, progressBar: true };
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

// canvas.data() hands out raw bytes; detect their order instead of assuming
const probe = createCanvas(1, 1);
probe.getContext('2d').fillStyle = '#ff0000'; probe.getContext('2d').fillRect(0, 0, 1, 1);
const pixFmt = probe.data()[0] > 200 ? 'rgba' : 'bgra';

const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', pixFmt, '-s', `${W}x${H}`, '-r', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', String(fps * 2), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const n = Math.max(0, Math.round(((to - from) / 1000) * fps));
for (let f = 0; f < n; f++) {
  ctx.reset();                       // clean state, like a fresh canvas per frame
  engine.drawFrame(ctx, tl, from + (f * 1000) / fps, opts);
  const d = canvas.data();
  ff.stdin.write(Buffer.from(d.buffer, d.byteOffset, d.byteLength));
  if (global.gc && f % 10 === 0) global.gc();
}
ff.stdin.end();
const code = await new Promise((r) => ff.on('close', r));
if (code !== 0) { console.error('ffmpeg exited with', code); process.exit(1); }
console.log(`wrote ${out}: ${n} frames, ${from}-${to} ms`);
