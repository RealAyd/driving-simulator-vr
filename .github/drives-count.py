# Counts how often the two rules on trial are asked: a drive where neither is, is the same without them.
import sys
top=sys.argv[1]
def put(path,old,new):
    s=open(f'{top}/{path}').read();assert s.count(old)==1,(path,old,s.count(old));open(f'{top}/{path}','w').write(s.replace(old,new))
add=lambda k:'{const g=globalThis as unknown as Record<string,number>;g.'+k+'=(g.'+k+'??0)+1;g.__slips=(g.__slips??0)+1}'
put('src/actors/traffic.ts','if(this.turnsApart(d,o,turnOn))return false;','if(this.turnsApart(d,o,turnOn)){'+add('__apart')+'return false}')
put('src/actors/narrowPlaces.ts','if(e.dir===dir&&id!==but&&e.still<still)return id;','if(e.dir===dir&&id!==but&&e.still<still){if(this.standing.has(id))'+add('__own')+'return id}')
