n=$1;f=$2;X=$3;C=$4;python3 aud.py $n $f $X $C
S=$(python3 -c "print(round(($X-.1)*30)/30)");Q=$(python3 -c "print($C+.15-($S))")
ffmpeg -v error -y -i $f -framerate 30 -i c/%03d.jpg -i m/$n.wav -filter_complex "[1:v]format=yuva420p,fade=in:st=0:d=0.1:alpha=1,fade=out:st=$Q:d=0.2:alpha=1,setpts=PTS+$S/TB[k];[0:v][k]overlay=0:0:eof_action=pass,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset fast -crf 18 -c:a aac -b:a 192k -movflags +faststart out/$n.mp4
