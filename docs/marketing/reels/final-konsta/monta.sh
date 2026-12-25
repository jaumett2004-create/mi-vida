# monta.sh nombre inicio_titulo fin_voz : tres versiones con el final de Konsta
N=$1; I=/home/user/mi-vida/entregas/$N.mp4
read C V T <<< $(python3 -c "
c=$2-0.2;v=max(c+0.3,$3+0.15);d=float('$(ffprobe -v error -show_entries format=duration -of csv=p=0 vf.wav)');print(round(c,3),int(v*1000),round(v+d+0.35,2))")
for R in $4; do
ffmpeg -v error -y -threads 2 -i $I -loop 1 -framerate 30 -t 7 -i orbe.png -loop 1 -framerate 30 -t 7 -i t_$R.png -i vf.wav -filter_complex "
[0:v]trim=0:$(python3 -c "print(round($C-0.08,3))"),setpts=PTS-STARTPTS,fps=30,tpad=stop_mode=clone:stop_duration=0.4,trim=0:$(python3 -c "print(round($C+0.2,3))"),format=yuv420p,settb=AVTB[a];
color=black:s=1080x1920:r=30:d=7[k];[k][1:v]overlay=0:'150*pow(max(0,1-t/0.9),3)':eval=frame[o];
[2:v]format=rgba,fade=in:st=0.12:d=0.25:alpha=1[x];[o][x]overlay=0:0,format=yuv420p,fps=30,settb=AVTB[b];
[a][b]xfade=transition=fade:duration=0.2:offset=$C[v];
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur=$T[m];[3:a]volume=5dB,aformat=sample_rates=48000:channel_layouts=stereo,adelay=$V|$V[n];
[m][n]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[s]" -map "[v]" -map "[s]" -t $T -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out2/$N-$R.mp4
done; echo $N corte $C voz $V total $T
