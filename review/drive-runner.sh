#!/bin/bash
# Runs the 6 drive checks per listed route, one at a time, in review order. Resumable: skips routes with a .result file.
cd /home/user/driving-simulator-vr
for r in $(cat review/order-routes.txt); do
  [ -f review/drive/$r.result ] && continue
  echo "$(date -u +%FT%TZ) start $r" >> review/drive/runner.log
  ROUTES=$r timeout 3000 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 > review/drive/$r.log 2>&1
  code=$?
  summ=$(grep -E "Tests +[0-9]" review/drive/$r.log | tail -1 | sed 's/\x1b\[[0-9;]*m//g')
  echo "exit=$code $summ" > review/drive/$r.result
  echo "$(date -u +%FT%TZ) done $r exit=$code $summ" >> review/drive/runner.log
done
echo "$(date -u +%FT%TZ) ALL DONE" >> review/drive/runner.log
