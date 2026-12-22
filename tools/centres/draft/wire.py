#!/usr/bin/env python3
"""wire.py <slug> <Name> <CONST> <camel> <colour> <listed:0|1> <out.json> [label]
Adds the route to index.ts (import and list), the ahead-going keys to decision.test.ts, and, when listed, the button and the centre name."""
import sys,json,re
slug,name,const,camel,colour,listed,outf=sys.argv[1:8];label=sys.argv[8] if len(sys.argv)>8 else re.sub(r' \(.*\)','',name)
rid=f'{slug}-1'
p='src/decision/routes/index.ts';s=open(p).read()
imp=f"import {{{const}}} from './{camel}Route1';\n"
if imp not in s:
    i=s.index('\n',s.rindex("import {"))+1;s=s[:i]+imp+s[i:]
if f'  {const}]' not in s and f'  {const},' not in s:
    s=re.sub(r"(\n  [A-Z0-9_]+)\];\n/\*\* The decision mock test routes",lambda m:f"{m.group(1)},\n  {const}];\n/** The decision mock test routes",s,count=1)
open(p,'w').write(s)
keys=json.load(open(outf))['aheadKeys']
p='tests/unit/decision.test.ts';s=open(p).read()
add=''.join(f",'{rid}:{k}'" for k in keys if f"'{rid}:{k}'" not in s)
if add:
    a="'derby-alvaston-3:shardlow-crossing','derby-alvaston-3:raynesway-park-lights'"
    assert a in s;s=s.replace(a,a+add);open(p,'w').write(s)
if listed=='1':
    p='src/decision/routeCentres.ts';s=open(p).read()
    key=slug if re.fullmatch(r'[a-z]+',slug) else f"'{slug}'"
    if f"{key}:'" not in s:
        s=re.sub(r"'\n\};",lambda m:f"',{key}:'{name}'\n}};",s,count=1);open(p,'w').write(s)
    p='sim/index.html';s=open(p).read()
    if f'data-decision-route="{rid}"' not in s:
        m=re.search(r'\n( *<button class="choice" type="button" data-decision-route="warwick-wedgenock-house-1"[^\n]*)\n',s)
        b=m.group(1).replace('warwick-wedgenock-house-1',rid).replace('--c:#c084fc',f'--c:{colour}').replace('<b>Warwick route 1</b>',f'<b>{label} route 1</b>')
        s=s[:m.end()]+b+'\n'+s[m.end():];open(p,'w').write(s)
print('wired',rid,'listed' if listed=='1' else 'unlisted','ahead',keys)
