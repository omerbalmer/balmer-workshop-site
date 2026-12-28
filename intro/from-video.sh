#!/bin/sh
# Turns a real video of the workshop into the opening walk (overwrites the pictures in wide/ and tall/).
# Usage: intro/from-video.sh wide.mp4 [tall.mp4]   (tall = filmed upright, for phones; without it the wide one is cropped)
# Film one slow, steady take from the street into the workshop, 6 to 10 seconds, without cuts. Needs ffmpeg.
set -e
N=72; dir=$(cd "$(dirname "$0")" && pwd)
make() { # source, folder, width, height, poster width
  sec=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"); mkdir -p "$dir/$2"
  ffmpeg -v error -y -i "$1" -vf "fps=$N/$sec,scale=$3:$4:force_original_aspect_ratio=increase,crop=$3:$4,tpad=stop=-1:stop_mode=clone" -frames:v $N -start_number 0 -c:v libwebp -quality 62 "$dir/$2/%03d.webp"
  ffmpeg -v error -y -i "$1" -vf "scale=$5:$5*$4/$3:force_original_aspect_ratio=increase,crop=$5:$5*$4/$3" -frames:v 1 -c:v libwebp -quality 78 "$dir/$2/poster.webp"
}
make "$1" wide 1280 720 1600
make "${2:-$1}" tall 640 1280 900
