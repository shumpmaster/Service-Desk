#!/bin/bash
# rounds.sh [first] [last]: RULE.md's rounds. Each line is one opening. TREES by round, the order turned each round.
HERE=$(dirname "$(readlink -f "$0")"); ML=Model-Lab; PO=Personal-Org-Operating-Model; export PROBE_OUT=/dev/shm/b50/out/rounds
W=("old $ML 1 0" "new $PO 0 0" "tab $ML 0 0" "new $ML 1 0" "ta $PO 0 0" "new $ML 0 1" "tb $ML 0 0" "old $PO 1 0" "tab $PO 0 1" "new $ML 0 0" "tab $PO 0 0" "new Service-Desk 1 0" "ta $ML 0 0" "new $PO 1 0" "tab $ML 0 1" "tb $PO 0 0" "new $PO 0 1")
N=${#W[@]}; for r in $(seq ${1:-1} ${2:-5}); do echo "round $r $(date -u +%FT%TZ)"; for i in $(seq 0 $((N - 1))); do $HERE/open.sh ${W[$(((i + (r - 1) * 5) % N))]}; done; done; echo ROUNDSDONE
