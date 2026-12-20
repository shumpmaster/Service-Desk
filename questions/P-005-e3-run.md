# Experiment E3 needs the desk's read key: will you run it on your computer?

Milestone: M7

## In plain words
- The idea: E3 checks one fact the page's reading plan relies on: that GitHub counts the desk's one GraphQL request (the branches list) against a separate allowance, not the hourly REST allowance the desk budgets (S-025 AC7).
- Established: E3 is registered with a fixed method: three rounds, each reading the allowance, sending the branches query once, reading the allowance again, then one REST read, minutes apart. It needs the desk's own read key. GitHub's GraphQL is refused from my sessions, so I cannot run it. The plan's Build phase needs every registered experiment to have a recorded result, and S-025's E3 test stays red until it does.
- Decoded: whatever E3 finds, the plan's criteria already count the branches pages in their figures, so no criterion is expected to change; it records which allowance pays for them.
- Left open: the result itself.
- Next: with A, you run one script (it sends only reads, never prints the key, about 5 minutes) and commit its output with the link I give; the Reviewer checks it against E3's threshold and I record the result. With B, I ask for the key to be stored as a secret here, which my sessions still could not use for GraphQL.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: E3 needs a credential only you hold (L-0070: spend, credentials and new services are yours).
OPTIONS:
  A. I run the script myself (revise) — Brings: E3's result with the real key, and the key never leaves your computer. Asks of you: about 10 minutes: set the key in a terminal, run the script, commit the output. Costs: none beyond your time.
  B. Defer E3 to the Build gate case (keep) — Brings: no task for you now. Asks of you: accept the gate case listing E3 as not run, with S-025's E3 test red. Costs: the gate may not pass Build-4 without it.
RECOMMENDATION: A. Ten minutes of yours closes a registered experiment the gate needs. Sure: high. Would change it: the key not being at hand.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: experiments/P-005-E3 and S-025's E3 test
DEFAULT: none   TIMEOUT: none

## Context
- E3's method needs the desk's read key and GraphQL, refused in the Definer's session (source: experiments/P-005-E3.md:3-15 on item/P-005)
- Build-4 needs each registered experiment's result recorded (source: docs/projects/P-005.md:100)
- The script below follows E3's method step by step (source: experiments/P-005-E3.md, "Method")

## The script (for option A)
Save as `P-005-E3-run.sh`, then run `DESK_KEY=<the read key> bash P-005-E3-run.sh > E3-result.txt`.

```bash
#!/usr/bin/env bash
# P-005-E3, run by the owner with the desk's read key (experiments/P-005-E3.md, Method steps 1 to 5).
# Usage:  DESK_KEY=<the desk's read key> bash P-005-E3-run.sh > E3-result.txt
# It reads only: GET /rate_limit, the desk's fixed branches query (src/lib/github.js:97) for
# shumpmaster/Service-Desk, first page, and GET /repos/shumpmaster/Service-Desk/commits/main.
# It never prints the key. Send nothing else with this key while it runs (about 5 minutes).
set -euo pipefail
: "${DESK_KEY:?set DESK_KEY to the read key of the desk}"
API=https://api.github.com
H=(-H "Authorization: Bearer ${DESK_KEY}" -H "Accept: application/vnd.github+json" -H "User-Agent: p005-e3")
counts() { curl -sS "${H[@]}" "$API/rate_limit" | tr -d ' \n' | grep -oE '"(core|graphql)":\{[^}]*\}' ; }
IFS= read -r -d '' BODY <<'JSON' || true
{"query":"query($owner: String!, $name: String!, $after: String) { repository(owner: $owner, name: $name) { refs(refPrefix: \"refs/heads/\", first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { name target { ... on Commit { oid message committedDate author { name date } parents(first: 2) { nodes { oid } } } } } } } }","variables":{"owner":"shumpmaster","name":"Service-Desk","after":null}}
JSON
for round in 1 2 3; do
  echo "== round $round at $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "-- step 1, /rate_limit before:"; counts
  echo "-- step 2, the branches query, its x-ratelimit headers:"
  curl -sS -o /dev/null -D - "${H[@]}" -X POST "$API/graphql" -d "$BODY" | grep -i '^x-ratelimit-\|^HTTP/'
  echo "-- step 3, /rate_limit after:"; counts
  echo "-- step 4, commits/main, its x-ratelimit headers:"
  curl -sS -o /dev/null -D - "${H[@]}" "$API/repos/shumpmaster/Service-Desk/commits/main" | grep -i '^x-ratelimit-\|^HTTP/'
  if [ "$round" -lt 3 ]; then sleep 120; fi
done
echo "== done"
```
