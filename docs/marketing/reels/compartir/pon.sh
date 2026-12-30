n=$1; f=$2; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)
t=$(python3 -c "print(round((float('$d')-3.6)*30)/30)"); ms=$(python3 -c "print(int($t*1000))")
ffmpeg -v error -y -i $f -itsoffset $t -framerate 30 -i pil/%03d.png -i s.wav -filter_complex "[0:v][1:v]overlay=0:950:eof_action=pass[v];[2:a]volume=0.5,adelay=$ms:all=1[s];[0:a][s]amix=inputs=2:duration=first:normalize=0[a]" -map "[v]" -map "[a]" -c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p -c:a aac -ac 2 -b:a 192k -movflags +faststart out/$n.mp4
