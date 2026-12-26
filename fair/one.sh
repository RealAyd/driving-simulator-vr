# one.sh "<N|new|old>|<set>|<drives>|<live side known>": N: the set on the new version, and where any drive has something wrong and the
# live side is not known, the same on what is live; new, old: that side only
IFS='|' read -r m s d k <<< "$1"
run(){ cd "$GITHUB_WORKSPACE/$1"; SET=$s DRIVES="$d" npx vitest run tests/unit/zz-fair.test.ts --testTimeout=3600000 --disable-console-intercept --reporter=verbose 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E '^FAIR|Error' | sed "s/^FAIR /FAIR $1 /"; }
sleep $((RANDOM%8)); if [ "$m" != N ]; then run $m; exit; fi
o=$(run new); echo "$o"
if [ "$k" = 0 ] && echo "$o" | node "$GITHUB_WORKSPACE/how/fair/wrong.cjs"; then run old; fi
