/**
 * audio-probe.mjs — render a WINDOWED mix (beds + SFX + real VO) for audio QA
 * without the full-film memory footprint. The full 22.5-minute mix needs
 * ~1.3 GB of Float32 buffers and OOM-kills small sandboxes; QA only needs a
 * representative window. The timeline stays ABSOLUTE (beat/SFX times are the
 * real film's) — only tl.durationMs is capped, so every onset inside the
 * window sits at its true film position.
 *
 * Usage:
 *   node tools/audio-probe.mjs --until 150000 --out .harness/mix-probe.wav
 */
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');
// renderMix calls getSharedAudioContext() — same polyfill as render-harness.
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length, rate = 48000) {
    const chans = Array.from({ length: channels }, () => new Float32Array(length));
    return { sampleRate: rate, length, numberOfChannels: channels, getChannelData: (i) => chans[i] };
  }
};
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

const argv = process.argv.slice(2);
function arg(name, dflt = null) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : dflt;
}
const untilMs = Number(arg('--until', '150000'));
const outWav = arg('--out', '.harness/mix-probe.wav');

const realManifest = path.join(ROOT, '.render-assets', 'tts', 'manifest.json');
const manifest = fs.existsSync(realManifest)
  ? JSON.parse(fs.readFileSync(realManifest, 'utf8'))
  : { lines: {} };
const tl = engine.buildTimeline(manifest, 30);
tl.durationMs = untilMs; // window the mix; all placements stay absolute

// decode only the VO lines that can sound inside the window
async function decodeMonoF32(file, rate) {
  const tmp = path.join(ROOT, '.harness', `dec-${rate}-${path.basename(file)}.f32`);
  await new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-y', '-i', file, '-ac', '1', '-ar', String(rate), '-f', 'f32le', tmp], { stdio: 'ignore' });
    p.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg decode failed ' + file))));
  });
  const buf = fs.readFileSync(tmp);
  fs.unlinkSync(tmp);
  return new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
}

const voBuffers = new Map();
let decoded = 0;
for (const beat of tl.beats) {
  if (beat.startMs > untilMs) continue;
  for (const s of beat.sentences ?? []) {
    const mp3 = path.join(ROOT, '.render-assets', 'tts', `${s.lineId}.mp3`);
    if (!fs.existsSync(mp3)) continue;
    const raw = await decodeMonoF32(mp3, 24000);
    voBuffers.set(s.lineId, { sampleRate: 24000, length: raw.length, numberOfChannels: 1, getChannelData: () => raw });
    decoded++;
  }
}
console.log(`window ${untilMs}ms · decoded ${decoded} VO lines · beats ${tl.beats.length}`);

const mix = await engine.renderMix({
  timeline: tl,
  voBuffers,
  bgmVolume: 0.55,
  voVolume: 1,
});
const L = mix.getChannelData(0);
const R = mix.getChannelData(1);
const n = Math.min(L.length, Math.round((untilMs / 1000 + 2) * 48000));
const buf = Buffer.alloc(44 + n * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22); buf.writeUInt32LE(48000, 24); buf.writeUInt32LE(48000 * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36);
for (let i = 0; i < n; i++) {
  const l = Math.max(-1, Math.min(1, L[i]));
  const r = Math.max(-1, Math.min(1, R[i]));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(outWav, buf.slice(0, 44 + n * 4));
console.log('mix window written:', outWav, (n / 48000).toFixed(1) + 's');
