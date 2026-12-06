#!/usr/bin/env bash
# render-full.sh — the Kaggle-ready full-film pipeline (Frame Audit report §3.7).
# Free tools only; CPU is enough (the engine is canvas-2D; no GPU required).
#
# Local (Node 18+ and Chrome-free):
#   bash tools/render-full.sh            # full film → dist/BeyondTheDocument.mp4
#   HF_TOKEN=... HF_REPO=user/repo bash tools/render-full.sh --upload
#
# On Kaggle (CPU notebook): git clone the repo, npm install, then run this
# script with nohup; a 19:56 film renders in ~2.5-3.5h on one core. Upload
# to Hugging Face with the huggingface_hub python snippet printed at the end.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "[1/4] building the engine bundle + timing cache checks"
npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs \
  --external:@napi-rs/canvas --outfile=.harness/engine.cjs --log-level=error

echo "[2/4] voice cache"
if [ ! -f .render-assets/tts/manifest.json ]; then
  echo "  no TTS cache — synthesizing (needs network; cached runs skip this)"
  node tools/generate-tts.mjs
else
  echo "  cached TTS manifest found — offline render"
fi

FRAMES=$(node -e "const e=require('./.harness/engine.cjs');const tl=e.buildTimeline({lines:e.SCRIPT},30);console.log(Math.ceil(tl.durationMs));")
echo "  timeline: ${FRAMES} ms (from the script, not pinned)"
echo "[3/4] rendering the full timeline (frame-by-frame, streamed to mp4)"
node tools/render-harness.mjs --clip "0-${FRAMES}" --audio --out dist/BeyondTheDocument.mp4

echo "[4/4] done: dist/BeyondTheDocument.mp4"
if [ "${1:-}" = "--upload" ]; then
  python3 - << 'PY'
import os
from huggingface_hub import HfApi
api = HfApi(token=os.environ["HF_TOKEN"])
api.upload_file(
    path_or_fileobj="dist/BeyondTheDocument.mp4",
    path_in_repo="BeyondTheDocument-1080p30.mp4",
    repo_id=os.environ["HF_REPO"],
    repo_type="dataset",
)
print(f"uploaded → https://huggingface.co/datasets/{os.environ['HF_REPO']}/blob/main/BeyondTheDocument-1080p30.mp4")
PY
fi
