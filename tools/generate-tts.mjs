/**
 * generate-tts.mjs — generates the film's REAL neural voiceover into the
 * studio's own disk cache (.render-assets/tts/{key}.mp3 + .json), using the
 * exact same key scheme and voStyle deltas as src/lib/server/tts-service.ts
 * and src/lib/engine/pipeline.ts. Also writes .render-assets/tts/manifest.json
 * for the node render harness (real word timings without a browser).
 *
 * The studio's "Prepare project" reuses this cache — identical keys, cached:true.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.render-assets', 'tts');
fs.mkdirSync(CACHE, { recursive: true });

// engine bundle (script + easing's splitSentences)
const BUNDLE = path.join(ROOT, '.harness', 'engine.cjs');
execSync(
  `npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs ` +
  `--external:@napi-rs/canvas --outfile=${BUNDLE} --log-level=error`,
  { cwd: ROOT, stdio: 'inherit' },
);
const engine = require(BUNDLE);

const VO_STYLE_DELTAS = {
  neutral: { rate: 0, pitch: 0 },
  calm: { rate: -6, pitch: 0 },
  urgent: { rate: 6, pitch: 1 },
  reveal: { rate: -10, pitch: -2 },
  quote: { rate: -2, pitch: 3 },
};
const BASE_VOICE = 'en-US-AndrewMultilingualNeural';
// SD-1 (visual review — THE SECOND VOICE): the film's foil — the Archivist
// companion who shares the two-shot chapters — speaks in his own neural
// voice, not the host's. Assign `voice: FOIL_VOICE` on the beats the foil
// delivers (chapter-open questions, objection turns). Per-beat voice
// routing already exists (BeatSpec.voice → lineKey), so a foil line gets
// its own cache entry and never disturbs the host's cache. The shipped
// script keeps every line on the host voice to preserve the repo's exact
// VO cache + runtime; the constant ships ready for the dialogue beats.
const FOIL_VOICE = 'en-US-GuyNeural';
const BASE_RATE = 1;
const OUTPUT_FORMAT = 'audio-24khz-96kbitrate-mono-mp3';

function unescapeXml(s) {
  return s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

const lineKey = (voice, rate, pitch, text) =>
  createHash('sha1').update(`${voice}|${rate}|${pitch}|${text}`).digest('hex').slice(0, 24);

// ── build the chunk list (same as pipeline.allChunks) ────────────────────────
const chunks = [];
engine.SCRIPT.forEach((ch, ci) => {
  ch.beats.forEach((beat, bi) => {
    const style = VO_STYLE_DELTAS[beat.voStyle ?? 'neutral'] ?? VO_STYLE_DELTAS.neutral;
    engine.splitSentences(beat.vo).forEach((text, si) => {
      chunks.push({
        id: `${ci}-${bi}-${si}`,
        text,
        voice: beat.voice ?? BASE_VOICE,
        rate: BASE_RATE + style.rate,
        pitch: style.pitch,
      });
    });
  });
});
console.log(`chunks: ${chunks.length}`);

const { EdgeTTS } = require('@andresaya/edge-tts');
const manifest = { lines: {} };

// resume support: skip chunks whose cache exists
const todo = chunks.filter((c) => {
  const key = lineKey(c.voice, c.rate, c.pitch, c.text);
  return !fs.existsSync(path.join(CACHE, `${key}.mp3`));
});
console.log(`cached: ${chunks.length - todo.length} · to synthesize: ${todo.length}`);

let done = 0;
async function worker(queue) {
  while (queue.length) {
    const c = queue.shift();
    const key = lineKey(c.voice, c.rate, c.pitch, c.text);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const tts = new EdgeTTS({ timeout: 90000 });
        const r = await tts.generate(c.text, c.voice, {
          rate: c.rate, pitch: c.pitch, volume: 0, outputFormat: OUTPUT_FORMAT, timeout: 90000,
        });
        const audio = Buffer.from(r.audio);
        if (audio.length < 512) throw new Error('audio too small');
        const words = (r.wordBoundaries || []).map((wb) => ({
          t: Math.round(wb.offset / 10000),
          d: Math.round(wb.duration / 10000),
          w: unescapeXml(String(wb.text ?? '')),
        }));
        fs.writeFileSync(path.join(CACHE, `${key}.mp3`), audio);
        fs.writeFileSync(path.join(CACHE, `${key}.json`), JSON.stringify({
          id: c.id, estDuration: r.duration ?? 0, words, text: c.text, voice: c.voice, rate: c.rate,
        }));
        manifest.lines[c.id] = { key, durationMs: Math.round((r.duration ?? 0) * 1000), words };
        done++;
        if (done % 10 === 0) console.log(`  ${done}/${todo.length}`);
        break;
      } catch (e) {
        if (attempt === 2) console.error(`FAIL ${c.id}: ${e.message}`);
        await new Promise((res) => setTimeout(res, 500 * (attempt + 1)));
      }
    }
  }
}

// resume: load any existing manifest entries from the json cache
for (const c of chunks) {
  const key = lineKey(c.voice, c.rate, c.pitch, c.text);
  const jf = path.join(CACHE, `${key}.json`);
  if (fs.existsSync(jf)) {
    try {
      const data = JSON.parse(fs.readFileSync(jf, 'utf8'));
      manifest.lines[c.id] = { key, durationMs: Math.round((data.estDuration ?? 0) * 1000), words: data.words };
    } catch { /* resynthesize */ }
  }
}

const N = 3;
const queue = [...todo];
await Promise.all(Array.from({ length: N }, () => worker(queue)));

fs.writeFileSync(path.join(CACHE, 'manifest.json'), JSON.stringify(manifest, null, 1));
const missing = chunks.filter((c) => !manifest.lines[c.id]);
console.log(`manifest written: ${Object.keys(manifest.lines).length} lines · missing: ${missing.length}`);
if (missing.length) {
  console.log('missing ids:', missing.slice(0, 20).map((m) => m.id).join(', '));
  process.exit(1);
}
