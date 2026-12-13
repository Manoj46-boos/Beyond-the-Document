// motion-strip.mjs — render exact-ms frame sequences for motion judging
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const napi = require('@napi-rs/canvas');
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
const lines = {};
engine.SCRIPT.forEach((ch, ci) => ch.beats.forEach((beat, bi) => {
  splitSentences(beat.vo).filter(Boolean).forEach((txt, si) => {
    const words = txt.split(/\s+/).filter(Boolean);
    const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
    lines[`${ci}-${bi}-${si}`] = {
      key: `${ci}-${bi}-${si}`, durationMs: dur,
      words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })),
    };
  });
}));
const tl = engine.buildTimeline({ lines }, 30);
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will', watermark: true, progressBar: true };

const a = Number(process.argv[2]), b = Number(process.argv[3]), fps = Number(process.argv[4]), outDir = process.argv[5];
fs.mkdirSync(outDir, { recursive: true });
const step = 1000 / fps;
for (let t = a; t < b; t += step) {
  const canvas = createCanvas(1920, 1080);
  const ctx = canvas.getContext('2d');
  engine.drawFrame(ctx, tl, Math.round(t), opts);
  fs.writeFileSync(path.join(outDir, `m${String(Math.round(t)).padStart(8, '0')}.png`), canvas.toBuffer('image/png'));
}
console.log('done', Math.ceil((b - a) / step), 'frames →', outDir);
