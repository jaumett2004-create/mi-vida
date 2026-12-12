#!/bin/bash
# Monta un vídeo de la fase 3: ./fase3/build.sh nombre duración Salida.mp4   (desde la carpeta reels)
set -e
n=$1; d=$2; o=$3
python3 v2/sfx.py $d fase3/${n}_sfx.wav "$(cat fase3/$n.events)"
node render.cjs fase3/$n.html $d ${n}_v.mp4 | tail -1
ffmpeg -y -loglevel error -i ${n}_v.mp4 -i fase3/${n}_voz.wav -i fase3/${n}_sfx.wav -filter_complex "[2:a]volume=0.35[s];[1:a][s]amix=inputs=2:normalize=0:duration=longest,alimiter,loudnorm=I=-14,afade=t=out:st=$(echo "$d-0.35"|bc):d=0.35[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t $d /home/user/mi-vida/entregas/$o
rm ${n}_v.mp4
echo "hecho entregas/$o"
