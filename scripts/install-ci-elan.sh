#!/usr/bin/env bash
# Ubuntu x86_64 jobs only. Match the release used by tools/graph-worker.Dockerfile.
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
curl -fsSL --retry 3 https://github.com/leanprover/elan/releases/download/v4.5.0/elan-x86_64-unknown-linux-gnu.tar.gz -o elan.tar.gz
echo '797beeb1244d07a6887942f85b32b5c03339c5a69adbb24ffa6ca747eb6bd5e4  elan.tar.gz' | sha256sum -c -
tar -xzf elan.tar.gz elan-init
./elan-init --default-toolchain none -y --no-modify-path
