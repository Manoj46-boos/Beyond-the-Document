// dump-schedule.mjs — print beat list + group boundaries with exit modes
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
const out = [];
out.push('=== BEATS ===');
tl.beats.forEach((b, i) => {
  out.push(`${String(Math.round(b.startMs / 100) / 10).padStart(7)}s ch${b.chapter} b${b.beatIndex} key=${b.beat.scene.sceneKey || ''} type=${b.beat.scene.type || ''} ${String(b.beat.vo || '').slice(0, 56)}`);
});
// group runs: consecutive beats sharing sceneKey, capped at 12s (director behavior)
const groups = [];
let cur = null;
tl.beats.forEach((b) => {
  const key = b.beat.scene.sceneKey;
  const gEnd = (b.beat.scene.type === 'endScreen') ? b.endMs : (cur && cur.key === key ? Math.min(cur.start + 12000, b.endMs) : b.endMs);
  if (!cur || cur.key !== key || b.startMs >= cur.start + 12000) {
    cur = { key, start: b.startMs, end: gEnd, endScreen: b.beat.scene.type === 'endScreen' };
    groups.push(cur);
  } else {
    cur.end = Math.max(cur.end, gEnd);
  }
});
out.push('=== GROUPS ===');
groups.forEach((g, i) => {
  out.push(`g${i} ${String(Math.round(g.start / 100) / 10).padStart(7)}s dur=${Math.round(g.end - g.start)} key=${g.key} exit=${i % 4} wipe=${i % 3 === 2 ? 'Y' : 'n'}`);
});
fs.writeFileSync('.harness/schedule.txt', out.join('\n'));
console.log('written; beats', tl.beats.length, 'groups', groups.length, 'end', Math.round(tl.durationMs / 1000), 's');
