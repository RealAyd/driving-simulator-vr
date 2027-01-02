import {Color3,DynamicTexture,Mesh,StandardMaterial,Texture,TransformNode,VertexData,type Scene} from '../engine/babylon';
import type {Vec2} from '../contracts';
import {mapWorldUVs} from '../world/surfaces';
import {packed} from '../world/packed';
import type {Steps} from '../world/steps';
import {barrier,type Line,type MotorwayLayout,type SignKind} from './layout';
import {SIGNAL_LIMIT,signalPlaces} from './coach';

/**
 * The motorway drawn: both carriageways with their hard shoulders, the slip roads, the lines and studs, the barrier between,
 * the roads over it, the blue signs and the countdown markers (Traffic Signs Regulations: white edge lines, lane lines of 2 m
 * with 7 m between, the wide broken line beside a joining or leaving lane, chevrons at the nose); and, for the lesson that has
 * them, the lane signals on their gantries. In lengths of road, so that only what is in view is drawn.
 */
export interface BuiltMotorway{/** The lane signals are there only for the lesson about them. */showSignals(on:boolean):void;dispose():void}
type V=readonly [number,number,number];
type RGB=readonly [number,number,number];
/** How long a length of it is (metres). */
const LENGTH=900;
const PAINT=.012,STUD=.016;

/** Flat-shaded faces gathered by length of road. */
class Faces{
  private readonly of=new Map<number,{positions:number[];normals:number[];colors:number[];indices:number[];uvs:number[]}>();
  constructor(private readonly coloured:boolean){}
  quad(s:number,a:V,b:V,c:V,d:V,rgb:RGB=[1,1,1],uv?:readonly [number,number,number,number]):void{
    const k=Math.floor(s/LENGTH);let m=this.of.get(k);if(!m)this.of.set(k,m={positions:[],normals:[],colors:[],indices:[],uvs:[]});
    const n=m.positions.length/3,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
    let nx=u[1]!*v[2]!-u[2]!*v[1]!,ny=u[2]!*v[0]!-u[0]!*v[2]!,nz=u[0]!*v[1]!-u[1]!*v[0]!;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    for(const p of [a,b,c,d]){m.positions.push(...p);m.normals.push(nx,ny,nz);m.colors.push(rgb[0],rgb[1],rgb[2],1)}
    const [u0,v0,u1,v1]=uv??[0,0,1,1];m.uvs.push(u0,v0,u1,v0,u1,v1,u0,v1);
    // (Babylon's front faces are wound the other way from the normal's.)
    m.indices.push(n,n+2,n+1,n,n+3,n+2);
  }
  /** A flat strip on the ground, its corners anticlockwise from above or not: always facing up. */
  flat(s:number,a:Vec2,b:Vec2,c:Vec2,d:Vec2,y:number,rgb?:RGB):void{
    const up=(b.z-a.z)*(d.x-a.x)-(b.x-a.x)*(d.z-a.z)>0,v=(p:Vec2):V=>[p.x,y,p.z];
    if(up)this.quad(s,v(a),v(b),v(c),v(d),rgb);else this.quad(s,v(a),v(d),v(c),v(b),rgb);
  }
  /** A box: its middle on the ground, the way it faces, half its width and depth, and from y0 to y1. */
  box(s:number,x:number,z:number,heading:number,w:number,d:number,y0:number,y1:number,rgb:RGB):void{
    const f={x:Math.sin(heading),z:-Math.cos(heading)},r={x:Math.cos(heading),z:Math.sin(heading)};
    const p=(i:number,j:number,y:number):V=>[x+r.x*w*i+f.x*d*j,y,z+r.z*w*i+f.z*d*j];
    this.quad(s,p(-1,-1,y0),p(1,-1,y0),p(1,-1,y1),p(-1,-1,y1),rgb);this.quad(s,p(1,1,y0),p(-1,1,y0),p(-1,1,y1),p(1,1,y1),rgb);
    this.quad(s,p(1,-1,y0),p(1,1,y0),p(1,1,y1),p(1,-1,y1),rgb);this.quad(s,p(-1,1,y0),p(-1,-1,y0),p(-1,-1,y1),p(-1,1,y1),rgb);
    this.quad(s,p(-1,-1,y1),p(1,-1,y1),p(1,1,y1),p(-1,1,y1),rgb);this.quad(s,p(-1,1,y0),p(1,1,y0),p(1,-1,y0),p(-1,-1,y0),rgb);
  }
  meshes(scene:Scene,name:string,material:StandardMaterial,parent:TransformNode):Mesh[]{
    return [...this.of].map(([k,d])=>{
      const mesh=new Mesh(`${name}-${k}`,scene),data=new VertexData();
      data.positions=d.positions;data.normals=d.normals;data.indices=d.indices;data.uvs=d.uvs;if(this.coloured)data.colors=d.colors;
      packed(data).applyToMesh(mesh);mesh.material=material;mesh.parent=parent;mesh.isPickable=false;mesh.freezeWorldMatrix();
      return mesh;
    });
  }
}

const STEEL:RGB=[1,1,1],GROOVE:RGB=[.42,.44,.46],CONCRETE:RGB=[.68,.67,.63],GRASS:RGB=[.3,.42,.24],POST:RGB=[.5,.52,.53],DARK:RGB=[.1,.11,.12];

export function* motorwaySteps(scene:Scene,road:MotorwayLayout,root:TransformNode,tarmac:StandardMaterial,white:StandardMaterial):Steps<BuiltMotorway>{
  const own=new TransformNode('motorway',scene);own.parent=root;
  const ground=new Faces(false),paint=new Faces(false),things=new Faces(true),studs=new Faces(true);
  const at=(line:Line,s:number,lat:number)=>line.point(Math.max(0,Math.min(line.length,s)),lat);
  const strip=(into:Faces,line:Line,from:number,to:number,left:(s:number)=>number,right:(s:number)=>number,y:number,step=10)=>{
    for(let s=from;s<to;s+=step){const e=Math.min(to,s+step);into.flat(s,at(line,s,left(s)),at(line,e,left(e)),at(line,e,right(e)),at(line,s,right(s)),y)}
  };
  /** A line along at `lat`, whole or broken. */
  const along=(line:Line,from:number,to:number,lat:(s:number)=>number,width:number,mark=0,gap=0)=>{
    if(!mark)strip(paint,line,from,to,s=>lat(s)-width/2,s=>lat(s)+width/2,PAINT);
    else for(let s=from;s+mark<=to;s+=mark+gap)paint.flat(s,at(line,s,lat(s)-width/2),at(line,s+mark,lat(s+mark)-width/2),at(line,s+mark,lat(s+mark)+width/2),at(line,s,lat(s)+width/2),PAINT);
  };
  const stud=(line:Line,from:number,to:number,lat:(s:number)=>number,rgb:RGB,every=18)=>{
    for(let s=from;s<to;s+=every)studs.flat(s,at(line,s,lat(s)-.05),at(line,s+.1,lat(s)-.05),at(line,s+.1,lat(s)+.05),at(line,s,lat(s)+.05),STUD,rgb);
  };
  const {left,right,join:j,leave:v,shoulder,lane}=road,L=road.driven.length,edge=(s:number)=>road.edgeAt(s);

  // ---- The carriageways ----
  for(const line of [road.driven,road.other]){
    const mine=line===road.driven,out=mine?edge:()=>left;
    strip(ground,line,0,line.length,s=>out(s)-shoulder,()=>right+.9,0,5);
    for(let k=1;k<road.lanes;k++){const lat=left+k*lane;along(line,2,line.length,()=>lat,.15,2,7);stud(line,7.5,line.length,()=>lat,[.95,.95,.92])}
    along(line,0,line.length,()=>right+.1,.2);stud(line,3,line.length,()=>right+.32,[.95,.62,.12]);
    if(!mine){along(line,0,line.length,()=>left-.1,.2);stud(line,3,line.length,()=>left-.32,[.85,.13,.1])}
    yield;
  }
  // The left edge line goes round the joining and leaving lanes; between them and the left lane, the wide broken line, and green studs.
  const border=(s:number)=>edge(s)-.1,plain=()=>left-.1;
  const gap=(line:Line,s:number)=>{const p=line.point(s,lane/2+.1),q=road.driven.find(p.x,p.z);return q?{s:q.s,gap:left-.1-q.lat}:null};
  // (Where the slip road's own edge line meets the motorway's: the tip of the chevrons.)
  const tip=(line:Line,join:boolean)=>{let best=join?j.nose:v.nose;for(let s=0;s<line.length;s+=2){const g=gap(line,s);if(g&&g.gap<.25){best=g.s;if(join)break}}return best};
  const tipOn=Math.min(j.nose+10,tip(road.on,true)),tipOff=Math.max(v.nose-10,(()=>{for(let s=road.off.find(...xz(at(road.driven,v.nose-20,road.beside)))?.s??0;s<road.off.length;s+=2){const g=gap(road.off,s);if(g&&g.gap>.25)return g.s}return v.nose})());
  along(road.driven,0,tipOn,plain,.2);along(road.driven,tipOff,L,plain,.2);
  along(road.driven,j.nose,j.taper,border,.2);along(road.driven,j.taper,v.taper,plain,.2);along(road.driven,v.taper,v.nose,border,.2);
  along(road.driven,tipOn+1,j.taper-20,plain,.3,1,1);along(road.driven,v.taper+15,tipOff-1,plain,.3,1,1);
  stud(road.driven,0,j.nose,()=>left-.32,[.85,.13,.1]);stud(road.driven,j.taper,v.taper,()=>left-.32,[.85,.13,.1]);stud(road.driven,v.nose,L,()=>left-.32,[.85,.13,.1]);
  stud(road.driven,tipOn,j.taper,()=>left-.35,[.15,.7,.3],9);stud(road.driven,v.taper,tipOff,()=>left-.35,[.15,.7,.3],9);
  yield;
  // ---- The slip roads, with their own hard shoulders, and the chevrons between them and the motorway ----
  for(const line of [road.on,road.off]){
    const first=line===road.on,noseAt=line.find(...xz(at(road.driven,first?j.nose:v.nose,road.beside)),undefined,30)?.s??0;
    const from=first?0:noseAt-5,to=first?noseAt+5:line.length;
    const two=(s:number)=>first?0:lane*Math.max(0,Math.min(1,(s-road.twoFrom)/40));
    // (Behind where the lesson begins, back towards the junction.)
    strip(ground,line,from,to,s=>-lane/2-road.slipShoulder(line,s),s=>lane/2+.6+two(s),.001,5);
    along(line,from,to-(first?0:1),()=>-lane/2-.1,.2);along(line,from,to-(first?0:1),s=>lane/2+.1+two(s),.2);
    if(!first){along(line,road.twoFrom+42,line.length-3,()=>lane/2,.15,2,4);
      // Give way at its end: the double broken line across, and the triangle before it.
      for(const back of [0,.35])for(let x=-lane/2;x<lane*1.5-.3;x+=.9){const a=line.point(line.length-back,x),b=line.point(line.length-back,x+.6),c=line.point(line.length-back-.2,x+.6),d=line.point(line.length-back-.2,x);paint.flat(line.length+(first?0:v.nose),a,b,c,d,PAINT)}
    }
    // Between its right edge and the motorway's left, from the nose back to where there is grass.
    for(let s=from;s<to;s+=2.5){
      const a=gap(line,s),b=gap(line,s+2.5);if(!a||!b||a.gap<.3||b.gap<.3||a.gap>7)continue;
      const p=line.point(s,lane/2),q=line.point(s+2.5,lane/2),m=at(road.driven,a.s,left),n=at(road.driven,b.s,left);
      ground.flat(a.s,p,q,n,m,.0005);
    }
    for(let s=from;s<to;s+=9){
      // (A chevron's two arms, pointing at the traffic that parts or meets there.)
      const back=first?-1:1,g=gap(line,s),h=gap(line,s+back*2.2);if(!g||!h||g.gap<.9||g.gap>7)continue;
      const sl=line.point(s,lane/2+.2),mw=at(road.driven,g.s,left-.2),mid={x:(sl.x+mw.x)/2,z:(sl.z+mw.z)/2},hd=line.point(s).heading,f={x:Math.sin(hd)*-back,z:-Math.cos(hd)*-back},reach=Math.min(2.6,g.gap*.5);
      for(const e of [sl,mw])paint.flat(g.s,e,{x:e.x+f.x*.9,z:e.z+f.z*.9},{x:mid.x+f.x*(reach+.9),z:mid.z+f.z*(reach+.9)},{x:mid.x+f.x*reach,z:mid.z+f.z*reach},PAINT);
    }
    yield;
  }
  // ---- The barrier between the carriageways: a steel beam both sides of its posts ----
  {const line=barrier(road,8);
    line.slice(1).forEach((b,i)=>{
      const a=line[i]!,s=5+i*8,l=Math.hypot(b.x-a.x,b.z-a.z)||1,r={x:-(b.z-a.z)/l,z:(b.x-a.x)/l},h=Math.atan2(b.x-a.x,-(b.z-a.z));
      for(const side of [1,-1]){
        const p=(q:Vec2,o:number):Vec2=>({x:q.x+r.x*side*o,z:q.z+r.z*side*o}),v3=(q:Vec2,y:number):V=>[q.x,y,q.z];
        const A=p(a,.2),B=p(b,.2),[from,to]=side>0?[A,B]:[B,A];
        // (Its two ridges, and the groove between in shade: one flat grey was lost against the road behind it.)
        for(const [y0,y1,rgb] of [[.42,.53,STEEL],[.53,.65,GROOVE],[.65,.8,STEEL]] as const){
          things.quad(s,v3(from,y0),v3(to,y0),v3(to,y1),v3(from,y1),rgb);things.quad(s,v3(to,y0),v3(from,y0),v3(from,y1),v3(to,y1),rgb);
        }
      }
      things.box(s,a.x,a.z,h,.07,.07,0,.74,POST);
    });
  }
  yield;
  // ---- Roads over it: the deck and its parapets, a pier in the middle, and the banks it comes up on ----
  for(const b of road.place.bridges){
    const q=road.driven.find(b.x,b.z);if(!q)continue;
    const h=b.headingDeg*Math.PI/180,f={x:Math.sin(h),z:-Math.cos(h)},r={x:Math.cos(h),z:Math.sin(h)},w=b.width/2+1,s=q.s;
    // (Square across it is 90 degrees: a road over at a slant needs a longer deck.)
    const across=road.driven.point(q.s),slant=Math.max(.45,Math.abs(Math.sin(h-across.heading))),sign=Math.sin(h-across.heading)>0?1:-1;
    const near=-(-left+shoulder+5)/slant,far=((road.other.find(b.x,b.z,undefined,60)?16:16)-left+shoulder+5)/slant;
    const ends=[near*sign,far*sign],mid=(ends[0]!+ends[1]!)/2,half=Math.abs(ends[1]!-ends[0]!)/2,c={x:b.x+f.x*mid,z:b.z+f.z*mid};
    things.box(s,c.x,c.z,h,w,half,5.5,6.4,CONCRETE);
    for(const e of [-1,1])things.box(s,c.x+r.x*e*(w-.15),c.z+r.z*e*(w-.15),h,.15,half,6.4,7.4,CONCRETE);
    const pier={x:b.x+f.x*8/slant*sign,z:b.z+f.z*8/slant*sign};
    for(const e of [-.6,.6])things.box(s,pier.x+r.x*e*w,pier.z+r.z*e*w,h,.4,.4,0,5.5,CONCRETE);
    for(const [k,end] of ends.entries()){
      const dir=Math.sign(end)||1,x0=b.x+f.x*end,z0=b.z+f.z*end;
      things.box(s,x0,z0,h,w,.5,0,5.5,CONCRETE);
      // (Not over the slip road: the bank ends short of it.)
      let long=46;
      if(k===0)for(let d=6;d<46;d+=2){const p={x:x0+f.x*dir*d,z:z0+f.z*dir*d};if([road.on,road.off].some(l=>{const g=l.find(p.x,p.z,undefined,60);return !!g&&Math.abs(g.lat)<w+13})){long=d;break}}
      const top=(e:number,d:number):V=>[x0+f.x*dir*d+r.x*e*w,d?.02:6.4,z0+f.z*dir*d+r.z*e*w],foot=(e:number,d:number):V=>[x0+f.x*dir*d+r.x*e*(w+(d?0:9)),-.02,z0+f.z*dir*d+r.z*e*(w+(d?0:9))];
      const face=(a:V,b2:V,c2:V,d2:V)=>{things.quad(s,a,b2,c2,d2,GRASS);things.quad(s,b2,a,d2,c2,GRASS)};
      face(top(-1,0),top(1,0),top(1,long),top(-1,long));
      face(foot(-1,0),top(-1,0),top(-1,long),foot(-1,long));face(foot(1,0),top(1,0),top(1,long),foot(1,long));
      face(foot(-1,0),top(-1,0),top(1,0),foot(1,0));
    }
    yield;
  }

  // ---- Signs: each face drawn on a shared sheet ----
  const sheet=new SignSheet(scene),faces=new Faces(false);
  /** A board facing the traffic at (x, z): its middle, width and height, and the bottom's height. */
  const board=(into:Faces,s:number,p:{x:number;z:number;heading:number},w:number,h:number,y:number,uv:readonly [number,number,number,number],turned=0)=>{
    const a=p.heading+turned,r={x:Math.cos(a),z:Math.sin(a)},b={x:-Math.sin(a),z:Math.cos(a)},k=(i:number,yy:number,o=0):V=>[p.x+r.x*w/2*i+b.x*o,yy,p.z+r.z*w/2*i+b.z*o];
    into.quad(s,k(-1,y,.06),k(1,y,.06),k(1,y+h,.06),k(-1,y+h,.06),undefined,uv);
    things.quad(s,k(1,y),k(-1,y),k(-1,y+h),k(1,y+h),[.45,.47,.48]);
  };
  for(const sign of road.signs){
    const art=signArt(sign.kind,road);if(!art)continue;
    const p=road.driven.point(sign.s,sign.lat),uv=sheet.add(art.w*art.px,art.h*art.px,art.draw);
    board(faces,sign.s,p,art.w,art.h,art.y,uv);
    for(const e of art.w>2?[-.32,.32]:[0])things.box(sign.s,p.x+Math.cos(p.heading)*art.w*e-Math.sin(p.heading)*-.12,p.z+Math.sin(p.heading)*art.w*e+Math.cos(p.heading)*-.12,p.heading,.07,.07,0,art.y+art.h*.9,POST);
  }
  // ---- The lane signals, for the lesson about them ----
  const gantry=new TransformNode('motorway-signals',scene);gantry.parent=own;
  const frame=new Faces(true),lit=new Faces(false);
  {const [from,to]=signalPlaces(road),fifty=sheet.add(160,160,limitSign(SIGNAL_LIMIT)),cross=sheet.add(160,160,redX),end=sheet.add(160,160,endSign);
    for(const [s,shows] of [[from,[fifty,fifty,cross]],[(from+to)/2,[fifty,fifty,cross]],[to,[end,end,end]]] as const){
      const a=road.driven.point(s,left-shoulder-1.6),b=road.driven.point(s,right+2.4),h=a.heading,mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2},wide=Math.hypot(b.x-a.x,b.z-a.z)/2;
      for(const e of [a,b])frame.box(s,e.x,e.z,h,.2,.2,0,7.9,POST);
      frame.box(s,mid.x,mid.z,h,wide,.3,7,7.25,POST);frame.box(s,mid.x,mid.z,h,wide,.3,7.75,7.95,POST);
      road.middles.forEach((lat,i)=>{const p=road.driven.point(s-.45,lat);frame.box(s,p.x,p.z,h,.95,.12,6,7.85,DARK);
        const q=road.driven.point(s-.62,lat);const r={x:Math.cos(q.heading),z:Math.sin(q.heading)},k=(u:number,y:number):V=>[q.x+r.x*u*.8,y,q.z+r.z*u*.8];
        lit.quad(s,k(-1,6.13),k(1,6.13),k(1,7.73),k(-1,7.73),undefined,shows[Math.min(i,shows.length-1)]!)});
    }
  }
  yield;
  const face=yield* sheet.material('motorway-signs',.35),glow=new StandardMaterial('motorway-signals-lit',scene);
  glow.diffuseColor=glow.specularColor=Color3.Black();glow.emissiveTexture=face.diffuseTexture;glow.disableLighting=true;
  const solid=new StandardMaterial('motorway-things',scene);solid.specularColor=new Color3(.05,.05,.05);
  const cats=new StandardMaterial('motorway-studs',scene);cats.specularColor=Color3.Black();cats.emissiveColor=new Color3(.25,.25,.25);cats.zOffset=-2;cats.zOffsetUnits=-6;
  for(const m of ground.meshes(scene,'motorway-road',tarmac,own))mapWorldUVs(m,'asphalt');
  yield;
  paint.meshes(scene,'motorway-paint',white,own);studs.meshes(scene,'motorway-studs',cats,own);things.meshes(scene,'motorway-things',solid,own);faces.meshes(scene,'motorway-signs',face,own);
  frame.meshes(scene,'motorway-gantry',solid,gantry);lit.meshes(scene,'motorway-lit',glow,gantry);
  gantry.setEnabled(false);
  return {showSignals:on=>gantry.setEnabled(on),dispose(){own.dispose(false,false);for(const m of [face,glow,solid,cats])m.dispose(true,m===face)}};
}
const xz=(p:{x:number;z:number}):[number,number]=>[p.x,p.z];

// ---- What the signs look like ----
type Ctx=CanvasRenderingContext2D;
type Draw=(c:Ctx,w:number,h:number)=>void;
const BLUE='#0b4ea2',FONT='"Helvetica Neue",Helvetica,Arial,sans-serif';
const plate=(c:Ctx,w:number,h:number)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle=BLUE;const e=Math.max(3,h*.022);c.fillRect(e,e,w-2*e,h-2*e);c.fillStyle='#fff'};
const text=(c:Ctx,s:string,x:number,y:number,size:number,align:CanvasTextAlign='left',most=Infinity)=>{c.font=`600 ${size}px ${FONT}`;c.textAlign=align;c.textBaseline='middle';const w=c.measureText(s).width;if(w>most)c.font=`600 ${size*most/w}px ${FONT}`;c.fillText(s,x,y)};
const limitSign=(n:number):Draw=>(c,w,h)=>{c.fillStyle='#050505';c.fillRect(0,0,w,h);c.strokeStyle='#ff3028';c.lineWidth=w*.07;c.beginPath();c.arc(w/2,h/2,w*.42,0,7);c.stroke();c.fillStyle='#fff';text(c,String(n),w/2,h*.53,h*.46,'center')};
const redX:Draw=(c,w,h)=>{c.fillStyle='#050505';c.fillRect(0,0,w,h);c.strokeStyle='#ff2a22';c.lineWidth=w*.13;c.lineCap='round';c.beginPath();c.moveTo(w*.2,h*.2);c.lineTo(w*.8,h*.8);c.moveTo(w*.8,h*.2);c.lineTo(w*.2,h*.8);c.stroke()};
const endSign:Draw=(c,w,h)=>{c.fillStyle='#050505';c.fillRect(0,0,w,h);c.fillStyle='#ffd9a0';text(c,'END',w/2,h*.52,h*.36,'center',w*.86)};
/** The arrow up a slip road that leaves to the left, by the road ahead. */
const fork=(c:Ctx,x:number,y:number,k:number)=>{c.strokeStyle='#fff';c.lineCap='butt';c.lineWidth=k*.13;c.beginPath();c.moveTo(x,y+k*.5);c.lineTo(x,y-k*.32);c.stroke();c.beginPath();c.moveTo(x-k*.17,y-k*.28);c.lineTo(x,y-k*.56);c.lineTo(x+k*.17,y-k*.28);c.fill();
  c.lineWidth=k*.1;c.beginPath();c.moveTo(x,y+k*.36);c.lineTo(x-k*.34,y+k*.02);c.stroke();c.beginPath();c.moveTo(x-k*.46,y+k*.12);c.lineTo(x-k*.5,y-k*.14);c.lineTo(x-k*.24,y-k*.1);c.fill()};
/** The motorway's own sign: two carriageways going away under a bridge. */
const symbol=(c:Ctx,x:number,y:number,k:number)=>{c.fillStyle='#fff';for(const e of [-1,1]){c.beginPath();c.moveTo(x+e*k*.06,y-k*.5);c.lineTo(x+e*k*.17,y-k*.5);c.lineTo(x+e*k*.4,y+k*.5);c.lineTo(x+e*k*.08,y+k*.5);c.fill()}c.fillStyle=BLUE;c.fillRect(x-k*.5,y-k*.26,k,k*.2);c.fillStyle='#fff';c.fillRect(x-k*.5,y-k*.22,k,k*.12)};
/** The number of a junction, black-cornered on its own patch. */
const junction=(c:Ctx,ref:string,x:number,y:number,k:number)=>{c.fillStyle='#111';c.fillRect(x,y,k*1.25,k);c.fillStyle='#fff';text(c,ref,x+k*.625,y+k*.53,k*.72,'center')};
function signArt(kind:SignKind,road:MotorwayLayout):{w:number;h:number;y:number;px:number;draw:Draw}|null{
  const {off,ref}=road.place,to=off.to.join(', '),roads=off.roads.join('  ');
  if(kind==='start')return {w:1.5,h:1.9,y:1.9,px:110,draw:(c,w,h)=>{plate(c,w,h);symbol(c,w/2,h*.36,w*.62);c.fillStyle='#fff';text(c,ref,w/2,h*.83,h*.2,'center')}};
  if(kind==='ahead-mile'||kind==='ahead-half')return {w:5,h:3.3,y:2,px:90,draw:(c,w,h)=>{
    plate(c,w,h);junction(c,off.ref,w*.035,h*.05,h*.2);fork(c,w*.8,h*.5,h*.8);c.fillStyle='#fff';
    text(c,to,w*.06,h*.46,h*.19,'left',w*.56);text(c,roads,w*.06,h*.67,h*.14,'left',w*.56);text(c,kind==='ahead-mile'?'1 m':'½ m',w*.06,h*.87,h*.17);
  }};
  if(kind==='exit')return {w:3.6,h:2.3,y:1.6,px:100,draw:(c,w,h)=>{
    plate(c,w,h);junction(c,off.ref,w*.04,h*.06,h*.25);c.fillStyle='#fff';text(c,to,w*.3,h*.55,h*.23,'left',w*.64);text(c,roads,w*.3,h*.82,h*.16,'left',w*.64);
    c.strokeStyle='#fff';c.lineWidth=h*.08;c.beginPath();c.moveTo(w*.24,h*.86);c.lineTo(w*.12,h*.58);c.stroke();c.beginPath();c.moveTo(w*.05,h*.64);c.lineTo(w*.07,h*.42);c.lineTo(w*.22,h*.56);c.fill();
  }};
  const bars=kind==='count-300'?3:kind==='count-200'?2:kind==='count-100'?1:0;
  if(!bars)return null;
  // (One bar for each hundred yards, rising to the right as the road goes off to the left.)
  return {w:1,h:1.5,y:.95,px:130,draw:(c,w,h)=>{plate(c,w,h);c.strokeStyle='#fff';c.lineWidth=h*.11;
    for(let i=0;i<bars;i++){const y=h*(.5+(i-(bars-1)/2)*.27);c.beginPath();c.moveTo(w*.14,y+h*.13);c.lineTo(w*.86,y-h*.13);c.stroke()}}};
}
/** The faces side by side in rows on one picture. */
class SignSheet{
  private readonly list:Array<{x:number;y:number;w:number;h:number;draw:Draw}>=[];private x=2;private y=2;private row=0;
  private static readonly SIZE=1024;
  constructor(private readonly scene:Scene){}
  add(w:number,h:number,draw:Draw):[number,number,number,number]{
    const S=SignSheet.SIZE;w=Math.round(w);h=Math.round(h);
    if(this.x+w+2>S){this.x=2;this.y+=this.row+4;this.row=0}
    const e={x:this.x,y:this.y,w,h,draw};this.list.push(e);this.x+=w+4;this.row=Math.max(this.row,h);
    return [(e.x+.5)/S,1-(e.y+h-.5)/S,(e.x+w-.5)/S,1-(e.y+.5)/S];
  }
  *material(name:string,glow:number):Steps<StandardMaterial>{
    const S=SignSheet.SIZE,tex=new DynamicTexture(name,{width:S,height:S},this.scene,true),c=tex.getContext() as unknown as Ctx;
    c.fillStyle='#777';c.fillRect(0,0,S,S);
    for(const e of this.list){c.save();c.translate(e.x,e.y);c.beginPath();c.rect(0,0,e.w,e.h);c.clip();e.draw(c,e.w,e.h);c.restore()}
    yield;
    tex.update(true);tex.wrapU=tex.wrapV=Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=8;
    const m=new StandardMaterial(name,this.scene);m.diffuseTexture=tex;m.specularColor=Color3.Black();m.emissiveColor=new Color3(glow,glow,glow);
    return m;
  }
}
