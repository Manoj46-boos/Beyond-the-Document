/**
 * render-harness.mjs — the node-side frame renderer for the Beyond-the-Document
 * engine. Renders any timeline moment to PNG (and mp4 segments via ffmpeg)
 * WITHOUT a browser: the engine bundles to CJS, the canvas comes from
 * @napi-rs/canvas, and the timeline builds from a synthetic audio manifest
 * (word-count timing) so frames render before any TTS run. The real studio
 * render (WebCodecs + Edge TTS) is unchanged — this is the QA lens.
 *
 * Usage:
 *   node tools/render-harness.mjs --t 12000 --t 45000 --out frames/     (frames)
 *   node tools/render-harness.mjs --clip 0-14000 --out clip.mp4         (segment)
 *   node tools/render-harness.mjs --scene-list                          (beat map)
 */
import { execSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '..');

// ── canvas + OffscreenCanvas polyfill ──────────────────────────────────────────
const napi = require('@napi-rs/canvas');
const { createCanvas, GlobalFonts } = napi;
// OffscreenCanvas polyfill: hand back a REAL napi canvas (createPattern /
// drawImage brand-check it, so a wrapper class will not do).
globalThis.OffscreenCanvas = new Proxy(class OffscreenCanvas {}, {
  construct(_target, [w, h]) {
    return createCanvas(Math.max(1, w | 0), Math.max(1, h | 0));
  },
});
// AudioContext polyfill: renderMix only ever calls createBuffer — hand it a
// plain multi-channel Float32Array container.
globalThis.AudioContext = class {
  sampleRate = 48000;
  createBuffer(channels, length, rate = 48000) {
    const chans = Array.from({ length: channels }, () => new Float32Array(length));
    return {
      sampleRate: rate,
      length,
      numberOfChannels: channels,
      getChannelData: (i) => chans[i],
    };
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

// ── engine bundle ──────────────────────────────────────────────────────────────
const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
fs.mkdirSync(path.dirname(BUNDLE), { recursive: true });
// Kaggle chunked mode: the bundle is prebuilt ONCE by the driver; workers set
// BTD_SKIP_BUNDLE=1 so 4 parallel node processes never rewrite the same cjs
// mid-require (the esbuild race).
if (process.env.BTD_SKIP_BUNDLE !== '1') {
  execSync(
    `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
    `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
    { cwd: ROOT, stdio: 'inherit' },
  );
}
const engine = require(BUNDLE);
const { SCRIPT } = engine;

// REVIEW UPGRADE U2/QC-1 — THE BUILD-BREAKING RENDER GATE: BTD_GATE=1 turns
// every engine warning class (type-floor clamps, pose-law violations,
// duplicate hero values) into a non-zero exit, so CI/Kaggle fail loudly
// instead of shipping the frames the engine itself flagged.
const GATE = process.env.BTD_GATE === '1';
let gateViolations = 0;
function gateCheck(tMs) {
  if (!GATE) return 0;
  // FATAL: pose-law + duplicate-value violations (real defects).
  // INFORMATIONAL: floor counts — fit loops legitimately probe sub-floor
  // sizes before settling at the floor (nothing sub-floor ever ships), so
  // counting them would false-fail every full-film render.
  // R30 (U9): the gate now also counts dropped-text truncations (F-1702)
  // and camera-edge crossings (F-1701, the collision guard's 'edge' class)
  // as fatal — the shipped-defect classes become unshippable.
  // collectViolations() drains — capture ONCE and reuse for both the count
  // and the BTD_GATE_DEBUG detail print.
  const allV = engine.collectViolations ? engine.collectViolations() : [];
  const edgeV = allV.filter((v) => v.kind === 'edge');
  const poseV = engine.drainPoseLawViolations();
  const dupV = engine.drainDupValueViolations();
  const truncV = engine.drainTruncations ? engine.drainTruncations() : [];
  const n = poseV.length + dupV.length + truncV.length + edgeV.length;
  const floors = engine.floorViolationCount();
  if (n > 0) console.log(`\n[BTD_GATE] ${n} fatal violation(s) at t=${tMs}ms (${floors} floor probes, informational)`);
  // BTD_GATE_DEBUG=1: print each fatal violation's class/id/rect so a CI log
  // points at the defect instead of only counting it.
  if (GATE && process.env.BTD_GATE_DEBUG === '1') {
    for (const v of edgeV) console.log(`  [edge] ${v.frame} ${v.id} depth=${v.depth} rect=${JSON.stringify(v.rect)}`);
    for (const v of poseV) console.log(`  [pose] ${v.kind} ${v.sceneKey} @${v.tMs}ms ${v.detail}`);
    for (const v of dupV) console.log(`  [dup] "${v.value}" ${v.sceneKey} @${v.tMs}ms sites=${JSON.stringify(v.sites)}`);
    for (const v of truncV) console.log(`  [trunc] ${JSON.stringify(v)}`);
  }
  else if (floors > 0) console.log(`[BTD_GATE] ${floors} floor probe(s) at t=${tMs}ms (informational)`);
  return n;
}
function gateReset() {
  if (GATE) {
    engine.resetFloorViolations();
    engine.resetQcViolations();
  }
}

// splitSentences comes from easing (bundled) — expose through the harness via
// a tiny re-bundle; simpler: reimplement the same sentence split here.
function splitSentences(text) {
  const out = [];
  let cur = '';
  const parts = text.split(/(?<=[.!?])\s+/);
  for (const p of parts) {
    cur = cur ? `${cur} ${p}` : p;
    if (/[.!?]$/.test(cur.trim())) { out.push(cur.trim()); cur = ''; }
    else if (/—\s|\u2014\s/.test(cur) && cur.length > 90) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// ── manifest: real TTS cache when present, synthetic timing otherwise ────────
function buildSyntheticManifest() {
  const lines = {};
  SCRIPT.forEach((ch, ci) => {
    ch.beats.forEach((beat, bi) => {
      const sentences = splitSentences(beat.vo).filter(Boolean);
      sentences.forEach((txt, si) => {
        const words = txt.split(/\s+/).filter(Boolean);
        // Andrew's measured cadence ≈ 165 wpm + punctuation breaths
        const dur = Math.max(900, Math.round(words.length * 340 + (/[.!?]$/.test(txt) ? 320 : 0)));
        const id = `${ci}-${bi}-${si}`;
        lines[id] = {
          key: id,
          durationMs: dur,
          words: words.map((w, wi) => ({
            t: Math.round((wi / words.length) * dur * 0.96),
            d: Math.max(120, Math.round(dur / words.length)),
            w,
          })),
        };
      });
    });
  });
  return { lines };
}

function buildManifest() {
  const real = path.join(ROOT, '.render-assets', 'tts', 'manifest.json');
  if (fs.existsSync(real)) {
    console.log('manifest: REAL voice cache (.render-assets/tts)');
    return JSON.parse(fs.readFileSync(real, 'utf8'));
  }
  console.log('manifest: synthetic timing (run tools/generate-tts.mjs for real voice)');
  return buildSyntheticManifest();
}

const fps = 30;
const manifest = buildManifest();
const tl = engine.buildTimeline(manifest, fps);
const gapAfter = engine.gapAfter ?? (() => 110);
void gapAfter;

const opts = {
  captions: 'karaoke',
  channelName: 'Beyond the Document',
  nextVideoTitle: 'The Family Constitution: The Document That Outlives the Will',
  watermark: true,
  progressBar: true,
};

console.log(`timeline: ${(tl.durationMs / 1000).toFixed(1)}s · ${tl.beats.length} beats · ${tl.chapters.length} chapters`);

/** decode an mp3 to a mono f32 Float32Array at the given rate via ffmpeg */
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

// U7 (audit Part 3 — THE OOM CLASS): per-frame createCanvas allocates native
// memory faster than the GC can release it — a long node render was OOM-killed
// at ~345 frames in the audit sandbox. ONE canvas is reused for the whole run
// and cleared per draw; every consumer (frame writer, ffmpeg pipe, thumb)
// reads the buffer before the next drawAt call.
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
  // B-01/B-03 (figure-on-text and text-on-text QC): order-independent
  // evaluation at frame end - every drawn figure bbox vs every
  // registered text rect, and registered-text vs registered-text.
  // BTD_QC_SWEEP=1 prints one line per frame for the evidence sweep;
  // BTD_GATE=1 makes any violation a non-zero exit (the build gate).
  if (process.env.BTD_QC_SWEEP === '1' || GATE) {
    const hasQc = typeof engine.figureTextOverlaps === 'function';
    const ft = hasQc ? engine.figureTextOverlaps() : [];
    const tt = hasQc ? engine.textTextOverlaps() : [];
    if (process.env.BTD_QC_SWEEP === '1') {
      console.log(`BTD_SWEEP t=${tMs} fig-text=${ft.length} text-text=${tt.length}` +
        (ft.length ? ` :: ${ft.map(v => v.id).join(',')}` : '') +
        (tt.length ? ` ## ${tt.map(v => v.id + (v.id2 ? '/' + v.id2 : '')).join(',')}` : ''));
    }
    if (GATE && (ft.length || tt.length)) {
      console.error(`BTD_GATE overlaps at t=${tMs}: fig-text=${ft.length} text-text=${tt.length}`);
      gateViolations += ft.length + tt.length;
    }
  }
  return __canvas;
}

// ── CLI ────────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
function arg(name) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
}

if (argv.includes('--scene-list')) {
  tl.beats.forEach((b, i) => {
    console.log(
      `${String(Math.round(b.startMs / 1000)).padStart(4)}s ch${b.chapter} ${b.beat.scene.type.padEnd(13)} ` +
      `${b.beat.scene.sceneKey.padEnd(16)} "${b.beat.vo.slice(0, 52)}..."`
    );
  });
  process.exit(0);
}

// U10: the duration probe — render-full.sh's chunked mode splits the film
// on this number (one worker per chunk, concatenated losslessly).
if (argv.includes('--duration')) {
  console.log(String(Math.ceil(tl.durationMs)));
  process.exit(0);
}

const outDir = arg('--out') ?? 'harness-frames';
const absOut = path.isAbsolute(outDir) ? outDir : path.join(ROOT, outDir);

// clip mode — frames pipe into ffmpeg (optionally with the synthetic-timing
// bed mix rendered in node)
if (argv.includes('--clip')) {
  const [a, b] = arg('--clip').split('-').map(Number);
  const durMs = b - a;
  const fpsClip = 30;
  const frames = Math.round((durMs / 1000) * fpsClip);
  const withAudio = argv.includes('--audio');
  let mixWav = null;
  let slicedMix = false; // true = wav carries only [a, a+durMs+pad], encoder must not -ss into it
  if (withAudio) {
    // Kaggle chunked mode: the driver renders mix.wav ONCE and every worker
    // reuses it via BTD_MIX_WAV (each chunk takes its -ss/-t slice) — the
    // 223-line mix is not rebuilt per worker.
    const prebuilt = process.env.BTD_MIX_WAV;
    if (prebuilt && fs.existsSync(prebuilt)) {
      mixWav = prebuilt;
      console.log('mix: reusing prebuilt', prebuilt);
    } else {
    console.log('rendering the mix (real VO + beds + transients)...');
    // decode the cached mp3 lines to PCM (ffmpeg) and build AudioBuffer-like
    // objects renderMix resamples from
    const voBuffers = new Map();
    if (fs.existsSync(path.join(ROOT, '.render-assets', 'tts', 'manifest.json'))) {
      const lines = manifest.lines;
      const keys = Object.keys(lines);
      for (let i = 0; i < keys.length; i++) {
        const id = keys[i];
        const mp3 = path.join(ROOT, '.render-assets', 'tts', `${lines[id].key}.mp3`);
        if (!fs.existsSync(mp3)) continue;
        const raw = await decodeMonoF32(mp3, 24000);
        voBuffers.set(id, {
          sampleRate: 24000,
          length: raw.length,
          numberOfChannels: 1,
          getChannelData: () => raw,
        });
        if (i % 40 === 0) process.stderr.write(`  decoded ${i}/${keys.length}\n`);
      }
    }
    const mix = await engine.renderMix({
      timeline: tl,
      voBuffers,
      bgmVolume: 0.55,
      voVolume: 1,
      // K2 fix (visual-quality fix pass): the harness IS the delivery path
      // (Kaggle renders mix.wav here once; every worker slices it). It used
      // to pass master:false and then apply its own ×3.2 makeup clamp, so the
      // shipped video skipped the engine's glue + LUFS master entirely
      // (measured: -8.7 LUFS integrated, voice peaks at 0 dBFS). The engine's
      // own master stage runs now — glue → BS.1770 normalise to -14 LUFS →
      // -1.0 dBFS peak guard — and the writer below is a straight s16 convert.
    });
    // write a WAV (48k stereo f32 → s16) — NO makeup gain: the mix is mastered.
    // K3 fix (this pass): the fresh-mix path used to truncate the wav to the
    // clip's DURATION FROM FILM START ((durMs+2)s of the full mix) while the
    // encoder still seeked -ss a/1000 into it — every clip with a>0 seeked
    // past EOF and -shortest produced a zero-frame mp4 (scale/save clips in
    // the visual review failed exactly this way; only 0-16000 worked).
    // The wav now carries ONLY the clip's own window [a, a+durMs + 2s pad],
    // and the encoder for a sliced wav uses -t without -ss. The prebuilt
    // BTD_MIX_WAV path (Kaggle full-film mix) keeps -ss + -t unchanged.
    const L = mix.getChannelData(0);
    const R = mix.getChannelData(1);
    const SRx = 48000;
    const startSample = Math.min(Math.round((a / 1000) * SRx), Math.max(0, L.length - 1));
    const n = Math.min(Math.max(0, L.length - startSample), Math.round((durMs / 1000) * SRx) + SRx * 2);
    slicedMix = true;
    const buf = Buffer.alloc(44 + n * 4);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
    buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(2, 22); buf.writeUInt32LE(48000, 24); buf.writeUInt32LE(48000 * 4, 28);
    buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36);
    for (let i = 0; i < n; i++) {
      const si = startSample + i;
      const l = Math.max(-1, Math.min(1, L[si]));
      const r = Math.max(-1, Math.min(1, R[si]));
      buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
      buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
    }
    mixWav = path.join(ROOT, '.harness', 'mix.wav');
    fs.writeFileSync(mixWav, buf.slice(0, 44 + n * 4));
    }
  }
  const outFile = path.isAbsolute(arg('--out') ?? 'clip.mp4') ? arg('--out') : path.join(ROOT, arg('--out') ?? 'clip.mp4');
  // write frames to disk, then let ffmpeg read the directory (a stdin pipe
  // EOFs unreliably on long runs)
  const frameDir = path.join(ROOT, '.harness', 'clip-frames');
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });
  process.stderr.write(`rendering ${frames} frames → ${outFile}\n`);
  for (let f = 0; f < frames; f++) {
    const t = a + (f / fpsClip) * 1000;
    gateReset();
    const canvas = drawAt(t);
    gateViolations += gateCheck(t);
    fs.writeFileSync(path.join(frameDir, `f${String(f).padStart(6, '0')}.png`), canvas.toBuffer('image/png'));
  }
  const ffArgs2 = ['-y', '-framerate', String(fpsClip), '-start_number', '0', '-i', path.join(frameDir, 'f%06d.png')];
  if (mixWav) {
    // sliced (fresh in-process mix): wav already starts at the clip's window;
    // prebuilt (Kaggle full-film mix): seek -ss into the full-length wav.
    ffArgs2.push(...(slicedMix ? ['-t', String(durMs / 1000)] : ['-ss', String(a / 1000), '-t', String(durMs / 1000)]), '-i', mixWav);
  }
  ffArgs2.push(
    // F-21/U-04 (encode for YouTube, not for disk): the per-frame noise
    // filter burned bitrate on texture the platform transcode deletes
    // (measured ~80 Mb/s on a 14.5s clip). The in-engine grain already
    // carries the texture; the encode now caps VBR so the bits land on
    // readability. Benchmark: report F-21 check (<= 30 Mb/s).
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-tune', 'film',
    '-maxrate', '24M', '-bufsize', '48M', '-pix_fmt', 'yuv420p',
    ...(mixWav ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []),
    // H1: the frame-directory encode path carries +faststart too
    '-movflags', '+faststart',
    outFile,
  );
  const ff = spawnSync('ffmpeg', ffArgs2, { stdio: ['ignore', 'inherit', 'inherit'] });
  if (ff.status !== 0) throw new Error('ffmpeg encode failed');
  fs.rmSync(frameDir, { recursive: true, force: true });
  console.log('clip done:', outFile);
  if (GATE) {
    console.log(`BTD_GATE: ${gateViolations} violation(s) in clip`);
    process.exit(gateViolations > 0 ? 1 : 0);
  }
  process.exit(0);
}

// frame mode
fs.mkdirSync(absOut, { recursive: true });
const times = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--t') times.push(Number(argv[i + 1]));
  if (argv[i] === '--at') {
    // --at 12.5s shorthand in seconds
    times.push(Math.round(parseFloat(argv[i + 1]) * 1000));
  }
}
if (!times.length) {
  console.log('no --t times given; sampling every 5s across the film');
  for (let t = 0; t < tl.durationMs; t += 5000) times.push(t);
}
for (const t of times) {
  gateReset();
  const canvas = drawAt(t);
  gateViolations += gateCheck(t);
  const label = `${String(Math.round(t / 1000)).padStart(5, '0')}s`;
  const beat = engine.beatAt(tl, t);
  const name = `${label}-${beat ? beat.beat.scene.type : 'idle'}.png`;
  fs.writeFileSync(path.join(absOut, name), canvas.toBuffer('image/png'));
  process.stdout.write(`${name}  `);
}
console.log('\nframes written to', absOut);
if (GATE) {
  console.log(`BTD_GATE: ${gateViolations} violation(s) across ${times.length} frame(s)`);
  process.exit(gateViolations > 0 ? 1 : 0);
}
