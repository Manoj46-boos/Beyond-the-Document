# 🎬 Beyond the Document — Video Studio

Renders the complete estate-planning film — **"Why Half of Ultra-Wealthy Families Have an Unfinished Estate Plan (BNY Data)"** — frame by frame, and saves a YouTube-ready MP4 straight to your laptop.

- **≈ 22½ minutes** of finished video (about 40,500 frames at 1080p/30) — the full script, all 8 chapters. L3 fix: the shipped README claimed ≈18 min; the real voice cache measures 22:32 (the upload kit derives chapter timestamps from the actual render, so the claim now matches the product)
- **Human-like neural voiceover** (free Microsoft Edge voices — Andrew by default, Sonia for the quoted line)
- **Original score composed by code** (royalty-free, fully monetizable): a 66 BPM D-minor underscore for strings + orchestral harp, with the Seal Motif landing on every chapter card, automatic ducking under the voice, and dramatic-silence drops before the payoffs
- **Karaoke captions** synced word-by-word to the voice
- **The AURUM look** — a deep ink-navy private office at dusk (never pure black): marble grain, warm gold light pools, dark-glass cards with champagne hairlines, gold dust rising through candlelight, a lit floor plane, and a monumental fluted-column emblem. Playfair Display serif headlines. The deliberate opposite of the previous film's ivory world.
- **The film's own set pieces**: the 67%/53% collide, the NO EVIDENCE stamp, the tilted balance scale (gift now vs hold until death), the state-regime board, the SLAT/GRAT/DAPT columns with their real prices, and the five-layer scorecard — the designed save frame
- Silk-sweep chapter transitions, per-chapter hero camera moves, reaction close-ups, film grain, depth-of-field on the reaction beats
- Built for an **8 GB laptop**: frames render one at a time and stream directly to disk

---

## 1 · One-time setup (Windows, macOS, or Linux — 8 GB RAM is fine)

You only need **Node.js LTS** and **Chrome or Edge** (WebCodecs needs a Chromium browser).

1. Install Node.js from <https://nodejs.org>.
2. Copy this project folder anywhere, e.g. `C:\beyond-the-document`.
3. Open a terminal in that folder and run:

   ```
   npm install
   ```

4. Start the studio:

   ```
   npm run dev
   ```

5. Open **http://localhost:3000** in Chrome or Edge.

> ⚡ If your network blocks the voice service, run it from a home network for the voice step. The committed timing cache (`.render-assets/tts/*.json`) already carries every line's word timings, so the timeline, upload kit, and preview all work offline; once generated, the voice audio is cached on disk too and the video renders 100% offline.

## 2 · Making the video (3 clicks)

| Step | What you click | What happens | Time |
|---|---|---|---|
| 1 | **Prepare project** | Generates all 223 voice lines (cached — re-runs are instant), measures them, builds the frame-accurate timeline, composes the score and mixes the audio | ~2–4 min first time |
| 2 | *(optional)* **▶ Play** in the preview | Watch the whole video before committing | real time |
| 3 | **Render full MP4** → choose where to save | Renders frame by frame and streams the MP4 to that folder | **30–90 min** — let it run |

Then **upload the MP4 to YouTube**. The **Upload kit** panel carries the title options, the sourced description, tags, and the pinned comment (the scorecard timestamp is computed from your actual render). The **Thumbnail** button produces four 1280×720 posters (the `53% UNFINISHED` spec among them).

### Tips

- Keep the tab visible and the laptop plugged in; Windows sleep pauses the render.
- Run **Test render · 6s** first if you want to confirm everything works.
- The voice pace is pre-tuned (+1%); the measured voice cache lands the film at **22:32** (QC-F2, single duration source — the timeline manifest is the only number the README and the upload kit quote). `-10%…+6%` is available in *Look & sound*.

## 3 · The node render harness (no browser needed)

For QA and for judging frames without opening the studio:

```bash
node tools/generate-tts.mjs          # one-time: synthesize the voice cache (223 lines)
node tools/render-harness.mjs --scene-list            # the beat map
node tools/render-harness.mjs --t 30000 --t 700000    # frames at absolute times
node tools/render-harness.mjs --clip 0-30000 --audio --out preview.mp4
```

`--audio` mixes the real voiceover, the score beds, and the transient layer through the same `renderMix` the studio uses, then muxes with ffmpeg.

## 4 · The score

`src/lib/engine/score.ts` is score-as-data — one source of truth for the DSP fallback, the MIDI exporter, and the soundfont beds:

- Key D minor · 66 BPM · four-bar loops · 6 moods (`overture, evidence, gravity, insight, aspire, legacy`)
- Instruments: string ensemble pad, **orchestral harp** arpeggio, fingered bass, a whisper of kit
- The **Seal Motif** (F4 → C5 → A4 → D5) sounds on every chapter card, at every dramatic-silence payoff, and opens the 8-bar show theme

Re-render the soundfont beds after any score edit (downloads GeneralUser GS once, ~2 s per loop):

```bash
node scripts/render-bed.mjs
```

The committed beds are level-matched to the DSP fallback — the film renders identically either way.

## 5 · What's inside

```
src/app/page.tsx                ← the Studio UI (Next.js + shadcn/ui)
src/app/api/tts/…               ← free neural voiceover service (Edge TTS) + disk cache
src/lib/engine/script-data.ts   ← the entire estate script, structured into 94 beats
src/lib/engine/director.ts      ← draws any frame at any time (the camera)
src/lib/engine/scenes-*.ts      ← 18 scene types: the collide, the scale, the board…
src/lib/engine/stickman*.ts     ← the Steward: skeleton, gestures, walk cycle, visemes
src/lib/engine/charts.ts        ← animated bars, donuts, dot fields, stat cards
src/lib/engine/theme.ts         ← the AURUM design system (palette, cards, rooms)
src/lib/engine/audio.ts         ← the score: DSP composer + SF2 beds + the mix
src/lib/engine/encode.ts        ← WebCodecs H.264 + MP4 muxing, streamed to disk
src/lib/engine/timeline.ts      ← audio-driven, frame-accurate edit decision list
tools/render-harness.mjs        ← the node-side QA lens (frames + clips + mix)
```

**Every visual and every sound is generated by code** — the figure, the charts, the score, the captions. Zero copyrighted assets: the video is fully monetizable from day one.

## 6 · The upload rituals

1. **The feed gate** — dump frames as the phone sees them and judge them cold:

   ```
   node tools/render-harness.mjs --t 3000 --t 30000 --t 700000 --t 1030000
   ```

2. **The novelty sweep** — sample the film on a 5 s grid (`--t` without times) and flag any window where nothing visibly changes for 3+ seconds. Every flagged window gets a chart draw, a prop arrival, or a camera move.

3. **The full script is the primary output.** The `--clip` flag renders segments for testing only; the shipped video is always the complete film.

---

*Not legal or tax advice — the disclaimer is in the video itself, exactly as the script specifies.*

## 4 · Rendering on Kaggle (CPU) and publishing to Hugging Face

The studio render needs a Chromium tab (WebCodecs). On Kaggle use the node
harness — same engine, same frames, CPU only — then publish with U10's tool:

```bash
!apt-get -y install ffmpeg
!npm install
!node tools/render-harness.mjs --clip 0-60000 --out part1.mp4   # any [ms]-[ms] range
!HF_TOKEN=hf_xxx node tools/publish-hf.mjs --repo <user>/<dataset> --file part1.mp4
```

QA passes: `BTD_QA=1 node tools/render-harness.mjs --t 55000` prints the
render-time composition-floor warnings (U07) to the log.
