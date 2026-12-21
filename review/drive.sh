#!/bin/bash
# review/drive.sh <routeId>: the 6 drive checks for one route, detached; log in review/logs/<id>.log
cd /home/user/driving-simulator-vr; mkdir -p review/logs
setsid nohup bash -c "ROUTES=$1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 > review/logs/$1.log 2>&1; echo EXIT \$? >> review/logs/$1.log" >/dev/null 2>&1 &
