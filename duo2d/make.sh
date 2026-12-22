# bash duo2d/make.sh TMPDIR DIR... : render (4 processes) + join with TMPDIR/DIR.wav
T=$1; shift; for d in "$@"; do for a in 0 150 300 450; do echo $d $a; done; done | xargs -P4 -L1 bash -c 'node duo2d/render.js $1 $0/q_$1_$(printf %03d $2).mp4 $2-$(($2+150))' $T
for d in "$@"; do for a in 000 150 300 450; do echo "file '$T/q_${d}_$a.mp4'"; done > $T/q.txt; ffmpeg -y -v error -f concat -safe 0 -i $T/q.txt -i $T/$d.wav -c:v copy -c:a aac -b:a 192k -t 20 -movflags +faststart $d/$d.mp4; done
