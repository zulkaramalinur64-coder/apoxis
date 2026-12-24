# bash ava2/make.sh TMPDIR DIR FRAMES : full render, 4 parallel chunks, joined with TMPDIR/DIR.wav -> TMPDIR/DIR.mp4
T=$1; d=$2; F=$3; n=$(( (F + 3) / 4 )); : > $T/q_$d.txt
for i in 0 1 2 3; do a=$((i * n)); b=$((a + n)); [ $b -gt $F ] && b=$F; node ava2/render.js $d $T/q_${d}_$i.mp4 $a-$b & echo "file '$T/q_${d}_$i.mp4'" >> $T/q_$d.txt; done; wait
ffmpeg -y -v error -f concat -safe 0 -i $T/q_$d.txt -i $T/$d.wav -c:v copy -c:a aac -b:a 192k -t $(python3 -c "print($F/30)") -movflags +faststart $T/$d.mp4
