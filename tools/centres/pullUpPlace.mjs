// Where a pull-up leaves the car, measured from the scene's roads: read by check_route.mjs, pull_up_places.mjs and the
// unit test. (The Highway Code, rule 243: not within 10 metres of a junction, nor at a bus stop.)

/** The least room between the car's front or back and the mouth of a junction, on either side of the road (metres). */
export const JUNCTION_CLEAR=10;
/** The most room between the car's near side and the kerb (metres). */
export const KERB_MOST=.35;
/** The least room between the car's front or back and a bus stop on its own side (metres). */
export const BUS_STOP_CLEAR=10;
/** Nobody is asked to pull up on a road this fast or faster (mph). */
export const TOO_FAST=50;
/** The least room left beside the car standing at the kerb, for others to pass (metres). */
export const ROOM_LEFT=2.2;
const CAR={halfLength:2.15,halfWidth:.9};

const halfWidth=r=>r.lanes.count*r.lanes.width/2;
/** The nearest point of a road's centreline to p: how far, and the road's direction there. */
function nearest(road,p){
  let best=null;const c=road.centreline;
  for(let i=1;i<c.length;i++){
    const a=c[i-1],b=c[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-9,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l)));
    const at={x:a.x+dx*t,z:a.z+dz*t},d=Math.hypot(at.x-p.x,at.z-p.z);
    if(!best||d<best.d)best={d,at,dir:{x:dx/l,z:dz/l}};
  }
  return best;
}

/** The point of the car's way nearest its stop, going the way it came: where the car's middle really is (a route's
 * shifts can take it nearer the kerb than the stop as written). */
function onWay(path,stop,from){
  let best=stop,bd=5;
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z;
    if(dx*(stop.x-from.x)+dz*(stop.z-from.z)<=0)continue;
    const t=Math.max(0,Math.min(1,((stop.x-a.x)*dx+(stop.z-a.z)*dz)/(dx*dx+dz*dz||1e-9))),q={x:a.x+dx*t,z:a.z+dz*t},d=Math.hypot(q.x-stop.x,q.z-stop.z);
    if(d<bd){bd=d;best=q}
  }
  return best;
}

/**
 * The place a pull-up stops at: null when the challenge is not one. `path`: the car's planned way (decisionPath).
 * @returns {{kerb:number,mph:number|null,room:number,road:string,beside:string|null,junctions:{road:string,side:string,gap:number}[],busStops:{gap:number}[]}|null}
 *   kerb: the car's near side to the kerb; gap: from the car's nearer end to the mouth (0: alongside it);
 *   mph: the road's limit, null where the map has none; room: from the car's far side to the other kerb.
 */
export function pullUpPlace(place,c,path){
  const written=c.place.stopped?.pause.at??null;
  if(!written||!/pull(ing)? up/i.test(c.title))return null;
  const first=c.stages.find(s=>s.id!=='stopped'),from=c.place[first?.id]?.pause.at??c.instructAt,stop=path?onWay(path,written,from):written;
  const near=place.roads.map(r=>({r,n:nearest(r,stop)})).sort((a,b)=>a.n.d-b.n.d)[0],host=near.r;
  // The car's way there: the road's direction, the way the car came along it.
  const sign=near.n.dir.x*(stop.x-from.x)+near.n.dir.z*(stop.z-from.z)>=0?1:-1,f={x:near.n.dir.x*sign,z:near.n.dir.z*sign};
  const place2=p=>({along:(p.x-stop.x)*f.x+(p.z-stop.z)*f.z,left:(p.x-stop.x)*f.z-(p.z-stop.z)*f.x});
  const kerb=halfWidth(host)+place2(near.n.at).left-CAR.halfWidth;
  // The roads that meet this one at an angle: at one of their ends, or crossing it.
  const junctions=[];
  for(const r of place.roads){
    if(r===host||(r.level??0)!==(host.level??0))continue;
    const cl=r.centreline;
    cl.forEach((p,i)=>{
      // (Near along the road, and beside it: not a junction of the same street round the corner, 150 m off to one side.)
      const q=place2(p);if(Math.abs(q.along)>45||Math.abs(q.left)>45)return;
      // (On the road the car is on, or the piece of it that carries on from it.)
      const on=place.roads.some(o=>o!==r&&(o===host||(o.name&&o.name===host.name))&&nearest(o,p).d<3);
      if(!on)return;
      for(const n of [cl[i-1],cl[i+1]]){
        if(!n)continue;
        const l=Math.hypot(n.x-p.x,n.z-p.z);if(l<.05)continue;
        const ax=((n.x-p.x)*f.x+(n.z-p.z)*f.z)/l,side=((n.x-p.x)*f.z-(n.z-p.z)*f.x)/l;
        // (Within 35 degrees of straight on or back: the same road carrying on, not a mouth.)
        if(Math.abs(ax)>Math.cos(35*Math.PI/180))continue;
        const half=halfWidth(r)/Math.abs(side);
        junctions.push({road:r.name??r.id,side:side>0?'left':'right',gap:Math.max(0,Math.abs(q.along)-half-CAR.halfLength)});
      }
    });
  }
  // Another road going the same way beside the car, on its left: a slip road leaving or joining, and no kerb to stop at.
  const beside=place.roads.filter(r=>r!==host&&(r.level??0)===(host.level??0)).map(r=>({r,n:nearest(r,stop)})).find(({r,n})=>{
    const q=place2(n.at);
    return Math.abs(q.along)<1&&Math.abs(n.dir.x*f.x+n.dir.z*f.z)>.8&&q.left-halfWidth(r)<CAR.halfWidth+1&&q.left+halfWidth(r)>CAR.halfWidth+1&&q.left+halfWidth(r)>place2(near.n.at).left+halfWidth(host)+.5;
  });
  const best=new Map();
  for(const j of junctions.sort((a,b)=>a.gap-b.gap)){const k=`${j.road}|${j.side}`;if(!best.has(k))best.set(k,j)}
  const busStops=place.furniture.filter(x=>x.kind==='bus-stop').map(x=>place2(x.position))
    .filter(q=>q.left>0&&q.left<halfWidth(host)*2+4).map(q=>({gap:Math.max(0,Math.abs(q.along)-CAR.halfLength)})).filter(b=>b.gap<30).sort((a,b)=>a.gap-b.gap);
  return {kerb,mph:host.speedLimitMph??null,room:halfWidth(host)*2-kerb-CAR.halfWidth*2,road:host.name??host.id,beside:beside?beside.r.name??beside.r.id:null,junctions:[...best.values()],busStops};
}

/** What is wrong with where a pull-up stops, in words (none: it is a good place). */
export function pullUpProblems(place,c,path){
  const at=pullUpPlace(place,c,path);if(!at)return [];
  const out=[];
  for(const j of at.junctions)if(j.gap<JUNCTION_CLEAR)out.push(j.gap===0?`${c.id}: stops across the mouth of ${j.road} (on the ${j.side})`
    :`${c.id}: stops ${j.gap.toFixed(1)} m from the mouth of ${j.road} on the ${j.side} (at least ${JUNCTION_CLEAR} m)`);
  if(at.busStops[0]&&at.busStops[0].gap<BUS_STOP_CLEAR)out.push(`${c.id}: stops ${at.busStops[0].gap.toFixed(1)} m from a bus stop (at least ${BUS_STOP_CLEAR} m)`);
  if(at.beside)out.push(`${c.id}: stops where another road runs beside it on the left, ${at.beside}: no kerb there`);
  if(at.kerb>KERB_MOST)out.push(`${c.id}: stops ${at.kerb.toFixed(2)} m from the kerb (at most ${KERB_MOST} m)`);
  if(at.mph>=TOO_FAST)out.push(`${c.id}: stops on a ${at.mph} mph road, ${at.road} (under ${TOO_FAST} mph)`);
  if(at.room<ROOM_LEFT)out.push(`${c.id}: leaves others ${at.room.toFixed(1)} m to pass on ${at.road} (at least ${ROOM_LEFT} m)`);
  return out;
}
