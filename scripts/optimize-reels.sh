#!/usr/bin/env bash
set -euo pipefail

# Optimises portrait/studio reels into:
#   - Full-resolution lightbox master (<name>.mp4, ~3-5 MB at 30s)
#   - Adaptive marquee tiers: 720p desktop (<name>-720p.mp4),
#     540p tablet (<name>-540p.mp4), 360p mobile (<name>-360p.mp4)
#   - Lightweight poster image (<name>-poster.jpg)
#
# Usage:
#   ./scripts/optimize-reels.sh <input-dir> [output-video-dir] [output-poster-dir]

INPUT_DIR="${1:-}"
OUT_VID_DIR="${2:-public/media/videos}"
OUT_POSTER_DIR="${3:-public/media/images}"

if [[ -z "$INPUT_DIR" || ! -d "$INPUT_DIR" ]]; then
  echo "Usage: $0 <input-dir> [output-video-dir] [output-poster-dir]" >&2
  exit 1
fi

FFMPEG_BIN="${FFMPEG_BIN:-$(command -v ffmpeg || echo /usr/local/bin/ffmpeg)}"
if [[ ! -x "$FFMPEG_BIN" ]]; then
  echo "ffmpeg binary not found" >&2
  exit 1
fi

mkdir -p "$OUT_VID_DIR" "$OUT_POSTER_DIR"

shopt -s nullglob nocaseglob
for src in "$INPUT_DIR"/*.{mp4,mov,m4v,webm}; do
  base="$(basename "${src%.*}")"
  out_full="$OUT_VID_DIR/${base}.mp4"
  out_720="$OUT_VID_DIR/${base}-720p.mp4"
  out_540="$OUT_VID_DIR/${base}-540p.mp4"
  out_360="$OUT_VID_DIR/${base}-360p.mp4"
  out_jpg="$OUT_POSTER_DIR/${base}-poster.jpg"

  echo "Optimising full master -> $out_full"
  "$FFMPEG_BIN" -y -i "$src" -an -c:v libx264 -profile:v high -level 4.1 -pix_fmt yuv420p \
    -vf "scale='min(1080,iw)':-2" -crf 23 -maxrate 1200k -bufsize 2400k -movflags +faststart "$out_full"

  echo "Encoding 720p portrait (desktop) -> $out_720"
  "$FFMPEG_BIN" -y -i "$src" -an -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p \
    -vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280" \
    -crf 24 -maxrate 1200k -bufsize 2400k -movflags +faststart "$out_720"

  echo "Encoding 540p portrait (tablet) -> $out_540"
  "$FFMPEG_BIN" -y -i "$src" -an -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p \
    -vf "scale=540:960:force_original_aspect_ratio=increase,crop=540:960" \
    -crf 25 -maxrate 750k -bufsize 1500k -movflags +faststart "$out_540"

  echo "Encoding 360p portrait (mobile) -> $out_360"
  "$FFMPEG_BIN" -y -i "$src" -an -c:v libx264 -profile:v baseline -level 3.0 -pix_fmt yuv420p \
    -vf "scale=360:640:force_original_aspect_ratio=increase,crop=360:640" \
    -crf 26 -maxrate 420k -bufsize 840k -movflags +faststart "$out_360"

  echo "Extracting lightweight poster -> $out_jpg"
  "$FFMPEG_BIN" -y -ss 0.5 -i "$out_full" -frames:v 1 -q:v 4 "$out_jpg"
done
shopt -u nullglob nocaseglob

echo "Done. Master + 720p/540p/360p tiers written to $OUT_VID_DIR."
