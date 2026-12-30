#!/usr/bin/env zsh
# usage: preview.sh <worktree> <story-id>   serves a copy of the worktree's built site on the tailnet and prints the story's link
#        preview.sh stop <story-id>         stops that server and removes its copy
set -euo pipefail
previews=${CATCH_PREVIEWS:-/Volumes/4/tmp/preview}
tailscale=${CATCH_TAILSCALE:-/Applications/Tailscale.app/Contents/MacOS/Tailscale}
[[ $# == 2 && $2 =~ '^[a-z0-9-]+--[a-z0-9-]+$' ]] || { print "usage: preview.sh <worktree>|stop <story-id>" >&2; exit 2 }
story=$2 home=$previews/$2

ports_and_targets() {
  $tailscale serve status --json | python3 -I -c '
import json, sys
config = json.load(sys.stdin) or {}
for part in [config, *(config.get("Foreground") or {}).values()]:
    for port in part.get("TCP") or {}:
        handlers = [(path, h.get("Proxy")) for host, web in (part.get("Web") or {}).items() if host.endswith(":" + port)
                    for path, h in (web.get("Handlers") or {}).items()]
        print(port, handlers[0][1] if len(handlers) == 1 and handlers[0][0] == "/" else None)'
}

stop() {
  [[ -f $home/server ]] || return 0
  local port pid addresses lines
  read -r port pid < $home/server
  local ours=0
  [[ $(ps -o command= -p $pid 2>/dev/null) != *"http.server "*"$home/"* ]] || ours=1
  addresses=$(ports_and_targets)
  lines=(${(f)addresses})
  if (( ${lines[(Ie)$port http://127.0.0.1:$port]} )) && { (( ours )) || ! nc -z 127.0.0.1 $port 2>/dev/null }; then
    $tailscale serve --https=$port off >/dev/null
  fi
  (( ! ours )) || kill $pid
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
addresses=$(ports_and_targets)
port=$(python3 -I -c '
import socket, sys
taken = {line.split()[0] for line in sys.argv[1].splitlines()}
held = []
while True:
    held.append(socket.socket())
    held[-1].bind(("127.0.0.1", 0))
    port = str(held[-1].getsockname()[1])
    if port not in taken:
        sys.exit(print(port))' "$addresses")
nohup python3 -u -m http.server $port --bind 127.0.0.1 -d $home/site >$home/log 2>&1 </dev/null &!
pid=$!
for _ in {1..100}; do
  ! grep -q '^Serving HTTP on ' $home/log || break
  sleep 0.1
done
grep -q '^Serving HTTP on ' $home/log || { kill $pid 2>/dev/null || true; print "the preview server did not start: $(<$home/log)" >&2; rm -rf $home; exit 1 }
print "$port $pid" > $home/server
$tailscale serve --bg --https=$port http://127.0.0.1:$port >/dev/null
host=$($tailscale status --json --peers=false | python3 -I -c 'import json, sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')
url=https://$host:$port/$page/
curl -fsS -o /dev/null --retry 10 --retry-delay 1 --retry-all-errors $url || { stop; print "the preview did not answer at $url" >&2; exit 1 }
print $url
