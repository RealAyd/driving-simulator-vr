// node loops.mjs <scene> <x,z,hdg> "<Traced Road|Other Road|...>" [min km] [max km] [seeds] [osm file, for turn bans] [avoid name|way id]
// Searches the scene's roads (as the route planner drives them) for loops from the start back to it that keep to the traced roads
// and meet a mix of places. Prints the best, each with the through points for try.mjs and gen.mjs.
import fs from 'node:fs';
import {engine,dist,cumOf,at} from './lib.mjs';
import {roadKey} from '../routeEvidence.mjs';
const [scene,st,traced,minK='2.8',maxK='6',seeds='4000',osm,avoid='']=process.argv.slice(2);const [x0,z0,h0]=st.split(',').map(Number);
const E=await engine();const {RoadNetwork}=await E.L('/src/test/route.ts');
const base={id:'t',scene,start:{x:x0,z:z0,headingDeg:h0},through:[],actors:[],challenges:[]};
const {place,keepClear,obstacles}=await E.loadScene(base);const net=new RoadNetwork(place);const T=new Set(traced.split('|').map(roadKey)),AV=new Set(avoid.split('|').filter(Boolean));
const isT=r=>!!r.name&&T.has(roadKey(r.name));
const start=net.locate(x0,z0,h0*Math.PI/180);console.log('start on',start.road.name??start.road.id,'dir',start.dir,'along',Math.round(start.along));
const bans=new Set();
if(osm){const t=fs.readFileSync(osm,'utf8');for(const m of t.matchAll(/<relation [^>]*>([\s\S]*?)<\/relation>/g)){const b=m[1],k=/k="restriction" v="(\w+)"/.exec(b)?.[1];if(!k)continue;
  const f=/type="way" ref="(\d+)" role="from"/.exec(b)?.[1],to=/type="way" ref="(\d+)" role="to"/.exec(b)?.[1];if(f&&to&&k.startsWith('no_'))bans.add(f+'>'+to)}}
const way=r=>String(r.id).split('-').at(-1);
const states=new Map(),key=(r,d,f)=>`${r.id}|${d}|${Math.round(f)}`;
const q=[{road:start.road,dir:start.dir,along:start.along}];states.set(key(start.road,start.dir,start.along),q[0]);
for(let i=0;i<q.length;i++){const s=q[i];s.out=[];s.k=key(s.road,s.dir,s.along);
  for(const d of net.decisions({road:s.road,dir:s.dir,along:s.along}))for(const o of d.options){
    if(Math.abs(o.overall)>2.6||Math.abs(o.angle)>2.6)continue;if(bans.has(way(s.road)+'>'+way(o.road)))continue;
    if(AV.has(o.road.name)||AV.has(way(o.road))||(o.dir>0&&o.from<1&&AV.has(way(o.road)+'+')))continue; // (id+: not from its first end)
    const k=key(o.road,o.dir,o.from);let n=states.get(k);if(!n){n={road:o.road,dir:o.dir,along:o.from};states.set(k,n);q.push(n)}
    s.out.push({to:n,len:Math.abs(d.along-s.along),a:s.along,b:d.along,angle:o.angle,kind:d.kind,rb:d.roundabout})}}
q.forEach((s,i)=>s.i=i);
const F=[];const sig=new E.TrafficSignals(place);
const goal=s=>s.road===start.road&&(s.dir>0?s.along<=start.along+1:s.along>=start.along-1);
function path(from,test,used){const D=new Float64Array(q.length).fill(Infinity),P=new Array(q.length);D[from.i]=0;const h=[[0,from.i]];
  const push=v=>{h.push(v);let i=h.length-1;while(i&&h[(i-1)>>1][0]>h[i][0]){[h[i],h[(i-1)>>1]]=[h[(i-1)>>1],h[i]];i=(i-1)>>1}};
  const pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=h[i][0])break;[h[i],h[c]]=[h[c],h[i]];i=c}}return t};
  while(h.length){const [d,i]=pop();if(d>D[i])continue;const s=q[i];if(i!==from.i&&test(s)){const out=[];let k=i;while(k!==from.i){out.push(P[k]);k=P[k].from.i}return out.reverse()}
    for(const e of s.out){const u=used.get(s.road.id)??0,c=d+e.len*((isT(s.road)?.5:1.5)+u*1.5)+(Math.abs(e.angle)>.6?25:5);if(c<D[e.to.i]){D[e.to.i]=c;P[e.to.i]=Object.assign({from:s},e);push([c,e.to.i])}}}
  return null}
let seed=7;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const pool=q.filter(s=>isT(s.road)),all=q;
const feats=legs=>{const f={lights:0,mini:0,ring:0,cross:0,zebra:0,right:0,eL:0,eR:0};const seen=new Set();
  const pts=[];for(const l of legs){const c=l.road.centreline,cu=cumOf(c),dir=l.b>=l.a?1:-1;for(let s=l.a;dir>0?s<=l.b:s>=l.b;s+=dir*6){const p=at(c,cu,s);pts.push(p)}}
  const nearP=(p,r)=>pts.some(v=>Math.abs(v.x-p.x)<r&&Math.abs(v.z-p.z)<r&&dist(v,p)<r);
  for(const g of place.signals)if(nearP(g.position,g.kind==='junction'?18:8)){if(g.kind==='junction')f.lights++;else f.cross++}
  for(const j of place.junctions)if(j.kind==='mini-roundabout'&&nearP(j.position,10))f.mini++;
  for(const j of rings)if(nearP(j,j.r+6))f.ring++;
  for(const c of cr)if(nearP(c,6))f.zebra++;
  return f};
// Places the evidence can know (two traced roads meeting at a turn, or lights, a roundabout or a crossing on a traced road), 300 m apart.
const knowns=(legs,ed)=>{const ev=[];let S=0;legs.forEach((l,i)=>{const c=l.road.centreline,cu=cumOf(c),dir=l.b>=l.a?1:-1,L=Math.abs(l.b-l.a),e=ed[i-1];
    if(e&&isT(l.road)&&isT(legs[i-1].road)&&l.road.name!==legs[i-1].road.name&&Math.abs(e.angle)>.6)ev.push(S);
    if(isT(l.road))for(let s=0;s<=L;s+=8){const p=at(c,cu,l.a+dir*s);if(spots.some(q=>Math.abs(q.x-p.x)<q.r&&Math.abs(q.z-p.z)<q.r&&dist(q,p)<q.r))ev.push(S+s)}S+=L});
  ev.sort((a,b)=>a-b);let n=0,last=-1e9;for(const s of ev)if(s-last>=310){n++;last=s}return n};
const rings=E.roundaboutRings(place).map(g=>({x:g.position.x,z:g.position.z,r:g.reach}));
const cr=place.crossings.filter(c=>c.kind==='zebra').map(c=>{const r=place.roads.find(x=>x.id===c.roadId);return r&&at(r.centreline,cumOf(r.centreline),c.along)}).filter(Boolean);
const spots=[...place.signals.map(g=>({...g.position,r:g.kind==='junction'?18:8})),...place.junctions.filter(j=>j.kind==='mini-roundabout').map(j=>({...j.position,r:10})),...rings.map(j=>({x:j.x,z:j.z,r:j.r+6})),...cr.map(c=>({x:c.x,z:c.z,r:6}))];
const best=new Map(),hitBy=new Map();
// (ALLOW_HITS: how many fixed things may be clipped, for autoshift.mjs to clear.)
const ALLOW=Number(process.env.ALLOW_HITS)||0;
const hits=p=>{let n=0,was='';const c=cumOf(p);for(let s=0;s<c.at(-1);s+=.5){const v=at(p,c,s),h=obstacles.firstCollision({position:{x:v.x,y:0,z:v.z},heading:Math.atan2(v.dx,-v.dz)},.92,2.17);if(h&&!h.startsWith('edge-barrier')&&!h.startsWith('kerb-car')){if(h!==was){was=h;n++}if(n>ALLOW)return h}}return null};
const t0=Date.now();
for(let n=0;n<Number(seeds)&&Date.now()-t0<(Number(process.env.SECS)||30)*1000;n++){const k=1+Math.floor(rnd()*4),wp=[];for(let i=0;i<k;i++)wp.push((rnd()<.85&&pool.length?pool:all)[Math.floor(rnd()*(rnd()<.85&&pool.length?pool:all).length)]);
  let cur=q[0],ed=[],ok=true;const used=new Map();
  for(const w of [...wp,null]){if(!w&&w!==null){ok=false;break}if(w===cur)continue;const p=path(cur,w?s=>s===w:goal,used);if(!p){ok=false;break}for(const e of p){ed.push(e);used.set(e.from.road.id,(used.get(e.from.road.id)??0)+1)}cur=ed.at(-1).to;if(ed.reduce((a,e)=>a+e.len,0)>Number(maxK)*1000){ok=false;break}}
  if(!ok||!ed.length)continue;
  const legs=ed.map(e=>({road:e.from.road,a:e.a,b:e.b}));legs.push({road:start.road,a:cur.along,b:start.along});
  let L=0,t=0;const cnt=new Map();let rep=0;for(const l of legs){const d=Math.abs(l.b-l.a);L+=d;if(isT(l.road))t+=d;const c=cnt.get(l.road.id)??0;if(c)rep+=d;cnt.set(l.road.id,c+1)}
  if(L<Number(minK)*1000||L>Number(maxK)*1000)continue;const share=t/L;if(share<.5)continue;
  const f=feats(legs);for(let i=0;i<ed.length;i++){const e=ed[i];if(e.rb||Math.abs(e.angle)<.6||e.from.road.name===e.to.road.name)continue;if(e.kind==='side'&&e.angle>0)f.right++;if(e.kind==='end'){if(e.angle>0)f.eR++;else f.eL++}}
  const kn=knowns(legs,ed);f.known=kn;const m=(v,w)=>Math.min(v,2)*w-(Math.min(v,2)>1?w*.6:0);
  const sc=Math.min(share,.72)*14+m(f.lights,3)+m(f.mini,2)+m(f.ring,2.5)+m(f.cross+f.zebra,2)+m(f.right,2)+m(f.eL,1)+m(f.eR,1)+Math.min(kn,4)*1.2-(kn<2?6:0)-Math.max(0,L-4800)/900-Math.max(0,3400-L)/500-rep/L*13-ed.filter(e=>Math.abs(e.angle)>.6).length*.08;
  const names=[];for(const l of legs){const n=l.road.name??'('+l.road.id+')';if(Math.abs(l.b-l.a)>25&&names.at(-1)!==n)names.push(n)}
  const id=names.join(' > ');if(!best.has(id)||best.get(id).sc<sc)best.set(id,{sc,L,share,f,legs,id,rep})}
const top=[...best.values()].sort((a,b)=>b.sc-a.sc),shown=[],json=[];let miss=0;
const t1=Date.now();
for(const b of top){if(Date.now()-t1>(Number(process.env.PLAN_SECS)||60)*1000)break;if(shown.length>=(Number(process.env.TOP)||6))break;const S=new Set(b.legs.map(l=>l.road.id));if(shown.some(o=>{const c=[...S].filter(v=>o.has(v)).length;return c/Math.min(S.size,o.size)>.85}))continue;shown.push(S);
  const thr=[];for(const l of b.legs.slice(0,-1)){const d=Math.abs(l.b-l.a);if(d<24)continue;const c=l.road.centreline,cu=cumOf(c),n=Math.max(1,Math.round(d/350));for(let i=0;i<n;i++){const p=at(c,cu,l.a+(l.b-l.a)*(i+.5)/n);thr.push([Math.round(p.x),Math.round(p.z)])}}
  const l=b.legs.at(-1),d=l.b-l.a;{const c=l.road.centreline,p=at(c,cumOf(c),l.a+d*.8);thr.push([Math.round(p.x),Math.round(p.z)])}
  const p=E.decisionPath(place,{...base,through:thr.map(([x,z])=>({x,z}))},keepClear);
  const eD=p?dist(p.at(-1),{x:x0,z:z0}):1e9;const bad=p&&eD<=170?hits(p):null;if(bad){hitBy.set(bad,(hitBy.get(bad)??0)+1)}
  if(eD>170||bad){shown.pop();if(++miss>250)break;continue}
  if(p)json.push({through:thr,share:b.share,L:b.L,id:b.id});
  console.log(`\n#${shown.length} score ${b.sc.toFixed(1)} ${(b.L/1000).toFixed(2)} km (plans ${p?Math.round(cumOf(p).at(-1)):'FAILS'}) ends ${Math.round(eD)} m from the start, share ${Math.round(b.share*100)}% repeat ${Math.round(b.rep)} ${JSON.stringify(b.f)}\n ${b.id}\n ${JSON.stringify(thr)}`)}
if(process.env.JSON_OUT)fs.writeFileSync(process.env.JSON_OUT,JSON.stringify(json));console.log('\nfixed things in the way:',[...hitBy].map(([k,v])=>`${k} x${v}`).join(', ')||'none');console.log('states',q.length,'loops',best.size);await E.vite.close();process.exit(0);
