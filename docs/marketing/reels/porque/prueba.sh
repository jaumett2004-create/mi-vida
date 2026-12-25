# prueba.sh escena t1,t2,… : 4 procesos y hoja hs_escena.jpg
N=$1;python3 - "$2" > /tmp/claude-0/s/023189377738/scratchpad/por/.g_$N <<'P'
import sys
L=sys.argv[1].split(',');k=-(-len(L)//4)
for i in range(0,len(L),k):print(','.join(L[i:i+k]))
P
for X in $(cat .g_$N); do timeout 100 node st.cjs $X $N & done; wait; python3 hoja.py hs_$N.jpg $2 7 $N
