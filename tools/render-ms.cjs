// Render arbitrary-ms frames directly via the bundled engine (sub-second spacing).
const path = require('path');
const fs = require('fs');
const ROOT = '/home/z/my-project/scripts/repo_review/Beyond-the-Document';
process.chdir(ROOT);
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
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
// synthetic manifest (same as harness)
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

const OUT = '/home/z/my-project/scripts/repo_review/frames3';
fs.mkdirSync(OUT, { recursive: true });
const times = JSON.parse(process.argv[2] || '[]');
const tag = process.argv[3] || 'f';
for (const t of times) {
  const canvas = createCanvas(1920, 1080);
  const ctx = canvas.getContext('2d');
  engine.drawFrame(ctx, tl, t, opts);
  fs.writeFileSync(path.join(OUT, `${tag}-${String(t)}.png`), canvas.toBuffer('image/png'));
}
console.log('wrote', times.length, 'frames to', OUT);
