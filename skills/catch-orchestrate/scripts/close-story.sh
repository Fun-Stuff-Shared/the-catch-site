#!/usr/bin/env zsh
# usage: close-story.sh <worktree path> [<story-id>]... [--social "<headline for marketing>"] [--corrected "<line changed since it was first published>"]...
set -euo pipefail
here=${0:A:h}
site=/Volumes/4/GitHub/the-catch-site
base=${CATCH_BASE:-main}
wt=${1:A}
shift
stories=() social="" corrected=()
while (( $# )); do
  case $1 in
    --social) social=$2; shift 2 ;;
    --corrected) corrected+=$2; shift 2 ;;
    *) stories+=$1; shift ;;
  esac
done
worktrees=(${(f)"$(command git -C $site worktree list --porcelain | sed -n 's/^worktree //p')"})
[[ $wt != ${site:A} ]] && (( ${worktrees[(Ie)$wt]} )) || { print "no worktree of $site at $wt" >&2; exit 2 }
branch=$(command git -C $wt branch --show-current) head=$(command git -C $wt rev-parse --short HEAD)
[[ -n $(command git -C $site for-each-ref --contains $head --count=1) ]] || { print "$wt has commits on no branch ($head); put them on one first" >&2; exit 1 }
started=$(command git -C $wt reflog show --format=%H ${branch:-HEAD} -- | tail -1)
for s in $stories; do
  m=checks/manifests/$s.json
  command git -C $site cat-file -e ${base}:$m 2>/dev/null || { print "$m is not on $base; publish it first" >&2; exit 1 }
  page=src/pages/events/${s%%--*}/${s#*--}.astro
  own=($m $page checks/claims/$s.json ${(f)"$(command git -C $wt show HEAD:$page 2>/dev/null | command rg -o 'data/[a-z0-9-]+\.mjs' | sed 's|^|src/|' || true)"})
  [[ -n $started && -n $(command git -C $wt log -1 --first-parent --no-merges --format=%H $started..HEAD -- $own) ]] || { print "$s was not written in $wt: ${branch:-its detached HEAD} has no commit to its files" >&2; exit 1 }
done
sessions=$(agenthail list --all --json | python3 -I -c '
import json, sys
wt = sys.argv[1]
here = [s for s in json.load(sys.stdin)["sessions"] if (s.get("listed") or s.get("status") == "busy") and s.get("cwd") and (s["cwd"] == wt or s["cwd"].startswith(wt + "/"))]
busy = [s.get("alias") or s["id"] for s in here if s.get("status") == "busy"]
if busy:
    sys.exit("still working in " + wt + ": " + ", ".join(busy))
print("\n".join(s["id"] for s in here))' $wt)
for id in ${(f)sessions}; do agenthail thread archive $id >/dev/null; done
for s in $stories; do zsh $here/preview.sh stop $s; done
holding() { lsof -a -d cwd -Fpn 2>/dev/null | awk -v w="$wt" '/^p/{p=substr($0,2)} /^n/{d=substr($0,2); if (d==w || index(d, w "/")==1) print p}' }
users=$(holding)
for _ in {1..10}; do [[ -n $users && -n $sessions ]] || break; sleep 1; users=$(holding); done
[[ -z $users ]] || { print "processes still working in $wt:" >&2; ps -o pid,command -p ${(j:,:)${(f)users}} >&2; exit 1 }
for s in $stories; do (cd $wt && python3 -I scripts/send-story-to-v2.py $s); done
left=$site/.worktrees/.closed/${wt:t}-$(date +%Y%m%d-%H%M%S)
mkdir -p $left
python3 -I - $wt $left <<'EOF'
import shutil, subprocess, sys
from pathlib import Path
wt, left = Path(sys.argv[1]), Path(sys.argv[2])
def git(*args):
    return subprocess.run(["git", "-C", str(wt), *args], check=True, capture_output=True).stdout
new = [path for path in git("ls-files", "--others", "--exclude-standard", "-z").decode().split("\0") if path]
for path in new:
    src, dest = wt / path, left / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    if src.is_dir() and not src.is_symlink():
        shutil.copytree(src, dest, symlinks=True)
    else:
        shutil.copy2(src, dest, follow_symlinks=False)
for name, against in (("uncommitted.diff", "HEAD"), ("staged.diff", "--cached")):
    (left / name).write_bytes(git("diff", "--binary", "--no-ext-diff", "--no-textconv", against))
print(f"copied {len(new)} new files and the diff of every changed one to {left}")
EOF
command git -C $site worktree remove --force $wt
print "closed $wt (branch ${branch:-detached} at $head kept)"
for s in $stories; do
  title=$(command git -C $site show ${base}:checks/manifests/$s.json | python3 -I -c 'import json, sys; print(json.load(sys.stdin)["story_title"])')
  note="Published: $title
https://thecatchengine.com/events/${s%%--*}/${s#*--}/"
  [[ -z $social ]] || note+=$'\n'"Social headline: $social"
  (( ! ${#corrected} )) || note+=$'\n'"Lines corrected since it was first published:"$'\n'"${(F)corrected/#/- }"
  agenthail send @the-catch-marketing-lead "$note" >/dev/null
done
(( ! ${#stories} )) || print "told marketing about ${stories}"
