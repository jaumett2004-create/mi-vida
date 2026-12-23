# hazlo.sh nombre duración : fotogramas (4 a la vez), sonido y montaje
N=$1;D=$2;mkdir -p f_$N;rm -f f_$N/*.jpg
for k in 0 1 2 3;do node rv.cjs $N $k 4 $D & done;wait
node ev.cjs $N;python3 sfx3.py ev_$N.json $D sfx_$N.wav;bash mon.sh $N $D
