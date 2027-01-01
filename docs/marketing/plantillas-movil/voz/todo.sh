# bash todo.sh nombre...  dibuja (4 trozos a la vez) y une con el sonido
cd "$(dirname "$0")"
for n in "$@"; do s=$(date +%s); for k in 0 1 2 3; do node v.cjs $n v $k 4 & done; wait
for k in 0 1 2 3; do echo "file 'c$k.mp4'"; done > $n/l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $n/l.txt -i $n/mix.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 19 -maxrate 10M -bufsize 18M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ac 2 -ar 48000 -movflags +faststart -shortest $n/$n.mp4; echo "$n HECHO $(($(date +%s)-s))s"; done; echo TODO
