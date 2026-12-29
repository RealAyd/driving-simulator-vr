// Turns the map says are banned (tools/centres/banned_turns.json), and where a way makes one. For the tool (banned_turns.mjs) and its unit test.
import {pointAtAlong} from '../../src/world/roadGeometry.ts';
import {wayKeyOf} from '../../src/world/bannedTurns.ts';

const NEAR=2,ON_WAY=.6,BACK=18,BEYOND=25,SHARPEST=2.8,MOST=4;
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),long=l=>l.slice(1).reduce((s,p,i)=>s+far(p,l[i]),0);
/** The point `s` metres along a line, and the way the line goes there. */
function along(line,s){
  for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],l=far(a,b);if(l>0&&(s<=l||i===line.length-1)){const t=Math.min(1,s/l);return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l}}s-=l}
  return {...line.at(-1),dx:0,dz:0};
}

/** The bans round a place, on its own map (its description says where that lies); without the doubtful ones and those at certain times. */
export function bansAt(place,data){
  const [,lat,lon,wide]=/\((-?[\d.]+), (-?[\d.]+)\), (\d+) m/.exec(place.description).map(Number),kx=111320*Math.cos(lat*Math.PI/180),on=([a,o])=>({x:(o-lon)*kx,z:-(a-lat)*111320}),half=wide/2+80;
  return data.bans.filter(b=>!b.doubt&&!b.when).map(b=>({...b,from:b.from.map(on),via:b.via.map(on),to:b.to.map(on)})).filter(b=>Math.abs(b.via[0].x)<half&&Math.abs(b.via[0].z)<half);
}

/** The middle of the roads a planned way goes by (its legs), a point every 2 m or so. */
export function middleOf(legs){
  return legs.flatMap(l=>{const w=l.to-l.from,n=Math.max(1,Math.ceil(Math.abs(w)/2));return Array.from({length:n+1},(_,i)=>{const {x,z}=pointAtAlong(l.road,l.from+w*i/n);return {x,z}})});
}

/** The bans a way breaks (`way`: the middle of the roads it goes by), each with how far along it is (metres) and where. By the roads, not by the car's
 * line: a slip road or a lane of its own beside the banned turn is another road, and right. */
export function bannedTurns(way,bans){
  const s=[0];for(let i=1;i<way.length;i++)s.push(s[i-1]+far(way[i],way[i-1]));
  const facing=(i,d)=>{const a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],l=far(a,b);return l>0&&((b.x-a.x)*d.dx+(b.z-a.z)*d.dz)/l>ON_WAY},on=(i,p)=>far(way[i],p)<=NEAR,out=[];
  for(const b of bans){
    const back=Math.min(BACK,long(b.from)*.8),on1=along([...b.from].reverse(),back),F={...on1,dx:-on1.dx,dz:-on1.dz},T=along(b.to,Math.min(BACK,long(b.to)*.8)),reach=back+Math.min(BACK,long(b.to))+Math.max(0,...b.via.map(p=>far(p,b.via[0])))*1.5+BEYOND;
    let last=-Infinity;
    for(let i=0;i<way.length;i++){
      if(s[i]-last<40||!on(i,F)||!facing(i,F))continue;
      const by=p=>{for(let k=i;k<way.length&&s[k]-s[i]<=reach;k++)if(on(k,p))return k;return -1},into=by(b.from.at(-1)),out1=by(b.to[0]);
      if(into<0)continue;
      let taken=false;for(let k=into;k<way.length&&s[k]-s[i]<=reach&&!taken;k++)taken=on(k,T)&&facing(k,T);
      if(b.kind.startsWith('no')?taken&&out1>=0:!taken&&s.at(-1)-s[i]>reach){out.push({id:b.id,kind:b.kind,s:Math.round(s[into]),x:Math.round(way[into].x),z:Math.round(way[into].z)});last=s[i]}
    }
  }
  return out.sort((a,b)=>a.s-b.s);
}

/** The banned turns of a place as the app's road network has its roads (Location.bannedTurns): from each road that comes to one, the junction and
 * the roads taken from there that make it, no more of them than it takes. `net`: a RoadNetwork without any, made for this. */
export function turnsFor(net,bans){
  // (Sharper ones too, and into the shortest links: no route is planned that way, but everyday cars go there, all but straight back: Traffic.waysOn.)
  net.fit=o=>Math.abs(o.angle)<=SHARPEST;
  const out=new Map(),key=wayKeyOf,L=r=>net.length(r);
  for(const b of bans){
    const back=Math.min(BACK,long(b.from)*.8),f=along([...b.from].reverse(),back),span=Math.max(0,...b.via.map(p=>far(p,b.via[0])))*1.5+BACK*2+BEYOND+12;
    // Where a way by these legs breaks the ban; `open`: too short yet to say.
    const breaks=legs=>bannedTurns(middleOf(legs),[b]).length>0,length=legs=>legs.reduce((s,l)=>s+Math.abs(l.to-l.from),0);
    for(const road of net.location.roads)for(const dir of road.oneway?[1]:[1,-1]){
      const line=dir>0?road.centreline:[...road.centreline].reverse();let at=null,s=0;
      for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=far(p,q);if(!l)continue;const u=Math.max(0,Math.min(1,((f.x-p.x)*(q.x-p.x)+(f.z-p.z)*(q.z-p.z))/l/l)),d=Math.hypot(p.x+(q.x-p.x)*u-f.x,p.z+(q.z-p.z)*u-f.z);
        if(d<=NEAR&&((q.x-p.x)*-f.dx+(q.z-p.z)*-f.dz)/l>ON_WAY&&(!at||d<at.d))at={d,s:s+l*u};s+=l}
      if(!at)continue;
      const from=dir>0?at.s:L(road)-at.s;
      // Every way on from there, as far as it takes to tell: true (all that follow break it), false (none does), or the ones that do.
      const ways=(pos,legs,deep)=>{
        const got=[];
        for(const d of net.decisions(pos)){
          const leg={road:pos.road,from:pos.along,to:d.along};
          if(length(legs)+Math.abs(d.along-pos.along)>span)break;
          for(const o of d.options){
            // (Nor back along a road it has just come by: that is no way through a junction.)
            if(o.road===road||legs.some(l=>l.road===o.road))continue;
            const next={road:o.road,dir:o.dir,along:o.from},whole=[...legs,leg,{road:o.road,from:o.from,to:o.dir>0?L(o.road):0}],k=key(o.road,o.dir,o.from);
            const on=length(whole)>span||deep>=MOST?null:ways(next,[...legs,leg],deep+1);
            // (Past what it takes, or nowhere to go from its end.)
            const here=breaks(whole);
            got.push({at:key(pos.road,pos.dir,d.along),k,all:on===null||!on.length?here:on.every(w=>w.all===true),some:on===null||!on.length?[]:on});
          }
        }
        return got;
      };
      const put=(way,list)=>{for(const w of list)if(w.all)out.set([...way,w.k].join(' '),[...way,w.k]);else put([...way,w.k],w.some)};
      for(const w of ways({road,dir,along:from-dir*.5},[],0)){if(w.all)out.set(`${w.at} ${w.k}`,[w.at,w.k]);else put([w.at,w.k],w.some)}
    }
  }
  // (One already banned by its first turns, or by those of a road further on in it, says it all.)
  const all=[...out.values()].sort((a,b)=>a.length-b.length),kept=[],on=k=>k.slice(0,k.lastIndexOf('|')),by=new Map();
  for(const w of all){
    if(w.some((r,i)=>i<w.length-1&&by.get(i?on(r):r)?.some(k=>k.length<w.length&&(i>0||k[0]===w[0])&&k.length<=w.length-i&&k.slice(1).every((x,n)=>x===w[i+1+n]))))continue;
    kept.push(w);for(const k of new Set([w[0],on(w[0])]))by.set(k,[...by.get(k)??[],w]);
  }
  return kept.sort((a,b)=>a.join(' ')<b.join(' ')?-1:1);
}
