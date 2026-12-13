// render-shorts-evidence.mjs — render the readiness Short frame for F-SH1 evidence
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
    lines[`${ci}-${bi}-${si}`] = { key: `${ci}-${bi}-${si}`, durationMs: dur, words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })) };
  });
}));
const tl = engine.buildTimeline({ lines }, 30);
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will', watermark: true, progressBar: true };
const specs = engine.pickShortMoments(tl);
console.log('shorts:', specs.map((s, i) => `${i}: "${s.title.slice(0, 48)}" @${s.startMs} native=${s.native ?? '-'}`).join('\n         '));
// render the readiness Short — the spec whose title carries the 20% readiness stat
const readIdx = specs.findIndex(s => /twenty|20|prepare|review/i.test(s.title));
const picks = readIdx >= 0 ? [readIdx] : [0];
for (const i of picks) {
  const spec = specs[i];
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext('2d');
  const off = createCanvas(1920, 1080);
  const t = spec.startMs + 2600;
  engine.drawShortFrame(ctx, off, tl, spec, t, opts);
  fs.writeFileSync(path.join(ROOT, '.harness', 'render-ms-out', `short-${i}-${t}.png`), canvas.toBuffer('image/png'));
  console.log('wrote short frame', i, `"${spec.title.slice(0, 48)}" at`, t);
}
