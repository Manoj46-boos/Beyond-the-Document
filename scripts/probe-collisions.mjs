// probe-collisions.mjs — inspect what the collision guard flags on dense beats
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;
globalThis.OffscreenCanvas = new Proxy(class {}, { construct(_t, [w, h]) { return createCanvas(w, h); } });
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(c, l) { const ch = []; for (let i = 0; i < c; i++) ch.push(new Float32Array(l)); return { sampleRate: 48000, length: l, numberOfChannels: c, getChannelData: (i) => ch[i] }; }
};
for (const [f, fam] of [['Playfair-600.ttf','Playfair Display'],['Playfair-700.ttf','Playfair Display'],['Playfair-800.ttf','Playfair Display'],['Playfair-900.ttf','Playfair Display'],['Inter-400.ttf','Inter'],['Inter-600.ttf','Inter'],['Inter-700.ttf','Inter']]) {
  const p = path.join('public/fonts', f); if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, fam);
}
const B = path.resolve('.harness/engine.cjs');
const engine = require(B);
function splitSentences(vo) { const out = []; let cur = ''; for (const seg of String(vo ?? '').split(/(?<=[.!?])\s+/)) { cur = cur ? cur + ' ' + seg : seg; if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; } } if (cur.trim()) out.push(cur.trim()); return out; }
const lines = {};
engine.SCRIPT.forEach((ch, ci) => ch.beats.forEach((beat, bi) => { splitSentences(beat.vo).forEach((txt, si) => { const words = txt.split(/\s+/).filter(Boolean); const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0))); lines[`${ci}-${bi}-${si}`] = { key: `${ci}-${bi}-${si}`, durationMs: dur, words: words.map((w, wi) => ({ t: Math.round((wi / words.length) * dur * 0.96), d: Math.max(120, Math.round(dur / words.length)), w })) }; }); }));
const tl = engine.buildTimeline({ lines }, 30);
engine.collisionGuard.enabled = true;
const canvas = createCanvas(1920, 1080); const ctx = canvas.getContext('2d');
const opts = { captions: 'karaoke', channelName: 'Beyond the Document', nextVideoTitle: 'x', watermark: true, progressBar: true };
for (const t of [805000, 808000, 995000, 1000000, 1013000, 1026000, 1050000]) {
  engine.drawFrame(ctx, tl, t, opts);
  const v = engine.collectViolations();
  console.log(`t=${t}: ${v.length} violations`);
  for (const x of v.slice(0, 6)) console.log('   ' + JSON.stringify(x).slice(0, 230));
}
