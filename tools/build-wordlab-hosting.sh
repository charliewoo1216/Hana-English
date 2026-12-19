#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist/.openai dist/server
if ! cp -al web dist/client; then
  rm -rf dist/client
  cp -a web dist/client
fi
gzip -n -9 -c dist/client/index.html > dist/client/wordlab-shell.bin
rm dist/client/index.html
cp worker/index.js worker/wrangler.json dist/server/
cp .openai/hosting.json dist/.openai/hosting.json

python3 tools/lossless-pack-media.py dist/client
