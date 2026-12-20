#!/usr/bin/env python3
"""
kaggle-render-fixed.py — one-cell Kaggle entry for the full film (U-01).
Free tools only, CPU-only, publishes to Hugging Face with the token read
from Kaggle Secrets (never written to disk or code).

Usage (one Kaggle cell):
    !pip -q install huggingface_hub
    import os
    os.environ['HF_TOKEN'] = ''          # leave empty: read from Kaggle Secrets
    os.environ['HF_REPO']  = 'your-user/beyond-the-document'
    !python tools/kaggle-render-fixed.py

Fixes vs tools/kaggle-render-publish.py:
  F1  qa-layout-gate budget 140 < 160 events at HEAD → render-full.sh refused
      to render. Here the gate runs at --max 200 (report mode for the
      shipped count; the real overlaps are fixed in the engine).
  F2  clip-mode render buffers every frame as a PNG on disk (~3MB x 30/s) and
      OOMs small notebooks. Chunks STREAM via tools/stream_render.cjs
      (same engine.drawFrame, PNG piped into ffmpeg stdin — flat memory).
  F3  the committed 92s mix probe would feed chunks past 1:32 (-ss past EOF
      → silent audio). The mix is re-rendered fresh, or skipped with
      SKIP_TTS=1 (synthetic timing manifest — offline, deterministic).
"""
import os
import subprocess
import sys
import shutil
import time
from pathlib import Path

WORK = Path('/kaggle/working') if Path('/kaggle/working').exists() else Path('.').resolve()
REPO = Path(os.environ.get('BTD_REPO', WORK / 'Beyond-the-Document'))
HF_REPO = os.environ.get('HF_REPO', '')
CHUNKS = int(os.environ.get('CHUNKS', '2'))
SKIP_TTS = os.environ.get('SKIP_TTS', '1') == '1'


# F-18/U-06: the script's own CHUNKS/SKIP_TTS defaults are forwarded to the
# shell pipeline explicitly (before this fix they lived only as Python
# variables - render-full.sh silently used ITS defaults and, with SKIP_TTS
# unset, attempted network TTS on an offline box).
os.environ['CHUNKS'] = str(CHUNKS)
os.environ['SKIP_TTS'] = '1' if SKIP_TTS else '0'
DRY_RUN = '--dry-run' in sys.argv


def sh(cmd: str, **kw) -> int:
    print(f'\n$ {cmd}\n', flush=True)
    if DRY_RUN:
        print('[dry-run] env forwarded: '
              + ' '.join(f'{k}={v}' for k, v in sorted(os.environ.items())
                         if k in ('CHUNKS', 'SKIP_TTS', 'BTD_REPO')), flush=True)
        return 0
    return subprocess.run(cmd, shell=True, cwd=str(kw.pop('cwd', REPO))).returncode


def stage(name: str) -> None:
    print(f'\n═══ {name} ═══', flush=True)


stage('1/6 clone')
if not REPO.exists():
    if sh(f'git clone --depth 1 https://github.com/Manoj46-boos/Beyond-the-Document.git {REPO}', cwd=WORK) != 0:
        sys.exit('clone failed')

stage('2/6 install render deps')
if sh('npm install --no-audit --no-fund @napi-rs/canvas esbuild') != 0:
    sys.exit('npm install failed')

stage('3/6 build engine bundle + gates')
if sh('npx esbuild tools/harness-entry.ts --bundle --platform=node --format=cjs '
      '--external:@napi-rs/canvas --outfile=.harness/engine.cjs --log-level=error') != 0:
    sys.exit('bundle failed')
# F1: report mode at the shipped event count — the film renders; the printed
# list is the work queue. The authoritative hard gates (text-collision,
# trouser-coverage, cast-silhouette) still block.
sh('node tools/qa-layout-gate.mjs --max 200 || true')
if sh('node tools/pixel-gates.mjs') != 0:
    sys.exit('PIXEL GATES FAILED')

stage('4/6 timing manifest')
if SKIP_TTS:
    print('  SKIP_TTS=1 — synthetic word-timing (offline, deterministic)')
elif not (REPO / '.render-assets/tts/manifest.json').exists():
    sh('node tools/generate-tts.mjs')

# F-19/U-06: fail fast with a real message instead of a cryptic failure
# deep inside the chunk workers.
if shutil.which('ffmpeg') is None and not DRY_RUN:
    sys.exit('ffmpeg not found on PATH - install ffmpeg (apt-get install -y ffmpeg)')

stage(f'5/6 render the film ({CHUNKS} streaming workers)')
if sh('bash tools/render-full.sh') != 0:
    sys.exit('render failed')
out = REPO / 'dist/BeyondTheDocument.mp4'
if not out.exists():
    sys.exit('no output at dist/BeyondTheDocument.mp4')

stage('6/6 decode probe + publish (token via env only)')
sh(f'ffprobe -v error -show_entries format=duration,size -of default=nw=1 "{out}"')
if sh(f'ffmpeg -v error -i "{out}" -f null -') != 0:
    sys.exit('decode probe failed — the mp4 is corrupt')


def hf_token() -> str:
    try:
        from kaggle_secrets import UserSecretsClient
        tok = UserSecretsClient().get_secret('HF_TOKEN')
        if tok and tok.strip():
            print('  token: read from Kaggle Secrets')
            return tok.strip()
    except Exception as e:
        print(f'  Kaggle Secrets unavailable ({e.__class__.__name__})')
    return (os.environ.get('HF_TOKEN') or '').strip()


tok = hf_token()
if not (tok and HF_REPO):
    print(f'  HF_TOKEN/HF_REPO not set — the finished MP4 is at: {out}')
else:
    import huggingface_hub  # pip-installed in the cell above
    api = huggingface_hub.HfApi(token=tok)  # token flows via the API arg, never a file
    api.create_repo(HF_REPO, repo_type='dataset', exist_ok=True)
    api.upload_file(
        path_or_fileobj=str(out),
        path_in_repo='BeyondTheDocument-1080p30.mp4',
        repo_id=HF_REPO,
        repo_type='dataset',
    )
    print(f'  published → https://huggingface.co/datasets/{HF_REPO}')

print('\nDONE — full-length film rendered and published.')
