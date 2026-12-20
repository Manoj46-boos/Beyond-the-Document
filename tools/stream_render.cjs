/**
 * stream_render.cjs — streaming end-to-end render (F-22): draws frames with
 * the repo's own engine (the same drawFrame the harness uses) and pipes PNGs
 * straight into ffmpeg stdin (libx264). No PNG disk buffer — flat memory,
 * so a 4GB/2vCPU box cannot OOM the way the clip path does (it buffers
 * ~3MB of PNG per frame on disk).
 *
 * Usage: node tools/stream_render.cjs <startMs> <endMs> <out.mp4>
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createRequire } = require('node:module');

const ROOT = path.resolve(__filename, '..', '..');
const require2 = createRequire(__filename);
const napi = require2(path.join(ROOT, 'node_modules', '@napi-rs', 'canvas'));
const { createCanvas, GlobalFonts } = napi;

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
for (const [file, fam] of [
  ['Playfair-600.ttf', 'Playfair Display'], ['Playfair-700.ttf', 'Playfair Display'],
  ['Playfair-800.ttf', 'Playfair Display'], ['Playfair-900.ttf', 'Playfair Display'],
  ['Inter-400.ttf', 'Inter'], ['Inter-600.ttf', 'Inter'], ['Inter-700.ttf', 'Inter'],
]) {
  const p = path.join(ROOT, 'public/fonts', file);
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}

process.env.BTD_SKIP_BUNDLE = '1';
const engine = require(path.join(ROOT, '.harness', 'engine.cjs'));

function splitSentences(text) {
  const out = []; let cur = '';
  for (const p of text.split(/(?<=[.!?])\s+/)) {
    cur = cur ? `${cur} ${p}` : p;
    if (/[.!?]$/.test(cur.trim())) { out.push(cur.trim()); cur = ''; }
    else if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function buildSyntheticManifest() {
  const lines = {};
  engine.SCRIPT.forEach((ch, ci) => {
    ch.beats.forEach((beat, bi) => {
      splitSentences(beat.vo).filter(Boolean).forEach((txt, si) => {
        const words = txt.split(/\s+/).filter(Boolean);
        const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
        lines[`${ci}-${bi}-${si}`] = {
          key: `${ci}-${bi}-${si}`, durationMs: dur,
          words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })),
        };
      });
    });
  });
  return { lines };
}

const fps = 30;
const tl = engine.buildTimeline(buildSyntheticManifest(), fps);
const opts = {
  captions: 'karaoke', channelName: 'Beyond the Document',
  nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will',
  watermark: true, progressBar: true,
};
const __canvas = createCanvas(1920, 1080);
const __ctx = __canvas.getContext('2d');
function drawAt(tMs) {
  __ctx.save();
  __ctx.setTransform(1, 0, 0, 1, 0, 0);
  __ctx.globalAlpha = 1;
  __ctx.globalCompositeOperation = 'source-over';
  __ctx.clearRect(0, 0, 1920, 1080);
  __ctx.fillStyle = '#0E1420';
  __ctx.fillRect(0, 0, 1920, 1080);
  engine.drawFrame(__ctx, tl, tMs, opts);
  __ctx.restore();
  return __canvas;
}

const [aMs, bMs, outFile] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const frames = Math.round((bMs - aMs) / 1000 * fps);
const ff = spawn('ffmpeg', [
  '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  // F-21/U-04: same encode law as the harness path - no per-frame noise
  // filter, -tune film, VBR cap (the platform keeps the bits that matter).
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-tune', 'film',
    '-maxrate', '24M', '-bufsize', '48M', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', outFile,
], { stdio: ['pipe', 'ignore', 'inherit'] });
const t0 = Date.now();
async function run() {
  for (let f = 0; f < frames; f++) {
    if (!ff.stdin.writable) { console.error('ffmpeg stdin closed early at frame ' + f); process.exit(1); }
    const buf = drawAt(aMs + (f / fps) * 1000).toBuffer('image/png');
    if (!ff.stdin.write(buf)) {
      await new Promise((res) => ff.stdin.once('drain', res));
    }
    if (f % 300 === 0) {
      const el = (Date.now() - t0) / 1000;
      console.error(`frame ${f}/${frames} (${el.toFixed(0)}s, ${(f / el).toFixed(2)} fps)`);
    }
  }
  ff.stdin.end();
}
run().catch((e) => { console.error('render loop failed:', e); process.exit(1); });
ff.on('close', (c) => {
  console.log(`STREAM RENDER DONE frames=${frames} wall=${((Date.now() - t0) / 60000).toFixed(1)}min -> ${outFile}`);
  process.exit(c === 0 ? 0 : 1);
});
