import type {Location,Vec2} from '../contracts';
import {headingFromDirection} from '../contracts';
import {areaOf,insidePolygon,pavementWidthAt,pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from './roadGeometry';
import {UNDER} from './pavedGaps';
import type {InTheWay} from './routeWays';
import type {Pad,StreetLayout} from './streetscape';
import type {TownBuilding} from './townscape';
import {Boxes} from './spots';
import type {Steps} from './steps';

/**
 * What a works' yard has that the map does not say: it gives an industrial estate as one sheet of tarmac, up to the back of the
 * pavement. A strip of grass with a kerb along the road, open at the ways in; concrete with its joints before the roller doors,
 * and bollards beside them; spaces painted along the walls; gullies and mended patches. Typical, not surveyed; the same each
 * time. All of it lies flat but the bollards and pallets, which stand well back from the road.
 */
const YARD={least:1500,verge:3,step:2,run:5,every:46,open:10,kerb:.16};
/** Before the roller doors: how deep the concrete is, how far apart its joints; and nothing stands nearer the road than `back`. */
const APRON={depths:[10,7,5],joint:4.5,back:14},SPACE={wide:2.7,deep:4.8};
/** Patches: one in so many metres of road, no further back than `reach`. */
const PATCH={every:13,reach:26};

/** How finely a stretch of kerb is cut where another strip of grass comes to it. */
const CORNER=10;
/** Containers in the middle of a wide yard: groups side by side, one to a square of `every` metres or so, at most `most` in a yard;
 * `back` metres from the middle of any road and `clear` of every building. */
const STACK={yard:5000,every:30,most:6,back:30,clear:5,long:6.06,wide:2.44,gap:.35};

const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
interface Shape{ring:readonly Vec2[];x0:number;x1:number;z0:number;z1:number}
const shaped=(ring:readonly Vec2[]):Shape=>({ring,x0:Math.min(...ring.map(p=>p.x)),x1:Math.max(...ring.map(p=>p.x)),z0:Math.min(...ring.map(p=>p.z)),z1:Math.max(...ring.map(p=>p.z))});
/** The same of a whole town's, by where they are. */
const inAny=(list:readonly Shape[]):((p:Vec2)=>boolean)=>{const by=new Boxes(list,25);return p=>within(p,by.at(p))};
const within=(p:Vec2,list:readonly Shape[])=>list.some(s=>p.x>s.x0&&p.x<s.x1&&p.z>s.z0&&p.z<s.z1&&insidePolygon(p,s.ring));

/** Adds it to the layout; `doorsOf`: the roller doors along a wall. Returns whether a point is on the grass (no space for a car). */
export function* yardSteps(location:Location,out:StreetLayout,inBuilding:(p:Vec2,margin:number)=>boolean,inWay:InTheWay,doorsOf:(t:TownBuilding,length:number)=>{at:number[];wide:number}):Steps<(p:Vec2)=>boolean>{
  const yards=location.areas.filter(a=>a.kind==='yard'&&areaOf(a.polygon)>=YARD.least).map(a=>shaped(a.polygon));
  if(!yards.length)return ()=>false;
  // (What the map does say of the ground there stays: a car park, a way in, water, a lawn is under the yard anyway.)
  const known=location.areas.filter(a=>['parking','access','street','paved','water','sand'].includes(a.kind)).map(a=>shaped(a.polygon));
  const bareOf=(yards:readonly Shape[],known:readonly Shape[])=>(p:Vec2)=>within(p,yards)&&!within(p,known)&&!surfaceAt(location,p.x,p.z);
  const meets=(a:Shape,b:Shape,d:number)=>a.x0<b.x1+d&&a.x1>b.x0-d&&a.z0<b.z1+d&&a.z1>b.z0-d;
  const pad=(kind:Pad['kind'],corners:Pad['corners'],y:number)=>out.pads.push({kind,corners,y});
  const ground=out.ground??=[];
  // (By square: an estate has a thousand pieces of grass.)
  const lawns=new Map<string,Shape[]>(),square=(v:number)=>Math.floor(v/40);
  const onGrass=(p:Vec2)=>within(p,lawns.get(`${square(p.x)},${square(p.z)}`)??[]);
  const sow=(g:Shape)=>{
    for(let i=square(g.x0);i<=square(g.x1);i++)for(let j=square(g.z0);j<=square(g.z1);j++){const k=`${i},${j}`;(lawns.get(k)??lawns.set(k,[]).get(k)!).push(g)}
  };
  const kerbs:Array<{a:Vec2;b:Vec2;n:Vec2}>=[];
  const roads=location.roads.map(road=>({road,box:shaped(road.centreline)}));
  for(const {road,box} of roads){
    const reach=PATCH.reach+12,here=yards.filter(y=>meets(y,box,reach));
    if(road.pavementWidth<=0||!here.length)continue;
    yield;
    const bare=bareOf(here,known.filter(k=>meets(k,box,reach)));
    const half=roadHalfWidth(road),length=road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
    for(const side of [-1,1]){
      const back=(s:number)=>half+pavementWidthAt(road,s,side),at=(s:number,off:number):Vec2=>{const p=pointAtAlong(road,s),o=side*(back(s)+off);return {x:p.x-p.direction.z*o,z:p.z+p.direction.x*o}};
      const phase=hash(`${road.id}${side}`)%YARD.every;
      let inner:Vec2[]=[],outer:Vec2[]=[],under:Vec2[]=[],pieces=0;
      const end=()=>{
        if(inner.length>2){
          const ring=[...inner,...[...outer].reverse()];
          // (Drawn on under the pavement, over the yard's own strip there: pavedGaps.ts.)
          ground.push({kind:'verge',polygon:[...under,...[...outer].reverse()]});sow(shaped(ring));
          outer.slice(1).forEach((b,i)=>{
            const a=outer[i]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,n={x:-(b.z-a.z)/l*side*YARD.kerb,z:(b.x-a.x)/l*side*YARD.kerb};
            kerbs.push({a,b,n});
          });
          if(++pieces%2)return void (inner=[],outer=[],under=[]);
          const m=outer[Math.floor(outer.length/2)]!,q=outer[Math.floor(outer.length/2)-1]!;
          out.drains.push({x:m.x+(m.x-inner[Math.floor(inner.length/2)]!.x)*.14,z:m.z+(m.z-inner[Math.floor(inner.length/2)]!.z)*.14,heading:headingFromDirection({x:m.x-q.x,z:m.z-q.z}),y:.004});
        }
        inner=[];outer=[];under=[];
      };
      for(let s=YARD.step;s<length-YARD.step;s+=YARD.step){
        const gap=(s+phase)%YARD.every<YARD.open,a=at(s,-.02),b=at(s,YARD.verge),m=at(s,YARD.verge/2),c=at(s,.4);
        if(gap||!bare(c)||!bare(b)||![c,m,b].every(p=>!inBuilding(p,.6)&&!inWay(p,.6,1.6))){end();continue}
        // (Round a sharp bend a strip would fold over itself, or over the road: a new one begins there.)
        const i0=inner.at(-1),o0=outer.at(-1),a0=inner[0],b0=outer[0];
        if(i0&&o0&&a0&&b0){
          const turned=((b.x-a.x)*(b0.x-a0.x)+(b.z-a.z)*(b0.z-a0.z))/YARD.verge**2,ahead=(p:Vec2,q:Vec2)=>((q.x-p.x)*(a.z-b.z)-(q.z-p.z)*(a.x-b.x))*side;
          if(turned<.85||Math.sign(ahead(i0,a))!==Math.sign(ahead(o0,b))||Math.hypot(b.x-o0.x,b.z-o0.z)>YARD.step*2||!bare({x:(i0.x+o0.x+a.x+b.x)/4,z:(i0.z+o0.z+a.z+b.z)/4}))end();
        }
        inner.push(a);outer.push(b);under.push(at(s,-UNDER));
        // (In pieces: each a plain shape, however the road bends.)
        if(inner.length>YARD.run){const i=inner.at(-1)!,o=outer.at(-1)!,u=under.at(-1)!;end();inner=[i];outer=[o];under=[u]}
      }
      end();
      for(let s=6;s<length-6;s+=PATCH.every){
        const h=hash(`${road.id}${side}${s}`);
        if(h%3===0)continue;
        const deep=1.2+(h>>>3)%20/10,long=1.6+(h>>>8)%40/10,off=YARD.verge+1.5+(h>>>13)%(PATCH.reach-6),ring:[Vec2,Vec2,Vec2,Vec2]=[at(s,off),at(s+long,off),at(s+long,off+deep),at(s,off+deep)];
        if(ring.every(p=>bare(p)&&!inBuilding(p,.4)&&!onGrass(p)))pad('patch',ring,.001);
      }
    }
  }
  // The kerbs once all the grass is known: where two strips meet at a corner each ends there, none runs on across the other's grass.
  for(const {a,b,n} of kerbs){
    const at=(t:number):Vec2=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}),lay=(s:number,e:number)=>{const p=at(s),q=at(e);pad('kerb',[p,q,{x:q.x+n.x,z:q.z+n.z},{x:p.x+n.x,z:p.z+n.z}],.002)};
    const open=Array.from({length:CORNER},(_,k)=>{const p=at((k+.5)/CORNER);return !onGrass({x:p.x+n.x*1.5,z:p.z+n.z*1.5})});
    if(open.every(Boolean)){lay(0,1);continue}
    for(let k=0;k<CORNER;k++)if(open[k]){let e=k;while(open[e+1])e++;lay(k/CORNER,(e+1)/CORNER);k=e}
  }
  const far=(p:Vec2)=>!roads.some(({road,box:b})=>p.x>b.x0-APRON.back&&p.x<b.x1+APRON.back&&p.z>b.z0-APRON.back&&p.z<b.z1+APRON.back&&sampleRoad(road,p.x,p.z).distance<=APRON.back),onYard=inAny(yards),onKnown=inAny(known),bare=(p:Vec2)=>onYard(p)&&!onKnown(p)&&!surfaceAt(location,p.x,p.z);
  for(const t of out.town?.buildings??[]){
    if(t.use!=='utility'||!t.palette.startsWith('sheet'))continue;
    yield;
    for(const w of t.walls){
      const len=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z);
      if(!w.facesRoad||len<9)continue;
      const u={x:(w.b.x-w.a.x)/len,z:(w.b.z-w.a.z)/len},on=(s:number,off:number):Vec2=>({x:w.a.x+u.x*s+w.out.x*off,z:w.a.z+u.z*s+w.out.z*off}),{at,wide}=doorsOf(t,len);
      const clear=(p:Vec2)=>bare(p)&&!inBuilding(p,.2)&&!onGrass(p);
      if(at.length){
        const s0=Math.max(.3,at[0]!-wide/2-1.4),s1=Math.min(len-.3,at.at(-1)!+wide/2+1.4),deep=APRON.depths.find(d=>[s0,(s0+s1)/2,s1].every(s=>[1,d/2,d].every(o=>clear(on(s,o)))));
        if(deep){
          pad('concrete',[on(s0,.02),on(s1,.02),on(s1,deep),on(s0,deep)],.004);
          const line=(a:Vec2,b:Vec2,n:Vec2)=>pad('joint',[a,b,{x:b.x+n.x*.05,z:b.z+n.z*.05},{x:a.x+n.x*.05,z:a.z+n.z*.05}],.01);
          for(let k=1,n=Math.max(1,Math.round((s1-s0)/APRON.joint));k<n;k++){const s=s0+(s1-s0)*k/n;line(on(s,.02),on(s,deep),u)}
          for(let k=1,n=Math.max(1,Math.round(deep/APRON.joint));k<n;k++)line(on(s0,deep*k/n),on(s1,deep*k/n),w.out);
        }
        for(const d of at)for(const k of [-1,1]){
          const p=on(d+k*(wide/2+.45),.7);
          if(clear(p)&&!inWay(p,1.2,1.6)&&far(p)){
            out.items.push({kind:'bollard',x:p.x,z:p.z,y:.004,heading:0});
            out.colliders.push({id:`yard-bollard-${out.items.length}`,kind:'wall',position:p,headingDeg:0,size:{width:.2,depth:.2,height:1},occludes:false,shape:'box'});
          }
        }
        const p=on(at.at(-1)!+wide/2+2.1,1.1);
        if(hash(`${t.id}-pallets`)%3&&at.at(-1)!+wide/2+2.8<len&&clear(p)&&!inWay(p,1.5,2)&&far(p)){
          out.items.push({kind:'pallets',x:p.x,z:p.z,y:.004,heading:headingFromDirection(w.out)});
          out.colliders.push({id:`yard-pallets-${out.items.length}`,kind:'wall',position:p,headingDeg:headingFromDirection(w.out)*180/Math.PI,size:{width:1.2,depth:1,height:.8},occludes:false,shape:'box'});
        }
      }
      // Spaces along the wall, between the doors.
      const taken=(s:number)=>at.some(d=>Math.abs(d-s)<wide/2+.4)||at[0]!==undefined&&s>at[0]-wide/2-2.6&&s<at[0];
      for(let s=.25;s<len-.2;s+=SPACE.wide)if(!taken(s)&&[.8,SPACE.deep/2,SPACE.deep+.4].every(o=>clear(on(s,o))))
        pad('line',[on(s-.05,.7),on(s+.05,.7),on(s+.05,.7+SPACE.deep),on(s-.05,.7+SPACE.deep)],.012);
    }
  }
  const stacks=new Map<string,Vec2[]>();
  for(const y of yards){
    if(areaOf(y.ring)<STACK.yard)continue;
    yield;
    let l=0,u:Vec2={x:1,z:0},put=0;
    y.ring.forEach((a,i)=>{const b=y.ring[(i+1)%y.ring.length]!,d=Math.hypot(b.x-a.x,b.z-a.z);if(d>l){l=d;u={x:(b.x-a.x)/d,z:(b.z-a.z)/d}}});
    const v={x:-u.z,z:u.x},heading=headingFromDirection(v),cars=out.cars,by=roads.filter(r=>meets(r.box,y,STACK.back)).map(r=>r.road);
    for(let x=y.x0+STACK.every/2;x<y.x1&&put<STACK.most;x+=STACK.every)for(let z=y.z0+STACK.every/2;z<y.z1&&put<STACK.most;z+=STACK.every){
      const h=hash(`${x.toFixed(0)},${z.toFixed(0)}-stack`);
      if(h%5>1)continue;
      const n=2+(h>>>4)%3,step=STACK.wide+STACK.gap,half=n*step/2,m={x:x+(h>>>8)%9-4,z:z+(h>>>12)%9-4},at=(i:number,j:number):Vec2=>({x:m.x+u.x*i+v.x*j,z:m.z+u.z*i+v.z*j});
      const corners=[at(0,0),at(-half,-STACK.long/2),at(half,-STACK.long/2),at(half,STACK.long/2),at(-half,STACK.long/2)];
      if(!corners.every(p=>bare(p)&&!inBuilding(p,STACK.clear)&&!inWay(p,3,4))||by.some(r=>corners.some(p=>sampleRoad(r,p.x,p.z).distance<STACK.back)))continue;
      if([out.trees,cars,location.items].some(l=>l.some(t=>Math.hypot(t.x-m.x,t.z-m.z)<half+6)))continue;
      put++;
      for(let i=0;i<n;i++){
        const p=at((i+.5)*step-half,((h>>>(16+i))%3-1)*.25);
        for(const k of new Set([-6,6].flatMap(i=>[-6,6].map(j=>`${square(p.x+i)},${square(p.z+j)}`))))(stacks.get(k)??stacks.set(k,[]).get(k)!).push(p);
        out.items.push({kind:'container',x:p.x,z:p.z,y:-.02,heading});
        out.colliders.push({id:`yard-container-${out.items.length}`,kind:'building',position:p,headingDeg:heading*180/Math.PI,size:{width:STACK.wide,depth:STACK.long,height:2.6},occludes:true,shape:'box'});
      }
    }
  }
  return p=>onGrass(p)||!!stacks.get(`${square(p.x)},${square(p.z)}`)?.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<6);
}
