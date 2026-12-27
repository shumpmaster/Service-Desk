#!/bin/bash
# lane.sh <lane>: one lane of the full run. Fresh points and made-up cases first. Every lane ends at the first wrong step (out/v6/STOP).
cd scratch/s37p; O=out/v6; mkdir -p $O
parts() { # <script> <name> <args…>: parts of about a minute until done
  local s=$1 n=$2 k=$3; shift 3
  while [ ! -e $O/STOP ]; do nice -n 10 node $s $k $O/$n.jsonl "$@" >> $O/$n.log 2>&1; r=$?; [ $r = 3 ] && return 1; [ $r != 0 ] && { echo "{\"error\":\"$n\"}" >> $O/STOP; return 1; }; [ "$(tail -n1 $O/$n.log)" = done ] && return 0; done; return 1; }
run() { parts run.mjs "$1" "$2" "$3" 0/1 $4; }
cases() { parts runcases.mjs "$1" "$2" "$3" "$4"; }
case $1 in
1) run sd-fresh sd fresh && cases cases-po po 14 8,24,40,55,71 && run sd-even sd even && run ml-3d ml even 3;;
2) cases cases-sd-a sd 14 237,431,625,818,1012 && run ml-even ml even && run po-even po even && run po-3d po even 3;;
3) cases cases-sd-b sd 14 334,528,721,915,1109 && cases cases-ml ml 3 70,85,100,114,129 && run sd-recent sd recent;;
esac
echo "lane $1 ended $(date -u) $([ -e $O/STOP ] && echo STOPPED || echo whole)" >> $O/lanes
