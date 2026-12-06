#!/usr/bin/env bash
# Real-time recordings of two builds, joined side by side and aligned on the click.
#   compare.sh record <left|right> <base url> <out dir>   record every case against one served build
#   compare.sh join <out dir> <left label> <right label>  join the pairs
set -u
CASES="wall-1 wall-4 carousel-1 phone-1 phone-4"
if [ "$1" = record ]; then
  SIDE=$2; BASE=$3; OUT=$4; mkdir -p "$OUT"
  for k in $CASES; do c=${k%-*}; cpu=${k#*-}; dir="$OUT/raw-$SIDE-$c-cpu$cpu"
    BROWSER=chromium BASE=$BASE MODE=native CASE=$c CPU=$cpu OUT="$dir" node tests/browsers/flow.mjs > "$dir.json" 2> "$dir.err" || echo "failed: $dir"
  done
  exit 0
fi
OUT=$2; LL=$3; RL=$4
FONT=$(fc-match -f '%{file}' 'DejaVu Sans' 2>/dev/null || true)
label() { echo "drawtext=fontfile=$FONT:text='$1':x=14:y=12:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=8"; }
clickAt() { node -e "console.log(Math.max(0, JSON.parse(require('fs').readFileSync('$1','utf8').trim().split('\n').pop()).video_click_s - 0.6))"; }
for k in $CASES; do c=${k%-*}; cpu=${k#*-}; name="$c-cpu$cpu"
  ls_=$(clickAt "$OUT/raw-left-$name.json"); rs_=$(clickAt "$OUT/raw-right-$name.json")
  lv=$(ls "$OUT"/raw-left-$name/*.webm); rv=$(ls "$OUT"/raw-right-$name/*.webm)
  if [ "$c" = phone ]; then w=390; h=844; else w=720; h=450; fi
  ffmpeg -v error -y -ss "$ls_" -t 4.6 -i "$lv" -ss "$rs_" -t 4.6 -i "$rv" -filter_complex \
    "[0:v]fps=30,scale=$w:$h,setsar=1,$(label "$LL")[a];[1:v]fps=30,scale=$w:$h,setsar=1,$(label "$RL")[b];[a][b]hstack=inputs=2,format=yuv420p[v]" \
    -map '[v]' -c:v libx264 -crf 24 -preset slow -movflags +faststart "$OUT/side-by-side-$name.mp4"
done
