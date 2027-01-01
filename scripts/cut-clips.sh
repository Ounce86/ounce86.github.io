#!/bin/bash
# Cuts the site's clips from the raw recordings: scripts/cut-clips.sh FOLDER, the one with the recordings
# Each becomes ID.av1.mp4 (most browsers), ID.mp4 (H.264, for older Safari) and ID.jpg.
# Kept small on purpose: GitHub Pages allows about 100 GB of traffic a month.
# ONLY='skyrim|cuphead' cuts just those.
# The list is clips.txt. No sound, no HOME menu, no account names: look at each new clip before publishing.
set -e
cd "$(dirname "$0")/.."
export SRC="${1:?which folder has the recordings?}" OUT=public/clips
mkdir -p "$OUT"
one() {
  IFS='|' read -r id file from len size <<< "$1"
  if [ "$size" = stage ]; then vf="scale=960:540:flags=lanczos,fps=60"; rate=1500 av1=56; else vf="scale=512:288:flags=lanczos,fps=30"; rate=450 av1=48; fi
  in=(-nostdin -v error -y -ss "$from" -t "$len" -i "$SRC/$file" -an -vf "$vf" -pix_fmt yuv420p)
  SVT_LOG=1 ffmpeg "${in[@]}" -c:v libsvtav1 -preset 5 -crf $av1 -g 300 -svtav1-params lp=3 -movflags +faststart "$OUT/$id.av1.mp4"
  ffmpeg "${in[@]}" -c:v libx264 -preset slow -crf 29 -maxrate ${rate}k -bufsize $((rate*2))k -threads 3 -movflags +faststart "$OUT/$id.mp4"
  ffmpeg -nostdin -v error -y -i "$OUT/$id.mp4" -frames:v 1 -q:v 6 "$OUT/$id.jpg"
}
export -f one
grep -v '^#' scripts/clips.txt | grep -E "^(${ONLY:-.*})\|" | tr '\n' '\0' | xargs -0 -P 4 -I{} bash -c 'one "$1"' _ {}
