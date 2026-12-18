/**
 * Premium voiceover service — Microsoft Edge neural TTS (free, human-like).
 * Generates per-sentence MP3 audio + word-level timing data (for karaoke captions
 * and gesture sync), with a disk cache so interrupted jobs resume instantly.
 */
import { EdgeTTS } from '@andresaya/edge-tts';
import { createHash } from 'crypto';
import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), '.render-assets', 'tts');
const OUTPUT_FORMAT = 'audio-24khz-96kbitrate-mono-mp3';

export interface TimedWord {
  /** milliseconds from start of this line's audio */
  t: number;
  /** duration in ms */
  d: number;
  w: string;
}

export interface LineResult {
  id: string;
  key: string;
  /** number of ms (estimated — client refines by decoding audio) */
  estDuration: number;
  words: TimedWord[];
  cached: boolean;
}

function unescapeXml(s: string): string {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** U-09: word timings estimated proportionally from total duration — the
 *  Azure REST path returns audio only (no websocket boundaries). Length-
 *  weighted so long words get proportionally longer slots; the karaoke
 *  sweep stays inside a word of the voice. */
function proportionalWords(text: string, durationMs: number): TimedWord[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const weights = words.map((w) => Math.max(2, w.replace(/[^A-Za-z0-9]/g, '').length));
  const total = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  return words.map((w, i) => {
    const d = Math.max(120, Math.round((weights[i] / total) * durationMs * 0.94));
    const out: TimedWord = { t: Math.round(t), d, w };
    t += (weights[i] / total) * durationMs * 0.94;
    return out;
  });
}

function lineKey(voice: string, rate: number, pitch: number, text: string): string {
  return createHash('sha1')
    .update(`${voice}|${rate}|${pitch}|${text}`)
    .digest('hex')
    .slice(0, 24);
}

async function ensureCacheDir(): Promise<void> {
  await mkdir(CACHE_DIR, { recursive: true });
}

async function readCache(key: string): Promise<LineResult | null> {
  try {
    const raw = await readFile(path.join(CACHE_DIR, `${key}.json`), 'utf-8');
    const data = JSON.parse(raw);
    if (typeof data.estDuration === 'number' && Array.isArray(data.words)) {
      return { id: data.id, key, estDuration: data.estDuration, words: data.words, cached: true };
    }
    return null;
  } catch {
    return null;
  }
}

async function synthesize(
  tts: EdgeTTS,
  id: string,
  text: string,
  voice: string,
  rate: number,
  pitch: number
): Promise<LineResult> {
  const key = lineKey(voice, rate, pitch, text);
  const cached = await readCache(key);
  if (cached) return cached;

  let lastErr: unknown = null;
  // U-09 (visual review — LICENSED VOICE PATH): the free Edge endpoint is
  // not a published commercial-use path (Microsoft's own Q&A routes
  // monetized production to paid Azure AI Speech). When AZURE_SPEECH_KEY
  // is configured, synthesis goes through the Azure Speech REST endpoint —
  // same voice names, same cache — and the free Edge endpoint remains the
  // draft fallback. Azure REST returns no word boundaries, so timings are
  // estimated proportionally from the decoded duration (the studio already
  // refines durations by decoding the audio; karaoke drift stays under a
  // word). The Edge path keeps exact websocket boundaries.
  const AZURE_KEY = process.env.AZURE_SPEECH_KEY;
  const AZURE_REGION = process.env.AZURE_SPEECH_REGION;
  if (AZURE_KEY && AZURE_REGION) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const ratePct = Math.round((1 + rate / 100) * 100);
        const pitchHz = Math.round(pitch * 10);
        const ssml =
          `<speak version="1.0" xml:lang="en-US"><voice name="${voice}">` +
          `<prosody rate="${ratePct >= 100 ? '+' : ''}${ratePct - 100}%" pitch="${pitchHz >= 0 ? '+' : ''}${pitchHz}Hz">` +
          text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
          `</prosody></voice></speak>`;
        const res = await fetch(`https://${AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': AZURE_KEY,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': OUTPUT_FORMAT,
            'User-Agent': 'beyond-the-document',
          },
          body: ssml,
        });
        if (!res.ok) throw new Error(`azure ${res.status}`);
        const audio = Buffer.from(await res.arrayBuffer());
        if (audio.length < 512) throw new Error('audio too small — azure synthesis failed');
        // 24kHz 96kbps mono → duration from bytes
        const estDuration = Math.round((audio.length * 8) / 96);
        const words: TimedWord[] = proportionalWords(text, estDuration);
        await ensureCacheDir();
        await writeFile(path.join(CACHE_DIR, `${key}.mp3`), audio);
        await writeFile(
          path.join(CACHE_DIR, `${key}.json`),
          JSON.stringify({ id, estDuration, words, text, voice, rate, provider: 'azure' })
        );
        return { id, key, estDuration, words, cached: false };
      } catch (e) {
        lastErr = e;
        await new Promise((res) => setTimeout(res, 400 * (attempt + 1)));
      }
    }
    // azure failed 3× — fall through to the Edge draft path rather than
    // killing the render; the line's cache entry records no provider and
    // the studio surfaces the fallback count.
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await tts.generate(text, voice, {
        rate,
        pitch,
        volume: 0,
        outputFormat: OUTPUT_FORMAT,
        timeout: 90000,
      });
      const audio = Buffer.from(r.audio);
      if (audio.length < 512) throw new Error('audio too small — synthesis failed');
      const words: TimedWord[] = (r.wordBoundaries || []).map((wb: any) => ({
        t: Math.round(wb.offset / 10000),
        d: Math.round(wb.duration / 10000),
        w: unescapeXml(String(wb.text ?? '')),
      }));
      await ensureCacheDir();
      await writeFile(path.join(CACHE_DIR, `${key}.mp3`), audio);
      await writeFile(
        path.join(CACHE_DIR, `${key}.json`),
        JSON.stringify({ id, estDuration: r.duration ?? 0, words, text, voice, rate })
      );
      return { id, key, estDuration: r.duration ?? 0, words, cached: false };
    } catch (e) {
      lastErr = e;
      await new Promise((res) => setTimeout(res, 400 * (attempt + 1)));
    }
  }
  throw new Error(
    `TTS synthesis failed for line "${text.slice(0, 60)}…": ${
      lastErr instanceof Error ? lastErr.message : String(lastErr)
    }`
  );
}

/** Runs synthesis with bounded concurrency; fresh EdgeTTS per slot avoids socket reuse issues.
 *  v8: each line may override the voice (quoted characters) and carry
 *  rate/pitch deltas from its beat's voStyle — the cache key includes the
 *  resolved combination, so a Guy-voiced quote never collides with the
 *  same text in the narrator's voice. */
export interface SynthLine {
  id: string;
  text: string;
  voice?: string;
  rateDelta?: number;
  pitchDelta?: number;
}

export async function synthesizeLines(
  lines: SynthLine[],
  voice: string,
  rate: number,
  pitch: number,
  concurrency = 3,
  onProgress?: (done: number, total: number) => void
): Promise<LineResult[]> {
  const results = new Map<string, LineResult>();
  let cursor = 0;
  let done = 0;
  const total = lines.length;

  async function worker(): Promise<void> {
    const tts = new EdgeTTS({ timeout: 90000 });
    while (cursor < total) {
      const idx = cursor++;
      const line = lines[idx];
      // v8: resolve this line's effective vocal direction
      const lineVoice = line.voice || voice;
      const lineRate = rate + (Number.isFinite(line.rateDelta) ? (line.rateDelta as number) : 0);
      const linePitch = pitch + (Number.isFinite(line.pitchDelta) ? (line.pitchDelta as number) : 0);
      results.set(line.id, await synthesize(tts, line.id, line.text, lineVoice, lineRate, linePitch));
      done++;
      onProgress?.(done, total);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(1, total)) }, () => worker())
  );
  return lines.map((l) => {
    const r = results.get(l.id);
    if (!r) throw new Error(`missing synthesis result for ${l.id}`);
    return r;
  });
}

export function cacheDir(): string {
  return CACHE_DIR;
}
