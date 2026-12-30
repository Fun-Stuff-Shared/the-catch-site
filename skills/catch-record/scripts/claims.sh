#!/usr/bin/env zsh
# usage: claims.sh <subject>--<slug> <round>
# GPT-6 Sol checks every claim in the ledger that has not held as it reads now, and its answer lists each
# as HELD or NOT HELD; the held ones are recorded, whatever the verdict. A claim that has failed two
# rounds is sent again only when its words change; otherwise the lead rules on it (claims.py rule). Effort is high for a claim's first check and medium when every claim sent is a recheck.
set -euo pipefail
story=$1 round=$2
here=${0:A:h}
report=checks/records/$story-claims-r$round.md
python3 -I $here/claims.py arith $story || print -u2 "arith pre-check failed: command exited with status $?"
work=$(mktemp -d /Volumes/4/tmp/catch-claims.XXXXXX)
packed=$(python3 -I $here/claims.py pack $story $work/claims.md $work/records.md)
n=$(sed -E 's/^[^:]*: ([0-9]+) claims.*/\1/' <<< $packed) effort=${packed##* }
(( n > 0 )) || { print "claims r$round: nothing to send; every claim holds as it reads now or waits as listed above"; exit 0 }
DATE=$(date +%F) python3 -c '
import os, sys
print(open(sys.argv[1]).read().replace("{DATE}", os.environ["DATE"]))' $here/../assets/claims-prompt.txt > $work/prompt.txt
for attempt in 1 2 3; do
  zsh $here/ask.sh $work/prompt.txt $work/answer.md --effort $effort --inline $work/claims.md -f $work/records.md || { print "claims r$round: the ask failed; see above" >&2; exit 1 }
  code=0; python3 -I $here/claims.py hold $story $work/claims.md $work/answer.md || code=$?
  if (( code == 0 )); then
    cp $work/answer.md $report
    print "claims r$round -> $report: $n claims sent at $effort effort; $(grep -v '^[[:space:]]*$' $report | tail -1)"
    exit 0
  fi
  (( code == 2 )) || exit $code
  print "claims r$round attempt $attempt did not account for every claim: $(tail -3 $work/answer.md | tr '\n' ' ')" >&2
done
print "claims r$round failed three times; answers in $work" >&2
exit 1
