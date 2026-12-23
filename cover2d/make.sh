# bash cover2d/make.sh TMPDIR anton.woff
one() { COVER=$3 node duo2d/render.js cover2d $1/c_$3.png 0 && python3 stage3d/cover.py $1/c_$3.png $2 $4/$4_cover2d.jpg "$5" "$6" $7 $8 $9; }
one $1 $2 pain pain20 "CHOOSE YOUR" "PAIN" 125 260 530 & one $1 $2 time time20 "1 SECOND" "LEFT" 125 260 530 & one $1 $2 onemore onemore20 "HE QUIT" "1 HIT EARLY" 125 225 510 & one $1 $2 invest invest20 "SPEND OR" "INVEST" 125 250 530 & one $1 $2 create create20 "COPY OR" "CREATE" 125 250 530 & one $1 $2 sound sound14 "YOUR TASK:" "USE THIS SOUND" 125 215 510 & wait
