// Turns the map says are banned (tools/centres/banned_turns.json), and where a way makes one. For the tool (banned_turns.mjs) and its unit test.
import {pointAtAlong} from '../../src/world/roadGeometry.ts';

const NEAR=2,ON_WAY=.6,BACK=18,BEYOND=25;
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
