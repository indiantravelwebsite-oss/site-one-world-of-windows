#!/usr/bin/env bash
# Real-time recordings of two served builds, joined side by side and aligned on the click.
# usage: compare.sh <left base url> <right base url> <left label> <right label> <out dir>
set -u
L=$1; R=$2; LL=$3; RL=$4; OUT=$5; mkdir -p "$OUT"
FONT=$(fc-match -f '%{file}' 'DejaVu Sans' 2>/dev/null || true)
rec() { # side base case cpu
  local dir="$OUT/raw-$1-$3-cpu$4"
  BROWSER=chromium BASE=$2 MODE=native CASE=$3 CPU=$4 OUT="$dir" node tests/browsers/flow.mjs > "$dir.json" 2> "$dir.err"
}
for c in wall carousel phone; do
  for cpu in 1 4; do
    [ "$c" = carousel ] && [ "$cpu" = 4 ] && continue
    rec left "$L" $c $cpu; rec right "$R" $c $cpu
    name="$c-cpu$cpu"; lj="$OUT/raw-left-$name.json"; rj="$OUT/raw-right-$name.json"
    ls=$(node -e "console.log(Math.max(0, JSON.parse(require('fs').readFileSync('$lj','utf8').trim().split('\n').pop()).video_click_s - 0.6))")
    rs=$(node -e "console.log(Math.max(0, JSON.parse(require('fs').readFileSync('$rj','utf8').trim().split('\n').pop()).video_click_s - 0.6))")
    lv=$(ls "$OUT"/raw-left-$name/*.webm); rv=$(ls "$OUT"/raw-right-$name/*.webm)
    if [ "$c" = phone ]; then w=390; h=844; else w=720; h=450; fi
    label() { echo "drawtext=fontfile=$FONT:text='$1':x=14:y=12:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=8"; }
    ffmpeg -v error -y -ss "$ls" -t 4.6 -i "$lv" -ss "$rs" -t 4.6 -i "$rv" -filter_complex \
      "[0:v]fps=30,scale=$w:$h,setsar=1,$(label "$LL")[a];[1:v]fps=30,scale=$w:$h,setsar=1,$(label "$RL")[b];[a][b]hstack=inputs=2,format=yuv420p[v]" \
      -map '[v]' -c:v libx264 -crf 24 -preset slow -movflags +faststart "$OUT/side-by-side-$name.mp4"
  done
done
