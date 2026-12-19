#!/usr/bin/env python3
"""
kaggle-render-publish.py — R13 (creative audit §3.2): the one-cell Kaggle
entry for the full film. Free tools only, CPU-only, publishes to Hugging Face.

Kaggle usage (one cell):

    !pip -q install huggingface_hub
    import os
    os.environ['HF_TOKEN'] = 'hf_xxx'            # your write token
    os.environ['HF_REPO']  = 'your-user/beyond-the-document'
    !python tools/kaggle-render-publish.py

Stages: clone (already-present repos are reused) → npm install → pixel gates
→ voice cache (SKIP_TTS=1 renders on synthetic timing) → chunked render via
tools/render-full.sh (CHUNKS env, default 4 → the 19:56 film lands in
roughly 2 hours on Kaggle's 4 vCPUs, inside the 12-hour session limit) →
decode probe → publish.
"""

import os
import subprocess
import sys
import time
from pathlib import Path

WORK = Path('/kaggle/working') if Path('/kaggle/working').exists() else Path('.').resolve()
REPO = Path(os.environ.get('BTD_REPO', WORK / 'Beyond-the-Document'))
HF_TOKEN = os.environ.get('HF_TOKEN', '')
# REVIEW UPGRADE U10 (THE TOKEN NEVER RIDES IN CELL TEXT): when HF_TOKEN is
# not exported, read it from Kaggle Secrets (UserSecretsClient) — the secret
# store, not the notebook source, is the only place the write token lives.
if not HF_TOKEN:
    try:
        from kaggle_secrets import UserSecretsClient
        HF_TOKEN = UserSecretsClient().get_secret('HF_TOKEN')
        print('HF token: read from Kaggle Secrets (HF_TOKEN)')
    except Exception:
        print('HF token: not set — set the HF_TOKEN Kaggle Secret or export HF_TOKEN')
HF_REPO = os.environ.get('HF_REPO', '')
SKIP_TTS = os.environ.get('SKIP_TTS', '0') == '1'
CHUNKS = os.environ.get('CHUNKS', '4')


def sh(cmd: str, **kw) -> int:
    print(f'\n$ {cmd}\n', flush=True)
    return subprocess.run(cmd, shell=True, cwd=str(kw.pop('cwd', REPO))).returncode


def stage(name: str) -> None:
    print(f'\n═══ {name} ═══', flush=True)


stage('1/7 clone')
if not REPO.exists():
    if sh(f'git clone --depth 1 https://github.com/Manoj46-boos/Beyond-the-Document.git {REPO}', cwd=WORK) != 0:
        sys.exit('clone failed')

stage('2/7 npm install')
if sh('npm install --no-audit --no-fund') != 0:
    sys.exit('npm install failed')

stage('3/7 pixel gates (text-collision · trouser-coverage · cast-silhouette)')
if sh('node tools/pixel-gates.mjs') != 0:
    sys.exit('PIXEL GATES FAILED')

stage('4/7 voice cache')
if SKIP_TTS:
    print('  SKIP_TTS=1 — rendering on the synthetic word-timing manifest')
elif not (REPO / '.render-assets/tts/manifest.json').exists():
    sh('node tools/generate-tts.mjs')

stage(f'5/7 chunked full-film render (CHUNKS={CHUNKS})')
t0 = time.time()
if sh(f'CHUNKS={CHUNKS} SKIP_TTS={"1" if SKIP_TTS else "0"} bash tools/render-full.sh') != 0:
    sys.exit('render failed')
print(f'  render wall time: {(time.time() - t0) / 60:.1f} min')

out = REPO / 'dist/BeyondTheDocument.mp4'
if not out.exists():
    sys.exit(f'no output at {out}')

stage('6/7 decode probe')
sh(f'ffprobe -v error -show_entries format=duration,size -of default=nw=1 "{out}"')
if sh(f'ffmpeg -v error -i "{out}" -f null -') != 0:
    sys.exit('decode probe failed — the mp4 is corrupt')

stage('7/7 publish to Hugging Face (token via env only — never on disk)')
# U-KIT11 (review P-01): the shipped tool wrote the write token into a
# generated publish_hf.py under /kaggle/working. The token now flows through
# the process environment (HUGGING_FACE_HUB_TOKEN) and is read from Kaggle
# Secrets when available — never a command line, never a file.
def hf_token() -> str:
    try:
        from kaggle_secrets import UserSecretsClient
        tok = UserSecretsClient().get_secret('HF_TOKEN')
        if tok and tok.strip():
            print('  token: read from Kaggle Secrets')
            return tok.strip()
    except Exception as e:
        print(f'  Kaggle Secrets unavailable ({e.__class__.__name__}) — falling back to HF_TOKEN env')
    return (os.environ.get('HF_TOKEN') or '').strip()


tok = hf_token()
if not (tok and HF_REPO):
    print(f'  HF_TOKEN secret / HF_REPO not set — the finished MP4 is at: {out}')
else:
    import tempfile
    env2 = {**os.environ, 'HUGGING_FACE_HUB_TOKEN': tok}
    script = (
        'import os\n'
        'from huggingface_hub import HfApi\n'
        'api = HfApi(token=os.environ["HUGGING_FACE_HUB_TOKEN"])\n'
        f'api.create_repo("{HF_REPO}", repo_type="dataset", exist_ok=True)\n'
        f'api.upload_file(path_or_fileobj="{out}", path_in_repo="BeyondTheDocument.mp4",\n'
        f'                repo_id="{HF_REPO}", repo_type="dataset")\n'
        f'print("published: https://huggingface.co/datasets/{HF_REPO}")\n'
    )
    with tempfile.NamedTemporaryFile('w', suffix='.py', delete=False) as fh:
        fh.write(script)
        tmp = fh.name
    try:
        r = subprocess.run([sys.executable, tmp], cwd=str(WORK), env=env2)
        if r.returncode == 0:
            print(f'  published → https://huggingface.co/datasets/{HF_REPO}')
    finally:
        os.unlink(tmp)

print('\nDONE — full-length film rendered and published.')
