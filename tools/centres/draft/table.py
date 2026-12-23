#!/usr/bin/env python3
"""table.py <spec.out.json> : the ROUTES.md challenge table, and each challenge's place."""
import sys,json
o=json.load(open(sys.argv[1]))
print('| # | Challenge | Road users | Right answer |\n|---|---|---|---|')
for i,r in enumerate(o['rows']):print(f'| {i+1} | {r[0]} | {r[1]} | {r[2]} |')
print()
print('Start',o['start'],'; end',o['end'],'; length',round(o['length']))
for i,c in enumerate(o['latlon']):print(i+1,c['id'],c['kind'],c['ll'])
