"""For the bench only: python3 hook.py <src/actors/traffic.ts> <the bench's test>: counts the left turns of buses and lorries (off a road with no line at its end), how near the
learner's car came to each, and for how many steps the plain junction rule holds one in its turn for the learner's car alone."""
import sys
def put(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
a="        const right=!mouth&&this.turnsRight(d);\n"
put(sys.argv[1],[(a,"""        {const G=(globalThis as any).__swings as Map<string,{near:number;half:number;at:string}>|undefined;
          if(G&&isLong(car.kind)&&!mouth&&!onward&&!node?.junction&&turnOn<-SIGNAL_TURN){
            const k=`${car.id}|${d.leg.road.id}|${d.leg.dir}`,e=G.get(k)??{near:Infinity,half:0,at:`${point.x.toFixed(0)},${point.z.toFixed(0)}`};
            e.near=Math.min(e.near,Math.round(Math.hypot(learner.pose.position.x-pos.x,learner.pose.position.z-pos.z)));
            if(busy&&remaining<7&&!d.waved&&this.toTurn(d,remaining)<=0&&!holder&&!othersComing(point,reach))e.half++;
            G.set(k,e);
          }}
"""+a)])
put(sys.argv[2],[("      const began=Date.now(),r=await drive(","      const swings=(globalThis as any).__swings=new Map<string,object>();\n      const began=Date.now(),r=await drive("),("gapWho:r.closestTrafficWho,","gapWho:r.closestTrafficWho,swings:[...swings].map(([k,v])=>({k,...v})),")])
