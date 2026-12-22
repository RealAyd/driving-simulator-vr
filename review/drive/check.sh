#!/bin/bash
# Restarts the 3 workers if none is running (and work remains); prints the finished routes and what is in progress.
cd "$(dirname "$0")/../.."
left=0; for r in $(cat review/routes.txt); do [ -f review/drive/$r.done ] || left=$((left+1)); done
if [ $left -gt 0 ] && ! pgrep -f 'review/drive/(worker|run).sh' >/dev/null; then
  rmdir review/drive/*.lock 2>/dev/null
  for k in 1 2 3; do (setsid nohup review/drive/worker.sh >> review/drive/runner.log 2>&1 < /dev/null &); sleep 1; done
  echo "RESTARTED 3 workers (uptime: $(uptime -p))"
fi
for f in review/drive/*.done; do b=$(basename $f .done); grep -q skipped $f || echo "$b: $(tr '\n' ' ' < $f)"; done
pgrep -f review/drive/rerun.sh >/dev/null || (setsid nohup review/drive/rerun.sh >> review/drive/runner.log 2>&1 < /dev/null &)
for f in review/drive/*.rerun.res; do [ -f "$f" ] && echo "rerun $(basename $f .rerun.res): $(cat $f | cut -c1-160)"; done
echo "left: $left; in progress: $(ls -d review/drive/*.lock 2>/dev/null | xargs -r -n1 basename | tr '\n' ' ')"
