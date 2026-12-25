# lote.sh escena segundos : 4 procesos + efectos
N=$1;D=$2;mkdir -p f_$N;rm -f f_$N/*;for k in 0 1 2 3;do node rv.cjs $N $k 4 $D > r_$N$k.log 2>&1 & done;node ev.cjs $N;python3 sfx3.py ev_$N.json $D sfx_$N.wav;wait;cat r_$N?.log
