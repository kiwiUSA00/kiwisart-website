#!/bin/sh
# Every check for the seven trivia games' content. Run after adding or changing any trivia content.
#   sh scripts/qa/trivia_all.sh
cd "$(dirname "$0")/../.." || exit 1
echo "== 1. every level builds for every day to the end of 2030 ==";   node scripts/qa/trivia_supply_2027.js 28 1485 | grep "DAYS THAT FAILED\|\*\*\*"
echo "== 2. odd dates and thousands of random Practice rounds ==";     node scripts/qa/trivia_fuzz.js 3000
echo "== 3. capitals, city locations and populations against map data =="; python3 scripts/qa/trivia_fact_crosscheck.py | head -3
echo "== 4. the pages carry the current rules ==";                     for g in outlier globe ballpark timeline higher connect whoami; do python3 - "$g" <<'P'
import sys;g=sys.argv[1];r=open('scripts/sports3d/%s/rules.js'%g,encoding='utf-8').read().strip();print('  ',g,'OK' if r in open('%s/index.html'%g,encoding='utf-8').read() else 'PAGE IS OUT OF DATE: run python3 scripts/sports3d/swap_rules.py '+g)
P
done
echo "== 4b. Higher or Lower: no pair back inside two weeks, four years ahead =="; node scripts/qa/higher_pairs.js | grep "comes back\|PROBLEMS"
echo "== 5. in a browser: every level on three future dates (about 9 minutes) =="; echo "   python3 scripts/qa/trivia_future_days.py"
