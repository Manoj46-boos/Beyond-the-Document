/**
 * render-shorts.mjs — U-12 (audit upgrade 12): the three report-named cuts,
 * rendered end-to-end as native 9:16 files (1080×1920@30) via the existing
 * shorts.ts pipeline. No manual editing: moments come from pickShortMoments.
 *
 *   node tools/render-shorts.mjs --list
 *   node tools/render-shorts.mjs --index 0 --out dist/short-0.mp4            # full short
 *   node tools/render-shorts.mjs --index 0 --dur 4000 --out dist/short-0.mp4 # evidence clip
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');

const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_target, [w, h]) { return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0)); },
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
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const engine = require(BUNDLE);

function splitSentences(text) {
  const out = [];
  let cur = '';
  for (const p of text.split(/(?<=[.!?])\s+/)) {
    cur = cur ? `${cur} ${p}` : p;
    if (/[.!?]$/.test(cur.trim())) { out.push(cur.trim()); cur = ''; }
    else if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const manifest = { lines: {} };
engine.SCRIPT.forEach((ch, ci) => {
  ch.beats.forEach((beat, bi) => {
    splitSentences(beat.vo).forEach((txt, si) => {
      const words = txt.split(/\s+/).filter(Boolean);
      const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
      manifest.lines[`${ci}-${bi}-${si}`] = {
        key: `${ci}-${bi}-${si}`, durationMs: dur,
        words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: 160, w })),
      };
    });
  });
});

// U-12: drawShortFrame + pickShortMoments ride the same engine bundle
const drawShortFrame = engine.drawShortFrame;
const pickShortMoments = engine.pickShortMoments;
const buildTimeline = engine.buildTimeline;
const FPS = 30;
const tl = buildTimeline(manifest, FPS);
const moments = pickShortMoments(tl);

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };

if (argv.includes('--list')) {
  moments.forEach((m, i) => console.log(`#${i} @${(m.startMs / 1000).toFixed(1)}s ${(m.durMs / 1000).toFixed(0)}s "${m.title}"`));
  process.exit(0);
}

const idx = Number(arg('--index', 0));
const spec = moments[idx];
if (!spec) { console.error(`no short #${idx} — run --list`); process.exit(1); }
const durMs = Math.min(Number(arg('--dur', spec.durMs)), spec.durMs);
const outFile = String(arg('--out', `dist/short-${idx}.mp4`));
fs.mkdirSync(path.dirname(outFile), { recursive: true });

const frameDir = path.join(ROOT, '.harness', `short-frames-${idx}`);
fs.rmSync(frameDir, { recursive: true, force: true });
fs.mkdirSync(frameDir, { recursive: true });

const canvas = createCanvas(1080, 1920);
const ctx = canvas.getContext('2d');
const scratch = createCanvas(1920, 1080);
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: '', watermark: true, progressBar: true };
const frames = Math.round((durMs / 1000) * FPS);
console.log(`short #${idx} "${spec.title}": ${frames} frames @1080x1920 → ${outFile}`);
for (let f = 0; f < frames; f++) {
  const t = spec.startMs + (f / FPS) * 1000;
  drawShortFrame(ctx, scratch, tl, spec, t, opts);
  fs.writeFileSync(path.join(frameDir, `f${String(f).padStart(5, '0')}.png`), canvas.toBuffer('image/png'));
  if (f % 60 === 0) process.stderr.write(`  ${f}/${frames}\n`);
}
const ff = spawnSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', path.join(frameDir, 'f%05d.png'),
  '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile],
  { stdio: ['ignore', 'ignore', 'inherit'] });
if (ff.status !== 0) { console.error('ffmpeg failed'); process.exit(1); }
fs.rmSync(frameDir, { recursive: true, force: true });
console.log('short done:', outFile);
