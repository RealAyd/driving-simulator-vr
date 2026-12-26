# pair.sh "<new|old>|<set>|<drives>": these drives of the set on that version, one line each
IFS='|' read -r v s d <<< "$1"; cd "$GITHUB_WORKSPACE/$v"; sleep $((RANDOM%6))
SET=$s DRIVES="$d" npx vitest run tests/unit/zz-fair.test.ts --testTimeout=3600000 --disable-console-intercept --reporter=verbose 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^FAIR|Error' | sed "s/^FAIR /FAIR $v /"
