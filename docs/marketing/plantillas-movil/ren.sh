# bash ren.sh [escenas]  (sin nada: todas)
cd "$(dirname "$0")"
T="orbe habitos viaje luna estudio mes agenda final"
echo ${@:-$T} | tr ' ' '\n' | xargs -P4 -I{} node real.cjs v {}
for s in $T; do echo "file 'cr_$s.mp4'"; done > lista.txt
bash une.sh; echo HECHO
