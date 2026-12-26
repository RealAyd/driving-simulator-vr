// Where the ground beside the roads is torn: how it is drawn (src/world/roadGround.ts), looked at from above, at every place.
//   node tools/centres/torn_ground.mjs [scene ids] [--part=1/3] [--list] [--json file]
// torn: grass, slabs and kerb in one another at one height, or raised grass with bare ground beside it and no kerb (pieces of
//   GRID metres, those within NEAR of one another one place; a place is half a square metre or more).
// notch: the carriageway's square corner standing out into the pavement, a step in the kerb.
import fs from 'node:fs';import {gunzipSync} from 'node:zlib';import {createServer} from 'vite';
const GRID=.25,NEAR=3,SHARP=40*Math.PI/180,args=process.argv.slice(2),opt=k=>args.find(a=>a.startsWith(`--${k}`)),ids=args.filter(a=>!a.startsWith('--'));
const vite=await createServer({configFile:false,root:process.cwd(),server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error'}),L=m=>vite.ssrLoadModule(m);
const {parseLocation}=await L('/src/contracts/index.ts'),{prepareRoundabouts}=await L('/src/world/roundabouts.ts'),{centralReservations}=await L('/src/world/dualCarriageway.ts'),{RoadGround}=await L('/src/world/roadGround.ts'),{layoutRoundabouts,carParksOn}=await L('/src/world/roundaboutLayout.ts'),{convexPieces}=await L('/src/world/polygons.ts');
/** Places from single points: each with how many are in it. */
function places(points){
  const cells=new Map(),out=[];
  for(const p of points){const k=`${Math.floor(p.x/NEAR)},${Math.floor(p.z/NEAR)}`;(cells.get(k)??cells.set(k,[]).get(k)).push(p)}
  while(cells.size){
    const [first]=cells.keys(),todo=[first],mine=[];
    while(todo.length){const k=todo.pop(),here=cells.get(k);if(!here)continue;cells.delete(k);mine.push(...here);const [i,j]=k.split(',').map(Number);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)todo.push(`${i+a},${j+b}`)}
    const m=mine[Math.floor(mine.length/2)];out.push({x:Math.round(m.x*10)/10,z:Math.round(m.z*10)/10,n:mine.length});
  }
  return out;
}
export function torn(l){
  const ground=new RoadGround(l),patches=[],kerbs=[];
  const add=g=>{for(const p of g.patches)patches.push(p);for(const k of g.kerbs)kerbs.push(k)};
  for(const r of l.roads)add(ground.of(r));
  for(const j of l.junctions)add(ground.round(j));
  for(const i of layoutRoundabouts(l).islands)add(ground.island(i,.12));
  // What is on top in each square near raised grass: bits 1 grass, 2 pavement, 4 kerb, 8 road; above them the grass's height (2 mm).
  const BIT={grass:1,pavement:2,kerb:4,tarmac:8},WIDE=1048583,on=new Map(),near=new Set(),high=y=>Math.round(y*500)<<4;
  /** Every square whose middle is in a piece (no inside corners): between its edges, column by column. */
  const each=(ring,f)=>{
    let x0=Infinity,x1=-Infinity;for(const q of ring){if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x}
    for(let i=Math.ceil(x0/GRID-.5);(i+.5)*GRID<x1;i++){
      const x=(i+.5)*GRID;let z0=Infinity,z1=-Infinity;
      for(let k=0;k<ring.length;k++){const a=ring[k],b=ring[(k+1)%ring.length];if(a.x<=x!==b.x<=x){const z=a.z+(b.z-a.z)*(x-a.x)/(b.x-a.x);if(z<z0)z0=z;if(z>z1)z1=z}}
      for(let j=Math.ceil(z0/GRID-.5);(j+.5)*GRID<=z1;j++)f(i,j);
    }
  };
  for(const p of patches)if(p.part==='grass')each(p.ring,(i,j)=>{on.set(i*WIDE+j,1|high(p.y));near.add((i>>5)*WIDE+(j>>5))});
  for(const p of patches)if(p.part!=='grass'){
    const xs=p.ring.map(q=>q.x/GRID),zs=p.ring.map(q=>q.z/GRID);let by=false;
    for(let i=(Math.min(...xs)>>5)-1;i<=(Math.max(...xs)>>5)+1&&!by;i++)for(let j=(Math.min(...zs)>>5)-1;j<=(Math.max(...zs)>>5)+1;j++)if(near.has(i*WIDE+j)){by=true;break}
    if(by)each(p.ring,(i,j)=>{const k=i*WIDE+j,c=on.get(k);if(c===undefined)on.set(k,BIT[p.part]);else if(!(c&1)||p.part==='tarmac'||c>>4<<4===high(p.y))on.set(k,c|BIT[p.part])});
  }
  // (A car park inside a roundabout has its own kerb round it, and is no bare ground.)
  const parks=layoutRoundabouts(l).islands.flatMap(i=>carParksOn(l,i.outline));
  for(const park of parks)for(const ring of convexPieces(park))each(ring,(i,j)=>{const k=i*WIDE+j;if(!on.has(k))on.set(k,BIT.tarmac)});
  const bad=[];
  for(const [k,b] of on)if(b&1&&(b&6||!on.has(k+WIDE)||!on.has(k-WIDE)||!on.has(k+1)||!on.has(k-1))){const i=Math.round(k/WIDE);bad.push({x:(i+.5)*GRID,z:(k-i*WIDE+.5)*GRID})}
  // Kerbs by where they end; the road's side of a corner is where both face.
  const ends=new Map(),corners=[];
  for(const k of kerbs)for(const [p,q] of [[k.a,k.b],[k.b,k.a]]){
    const l=Math.hypot(q.x-p.x,q.z-p.z);if(l<.2)continue;
    const n=`${Math.round(p.x*20)},${Math.round(p.z*20)}`,f={p,dx:(q.x-p.x)/l,dz:(q.z-p.z)/l,out:k.out};(ends.get(n)??ends.set(n,[]).get(n)).push(f);
  }
  for(const list of ends.values())for(let a=0;a<list.length;a++)for(let b=a+1;b<list.length;b++){
    const u=list[a],v=list[b],between=Math.acos(Math.max(-1,Math.min(1,u.dx*v.dx+u.dz*v.dz)));
    if(between<.5||between>Math.PI-SHARP)continue;
    if((u.dx+v.dx)*(u.out.x+v.out.x)+(u.dz+v.dz)*(u.out.z+v.out.z)>0&&u.dx*v.out.x+u.dz*v.out.z>0&&v.dx*u.out.x+v.dz*u.out.z>0)corners.push(u.p);
  }
  return {torn:places(bad).filter(p=>p.n*GRID*GRID>=.5),notch:places(corners.filter(c=>!parks.some(k=>k.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<.1))))};
}
const [k,n]=(opt('part')?.split('=')[1]??'1/1').split('/').map(Number),all=(ids.length?ids:fs.readdirSync('public/scenes').filter(f=>f.endsWith('.json.gz')).map(f=>f.slice(0,-8))).filter((_,i)=>i%n===k-1);
const sum={scenes:0,torn:0,metres:0,notch:0,scenesTorn:0,scenesNotch:0},out={};
for(const id of all){
  const l=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);prepareRoundabouts(l);centralReservations(l);
  const r=torn(l),m=r.torn.reduce((a,p)=>a+p.n*GRID*GRID,0);out[id]=r;
  sum.scenes++;sum.torn+=r.torn.length;sum.metres+=m;sum.notch+=r.notch.length;if(r.torn.length)sum.scenesTorn++;if(r.notch.length)sum.scenesNotch++;
  if(opt('list'))console.log(id,`torn ${r.torn.length} (${m.toFixed(0)} m2)`,r.torn.sort((a,b)=>b.n-a.n).slice(0,4).map(p=>`${p.x},${p.z}:${(p.n*GRID*GRID).toFixed(1)}`).join(' '),`notch ${r.notch.length}`,r.notch.slice(0,6).map(p=>`${p.x},${p.z}`).join(' '));
}
if(opt('json'))fs.writeFileSync(opt('json').split('=')[1],JSON.stringify(out));
console.log(JSON.stringify({...sum,metres:Math.round(sum.metres)}));
await vite.close();process.exit(0);
