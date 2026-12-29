# turns.sh <rounds> name...   a name may end in -nosmall
J=/dev/shm/bu47; S=/tmp/claude-0/s/833008158648/scratchpad; export S018_CLONES=$S/frozen TMPDIR=$J NODE_OPTIONS=--max-old-space-size=2000 PROBE_OUT=$J/probe.jsonl; R=$1; shift
for r in $(seq 1 $R); do o=$(node -e "const a=process.argv.slice(2);const k=(process.argv[1]-1)%a.length;console.log(a.slice(k).concat(a.slice(0,k)).join(\" \"))" $r $*); for n in $o; do d=${n%-nosmall}; export S037_SMALL=$S/b52/small; [ $d != $n ] && unset S037_SMALL; cd $J/$d; PROBE_TREE=$n timeout 300 node --import $J/probe.mjs tests/acceptance/S-037/s037-measure.mjs --project Model-Lab --signal weak --runs 1 > $J/turn.last 2>&1; echo "$r $n load $(cut -d' ' -f1 /proc/loadavg) $(grep -E '^  weak' $J/turn.last)" ; done; done
echo DONE
