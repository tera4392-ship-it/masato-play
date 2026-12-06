#!/bin/bash
# 動画の最後にサムネを一瞬（既定0.3秒）入れる： ./add_thumb.sh gojo [秒]
set -e
cd "$(dirname "$0")"
V=$1; D=${2:-0.3}
IMG=$(ls thumbs/$V.* | head -1)
ffmpeg -loglevel error -y -i out/$V/$V.mp4 -loop 1 -framerate 30 -t $D -i "$IMG" -filter_complex \
 "[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,format=yuv420p,fps=30[th];\
  [0:v]setsar=1,format=yuv420p[v0];[v0][th]concat=n=2:v=1:a=0[v];[0:a]apad=pad_dur=$D[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/$V/${V}_thumb.mp4
echo "out/$V/${V}_thumb.mp4"
