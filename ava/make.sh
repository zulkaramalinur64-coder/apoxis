# bash ava/make.sh TMP : renders all avatars, square 1080x1080 -> TMP/a_NAME.png
for k in ${2:-clean dusk cat split king}; do (COVER=$k node duo2d/render.js ava $1/av_$k.png 0 && ffmpeg -y -v error -i $1/av_$k.png -vf "crop=iw:iw:0:ih*420/1920" $1/a_$k.png) & done; wait
