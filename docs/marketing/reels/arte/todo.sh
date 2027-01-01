cd /tmp/claude-0/s/023189377738/scratchpad/arte
echo orbe habitos viaje luna estudio mes agenda final | tr ' ' '\n' | xargs -P4 -I{} node w.cjs {}
