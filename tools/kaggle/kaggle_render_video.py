#!/usr/bin/env python3
"""kaggle_render_video.py - renders the full film on a free Kaggle notebook
(CPU or GPU session) and uploads the mp4 to the Hugging Face Hub.

Run in a notebook cell after copying this folder and the repository into
/kaggle/working:      !python kaggle_render_video.py

Why it is built this way (all measured for the report):
  * every full-resolution pixel read leaks about 8 MB of native memory in the
    canvas build, so the film is rendered in short-lived chunk processes;
  * the repository's own harness writes 35,904 PNG frames (about 85-97 GB);
    this script pipes raw frames into ffmpeg, so no frame files exist;
  * four CPU cores: three chunk workers in parallel by default.

Settings (os.environ):
  BTD_REPO          repository path            (default /kaggle/working/Beyond-the-Document)
  BTD_OUT           output folder              (default /kaggle/working/render)
  BTD_WORKERS       parallel chunk processes   (default 3)
  BTD_CHUNK_FRAMES  frames per process         (default 600, about 5 GB leaked memory each)
  BTD_RIG=1         switch on the whole-body rig layer from apply-upgrade-kit.py
  BTD_TTS=1         synthesize the voice-over with the repository's free Edge TTS
                    step (needs internet; skipped when a voice cache exists)
  BTD_AUDIO         path of a mix WAV to mux (for example .harness/mix.wav)
  HF_TOKEN, HF_REPO  Hugging Face credentials (add HF_TOKEN as a Kaggle secret)
  HF_PRIVATE=1      create a private dataset repository
The token is read from the environment and never printed.
"""
import concurrent.futures as cf
import json
import os
import pathlib
import shutil
import subprocess
import sys
import tarfile
import urllib.request

KIT = pathlib.Path(__file__).resolve().parent
REPO = pathlib.Path(os.environ.get('BTD_REPO', '/kaggle/working/Beyond-the-Document')).resolve()
OUT = pathlib.Path(os.environ.get('BTD_OUT', '/kaggle/working/render'))
FPS = int(os.environ.get('BTD_FPS', '30'))
NODE_HOME = OUT / 'node'


def run(cmd, cwd=None):
    print('$', ' '.join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], cwd=cwd, check=True)


def ensure_node():
    """Uses the notebook's Node.js if it has one; otherwise downloads the
    official Node.js 22 Linux x64 binary (free, no root needed)."""
    found = shutil.which('node')
    if found:
        return found
    if not (NODE_HOME / 'bin' / 'node').exists():
        index = json.load(urllib.request.urlopen('https://nodejs.org/dist/index.json', timeout=60))
        version = next(v['version'] for v in index if v['version'].startswith('v22.') and 'linux-x64' in v['files'])
        url = 'https://nodejs.org/dist/%s/node-%s-linux-x64.tar.xz' % (version, version)
        print('downloading', url, flush=True)
        archive = OUT / 'node.tar.xz'
        urllib.request.urlretrieve(url, archive)
        with tarfile.open(archive) as tar:
            top = tar.getnames()[0].split('/')[0]
            try:
                tar.extractall(OUT, filter='data')
            except TypeError:          # Python < 3.11.4 has no filter argument
                tar.extractall(OUT)
        (OUT / top).rename(NODE_HOME)
    os.environ['PATH'] = '%s%s%s' % (NODE_HOME / 'bin', os.pathsep, os.environ['PATH'])
    return shutil.which('node')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    node = ensure_node()
    print('node', node, flush=True)
    engine = REPO / '.harness' / 'engine.cjs'
    if not (REPO / 'node_modules' / '@napi-rs' / 'canvas').exists():
        run(['npm', 'install', '--no-audit', '--no-fund'], cwd=REPO)
    run([REPO / 'node_modules' / '.bin' / 'esbuild', 'tools/harness-entry.ts', '--bundle', '--platform=node', '--format=cjs',
         '--external:@napi-rs/canvas', '--outfile=.harness/engine.cjs', '--log-level=error'], cwd=REPO)
    if os.environ.get('BTD_TTS') == '1' and not (REPO / '.render-assets' / 'tts' / 'manifest.json').exists():
        run(['node', 'tools/generate-tts.mjs'], cwd=REPO)

    info = json.loads(subprocess.check_output(
        ['node', KIT / 'render-chunk.mjs', 'info', '--engine', engine], text=True).strip().splitlines()[-1])
    frames, step = int(info['frames']), int(os.environ.get('BTD_CHUNK_FRAMES', '600'))
    print('timeline %.1f s, %d frames at %d fps, chunks of %d' % (info['durationMs'] / 1000, frames, FPS, step), flush=True)
    # BTD_FIRST_FRAME / BTD_MAX_FRAMES restrict the render to a window (test renders)
    first = int(os.environ.get('BTD_FIRST_FRAME', '0'))
    last = frames if int(os.environ.get('BTD_MAX_FRAMES', '0')) <= 0 else min(frames, first + int(os.environ['BTD_MAX_FRAMES']))

    def render(bounds):
        first, last = bounds
        part = OUT / ('chunk-%06d.mp4' % first)
        if part.exists() and part.stat().st_size > 1000:
            return part                                   # resume after an interrupted run
        cmd = ['node', '--max-old-space-size=4096', '--expose-gc', KIT / 'render-chunk.mjs', 'render', '--engine', engine,
               '--from', round(first * 1000 / FPS), '--to', round(last * 1000 / FPS), '--fps', FPS, '--out', part]
        if os.environ.get('BTD_RIG') == '1':
            cmd.append('--rig')
        run(cmd)
        return part

    bounds = [(i, min(last, i + step)) for i in range(first, last, step)]
    with cf.ThreadPoolExecutor(max_workers=max(1, int(os.environ.get('BTD_WORKERS', '3')))) as pool:
        parts = list(pool.map(render, bounds))

    listing = OUT / 'chunks.txt'
    listing.write_text(''.join("file '%s'\n" % p for p in parts))
    video = OUT / 'BeyondTheDocument-1080p30.mp4'
    run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', listing, '-c', 'copy', video])

    audio = os.environ.get('BTD_AUDIO')
    if audio:
        final = OUT / 'BeyondTheDocument-1080p30-audio.mp4'
        run(['ffmpeg', '-y', '-i', video, '-i', audio, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', final])
        video = final

    token, repo_id = os.environ.get('HF_TOKEN'), os.environ.get('HF_REPO')
    if token and repo_id:
        from huggingface_hub import HfApi
        api = HfApi(token=token)
        api.create_repo(repo_id=repo_id, repo_type='dataset', private=os.environ.get('HF_PRIVATE') == '1', exist_ok=True)
        api.upload_file(path_or_fileobj=str(video), path_in_repo=video.name, repo_id=repo_id, repo_type='dataset')
        print('uploaded %s to dataset %s' % (video.name, repo_id), flush=True)
    else:
        print('HF_TOKEN or HF_REPO not set: upload skipped. Video is at %s' % video, flush=True)


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as exc:
        sys.exit('a command failed with exit code %d: %s' % (exc.returncode, exc.cmd))
