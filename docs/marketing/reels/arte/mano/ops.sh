cd /tmp/claude-0/s/023189377738/scratchpad/mano
E=${1:-agenda};C='"gris":1,"negro":1'
SUF=_A OP="{$C,\"osc\":0.007,\"key\":0.9,\"rim\":1.5,\"env\":0.16,\"bk\":0.05,\"haz\":1,\"pan\":260,\"esp\":0.35}" node foto.cjs $E &
SUF=_B OP="{$C,\"osc\":0.022,\"key\":1.9,\"rim\":1.8,\"env\":0.3,\"bk\":0.06,\"haz\":1,\"pan\":400,\"esp\":0.4}" node foto.cjs $E &
SUF=_C OP="{$C,\"osc\":0.007,\"key\":0.35,\"rim\":5.5,\"env\":0.1,\"bk\":0.35,\"haz\":1,\"pan\":500,\"esp\":0.45}" node foto.cjs $E &
SUF=_D OP="{$C,\"osc\":0.009,\"key\":1.1,\"rim\":1.5,\"env\":0.2,\"bk\":0.05,\"haz\":0,\"pan\":260,\"esp\":0.35}" node foto.cjs $E & wait
