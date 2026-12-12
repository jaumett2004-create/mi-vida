#!/bin/bash
# Monta el Reel 2 v3 (desde la carpeta reels): bash v2/build3.sh
set -e; d=46.8
python3 v2/sfx.py $d v2/r2edu3_sfx.wav "$(cat v2/r2edu3.events)"
node render.cjs v2/r2edu3.html $d r2edu3_v.mp4 | tail -1
ffmpeg -y -loglevel error -i r2edu3_v.mp4 -i v2/r2edu3_voz.wav -i v2/r2edu3_sfx.wav -filter_complex "[2:a]volume=0.35[s];[1:a][s]amix=inputs=2:normalize=0:duration=longest,alimiter,loudnorm=I=-14,afade=t=out:st=$(echo "$d-0.35"|bc):d=0.35[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t $d /home/user/mi-vida/entregas/Reel2-66dias-v3.mp4
rm r2edu3_v.mp4; echo "hecho entregas/Reel2-66dias-v3.mp4"
