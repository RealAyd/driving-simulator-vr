#!/bin/bash
# review/queue.sh [list] [n]: drive checks for every route in the list (default review/queue.txt) not yet passed (log
# ends EXIT 0), n at a time (default 2), detached. Safe to start again after a restart: finished routes are skipped, a
# route cut short is run again.
cd /home/user/driving-simulator-vr; mkdir -p review/logs
list=${1:-review/queue.txt}; n=${2:-2}
one(){ id=$1; log=review/logs/$id.log; grep -q "^EXIT 0" $log 2>/dev/null && return; ROUTES=$id npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 > $log 2>&1; echo EXIT $? >> $log; }
export -f one
setsid nohup bash -c "cat $list | xargs -P $n -I{} bash -c 'one {}'" > review/logs/queue.$(basename $list .txt).out 2>&1 &
