#!/usr/bin/env python3
"""mkspec.py <plan.json> <slug> <Name> <short.json> <out spec.json>: the full spec for gen.mjs from the plan and a short one: {title, doc, challenges, shifts?, start?, through?}."""
import sys,json,re
p,slug,name,sh,out=sys.argv[1:6];p=json.load(open(p));s=json.load(open(sh));w=slug.split('-');camel=w[0]+''.join(x.capitalize() for x in w[1:])
o=dict(slug=slug,camel=camel,n=1,id=slug+'-1',CONST=slug.upper().replace('-','_')+'_ROUTE_1',name=name,scene=p['scene'],title=s['title'],doc=s['doc'],start=s.get('start',p['start']),through=s.get('through',p['through']),challenges=s['challenges'],shifts=s.get('shifts',p.get('shifts',[])),traced=p['traced'])
json.dump(o,open(out,'w'),indent=1)
