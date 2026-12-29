#!/bin/bash
# open.sh <copy> <project> <1|0: record the browser's work> [1|0: the lighter opener] [1|0: what of app.js ran] : one opening on the weak signal, by S-037's locked tool of that copy.
J=/dev/shm/b50; S=/tmp/claude-0/s/833008158648/scratchpad; HERE=$(dirname "$(readlink -f "$0")")
export S018_CLONES=$S/frozen S037_SMALL=$S/b52/small TMPDIR=$J/tmp NODE_OPTIONS=--max-old-space-size=3000 PROBE_OUT=${PROBE_OUT:-$J/out/rec} PROBE_NAME=$1-$2 PROBE_TRACE=${3:-0} PROBE_LIGHT=${4:-0} PROBE_COVER=${5:-0}; mkdir -p $J/tmp $J/out; cd $J/$1 || exit 1
timeout 300 node --import $HERE/probe.mjs tests/acceptance/S-037/s037-measure.mjs --project $2 --signal weak --runs 1 > $J/out/last.$1-$2 2>&1
echo "$(date -u +%T) $1 $2 recorded=${3:-0} light=${4:-0} load $(cut -d' ' -f1 /proc/loadavg)$(grep -E '^  weak' $J/out/last.$1-$2 || echo ' BROKE')"
