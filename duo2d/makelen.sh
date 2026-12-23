# bash duo2d/makelen.sh TMPDIR DIR FRAMES : like make.sh for any length; 4 parallel chunks, joined with TMPDIR/DIR.wav
T=$1; d=$2; F=$3; n=$(( (F + 3) / 4 )); : > $T/q_$d.txt
for i in 0 1 2 3; do a=$((i * n)); b=$((a + n)); [ $b -gt $F ] && b=$F; node duo2d/render.js $d $T/q_${d}_$i.mp4 $a-$b & echo "file '$T/q_${d}_$i.mp4'" >> $T/q_$d.txt; done; wait
ffmpeg -y -v error -f concat -safe 0 -i $T/q_$d.txt -i $T/$d.wav -c:v copy -c:a aac -b:a 192k -t $(python3 -c "print($F/30)") -movflags +faststart $d/$d.mp4
