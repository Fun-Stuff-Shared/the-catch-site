#!/usr/bin/env zsh
# usage: preview.sh <worktree> <story-id>   serves a copy of the worktree's built site on the tailnet and prints the story's link
#        preview.sh stop <story-id>         stops that server and removes its copy
set -euo pipefail
previews=${CATCH_PREVIEWS:-/Volumes/4/tmp/preview}
tailscale=${CATCH_TAILSCALE:-/Applications/Tailscale.app/Contents/MacOS/Tailscale}
[[ $# == 2 && $2 =~ '^[a-z0-9-]+--[a-z0-9-]+$' ]] || { print "usage: preview.sh <worktree>|stop <story-id>" >&2; exit 2 }
story=$2 home=$previews/$2

stop() {
  [[ -f $home/server ]] || return 0
  local port pid
  read -r port pid < $home/server
  $tailscale serve --https=$port off >/dev/null 2>&1 || true
  if [[ $(ps -o command= -p $pid 2>/dev/null) == *"http.server $port "*"$home/"* ]]; then
    kill $pid
  fi
  rm -rf $home
}

if [[ $1 == stop ]]; then
  stop
  exit 0
fi
dist=${1:A}/dist page=events/${story%%--*}/${story#*--}
[[ -f $dist/$page/index.html ]] || { print "no built page at $dist/$page; build the story first" >&2; exit 1 }
stop
mkdir -p $home
cp -cR $dist $home/site 2>/dev/null || { rm -rf $home/site; cp -R $dist $home/site }
port=$(python3 -I -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
nohup python3 -m http.server $port --bind 127.0.0.1 -d $home/site >$home/log 2>&1 </dev/null &!
print "$port $!" > $home/server
$tailscale serve --bg --https=$port http://127.0.0.1:$port >/dev/null
host=$($tailscale status --json --peers=false | python3 -I -c 'import json, sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')
url=https://$host:$port/$page/
curl -fsS -o /dev/null --retry 10 --retry-delay 1 --retry-all-errors $url || { stop; print "the preview did not answer at $url" >&2; exit 1 }
print $url
