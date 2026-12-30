#!/bin/bash
# bash fit3d/make.sh TMP DIR FRAMES : 4 parallel parts + TMP/DIR.wav -> TMP/out/DIR.mp4
S=$1; D=$2; N=$3; mkdir -p $S/out; rm -f $S/$D.p*.mp4 $S/$D.txt; p=()
for i in 0 1 2 3; do node fit3d/render.js $D $S/$D.p$i.mp4 $((N*i/4))-$((N*(i+1)/4)) & p+=($!); echo "file '$S/$D.p$i.mp4'" >> $S/$D.txt; done
for x in ${p[@]}; do wait $x || exit 1; done
ffmpeg -y -v error -f concat -safe 0 -i $S/$D.txt -i $S/$D.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $S/out/$D.mp4 && ffprobe -v error -count_packets -show_entries stream=nb_read_packets:format=duration,size -of csv=p=0 $S/out/$D.mp4
