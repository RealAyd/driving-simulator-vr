S=/tmp/claude-0/s/176942545815/scratchpad; o=$S/g3/$1/$2-$3; [ -s $o.json ] && exit 0
cd /home/user/g-$1; ID=$2 SEED=$3 OUT=$o.json npx vitest run tests/unit/decisionDriveQ.test.ts --testTimeout=3600000 > $o.log 2>&1 || echo "FAILED TO RUN $1 $2 $3"
