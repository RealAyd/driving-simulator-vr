#!/bin/bash
# Runs the drive checks one route at a time; skips routes already logged. Resume-safe.
cd /home/user/driving-simulator-vr
mkdir -p review/drives
for r in $(cat review/routes-order.txt); do
  [ -f review/drives/$r.done ] && continue
  ROUTES=$r npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000 > review/drives/$r.log 2>&1
  echo "exit=$?" >> review/drives/$r.log; touch review/drives/$r.done
done
