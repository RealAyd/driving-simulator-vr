#!/usr/bin/env python3
"""wire.py <slug> <Name> <CONST> <camel> <listed:0|1> <out.json> [label]
Adds the route to index.ts (import and list), the ahead-going keys to decision.test.ts and the centre name; when listed, the button. Run again
after a change: the route's ahead keys are set afresh."""
import sys,json,re
slug,name,const,camel,listed,outf=sys.argv[1:7];label=sys.argv[7] if len(sys.argv)>7 else name
rid=f'{slug}-1'
p='src/decision/routes/index.ts';s=open(p).read()
if f"from './{camel}Route1'" not in s:
    i=s.index('\n',s.rindex("\nimport ")+1)+1;s=s[:i]+f"import {{{const}}} from './{camel}Route1';\n"+s[i:]
    a='GUILDFORD_ROUTE_1,GOODMAYES_ROUTE_1,';assert s.count(a)==1;s=s.replace(a,a+'\n  '+const+',')
    open(p,'w').write(s)
keys=json.load(open(outf))['aheadKeys']
p='tests/unit/decision.test.ts';s=open(p).read()
s=re.sub(rf"'{re.escape(rid)}:[^']+',?",'',s);a="'guildford-1:woking-roundabout',";assert a in s
s=s.replace(a,a+''.join(f"'{rid}:{k}'," for k in keys));open(p,'w').write(s)
p='src/decision/routeCentres.ts';s=open(p).read()
if not re.search(rf"'?\b{re.escape(slug)}'?:['\"]",s):
    s=re.sub(r"('pinner-london':'[^']+')",lambda q:q.group(1)+f",\n  '{slug}':'{name}'",s,count=1);open(p,'w').write(s)
if listed=='1':
    p='sim/index.html';s=open(p).read()
    if f'data-decision-route="{rid}"' not in s:
        L=s.split('\n');mod=[x for x in L if 'data-decision-route="swindon-1"' in x][0];last=[i for i,x in enumerate(L) if 'data-decision-route=' in x][-1]
        L.insert(last+1,mod.replace('swindon-1',rid).replace('Swindon',label));open(p,'w').write('\n'.join(L))
print('wired',rid,'listed' if listed=='1' else 'unlisted','ahead',keys)
