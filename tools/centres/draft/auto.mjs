// node auto.mjs <plan.json> <out spec.json>   (plan.json: the spec's top fields with start, through, shifts and traced:[road names]; optional
// drop:["id"], keep:["id"], count:8|7, set:{id:{...}} before the trial, post:{id or type:{...}} after it). Offers every place on the planned way as a challenge, tries each with gen.mjs --dry, and keeps the
// best mix 300 m apart. Read what it chose: it is a draft for a person to judge.
import fs from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {engine,dist,cumOf,at,project,roadAt,hdg,sceneFeatures} from './lib.mjs';
import {roadKey} from '../routeEvidence.mjs';
import {pullUpProblems} from '../pullUpPlace.mjs';
const [pf,of]=process.argv.slice(2);const plan=JSON.parse(fs.readFileSync(pf,'utf8'));const T=new Set((plan.traced??[]).map(roadKey));const tr=n=>!!n&&T.has(roadKey(n));
const E=await engine();const route={id:'a',scene:plan.scene,start:plan.start,through:plan.through.map(([x,z])=>({x,z})),actors:[],challenges:[],shifts:[]};
const {place,kerb,keepClear}=await E.loadScene(route);const path=E.decisionPath(place,route,keepClear);if(!path){console.log('CANNOT PLAN');process.exit(1)}
const cum=cumOf(path),LEN=cum.at(-1),P=s=>at(path,cum,s),F=sceneFeatures(E,place,kerb);
const nm=r=>r?.name??null;const H=s=>{const p=P(s);return hdg(p.dx,p.dz)},dH=(a,b)=>((H(b)-H(a)+540)%360)-180;
// legs by road name
let legs=[],cur;for(let s=0;s<LEN;s+=1){const r=roadAt(place.roads,P(s)).road,n=r.name??r.id;if(!cur||cur.n!==n){cur={n,name:r.name,from:s,to:s,r};legs.push(cur)}cur.to=s}
const m=[];for(const l of legs){if(m.length&&(l.to-l.from<12||m.at(-1).n===l.n))m.at(-1).to=l.to;else m.push({...l})}legs=m;
const legAt=s=>legs.find(l=>s<=l.to)??legs.at(-1);
const turns=[];for(let i=1;i<legs.length;i++){const s=legs[i].from,t=dH(Math.max(0,s-16),Math.min(LEN,s+22));if(Math.abs(t)>35)turns.push({s,t,a:legs[i-1],b:legs[i]})}
const lastTurn=s=>Math.max(0,...turns.filter(t=>t.s<s).map(t=>t.s+9));
const sides=[];for(const r of place.roads)for(const [e,n] of [[r.centreline[0],r.centreline[1]],[r.centreline.at(-1),r.centreline.at(-2)]]){
  for(let s0=0;s0<LEN;s0+=60){const q=project(path,cum,e,s0,s0+60);if(!q||q.d>10)continue;const l=legAt(q.s);if(l.n===(r.name??r.id))continue;const p=P(q.s),off=(n.x-e.x)*-p.dz+(n.z-e.z)*p.dx;sides.push({s:q.s,side:off>0?'R':'L',n:r.name??r.id,name:r.name,way:r.oneway&&e===r.centreline.at(-1)?'out':'in'})}}
const C=[],used=new Set();const add=c=>{let id=c.id,k=2;while(used.has(id))id=`${c.id}-${k++}`;used.add(id);c.id=id;C.push(c)};
const slug=n=>String(n??'road').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/-(road|street|lane|avenue|drive|way)$/,'');
const ringsAt=s=>F.rings.some(g=>dist(P(s),g)<g.r+14),miniAt=s=>F.minis.some(g=>dist(P(s),g)<18),lightAt=s=>F.stops.some(g=>dist(P(s),g)<22);
const dirOf=t=>t>40?'right':t<-40?'left':undefined;
for(const t of turns){if(ringsAt(t.s)||miniAt(t.s)||lightAt(t.s)||lightAt(t.s-10)||!t.a.name||!t.b.name)continue;
  const goesOn=place.roads.some(r=>r.name===t.a.name&&r.centreline.some(q=>{const p=P(Math.max(0,t.s-14)),d=dist(q,p),f=(q.x-p.x)*p.dx+(q.z-p.z)*p.dz;return d<130&&f>28&&f>d*.7}));
  const lt=lastTurn(t.s-1);
  if(t.t>0&&goesOn){const prev=sides.filter(q=>q.side==='R'&&q.way==='in'&&q.n!==t.b.n&&q.s<t.s-12&&q.s>t.s-140).map(q=>q.s);const I=Math.max(lt,t.s-95,...prev.map(s=>s+4));add({type:'right',id:`${slug(t.b.name)}-right`,at:Math.round(t.s),I:Math.round(I),road:t.a.name,to:t.b.name,known:tr(t.a.name)&&tr(t.b.name)})}
  if(!goesOn)add({type:'emerge',id:`${slug(t.b.name)}-${t.t>0?'right':'left'}`,dir:t.t>0?'right':'left',at:Math.round(t.s),I:Math.round(Math.max(lt,t.s-90)),from:t.a.name,to:t.b.name,...(t.a.name==='Driving Test Centre'?{leaving:true}:{}),known:tr(t.a.name)&&tr(t.b.name)})}
const passes=(p,r)=>{const out=[];for(let i=1;i<path.length-1;i++){const d=dist(path[i],p);if(d<r&&dist(path[i-1],p)>=d&&dist(path[i+1],p)>d)out.push(cum[i])}return out};
for(const g of F.stops)for(const s of passes(g,3.6)){let dh=Math.abs(H(s)-((g.heading+360)%360));dh=Math.min(dh,360-dh);if(dh>50||s<50)continue;const G=F.groups.find(q=>q.id===g.group);if(G.kind!=='junction'||ringsAt(s))continue;
  const a=legAt(Math.max(0,s-12)),t=dH(s-3,Math.min(LEN,s+32)),b=legAt(Math.min(LEN,s+38)),dir=dirOf(t);
  const other=sides.filter(q=>Math.abs(q.s-s-10)<28&&q.name&&q.name!==a.name).map(q=>q.name)[0];if(!a.name)continue;const to=dir?b.name:(other??(b.name!==a.name?b.name:null));if(!to)continue;const lt=lastTurn(s-4);
  add({type:'lights',id:`${slug(to)}-lights`,at:Math.round(s),I:Math.round(Math.max(lt,s-52)),...(dir?{dir}:{}),road:a.name,to,known:tr(a.name)||tr(to)})}
for(const c of F.cross)for(const s of passes(c,c.half+1)){const l=legAt(s);if(!l.name||(c.kind!=='zebra'&&lightJ(s)))continue;const lt=lastTurn(s);const z=c.kind==='zebra';add({type:z?'zebra':'crossing',id:`${slug(l.name)}-${z?'zebra':'crossing'}`,at:Math.round(s),I:Math.round(Math.max(lt,s-(z?78:80))),road:l.name,known:tr(l.name)})}
function lightJ(s){return F.groups.some(g=>g.kind==='junction'&&dist(P(s),g)<30)}
for(const j of F.minis)for(const s of passes(j,12)){const a=legAt(Math.max(0,s-20)),b=legAt(Math.min(LEN,s+24));if(!a.name||!b.name)continue;const t=dH(Math.max(0,s-20),Math.min(LEN,s+24));
  add({type:'mini',id:`${slug(b.name===a.name?a.name:b.name)}-mini`,at:Math.round(s),I:Math.round(Math.max(lastTurn(s-15),s-95)),...(dirOf(t)?{dir:dirOf(t)}:{}),road:a.name,to:b.name,name:'the mini-roundabout',known:tr(a.name)||tr(b.name)})}
for(const g of F.rings)for(let i=1;i<path.length;i++){if(!(dist(path[i],g)<g.r+3&&dist(path[i-1],g)>=g.r+3))continue;let k=i;while(k<path.length-1&&dist(path[k],g)<g.r+3)k++;const s=cum[i],e=cum[k];const a=legAt(Math.max(0,s-14)),b=legAt(Math.min(LEN,e+16));if(!a.name||!b.name)continue;
  const A=hdg(P(s-8).x-g.x,P(s-8).z-g.z),B=hdg(P(e+8).x-g.x,P(e+8).z-g.z),rel=v=>(v-A+360)%360;
  // (Only roads that end on the ring itself: a main road passing over or under it is not an exit.)
  const ringR=place.roads.filter(q=>q.oneway&&q.centreline.every(v=>dist(v,g)<g.r+6)&&dist(q.centreline[0],g)<g.r+3&&dist(q.centreline.at(-1),g)<g.r+3),onR=v=>ringR.some(q=>q.centreline.some(w=>dist(w,v)<1.2));
  const arms=[];for(const r of place.roads){if(ringR.includes(r))continue;for(const end of [0,1]){const c=end?[...r.centreline].reverse():r.centreline;if(end&&r.oneway)continue;if(onR(c[0])&&dist(c.at(-1),g)>=g.r+3){const q=at(c,cumOf(c),Math.min(18,cumOf(c).at(-1)));const v=rel(hdg(q.x-g.x,q.z-g.z));if(!arms.some(o=>Math.abs(o-v)<8))arms.push(v)}}}
  // (The road user: in by the arm on the car's right, across its way, and out by the first arm after the car's own.)
  const walk=(c,d)=>{let q=[...c];const used=new Set();for(let n=0;n<5&&cumOf(q).at(-1)<d;n++){const e=q.at(-1),v=q.at(-2),h0=Math.atan2(e.x-v.x,e.z-v.z);let b=null;for(const r of place.roads)for(const cc of [r.centreline,[...r.centreline].reverse()]){if(used.has(r.id)||dist(cc[0],e)>1.6||dist(cc[1],v)<1)continue;let t=Math.abs(Math.atan2(cc[1].x-cc[0].x,cc[1].z-cc[0].z)-h0);t=Math.min(t,2*Math.PI-t);if(t<.9&&(!b||t<b.t))b={t,cc,r}}if(!b)break;used.add(b.r.id);q=[...q,...b.cc.slice(1)]}return q};
  const ins=[],outs=[];for(const r of place.roads)for(const end of [0,1]){const c=end?[...r.centreline].reverse():r.centreline;if(!(dist(c[0],g)<g.r+5&&dist(c.at(-1),g)>g.r+5))continue;const q=at(c,cumOf(c),Math.min(12,cumOf(c).at(-1))),v=rel(hdg(q.x-g.x,q.z-g.z));if(!r.oneway||end)ins.push({v,c});if(!r.oneway||!end)outs.push({v,c})}
  let act={};{const R=ins.filter(q=>q.v>32&&q.v<332).sort((a,b)=>b.v-a.v)[0],X=outs.filter(q=>q.v>22&&q.v<332).sort((a,b)=>a.v-b.v)[0];if(R&&X&&R.v-X.v>12){const w=walk(R.c,75),q=at(w,cumOf(w),Math.min(75,cumOf(w).at(-1)-1)),w2=walk(X.c,55),q2=at(w2,cumOf(w2),Math.min(55,cumOf(w2).at(-1)-1));act={actorFrom:[+q.x.toFixed(1),+q.z.toFixed(1),Math.round(hdg(-q.dx,-q.dz))],actorVia:[[Math.round(q2.x),Math.round(q2.z)]]}}}
  const x=arms.filter(v=>v>22&&v<rel(B)-14).length+1,ord=['','first','second','third','fourth','fifth'][x];const t=rel(B);const dir=x===1&&t<135?'left':t>225?'right':undefined;
  add({type:'roundabout',id:`${slug(b.name===a.name?a.name:b.name)}-roundabout`,at:Math.round(s),I:Math.round(Math.max(lastTurn(s-8),s-105)),...(dir?{dir}:{}),exit:ord,...act,road:a.name,to:b.name,name:'the roundabout',known:tr(a.name)||tr(b.name)})}
const clear=(a,b,both)=>!kerb.some(k=>{const q=project(path,cum,k,a,b);return q&&q.s>a&&q.s<b&&q.d<(both?11:7)&&(both||q.across<0)});
const bus=place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position??f);
for(let s=100;s<LEN-50;s+=8){const l=legAt(s);if(!l.name||l.from>s-75||l.to<s+45||Math.abs(dH(s-30,s+30))>9||l.r.speedLimitMph>40)continue;const lt=lastTurn(s);if(lt>s-52)continue;
  const near=(d)=>sides.some(q=>Math.abs(q.s-s)<d)||F.stops.some(q=>dist(q,P(s))<30)||F.minis.concat(F.rings).some(q=>dist(q,P(s))<40)||F.cross.some(q=>dist(q,P(s))<28);
  if(!near(20)&&!bus.some(b=>dist(b,P(s))<26)&&clear(s-45,s+40)){add({type:'pullup',id:`${slug(l.name)}-pull-up`,stop:s,at:s,I:s-46,road:l.name})}
  if(s%24<8&&s>120&&!near(14)&&clear(s-30,s+20,true)&&lt<s-62)add({type:'ped',id:`${slug(l.name)}-pedestrian`,at:s,I:s-62,road:l.name})}
await E.vite.close();
let S=C.filter(c=>!(plan.drop??[]).some(d=>c.id===d||c.id.startsWith(d)&&d.endsWith('-')));for(const c of S)Object.assign(c,plan.set?.[c.id]??{});
// run gen on all, warnings by id
const spec={...plan,challenges:S.flatMap(c=>c.type==='pullup'?[{...c,cyclist:`cyclist-${c.id}`},{type:'moveoff',id:`${c.id.replace('pull-up','move-off')}`}]:[c])};const tmp=of.replace(/\.json$/,'.cand.json');fs.writeFileSync(tmp,JSON.stringify(spec));
const r=spawnSync('node',['tools/centres/draft/gen.mjs',tmp,'--dry'],{encoding:'utf8',maxBuffer:1<<28});const parked=new Set(),warn={};let id=null;
for(const l of (r.stdout+'').split('\n')){const h=/^(\S+) \((\w+)\)$/.exec(l);if(h){id=h[1];warn[id]=[];continue}if(/^   gap /.test(l))id=null;const w=/WARN (.*)/.exec(l);if(w&&id&&!/instruction only/.test(w[1]))warn[id].push(w[1])}
if(!Object.keys(warn).length){console.log(r.stdout.slice(-1500),r.stderr.slice(-1500));process.exit(1)}
if(/Error/.test(r.stderr))console.log(r.stderr.slice(0,900));
const o=JSON.parse(fs.readFileSync(tmp.replace(/\.json$/,'.out.json'),'utf8')),sOf=Object.fromEntries(o.latlon.map(q=>[q.id,q]));
for(const id of Object.keys(warn)){const n=warn[id].length;warn[id]=warn[id].filter(w=>!/parked car/.test(w));if(warn[id].length<n)parked.add(id)}
const good=S.filter(c=>!(warn[c.id]?.length)&&warn[c.id]&&(c.type!=='pullup'||!(warn[c.id.replace('pull-up','move-off')]?.length)));
console.log(`length ${Math.round(LEN)}; roads: ${legs.map(l=>`${l.from}-${l.to} ${l.n}`).join('; ')}`);
for(const c of S)if(c.type!=='pullup'&&c.type!=='ped')console.log(` ${good.includes(c)?'ok ':'BAD'} ${c.id} ${c.type} ${c.dir??''}${c.exit?' '+c.exit:''} at ${c.at} I ${c.I} ${c.road??c.from} > ${c.to??''} ${c.known?'KNOWN':''} ${(warn[c.id]??[]).join(' | ').slice(0,170)}`);
console.log(` pull-ups ok ${good.filter(c=>c.type==='pullup').length}, pedestrians ok ${good.filter(c=>c.type==='ped').map(c=>c.at).join(' ')}`);
const W={lights:5,mini:4.5,roundabout:4,crossing:4,zebra:4.2,right:5,'emerge-left':3.2,'emerge-right':4,ped:2,pullup:6};const kind=c=>c.type==='emerge'?`emerge-${c.dir}`:c.type;
const endOf=c=>c.end??({emerge:c.at+50,right:c.at+28,ped:c.at+37,zebra:c.at+25,crossing:c.at+25,lights:c.at+42,pullup:c.at+35,mini:c.at+38,roundabout:c.at+70}[c.type]);
good.sort((a,b)=>a.I-b.I);const want=(plan.count??8)-2;let beam=[{l:[],sc:0,cnt:{}}],best=null;
const layer=[beam];for(let n=0;n<=want;n++){const nx=new Map();for(const b of layer[n]){const p=b.l.at(-1);for(const c of good){if(p&&(c.I<(p.type==='pullup'?p.at:p.I)+303||c.I<endOf(p)+4))continue;if(endOf(c)>LEN-3)continue;if(c.type==='pullup'&&b.cnt.pullup)continue;
  const k=kind(c),v=b.cnt[k]??0;let sc=b.sc+W[k]*(v===0?1:v===1?.45:.1)+(c.known?.9:0)-(parked.has(c.id)?.6:0)+((plan.keep??[]).includes(c.id)?6:0);const cnt={...b.cnt,[k]:v+1};const key=c.id+'|'+Object.entries(cnt).sort().map(q=>q[0]+Math.min(2,q[1])).join();const e={l:[...b.l,c],sc,cnt};if(!nx.has(key)||nx.get(key).sc<sc)nx.set(key,e)}}
  layer.push([...nx.values()].sort((a,b)=>b.sc-a.sc).slice(0,6000))}
const fin=layer[want+1].filter(b=>b.cnt.pullup).map(b=>{const knows=b.l.filter(c=>c.known).length;let gap=0;for(let i=1;i<b.l.length;i++)gap=Math.max(gap,b.l[i].I-endOf(b.l[i-1]));return {...b,sc:b.sc-(knows<2?20:0)-(gap<262?8:0),knows,gap}}).sort((a,b)=>b.sc-a.sc);
if(!fin.length){console.log(`NO SET of ${plan.count??8} fits; longest ${layer.filter(l=>l.length).length-1} places`);process.exit(2)}
best=fin[0];console.log(`chosen (score ${best.sc.toFixed(1)}, known ${best.knows}, longest gap ${best.gap}):`);const out=[];
for(const c of best.l){console.log(`  ${c.type} ${c.dir??''} ${c.id} I ${c.I} at ${c.at} ${c.road??c.from} > ${c.to??''} ${c.known?'KNOWN':''}`);const {known,...q}=c;if(c.type==='pullup'){const {at:_,...z}=q;z.id=`${slug(c.road)}-pull-up`;out.push(z,{type:'moveoff',id:`${slug(c.road)}-move-off`})}else out.push(q)}
const cut=new Set(out.map(c=>c.id));for(const c of out){const b=c.id.replace(/-\d+$/,'');if(b!==c.id&&!cut.has(b)){const k=best.l.find(q=>q.id===c.id);if(k)k.id=b;c.id=b;cut.add(b)}}
for(const c of out)Object.assign(c,plan.post?.[c.type]??{},plan.post?.[c.id]??{});
// (Background traffic keeps out of the turns between challenges while the car takes them: the last challenge before each holds it.)
if(plan.turnsQuiet!==false)for(const t of turns){if(lightAt(t.s)||lightAt(t.s-10)||ringsAt(t.s)||miniAt(t.s))continue;let k=-1;best.l.forEach((c,i)=>{if((c.type==='pullup'?c.at+35:c.at)<t.s-6)k=i});if(k<0)continue;const src=best.l[k];
  const o=src.type==='pullup'?out[out.findIndex(q=>q.type==='pullup')+1]:out.find(q=>q.id===src.id);const p=P(t.s);o.quietMore=[...(o.quietMore??[]),[Math.round(p.x),Math.round(p.z),30]];o.quietUntilS=Math.max(o.quietUntilS??0,Math.round(t.s+25))}
const {traced,drop,keep,set,count,post,turnsQuiet,handShifts,...top}=plan;fs.writeFileSync(of,JSON.stringify({...top,challenges:out,legs:legs.map((l,i)=>({n:l.name??null,from:l.from,to:l.to,turn:i?dirOf(dH(Math.max(0,l.from-16),Math.min(LEN,l.from+22)))??'ahead':null})),traced:plan.traced,known:best.l.filter(c=>c.known).map(c=>({id:c.id,type:c.type,road:c.road??c.from,to:c.to??null}))},null,1));
process.exit(0);
