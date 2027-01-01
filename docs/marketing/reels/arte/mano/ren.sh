cd /tmp/claude-0/s/023189377738/scratchpad/mano
until grep -q FIN cap.log; do sleep 2; done
echo final viaje estudio habitos agenda orbe luna mes | tr ' ' '\n' | xargs -P4 -I{} node real.cjs v {}
for s in orbe habitos viaje luna estudio mes agenda final; do echo "file 'cr_$s.mp4'"; done > lista.txt
bash une.sh; echo HECHO
