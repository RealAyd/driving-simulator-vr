# The same point on the way, found by halving (the repair's own change): only quicker, the drives come out the same.
import sys
F=sys.argv[1]+'/src/vehicle/steeringAssist.ts';s=open(F).read()
o="    let i=0;\n    while(i<this.path.length-2&&this.lengths[i+1]!<Math.min(target,total))i++;\n"
n="    const to=Math.min(target,total);let i=0,hi=this.path.length-2;\n    while(i<hi){const mid=(i+hi)>>1;if(this.lengths[mid+1]!<to)i=mid+1;else hi=mid}\n"
if s.count(o)==1:open(F,'w').write(s.replace(o,n));print('made quicker:',F)
else:print('already quick:',F)
