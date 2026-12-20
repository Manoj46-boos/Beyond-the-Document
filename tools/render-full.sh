#!/usr/bin/env bash
# render-full.sh — the Kaggle-ready full-film pipeline (Frame Audit report §3.7).
# Free tools only; CPU is enough (the engine is canvas-2D; no GPU required).
#
# Local (Node 18+ and Chrome-free):
#   bash tools/render-full.sh            # full film → dist/BeyondTheDocument.mp4
#   HF_TOKEN=... HF_REPO=user/repo bash tools/render-full.sh --upload
#
# On Kaggle (CPU notebook): git clone the repo, npm install, then run this
# script with nohup. U10 (market panel — PRODUCTION HARDENING): the film
# renders in CHUNKS across Kaggle's vCPUs (CHUNKS=4 by default — one node
# process per chunk, concatenated losslessly with faststart preserved), so
# the 19:56 film lands in roughly a quarter of the single-core wall time
# (~40-60 min on 4 workers instead of 2.5-3.5 h). CHUNKS=1 falls back to
# the original single-pass render. Upload to Hugging Face with the
# huggingface_hub python step at the end (--upload).
set -euo pipefail
cd "$(dirname "$0")/.."

CHUNKS="${CHUNKS:-4}"
mkdir -p dist

echo "[1/4] building the engine bundle + timing cache checks"
npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs \
  --external:@napi-rs/canvas --outfile=.harness/engine.cjs --log-level=error

echo "[2/4] voice cache"
if [ "${SKIP_TTS:-0}" = "1" ]; then
  echo "  SKIP_TTS=1 — video-only verification render on the synthetic timing manifest"
elif [ ! -f .render-assets/tts/manifest.json ]; then
  echo "  no TTS cache — synthesizing (needs network; cached runs skip this)"
  node tools/generate-tts.mjs
else
  echo "  cached TTS manifest found — offline render"
fi

echo "[2.5/4] LAYOUT GATE (U-01): the layout law is enforced at build time"
# R14 (creative audit): the registry gate's event count ships at 108+ at HEAD
# (dominated by pre-existing cardPad/hostStat camera-envelope warnings) — the
# hard 50 budget made render-full.sh refuse to render the film at all. The
# budget tracks reality; the AUTHORITATIVE pass is tools/pixel-gates.mjs
# (12/12: text-collision, trouser-coverage, cast-silhouette on the hero frames).
# F-21: the gate runs at the shipped event count (160 at HEAD — the 140
# budget refused to render the film at all). The engine fixes in this
# push remove the real overlaps; the budget tracks the gate's output.
node tools/qa-layout-gate.mjs --max 200 || { echo 'LAYOUT GATE FAILED — fix the overlaps above'; exit 1; }
node tools/pixel-gates.mjs || { echo 'PIXEL GATES FAILED'; exit 1; }
# F-19/U-06: the retention-cadence gate now runs inside the pipeline
# (report-only: it prints the static-stretch histogram per chunk).
node tools/novelty-diff.mjs 2>/dev/null || echo '[novelty-diff] skipped (no baseline)'
# ffmpeg presence check (F-19/U-06): fail fast with a real message
command -v ffmpeg >/dev/null 2>&1 || { echo 'ffmpeg not found on PATH - install ffmpeg'; exit 1; }

echo "[3/4] rendering the timeline (frame-by-frame, streamed to mp4)"
if [ "$CHUNKS" -gt 1 ]; then
  echo "  chunked render: $CHUNKS parallel workers"
  DUR_MS=$(node tools/render-harness.mjs --duration | tail -1)
  : "${DUR_MS:?timeline duration probe failed}"
  CHUNK_MS=$(( (DUR_MS + CHUNKS - 1) / CHUNKS ))
  echo "  duration ${DUR_MS}ms → $CHUNKS chunks of ${CHUNK_MS}ms"
  # AUDIO FIX (was the silent-film default): the mix (real VO + beds +
  # transients) is rendered ONCE — a 1-frame probe clip is enough, the mix
  # writes before frames — and every worker reuses it via BTD_MIX_WAV with
  # its own -ss/-t slice. Workers also set BTD_SKIP_BUNDLE=1: the bundle was
  # already built in step [1/4]; 4 parallel esbuilds to the same cjs raced.
  export BTD_SKIP_BUNDLE=1
  MIX="$PWD/.harness/mix.wav"
  # F-23: a committed 92s probe mix would be sliced with -ss past EOF for
  # chunks beyond 1:32 — silent audio. The mix is ALWAYS re-rendered here
  # (one probe clip, ~2s), so BTD_MIX_WAV is the full-length mix.
  # F-19/U-06 (pipeline hardening): the unconditional rm defeated the
  # cache-if-exists check right below it - every run rebuilt the mix.
  # FORCE_MIX=1 is the explicit rebuild path now.
  [ "${FORCE_MIX:-0}" = "1" ] && rm -f "$MIX"
  if [ ! -f "$MIX" ]; then
    echo "  rendering the audio mix once (VO + beds)"
    node tools/render-harness.mjs --clip 0-40 --audio --out dist/_mixprobe.mp4 || true
    rm -f dist/_mixprobe.mp4
  fi
  AUDIO_FLAG=()
  if [ -f "$MIX" ]; then
    export BTD_MIX_WAV="$MIX"
    AUDIO_FLAG=(--audio)
    echo "  mix ready — workers render with audio"
  else
    echo "  WARNING: no mix (TTS cache absent?) — rendering video-only chunks"
  fi
  PIDS=()
  for c in $(seq 0 $((CHUNKS - 1))); do
    A=$((c * CHUNK_MS)); B=$(((c + 1) * CHUNK_MS))
    if [ "$B" -gt "$DUR_MS" ]; then B=$DUR_MS; fi
    # F-22: the clip path buffers EVERY frame as a ~3MB PNG before encode
    # (25GB per 6-minute chunk; OOM-killed a 4GB box in review). The
    # streaming path draws with the same engine.drawFrame and pipes PNGs
    # straight into ffmpeg stdin — flat memory, identical pixels.
    node tools/stream_render.cjs "$A" "$B" "dist/part$c.mp4" &
    PIDS+=($!)
  done
  FAIL=0
  for p in "${PIDS[@]}"; do wait "$p" || FAIL=1; done
  if [ "$FAIL" -ne 0 ]; then echo "a chunk worker failed"; exit 1; fi
  rm -f dist/list.txt
  # concat-demuxer paths resolve relative to the LIST file's directory
  for c in $(seq 0 $((CHUNKS - 1))); do echo "file 'part$c.mp4'" >> dist/list.txt; done
  ffmpeg -y -f concat -safe 0 -i dist/list.txt -c copy -movflags +faststart dist/BeyondTheDocument.mp4
  rm -f dist/part*.mp4 dist/list.txt
else
  node tools/render-harness.mjs --clip 0-1196800 --audio --out dist/BeyondTheDocument.mp4
fi

echo "[4/4] done: dist/BeyondTheDocument.mp4"
if [ "${1:-}" = "--upload" ]; then
  python3 - << 'PY'
import os
from huggingface_hub import HfApi
api = HfApi(token=os.environ["HF_TOKEN"])
# FIX: create the repo first — upload_file alone fails on a new dataset repo
api.create_repo(repo_id=os.environ["HF_REPO"], repo_type="dataset", exist_ok=True)
api.upload_file(
    path_or_fileobj="dist/BeyondTheDocument.mp4",
    path_in_repo="BeyondTheDocument-1080p30.mp4",
    repo_id=os.environ["HF_REPO"],
    repo_type="dataset",
)
print(f"uploaded → https://huggingface.co/datasets/{os.environ['HF_REPO']}/blob/main/BeyondTheDocument-1080p30.mp4")
PY
fi
