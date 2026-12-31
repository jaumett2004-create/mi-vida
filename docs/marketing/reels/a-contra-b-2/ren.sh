S=$1; cd $S; for k in 0 1 2 3; do node w.cjs $k 4 & done; wait; ls z | wc -l
ffmpeg -v error -y -framerate 30 -i z/%04d.jpg -i mix.wav -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5,volume=0.8dB,aresample=48000" -c:a aac -b:a 192k -ac 2 -movflags +faststart -shortest $2.mp4; ls -la $2.mp4
