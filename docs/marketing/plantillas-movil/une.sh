cd "$(dirname "$0")"
ffmpeg -y -loglevel error -f concat -safe 0 -i lista.txt -i mix0.wav -filter_complex "[1:a]loudnorm=I=-13.1:TP=-1.5:LRA=9,aresample=48000[a]" -map 0:v -map "[a]" -c:v libx264 -preset fast -crf 17 -maxrate 18M -bufsize 30M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest mano.mp4
