J=/dev/shm/bu47; S=/tmp/claude-0/s/833008158648/scratchpad; export S018_CLONES=$S/frozen TMPDIR=$J NODE_OPTIONS=--max-old-space-size=2500 S037_SMALL=$S/b52/small
for r in 1 2 3 4 5 6 7 8; do o="b c"; [ $((r%2)) = 0 ] && o="c b"
for g in weak normal; do for n in $o; do cd $J/$n; export PROBE_OUT=$J/sd-$g.jsonl PROBE_TREE=$n; l=$(cut -d' ' -f1 /proc/loadavg); x=$(timeout 300 node --import $J/probe.mjs tests/acceptance/S-037/s037-measure.mjs --project Service-Desk --signal $g --runs 1 2>&1 | grep -E "^  $g"); echo "$r $n load $l $x"; done; done; done; echo SDDONE
