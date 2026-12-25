import type {Vec2} from '../contracts';
import {insidePolygon,areaOf} from './roadGeometry';
import {triangulate} from './polygons';
import {REGIONS} from './sceneryTextures';
import {COLOURS,box,flatFace,prism,type Geometry,type RGB,type V3} from './streetscapeMesh';
import type {TownBuilding} from './townscape';

/** Churches (churches.ts) and what is no house at all: chimneys, tanks, silos, columns and castle walls. */

/** Stone is the brick's photo laid large (metres), in stone's colour; brick as everywhere else. */
const BLOCK=2.1,BRICK=.9;
const GLASS:RGB=[.2,.24,.3],TRACERY:RGB=[.74,.71,.64],WOOD:RGB=[.3,.19,.12],LOUVRE:RGB=[.2,.19,.18],LEAD:RGB=[.42,.44,.46];
interface Parts{brick:Geometry;roof:Geometry;detail:Geometry}
type Face=(points:V3[],uvs:Array<[number,number]>,out:V3)=>void;

/** Walls in the building's own material; `uvs` in metres. */
function walling(b:Parts,t:TownBuilding):Face{
  const stone=t.palette==='stone',tile=stone?BLOCK:BRICK,colour:RGB=stone?[.93,.88,.78]:t.palette==='concrete'?COLOURS.concrete:COLOURS[t.palette];
  return stone||t.palette.endsWith('brick')?(points,uvs,out)=>b.brick.polygon(points,uvs.map(([u,v])=>[u/tile,v/tile]),colour,out):(points,_,out)=>b.detail.flat(points,colour,out);
}
/** A pointed opening `w` wide and `h` high to its point, its middle `s` along the wall and its sill at `y`, with a stone surround. */
function pointed(g:Geometry,P:(s:number,h:number,off:number)=>V3,s:number,y:number,w:number,h:number,out:V3,fill:RGB=GLASS,mullion=true,proud=1):void{
  const arch=(k:number,off:number,colour:RGB)=>{
    const a=w/2+k,top=y+h+k*1.3,spring=y+Math.max(.2,h-w*.95);
    g.flat([P(s-a,y-k,off),P(s+a,y-k,off),P(s+a,spring,off),P(s+a*.62,(spring+top)/2+w*.12,off),P(s,top,off),P(s-a*.62,(spring+top)/2+w*.12,off),P(s-a,spring,off)],colour,out);
  };
  // (Far-off ones stand further out, or the two flicker into one another.)
  arch(.14,.03*proud,TRACERY);arch(0,.05*proud,fill);
  if(mullion&&w>=1)g.flat([P(s-.05,y,.06),P(s+.05,y,.06),P(s+.05,y+h*.9,.06),P(s-.05,y+h*.9,.06)],TRACERY,out);
}
/** A door in a pointed arch. */
const archedDoor=(g:Geometry,P:(s:number,h:number,off:number)=>V3,s:number,y:number,wide:number,out:V3)=>pointed(g,P,s,y+.02,wide,wide*1.75,out,WOOD,false);

function lid(g:Geometry,ring:readonly Vec2[],y:number,colour:RGB):void{
  const t=triangulate(ring);
  for(let i=0;i<t.length;i+=3)g.flat([t[i]!,t[i+1]!,t[i+2]!].map(k=>[ring[k]!.x,y,ring[k]!.z] as V3),colour,[0,1,0]);
}
/** The outline's walls from the ground to `high`, each given to `each` for what is on it. */
function walls(t:TownBuilding,face:Face,high:number,each:(P:(s:number,h:number,off:number)=>V3,length:number,out:V3,wall:TownBuilding['walls'][number])=>void):void{
  for(const w of t.walls){
    const l=Math.hypot(w.b.x-w.a.x,w.b.z-w.a.z),d={x:(w.b.x-w.a.x)/l,z:(w.b.z-w.a.z)/l},out:V3=[w.out.x,0,w.out.z];
    const P=(s:number,h:number,off:number):V3=>[w.a.x+d.x*s+w.out.x*off,h,w.a.z+d.z*s+w.out.z*off];
    face([P(0,t.y,0),P(l,t.y,0),P(l,t.y+high,0),P(0,t.y+high,0)],[[0,0],[l,0],[l,high],[0,high]],out);
    each(P,l,out,w);
  }
}

export function churchMesh(b:Parts,t:TownBuilding):void{
  const plan=t.church!,y0=t.y,face=walling(b,t),g=b.detail,low=t.detail==='low',tile:RGB=COLOURS[t.roofColour];
  walls(t,face,plan.walls,(P,l,out,w)=>{
    if(plan.flat)g.flat([P(0,y0+plan.walls-.2,.05),P(l,y0+plan.walls-.2,.05),P(l,y0+plan.walls+.1,.05),P(0,y0+plan.walls+.1,.05)],TRACERY,out);
    if(low&&!w.facesRoad||l<2.6||plan.walls<2.6)return;
    const n=Math.max(1,Math.floor(l/3.9)),high=Math.min(plan.walls-2.1,plan.style==='church'?Math.max(4.2,plan.walls*.6):3),wide=Math.min(1.7,Math.max(.7,high*.36));
    for(let i=0;i<n;i++){
      const s=(i+.5)*l/n;
      // (None behind the door.)
      if(plan.door){const p=P(s,0,0);if(Math.hypot(p[0]-plan.door.at.x,p[2]-plan.door.at.z)<2)continue}
      pointed(g,P,s,y0+1.4,wide,Math.max(1.1,high),out);
    }
  });
  if(plan.flat)lid(g,t.ring,y0+plan.walls-.02,LEAD);
  for(const r of plan.roofs){
    const a=r.along,c={x:-a.z,z:a.x},V=(u:number,v:number,h:number):V3=>[r.c.x+a.x*u+c.x*v,y0+h,r.c.z+a.z*u+c.z*v];
    const slope=Math.hypot(r.wide,r.ridge-r.eaves),over=.25,drop=over*(r.ridge-r.eaves)/r.wide;
    for(const s of [-1,1]){
      b.roof.polygon([V(-r.half-.12,s*(r.wide+over),r.eaves-drop),V(r.half+.12,s*(r.wide+over),r.eaves-drop),V(r.half+.12,0,r.ridge),V(-r.half-.12,0,r.ridge)],
        [[0,0],[r.half*2,0],[r.half*2,slope],[0,slope]],tile,[c.x*s,1,c.z*s]);
      const rise=r.eaves-plan.walls;
      if(rise>.12){
        const out:V3=[c.x*s,0,c.z*s];
        face([V(-r.half,s*r.wide,plan.walls),V(r.half,s*r.wide,plan.walls),V(r.half,s*r.wide,r.eaves),V(-r.half,s*r.wide,r.eaves)],[[0,0],[r.half*2,0],[r.half*2,rise],[0,rise]],out);
        if(rise>=1.8&&!low)for(let i=0,n=Math.floor(r.half*2/4);i<n;i++)
          pointed(g,(u,h,off)=>[r.c.x+a.x*(u-r.half)+c.x*s*(r.wide+off),h,r.c.z+a.z*(u-r.half)+c.z*s*(r.wide+off)],(i+.5)*r.half*2/n,y0+plan.walls+.5,Math.min(1.2,rise*.5),rise-.9,out,GLASS,false);
      }
      // The gable at this end, from the walls to the ridge.
      const out:V3=[a.x*s,0,a.z*s],u=s*r.half,base=Math.min(plan.walls,r.eaves);
      face([V(u,-r.wide,base),V(u,r.wide,base),V(u,r.wide,r.eaves),V(u,0,r.ridge),V(u,-r.wide,r.eaves)],[[0,0],[r.wide*2,0],[r.wide*2,r.eaves-base],[r.wide,r.ridge-base],[0,r.eaves-base]],out);
      const beyond=V(s*(r.half+.8),0,0);
      if(r.ridge-r.eaves>2.4&&!insidePolygon({x:beyond[0],z:beyond[2]},t.ring))
        pointed(g,(v,h,off)=>[r.c.x+a.x*s*(r.half+off)+c.x*v,h,r.c.z+a.z*s*(r.half+off)+c.z*v],0,y0+r.eaves-.2,Math.min(1.8,r.wide*.45),(r.ridge-r.eaves)*.55,out);
    }
  }
  if(plan.tower){
    const {c,along:a,half:h,height,spire,lantern=0}=plan.tower,great=height>40,s={x:-a.z,z:a.x},V=(u:number,v:number,y:number):V3=>[c.x+a.x*u+s.x*v,y0+y,c.z+a.z*u+s.z*v];
    for(const [d,e] of [[a,s],[s,a],[{x:-a.x,z:-a.z},s],[{x:-s.x,z:-s.z},a]] as const){
      const out:V3=[d.x,0,d.z],P=(k:number,y:number,off:number):V3=>[c.x+d.x*(h+off)+e.x*k,y,c.z+d.z*(h+off)+e.z*k];
      face([P(-h,y0,0),P(h,y0,0),P(h,y0+height,0),P(-h,y0+height,0)],[[0,0],[h*2,0],[h*2,height],[0,height]],out);
      // (A course of stone at each stage of it, and a small window.)
      const stages=Math.max(1,Math.round(height*.62/11));
      for(const y of [...Array.from({length:stages},(_,k)=>height*.62*(k+1)/stages),height-.9])g.flat([P(-h-.1,y0+y,.1),P(h+.1,y0+y,.1),P(h+.1,y0+y+.25,.1),P(-h-.1,y0+y+.25,.1)],TRACERY,out);
      // The belfry's openings, and a small window below them.
      const open=Math.min(height*.22,h*1.9);
      for(const k of h>=2.6?[-.42,.42]:[0])pointed(g,P,k*h,y0+height*.66,h*.42,open,out,LOUVRE,false,4);
      // (A great tower has tall windows in each stage, side by side, between buttresses at its corners.)
      if(great){
        for(let k=0;k<stages;k++)for(const x of [-.36,.36])pointed(g,P,x*h,y0+height*.62*(k+.2)/stages,h*.46,height*.62/stages*.55,out,GLASS,false,4);
        for(const x of [-1,1]){const u=x*(h-.5);face([P(u-.7,y0,.5),P(u+.7,y0,.5),P(u+.7,y0+height*.94,.5),P(u-.7,y0+height*.94,.5)],[[0,0],[1.4,0],[1.4,height*.94],[0,height*.94]],out);
          for(const v of [-.7,.7]){const q=u+v,n:V3=[e.x*Math.sign(v),0,e.z*Math.sign(v)];face([P(q,y0,0),P(q,y0,.5),P(q,y0+height*.94,.5),P(q,y0+height*.94,0)],[[0,0],[.5,0],[.5,height*.94],[0,height*.94]],n)}}
      }else for(let k=0;k<stages;k++)pointed(g,P,0,y0+height*.62*(k+.68)/stages,h*.32,h*.85,out,GLASS,false,4);
    }
    g.flat([V(-h,-h,height-.3),V(h,-h,height-.3),V(h,h,height-.3),V(-h,h,height-.3)],LEAD,[0,1,0]);
    // Its corners rise in pinnacles; a spire, eight-sided, from inside its parapet.
    for(const i of [-1,1])for(const j of [-1,1]){const p=V(i*(h-.25),j*(h-.25),0);prism(g,p[0],p[2],y0+height-.3,Math.min(3.2,h*.75),.26,.03,TRACERY,4)}
    if(lantern){
      // Eight sides, each with a tall opening the light comes through, a course round its head and a pinnacle at every corner.
      const r=h*.74,flat=r*Math.cos(Math.PI/8),wide=r*Math.sin(Math.PI/8);
      prism(g,c.x,c.z,y0+height-.3,lantern,r,r*.97,COLOURS.ashlar,8);
      prism(g,c.x,c.z,y0+height+lantern-.9,.35,r*1.03,r*1.03,TRACERY,8);
      for(let i=0;i<8;i++){
        const t=(i+.5)*Math.PI/4,d={x:Math.cos(t),z:Math.sin(t)},k=i*Math.PI/4;
        pointed(g,(u,y,off)=>[c.x+d.x*(flat+off)-d.z*u,y,c.z+d.z*(flat+off)+d.x*u],0,y0+height+lantern*.12,wide*1.1,lantern*.6,[d.x,0,d.z],LOUVRE,false,4);
        prism(g,c.x+Math.cos(k)*r,c.z+Math.sin(k)*r,y0+height+lantern-.6,2.4,.24,.03,TRACERY,4);
      }
    }
    if(spire>0)prism(g,c.x,c.z,y0+height-.3,spire,h*.92,.05,[.7,.67,.6],8);
  }
  if(plan.dome){
    const {c,radius:r}=plan.dome,colour:RGB=/masjid|mosque|islamic|muslim|jam[ei]\b/i.test(t.name??'')?[.35,.5,.42]:[.9,.89,.85];
    prism(g,c.x,c.z,y0+plan.walls-.05,.7,r*1.02,r*1.02,TRACERY,12);
    for(let k=0;k<4;k++){const [p,q]=[k/4*Math.PI/2,(k+1)/4*Math.PI/2];prism(g,c.x,c.z,y0+plan.walls+.65+Math.sin(p)*r,(Math.sin(q)-Math.sin(p))*r,Math.cos(p)*r,Math.max(.02,Math.cos(q)*r),colour,12)}
    prism(g,c.x,c.z,y0+plan.walls+.6+r,.9,.06,.03,[.8,.68,.3],4);
  }
  if(plan.door){
    const {at,out}=plan.door,d={x:-out.z,z:out.x},off0=plan.tower?.02:0;
    archedDoor(g,(s,y,off)=>[at.x+d.x*s+out.x*(off+off0),y,at.z+d.z*s+out.z*(off+off0)],0,y0,Math.min(1.9,plan.walls*.5),[out.x,0,out.z]);
  }
}

/** A round wall, narrowing from `r0` to `r1`, in the brick's own texture. */
function round(g:Geometry,c:Vec2,y:number,high:number,r0:number,r1:number,colour:RGB,sides:number):void{
  const step=2*Math.PI*r0/sides;
  for(let i=0;i<sides;i++){
    const [p,q]=[i/sides*Math.PI*2,(i+1)/sides*Math.PI*2],m=(p+q)/2;
    g.polygon([[c.x+Math.cos(p)*r0,y,c.z+Math.sin(p)*r0],[c.x+Math.cos(q)*r0,y,c.z+Math.sin(q)*r0],[c.x+Math.cos(q)*r1,y+high,c.z+Math.sin(q)*r1],[c.x+Math.cos(p)*r1,y+high,c.z+Math.sin(p)*r1]],
      [[i*step/BRICK,0],[(i+1)*step/BRICK,0],[(i+1)*step/BRICK,high/BRICK],[i*step/BRICK,high/BRICK]],colour,[Math.cos(m),0,Math.sin(m)]);
  }
}
const disc=(c:Vec2,r:number,sides:number):Vec2[]=>Array.from({length:sides},(_,i)=>({x:c.x+Math.cos(i/sides*Math.PI*2)*r,z:c.z+Math.sin(i/sides*Math.PI*2)*r}));

export function structureMesh(b:Parts,t:TownBuilding):void{
  const g=b.detail,y0=t.y,H=t.height,area=areaOf(t.ring),n=t.ring.length,c={x:t.ring.reduce((s,p)=>s+p.x,0)/n,z:t.ring.reduce((s,p)=>s+p.z,0)/n},r=Math.sqrt(area/Math.PI);
  if(t.structure==='chimney'){
    // A mill's stack: a brick shaft, narrower to the top, a collar round its head.
    const base=Math.max(1.2,Math.min(r,H*.075)),top=base*.62,colour=COLOURS['red-brick'];
    round(b.brick,c,y0,H,base,top,colour,14);
    round(b.brick,c,y0+H*.93,H*.035,top*1.22,top*1.22,colour,14);round(b.brick,c,y0+H*.965,H*.035,top*1.12,top*1.08,[.5,.3,.24],14);
    lid(g,disc(c,top*1.22,14),y0+H*.965,COLOURS.stone);lid(g,disc(c,top*1.08,14),y0+H,[.1,.1,.1]);
  }else if(t.structure==='tank'||t.structure==='silo'){
    const sides=t.structure==='silo'?14:20,colour=t.structure==='silo'?COLOURS['sheet-grey']:COLOURS['sheet-pale'];
    for(let i=0;i<sides;i++){
      const [p,q]=[i/sides*Math.PI*2,(i+1)/sides*Math.PI*2],m=(p+q)/2,out:V3=[Math.cos(m),0,Math.sin(m)];
      const quad=(y:number,h:number,k:number):[V3,V3,V3,V3]=>[[c.x+Math.cos(p)*k,y,c.z+Math.sin(p)*k],[c.x+Math.cos(q)*k,y,c.z+Math.sin(q)*k],[c.x+Math.cos(q)*k,y+h,c.z+Math.sin(q)*k],[c.x+Math.cos(p)*k,y+h,c.z+Math.sin(p)*k]];
      if(t.structure==='silo')g.regionQuad(quad(y0,H*.9,r),REGIONS.cladding,colour,out);
      else{g.flat(quad(y0,H,r),colour,out);for(const k of [.33,.66,1])g.flat(quad(y0+H*k-.25,.25,r+.06),COLOURS['sheet-grey'],out)}
    }
    if(t.structure==='silo')prism(g,c.x,c.z,y0+H*.9,H*.1,r*1.03,.3,COLOURS['sheet-pale'],sides);
    else lid(g,disc(c,r,sides),y0+H-.02,COLOURS['sheet-pale']);
  }else if(t.structure==='column'){
    // A plinth, a tall round shaft, a capital, and the figure on it.
    const w=Math.min(Math.sqrt(area),H*.24),f={x:0,z:-1},stone=COLOURS.ashlar,shaft=Math.min(w*.26,H*.055);
    box(g,c,y0,f,w,w,H*.05,flatFace(stone));box(g,c,y0+H*.05,f,w*.7,w*.7,H*.12,flatFace(stone));
    prism(g,c.x,c.z,y0+H*.17,H*.65,shaft,shaft*.84,stone,14);
    box(g,c,y0+H*.82,f,shaft*2.6,shaft*2.6,H*.025,flatFace(stone));box(g,c,y0+H*.845,f,shaft*1.4,shaft*1.4,H*.045,flatFace(stone));
    prism(g,c.x,c.z,y0+H*.89,H*.11,shaft*.5,shaft*.28,stone,7);
  }else{
    // Plain stone: battlements round the top, and a narrow slit or two in each wall.
    const face=walling(b,t),teeth=H>=6;
    walls(t,face,H,(P,l,out,w)=>{
      g.flat([P(0,y0+H-.25,.06),P(l,y0+H-.25,.06),P(l,y0+H,.06),P(0,y0+H,.06)],TRACERY,out);
      if(teeth&&l>1.5){
        const d={x:(w.b.x-w.a.x)/l,z:(w.b.z-w.a.z)/l},k=Math.max(2,Math.round(l/2));
        for(let i=0;i<k;i++){const s=(i+.5)*l/k,p=P(s,0,-.22);box(g,{x:p[0],z:p[2]},y0+H,{x:-d.z,z:d.x},l/k*.55,.42,.75,flatFace([.8,.76,.67]))}
      }
      if(l>=3.2)for(let y=3;y<H-2.4;y+=5.5)pointed(g,P,l/2,y0+y,.4,1.3,out,LOUVRE,false,3);
    });
    lid(g,t.ring,y0+H-.3,LEAD);
  }
}
