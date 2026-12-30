import subprocess,numpy as np,json,wave
SR=48000
# corte en la toma (de, a) · empieza en el vídeo · velocidad
SEG=[(0.05, 0.72, 0, 1.1), (0.99, 3.76, 0.52, 1.2), (3.8, 5.54, 2.72, 1.15), (5.54, 6.42, 4.0, 1.12), (6.42, 8.05, 4.72, 1.12), (8.05, 9.78, 6.08, 1.12), (9.78, 11.03, 7.61, 1.12), (11.04, 12.68, 8.59, 1.12), (12.69, 14.4, 9.94, 1.12), (14.4, 15.78, 11.42, 1.1), (15.78, 16.9, 12.54, 1.08), (16.9, 19.1, 13.49, 1.12), (19.62, 20.46, 15.55, 1.0), (20.46, 22.4, 16.71, 1.08), (22.4, 24.64, 18.45, 1.1)]
W='PARA .069|Si 1.024|te 1.12|vas 1.28|tu 1.72|2027 1.84|está 2.8|en 3.04|juego 3.2|Si 3.84|te 3.96|quedas 4.08|es 4.72|tuyo 4.88|Es 5.56|gratis 5.68|Y 6.427|en 6.48|unas 6.68|horas 6.84|desaparece 7.12|Diez 8.08|propósitos 8.32|en 8.96|enero 9.16|Cero 9.8|en 10.08|febrero 10.24|Aquí 11.08|solo 11.4|juegas 11.68|con 12.0|dos 12.16|El 12.72|resto 12.96|con 13.44|candado 13.6|Uno 14.44|ya 14.64|te 14.76|sale 14.88|solo 15.16|y 15.8|se 15.92|abre 16.08|otro 16.32|Se 16.92|consigue 17.04|con 17.64|una 17.84|palabra 18.08|Empiezo 19.712|Coméntala 20.48|y 21.04|te 21.12|lo 21.28|mando 21.36|gratis 21.84|Envíaselo 22.44|a 23.0|quien 23.12|siempre 23.44|llega 23.88|tarde 24.16'
D=20.95;y=np.zeros(int(D*SR))
for a,b,t,v in SEG:
    z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voz_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,rubberband=tempo={v}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    n=360;z[:n]*=np.linspace(0,1,n);z[-n*2:]*=np.linspace(1,0,n*2);i=int(t*SR);z=z[:len(y)-i];y[i:i+len(z)]+=z
y*=.85/np.abs(y).max();w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
out=[]
for q in W.split('|'):
    n,r=q.split();r=float(r);s=[k for k in SEG if k[0]<=r+.02<k[1]][0];out.append([n,round(s[2]+max(0,r-s[0])/s[3],3)])
json.dump(out,open('tm.json','w'),ensure_ascii=False);print(out)
