import type {AnimationGroup} from '@babylonjs/core/Animations/animationGroup';
import {inViewTogether} from '../../actors/inView';
import {loadModel} from '../../assets/models';
import {Color3,CreateDisc,DynamicTexture,Matrix,Mesh,StandardMaterial,TransformNode,type Scene} from '../../engine/babylon';
import {groundAt,rotationYFromHeading} from '../../engine/babylonAdapter';
import {isDark} from '../nightLight';
import {Geometry,type RGB,type V3} from '../streetscapeMesh';
import type {Aspect,LiveStop} from '../trafficSignals';
import {drawFaces,HEIGHT,PLAIN,REGION,WIDTH,type Region} from './signFaces';
import {BARRIER,holeOf,worksPoint,type Thing,type Works} from './works';

/**
 * Roadworks as they are seen. All of it has one material and one picture: the cones are copies of one cone, the barriers of one
 * barrier, the lamps of one disc, and the rest is one mesh, so roadworks cost four drawing calls (and their two people).
 */

const ORANGE:RGB=[.93,.27,.07],SLEEVE:RGB=[.95,.95,.92],RUBBER:RGB=[.1,.1,.105],RED:RGB=[.8,.13,.13],YELLOW:RGB=[.96,.72,.08],STEEL:RGB=[.5,.52,.54],BLACK:RGB=[.07,.07,.075],GLASS:RGB=[.17,.21,.24],PLANT:RGB=[.93,.6,.1];

/** Shapes put together in a frame of their own: `x` to the right, `y` up, `z` forward, turned to a heading. */
class Shape{
  readonly g=new Geometry(PLAIN);
  private at={x:0,y:0,z:0,sin:0,cos:1};
  place(x:number,y:number,z:number,heading:number){this.at={x,y,z,sin:Math.sin(heading),cos:Math.cos(heading)};return this}
  private p([r,y,f]:V3):V3{const a=this.at;return [a.x+a.cos*r+a.sin*f,a.y+y,a.z+a.sin*r-a.cos*f]}
  private way(v:V3):V3{const a=this.at;return [a.cos*v[0]+a.sin*v[2],v[1],a.sin*v[0]-a.cos*v[2]]}
  face(q:V3[],colour:RGB,out:V3,region?:Region){
    const c=q.map(p=>this.p(p));
    if(region&&c.length===4)this.g.regionQuad(c as [V3,V3,V3,V3],region,colour,this.way(out));else this.g.flat(c,colour,this.way(out));
  }
  picture(q:V3[],uv:Array<[number,number]>,out:V3){this.g.polygon(q.map(p=>this.p(p)),uv,[1,1,1],this.way(out))}
  /** A box between two corners; `skin`: what its sides are drawn with. */
  box([x0,y0,z0]:V3,[x1,y1,z1]:V3,colour:RGB,skin?:Region,foot=false){
    this.face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],colour,[0,0,1],skin);
    this.face([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],colour,[0,0,-1],skin);
    this.face([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],colour,[1,0,0],skin);
    this.face([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],colour,[-1,0,0],skin);
    this.face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],colour,[0,1,0],skin);
    if(foot)this.face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],colour,[0,-1,0]);
  }
  /** A bar from one place to another, `w` across and `h` deep. */
  bar(a:V3,b:V3,w:number,h:number,colour:RGB){
    const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]] as V3,l=Math.hypot(...d),f=d.map(v=>v/l) as V3;
    // (Across: level, square to it; then up.)
    const m=Math.hypot(f[0],f[2]),r:V3=m>1e-3?[f[2]/m,0,-f[0]/m]:[1,0,0],u:V3=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];
    const k=(p:V3,i:number,j:number):V3=>[p[0]+r[0]*w/2*i+u[0]*h/2*j,p[1]+r[1]*w/2*i+u[1]*h/2*j,p[2]+r[2]*w/2*i+u[2]*h/2*j],neg=(v:V3):V3=>[-v[0],-v[1],-v[2]];
    for(const [o,i0,j0,i1,j1] of [[r,1,-1,1,1],[neg(r),-1,1,-1,-1],[u,1,1,-1,1],[neg(u),-1,-1,1,-1]] as const)this.face([k(a,i0,j0),k(b,i0,j0),k(b,i1,j1),k(a,i1,j1)],colour,o);
    this.face([k(a,-1,-1),k(a,1,-1),k(a,1,1),k(a,-1,1)],colour,neg(f));this.face([k(b,-1,-1),k(b,1,-1),k(b,1,1),k(b,-1,1)],colour,f);
  }
  /** Round and upright: rings of [height, radius, colour of the band above it]. */
  round(rings:ReadonlyArray<readonly [number,number,RGB]>,sides:number,cx=0,cz=0,skin?:Region){
    const at=(i:number,y:number,r:number):V3=>[cx+Math.cos(i/sides*Math.PI*2)*r,y,cz+Math.sin(i/sides*Math.PI*2)*r];
    for(let k=0;k+1<rings.length;k++){
      const [y0,r0,c]=rings[k]!,[y1,r1]=rings[k+1]!,tip=(r0-r1)/(Math.hypot(y1-y0,r0-r1)||1);
      for(let i=0;i<sides;i++){
        const m=(i+.5)/sides*Math.PI*2,q=[at(i,y0,r0),at(i+1,y0,r0),at(i+1,y1,r1),at(i,y1,r1)];
        const part=skin&&{u0:skin.u0+(skin.u1-skin.u0)*i/sides,u1:skin.u0+(skin.u1-skin.u0)*(i+1)/sides,v0:skin.v0+(skin.v1-skin.v0)*k/(rings.length-1),v1:skin.v0+(skin.v1-skin.v0)*(k+1)/(rings.length-1)};
        this.face(q,c,[Math.cos(m),tip,Math.sin(m)],part);
      }
    }
    const [y,r,c]=rings.at(-1)!;
    this.face(Array.from({length:sides},(_,i)=>at(i,y,r)),c,[0,1,0]);
  }
}

/** A 750 mm cone: orange, with its reflective sleeve, on a black rubber foot. */
function cone():Geometry{
  const s=new Shape(),foot=.19;
  s.box([-foot,0,-foot],[foot,.045,foot],RUBBER);
  s.box([-foot+.05,.045,-foot+.05],[foot-.05,.07,foot-.05],RUBBER);
  s.round([[.06,.128,ORANGE],[.29,.095,SLEEVE],[.55,.058,ORANGE],[.75,.03,ORANGE]],10,0,0,REGION.plastic);
  return s.g;
}
/** A plastic barrier, two metres long: a red frame with a red and white board along its top, on black feet. Along `z`. */
function barrier():Geometry{
  const s=new Shape(),L=BARRIER/2-.02,t=.03;
  for(const z of [-L*.72,L*.72])s.box([-.25,0,z-.1],[.25,.085,z+.1],RUBBER);
  for(const z of [-L,L-.09])s.box([-t,.07,z],[t,1,z+.09],RED,REGION.plastic);
  s.box([-t,.1,-L+.09],[t,.24,L-.09],RED,REGION.plastic);
  for(const k of [-.6,-.36,-.12,.12,.36,.6])s.box([-t*.6,.24,k-.035],[t*.6,.72,k+.035],RED);
  s.box([-t*.7,.44,-L+.09],[t*.7,.5,L-.09],RED);
  // (The board stands a little proud of the frame.)
  s.box([-.045,.72,-L],[.045,.95,L],[1,1,1],REGION.board,true);
  s.box([-t,.95,-L+.02],[t,1,L-.02],RED);
  return s.g;
}

/** A sign's face with a grey back, on a folding frame: upright, its foot at `low`. */
function sign(s:Shape,region:Region,w:number,h:number,low:number,shape:'triangle'|'disc'|'board',turned=false){
  const r=turned?{...region,u0:region.u1,u1:region.u0}:region,n=shape==='disc'?20:shape==='triangle'?3:4;
  const at=(i:number):[number,number]=>shape==='disc'?[Math.sin(i/n*Math.PI*2)*.5,.5+Math.cos(i/n*Math.PI*2)*.5]:shape==='triangle'?[[0,1],[.5,0],[-.5,0]][i] as [number,number]:[[-.5,0],[.5,0],[.5,1],[-.5,1]][i] as [number,number];
  const pts=Array.from({length:n},(_,i)=>at(i)),face=(z:number):V3[]=>pts.map(([x,y])=>[-x*w,low+y*h,z]);
  // (Seen from in front, the sign's right is the viewer's left: `x` is turned, the picture is not.)
  s.picture(face(.05),pts.map(([x,y])=>[r.u0+(r.u1-r.u0)*(x+.5),r.v0+(r.v1-r.v0)*y]),[0,0,1]);
  s.face(face(.035),STEEL,[0,0,-1]);
}

/** A frame of two legs and a foot behind, weighed down with a sandbag. */
function frame(s:Shape,w:number,low:number,high:number){
  for(const x of [-w*.36,w*.36]){s.bar([x,0,.06],[x,high,.012],.028,.028,STEEL);s.bar([x,0,-.36],[x,low+(high-low)*.45,-.01],.028,.028,STEEL)}
  s.bar([-w*.36,.1,.07],[w*.36,.1,.07],.03,.03,STEEL);
  s.box([-.2,0,-.33],[.2,.11,-.1],[.62,.53,.36],REGION.plastic);
}

/** A small tracked digger, its arm down in front of it. */
function digger(s:Shape){
  for(const x of [-.52,.52]){s.box([x-.15,.06,-.85],[x+.15,.42,.85],BLACK);s.box([x-.155,.15,-.95],[x+.155,.33,.95],[.14,.14,.145])}
  s.box([-.42,.36,-.4],[.42,.52,.4],STEEL);
  s.box([-.6,.52,-1],[.6,.98,.2],PLANT,REGION.plastic);s.box([-.56,.98,-1],[.56,1.16,-.42],PLANT,REGION.plastic);
  s.box([-.55,.62,-1.03],[.55,.86,-1],BLACK);
  // The cab: posts, glass between them, a roof.
  s.box([-.55,.98,-.4],[.12,2.02,.42],GLASS);
  for(const x of [-.57,.09])for(const z of [-.42,.38])s.box([x,.9,z],[x+.06,2.05,z+.06],PLANT);
  s.box([-.6,2.05,-.48],[.17,2.13,.5],PLANT);
  s.box([-.6,.52,.2],[.6,.72,.46],PLANT);
  // Boom, dipper and bucket; their rams.
  s.bar([.3,.75,.4],[.3,1.95,1.25],.17,.2,PLANT);s.bar([.3,1.98,1.2],[.3,.85,2],.14,.16,PLANT);
  s.bar([.3,.95,.62],[.3,1.62,.92],.07,.07,STEEL);s.bar([.3,2.1,1],[.3,1.75,1.52],.06,.06,STEEL);
  s.bar([.3,.95,1.98],[.3,.34,1.86],.4,.1,[.24,.24,.25]);s.bar([.3,.3,1.9],[.3,.22,1.5],.4,.08,[.24,.24,.25]);
}

/** Dug earth in a heap: lumps on a round foot. */
function heap(s:Shape,w:number,l:number){
  const n=11,ring=(r:number,y:number,k:number)=>Array.from({length:n},(_,i):V3=>{const a=i/n*Math.PI*2,j=1+.16*Math.sin(i*2.7+k*1.9)+.08*Math.sin(i*5.1+k);return [Math.cos(a)*w*r*j,y*(1+.18*Math.sin(i*3.3+k)),Math.sin(a)*l*r*j]});
  const rings=[ring(1,0,0),ring(.72,.36,1),ring(.38,.64,2),ring(.1,.78,3)],uv=(p:V3):[number,number]=>[REGION.earth.u0+(REGION.earth.u1-REGION.earth.u0)*(.5+p[0]/w*.42),REGION.earth.v0+(REGION.earth.v1-REGION.earth.v0)*(.5+p[2]/l*.42)];
  for(let k=0;k<3;k++)for(let i=0;i<n;i++){
    const j=(i+1)%n,a=rings[k]![i]!,b=rings[k]![j]!,c=rings[k+1]![j]!,d=rings[k+1]![i]!,o:V3=[(a[0]+c[0])/w,1.1,(a[2]+c[2])/l];
    for(const t of [[a,b,c],[a,c,d]])s.picture(t,t.map(uv),o);
  }
  s.picture(rings[3]!,rings[3]!.map(uv),[0,1,0]);
}

/** The lamps of a signal head, from the top (metres above the ground, and out from its middle). */
const LAMP_TOP=2.42,LAMP_APART=.3,LAMP_OUT=.165;
/** A signal on its yellow stand, the batteries in its foot. */
function signal(s:Shape){
  s.box([-.3,0,-.26],[.3,.42,.26],YELLOW,REGION.plastic);s.box([-.31,.42,-.27],[.31,.47,.27],[.8,.58,.05]);
  for(const x of [-.27,.27])s.box([x-.06,-.0,-.33],[x+.06,.07,.33],BLACK);
  s.box([-.035,.47,-.035],[.035,1.72,.035],YELLOW);
  s.box([-.24,1.62,-.03],[.24,2.64,.0],BLACK);s.box([-.17,1.66,0],[.17,2.6,.13],BLACK);
  s.box([-.24,1.62,-.05],[.24,2.64,-.03],YELLOW,REGION.plastic);
  // A hood over each lamp.
  for(let i=0;i<3;i++){
    const y=LAMP_TOP-i*LAMP_APART,arc=Array.from({length:7},(_,k):[number,number]=>{const a=Math.PI*(k/6*1.2-.1);return [Math.cos(a)*.125,y+Math.sin(a)*.125]});
    for(let k=0;k<6;k++){
      const [x0,y0]=arc[k]!,[x1,y1]=arc[k+1]!,q:V3[]=[[x0,y0,.12],[x1,y1,.12],[x1,y1,.29],[x0,y0,.29]],o:V3=[(x0+x1)/2,(y0+y1)/2-y,0];
      s.face(q,BLACK,o);s.face(q,BLACK,[-o[0],-o[1],0]);
    }
  }
}

/** The hole: dug ground a little under the road, its broken edge round it. */
function trench(s:Shape,w:Works){
  const h=holeOf(w),n=Math.ceil((h.to-h.from)/1.5),in_=h.right+.3,out=h.left-.3,r=REGION.earth;
  s.place(0,0,0,0);
  const at=(k:number,lat:number,y:number):V3=>{const p=worksPoint(w,h.from+.35+(h.to-h.from-.7)*k/n,lat);return [p.x,groundAt(p.x,p.z)+w.road.surfaceHeight+y,p.z]};
  const wob=(k:number,q:number)=>.09*Math.sin(k*2.3+q)+.05*Math.sin(k*5.7+q*3);
  for(let k=0;k<n;k++){
    const strip=(l0:number,l1:number,y:number,colour:RGB,pic:boolean,q:number)=>{
      const c:V3[]=[at(k,l0+wob(k,q),y),at(k+1,l0+wob(k+1,q),y),at(k+1,l1-wob(k+1,q+2),y),at(k,l1-wob(k,q+2),y)];
      if(pic)s.g.polygon(c,[[r.u0+(r.u1-r.u0)*k/n,r.v0],[r.u0+(r.u1-r.u0)*(k+1)/n,r.v0],[r.u0+(r.u1-r.u0)*(k+1)/n,r.v1],[r.u0+(r.u1-r.u0)*k/n,r.v1]],colour,[0,1,0]);else s.g.flat(c,colour,[0,1,0]);
    };
    strip(in_-.16,out+.16,.045,[.62,.56,.48],true,0);strip(in_,out,.06,[.42,.33,.25],true,1);
  }
}

const COLOURS:Record<'red'|'amber'|'green',readonly [RGB,RGB]>={red:[[1,.12,.08],[.2,.05,.05]],amber:[[1,.6,.05],[.2,.14,.03]],green:[[.15,1,.5],[.04,.16,.08]]};
const ASPECTS=['red','amber','green'] as const;
const LIT:Record<Aspect,readonly string[]>={red:['red'],'red-amber':['red','amber'],amber:['amber'],green:['green']};
/** What stands behind the kerb, on the pavement. */
const BEHIND=new Set<Thing['kind']>(['road-works','end','signal','wait-here']);
const WORKER='assets/models/people/rb-man-hivis.glb';

export interface DrawnWorks{
  /** Once a frame: the lamps as the lights stand, the two people at work (`time`: seconds driven). */
  update(time:number):void;
  dispose():void}

/** Draws roadworks (`stops`: the place's lights now, theirs among them). */
export function buildRoadworks(scene:Scene,works:readonly Works[],stops:()=>readonly LiveStop[]):DrawnWorks{
  const root=new TransformNode('roadworks',scene),all=works.flatMap(w=>w.things.map(t=>({w,t})));
  const picture=new DynamicTexture('roadworks-faces',{width:WIDTH,height:HEIGHT},scene,true);
  drawFaces(picture.getContext() as unknown as CanvasRenderingContext2D);picture.update(true);picture.anisotropicFilteringLevel=8;
  const material=new StandardMaterial('roadworks',scene);
  material.diffuseTexture=picture;material.specularColor=new Color3(.1,.1,.1);material.specularPower=24;
  // (On the pavement a thing stands a kerb higher.)
  const foot=(w:Works,t:Thing)=>groundAt(t.x,t.z)+w.road.surfaceHeight+(BEHIND.has(t.kind)?w.road.kerbHeight:.005);
  const copies=(name:string,shape:Geometry,kind:Thing['kind'])=>{
    const of=all.filter(({t})=>t.kind===kind),mesh=shape.mesh(name,scene,material,root);
    if(!mesh)return;
    mesh.unfreezeWorldMatrix();
    const at=new Float32Array(of.length*16);
    of.forEach(({w,t},i)=>Matrix.RotationY(rotationYFromHeading(t.heading)).multiply(Matrix.Translation(t.x,foot(w,t),t.z)).copyToArray(at,i*16));
    mesh.thinInstanceSetBuffer('matrix',at,16,true);mesh.doNotSyncBoundingInfo=false;mesh.thinInstanceRefreshBoundingInfo(true);
  };
  copies('roadworks-cones',cone(),'cone');copies('roadworks-barriers',barrier(),'barrier');
  const s=new Shape();
  for(const w of works)trench(s,w);
  for(const {w,t} of all){
    s.place(t.x,foot(w,t),t.z,t.heading);
    switch(t.kind){
      case 'road-works':sign(s,REGION['road-works'],.9,.79,.95,'triangle');frame(s,.7,.9,1.5);break;
      case 'keep-right':case 'keep-left':sign(s,REGION['keep-right'],.75,.75,.42,'disc',t.kind==='keep-left');frame(s,.6,.4,1);break;
      case 'end':sign(s,REGION.end,.72,.34,1,'board');frame(s,.62,.95,1.3);break;
      case 'wait-here':sign(s,REGION['wait-here'],.8,.56,.55,'board');frame(s,.7,.5,1);break;
      case 'digger':digger(s);break;
      case 'heap':heap(s,t.halfWidth,t.halfLength);break;
      case 'signal':signal(s);break;
    }
  }
  s.g.mesh('roadworks-things',scene,material,root);

  // The lamps: a disc each, its colour what it shows.
  const heads=all.flatMap(({w,t})=>t.kind==='signal'?[{t,y:foot(w,t),group:`${w.id}-lights`,dir:(w.dir*t.way!) as 1|-1,shown:'' as string}]:[]);
  const glow=heads.length?new StandardMaterial('roadworks-lamps',scene):null;
  let lamps:Mesh|null=null,colours=new Float32Array(0);
  if(glow){
    glow.emissiveColor=new Color3(1,1,1);glow.diffuseColor=new Color3(1,1,1);glow.disableLighting=true;
    lamps=CreateDisc('roadworks-lamps-disc',{radius:.105,tessellation:16,sideOrientation:2},scene);
    lamps.material=glow;lamps.parent=root;lamps.isPickable=false;
    const at=new Float32Array(heads.length*3*16);colours=new Float32Array(heads.length*3*4).fill(1);
    heads.forEach(({t,y},h)=>ASPECTS.forEach((_,i)=>{
      const fx=Math.sin(t.heading),fz=-Math.cos(t.heading);
      Matrix.RotationY(rotationYFromHeading(t.heading)).multiply(Matrix.Translation(t.x+fx*LAMP_OUT,y+LAMP_TOP-i*LAMP_APART,t.z+fz*LAMP_OUT)).copyToArray(at,(h*3+i)*16);
    }));
    lamps.thinInstanceSetBuffer('matrix',at,16,true);lamps.thinInstanceSetBuffer('color',colours,4,false);lamps.thinInstanceRefreshBoundingInfo(true);
  }

  // The two people at work.
  const people:Array<{clip:AnimationGroup;late:number}>=[];let gone=false;const theirs:Array<()=>void>=[];
  const workers=all.filter(({t})=>t.kind==='worker');
  if(workers.length)void loadModel(scene,WORKER,undefined,{person:true}).then(model=>{
    if(!model)return;
    if(gone){model.dispose();return}
    theirs.push(()=>model.dispose());
    workers.forEach(({w,t},i)=>{
      const node=new TransformNode(`actor-roadworks-${i}`,scene),inner=new TransformNode(`actor-roadworks-${i}-model`,scene);
      node.parent=root;inner.parent=node;inner.rotation.y=Math.PI;
      node.position.set(t.x,foot(w,t),t.z);node.rotation.y=rotationYFromHeading(t.heading);
      const copy=model.instantiateModelsToScene(n=>`roadworks-${i}-${n}`,false,{doNotInstantiate:true});
      for(const r of copy.rootNodes)r.parent=inner;
      for(const m of inner.getChildMeshes())m.isPickable=false;
      inViewTogether(inner.getChildMeshes(),node,1.7);
      const clip=copy.animationGroups.find(g=>g.name.endsWith('Idle'));
      for(const g of copy.animationGroups)g.stop();
      if(clip){clip.start(false,1);clip.pause();people.push({clip,late:i*2.7})}
      theirs.push(()=>copy.dispose());
    });
  });

  const update=(time:number)=>{
    // (After dark the bands and signs shine back a little by themselves, as they do in anyone's lights.)
    const shine=isDark()?.2:0;
    if(material.emissiveColor.r!==shine)material.emissiveColor.set(shine,shine,shine);
    let changed=false;
    const now=heads.length?stops():[];
    heads.forEach((h,n)=>{
      const state=now.find(q=>q.group===h.group&&q.dir===h.dir)?.state??'red';
      if(h.shown===state)return;
      h.shown=state;changed=true;
      ASPECTS.forEach((a,i)=>colours.set(COLOURS[a][LIT[state].includes(a)?0:1],(n*3+i)*4));
    });
    if(changed)lamps!.thinInstanceBufferUpdated('color');
    for(const {clip,late} of people){
      const long=(clip.to-clip.from)/(clip.targetedAnimations[0]?.animation.framePerSecond??30);
      clip.goToFrame(clip.from+(clip.to-clip.from)*(((time+late)%long)/long));
    }
  };
  update(0);
  return {update,dispose(){gone=true;for(const f of theirs)f();root.dispose(false,false);material.dispose();picture.dispose();glow?.dispose()}};
}
