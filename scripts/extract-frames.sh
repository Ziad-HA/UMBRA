#!/usr/bin/env bash
# Turn the hero video into WebP frames for the scroll-scrubbed canvas.
# Writes two sets: public/frames (desktop) and public/frames-m (lighter, for phones).
# Usage: bash scripts/extract-frames.sh path/to/hero.mp4 [fps=20] [width=1440] [quality=72]
set -euo pipefail

VIDEO="${1:?Usage: extract-frames.sh <video> [fps=20] [width=1440] [quality=72]}"
FPS="${2:-20}"
WIDTH="${3:-1440}"
Q="${4:-72}"
MFPS=$(( FPS / 2 > 8 ? FPS / 2 : 8 ))   # phones: half the frames
MWIDTH=810                               # phones: smaller frames
MQ=$(( Q - 6 ))

ROOT="$(dirname "$0")/../public"

make_set () { # dir fps width quality
  local out="$ROOT/$1"
  rm -rf "$out"; mkdir -p "$out"
  ffmpeg -hide_banner -loglevel error -i "$VIDEO" \
    -vf "fps=$2,scale=$3:-2:flags=lanczos" \
    -c:v libwebp -quality "$4" -compression_level 6 \
    "$out/f_%04d.webp"
  local count
  count=$(ls "$out"/f_*.webp | wc -l | tr -d ' ')
  printf '{"count": %s, "fps": %s, "width": %s}\n' "$count" "$2" "$3" > "$out/manifest.json"
  echo "  $1: $count frames ($(du -sh "$out" | cut -f1))"
}

echo "Extracting frames..."
make_set frames "$FPS" "$WIDTH" "$Q"
make_set frames-m "$MFPS" "$MWIDTH" "$MQ"
echo "Done."
