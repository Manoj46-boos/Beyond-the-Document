/**
 * publish-hf.mjs — push a rendered MP4 to Hugging Face (free, no browser).
 * U10 (visual review Part 3 — THE PIPELINE): the studio's WebCodecs path
 * cannot run on Kaggle; the node harness renders the frames and THIS script
 * ships the file. Works on Kaggle out of the box:
 *
 *   !apt-get -y install ffmpeg
 *   !npm install
 *   !node tools/render-harness.mjs --clip 0-14000 --out clip.mp4
 *   !HF_TOKEN=hf_xxx node tools/publish-hf.mjs --repo <user>/<dataset> --file clip.mp4
 *
 * Token comes from HF_TOKEN (never hard-coded). Repo type defaults to
 * 'dataset' (no gating, direct file URLs).
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (n) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : null);
const repo = arg('--repo');
const file = arg('--file');
const repoType = arg('--type') || 'dataset';
const token = process.env.HF_TOKEN;

if (!repo || !file || !token) {
  console.error('usage: HF_TOKEN=hf_xxx node tools/publish-hf.mjs --repo <user>/<name> --file <video.mp4> [--type dataset|model]');
  process.exit(1);
}
if (!fs.existsSync(file)) {
  console.error(`file not found: ${file}`);
  process.exit(1);
}

function run(cmd) {
  execSync(cmd, { stdio: 'inherit', env: { ...process.env, HUGGING_FACE_HUB_TOKEN: token } });
}

try {
  // the huggingface_hub CLI ships with `pip install -U huggingface_hub`
  run(`python3 -m pip install -q -U "huggingface_hub>=0.24"`);
  const dest = path.basename(file);
  run(`python3 - <<'PY'
import os
from huggingface_hub import HfApi
api = HfApi(token=os.environ["HUGGING_FACE_HUB_TOKEN"])
api.create_repo("${repo}", repo_type="${repoType}", exist_ok=True)
api.upload_file(path_or_fileobj="${file}", path_in_repo="video/${dest}",
                repo_id="${repo}", repo_type="${repoType}")
print("published: https://huggingface.co/${repoType}s/${repo}/resolve/main/video/${dest}")
PY`);
} catch (e) {
  console.error('publish failed:', e.message);
  process.exit(1);
}
