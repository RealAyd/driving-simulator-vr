# Counts how often each rule on trial really changes something: a drive where none does is the same without them.
import sys
top=sys.argv[1]
def put(path,old,new):
    s=open(f'{top}/{path}').read();assert s.count(old)==1,(path,old,s.count(old));open(f'{top}/{path}','w').write(s.replace(old,new))
add=lambda k:'{const g=globalThis as unknown as Record<string,number>;g.'+k+'=(g.'+k+'??0)+1;g.__slips=(g.__slips??0)+1}'
T='src/actors/traffic.ts'
put(T,'if(this.turnsApart(d,o,turnOn))return false;','if(this.turnsApart(d,o,turnOn)){if(r<reach&&r<mine-.5&&(o.car.speed>.3||d.waited<2||this.drivers.indexOf(o)<i||d.waited<8))'+add('__apart')+'return false}')
put('src/actors/narrowPlaces.ts','if(e.dir===dir&&id!==but&&e.still<still)return id;','if(e.dir===dir&&id!==but&&e.still<still){if(this.standing.has(id))'+add('__own')+'return id}')
put(T,'if(next)this.tangled(d,next,dt,ACROSS_BACK)}','if(next){'+add('__ring')+'this.tangled(d,next,dt,ACROSS_BACK)}}')
put(T,'if(options.some(o=>on(o)>.3))options=options.filter(o=>!(o.road.oneway&&o.at===undefined&&roadLength(o.road)<SHORT_PIECE&&on(o)<-.35));','if(options.some(o=>on(o)>.3)){const n=options.length;options=options.filter(o=>!(o.road.oneway&&o.at===undefined&&roadLength(o.road)<SHORT_PIECE&&on(o)<-.35));if(options.length<n)'+add('__short')+'}')
