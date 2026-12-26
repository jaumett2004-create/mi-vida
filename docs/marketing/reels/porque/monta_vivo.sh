# monta.sh escena voz.mp3 corte red salida : fotogramas + voz + efectos + final común, y vuelta a la primera imagen
N=$1;A=$2;C=$3;R=$4;O=$5;F=../fin;K=/home/user/mi-vida/docs/marketing/reels/final-konsta
V=$(python3 -c "print(int($C*1000)+230)");E=$(python3 -c "print($C+.2)");D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $F/vf.wav);T=$(python3 -c "print(round($V/1000+$D+.55,2))");L=$(python3 -c "print(round($T-.2,2))")
ffmpeg -nostdin -v error -y -framerate 30 -i f_$N/%04d.jpg -loop 1 -framerate 30 -t 7 -i $K/orbe.png -loop 1 -framerate 30 -t 7 -i $K/t_$R.png -i $F/vf.wav -i $A -i sfx_$N.wav -loop 1 -framerate 30 -t 1 -i f_$N/0000.jpg -filter_complex "
[0:v]trim=0:$E,setpts=PTS-STARTPTS,format=yuv420p,settb=AVTB[a];
color=black:s=1080x1920:r=30:d=7[k];[1:v]scale=1242:2208[g];[k][g]overlay='-81-12*t':'-190-22*t+150*pow(max(0,1-t/0.9),3)':eval=frame[o];
[2:v]format=rgba,fade=in:st=0.12:d=0.25:alpha=1[x];[o][x]overlay=0:0,format=yuv420p,fps=30,settb=AVTB[b];
[a][b]xfade=transition=fade:duration=0.2:offset=$C[c];[6:v]scale=1080:1920,format=yuv420p,fps=30,settb=AVTB[z];[c][z]xfade=transition=fade:duration=0.2:offset=$L[v];
[4:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=$T[m];[3:a]volume=2dB,aformat=sample_rates=48000:channel_layouts=stereo,adelay=$V|$V[n];[5:a]volume=0.34,aformat=sample_rates=48000:channel_layouts=stereo[e];
[m][n][e]amix=inputs=3:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=48000[s]" -map "[v]" -map "[s]" -t $T -c:v libx264 -preset fast -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $O-$R.mp4
(ffmpeg -nostdin -v error -y -i $O-$R.mp4 -vf "fps=2.5,scale=135:-1,tile=14x6" -frames:v 1 todo_$N-$R.jpg & ffmpeg -nostats -hide_banner -nostdin -i $O-$R.mp4 -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "I:|Peak:" & wait)
ffprobe -v error -show_entries format=duration,size -of csv=p=0 $O-$R.mp4
