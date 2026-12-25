import {Color3,Matrix,Mesh,Ray,StandardMaterial,Vector3,VertexData,type AbstractMesh,type Scene,type TransformNode} from '../engine/babylon';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {partMaterialName} from '../assets/carSpecs';

/** Which way a road user is signalling. */
export type Indicating='left'|'right'|'off';

/** A lamp on a vehicle (its own frame: forward −z, left −x): centre, the way it faces out (nx, nz), lens size. */
export interface Spot{x:number;y:number;z:number;nx:number;nz:number;w:number;h:number}

/** Where a vehicle's lamps are: tail and brake lamps share the rear clusters; the high-level brake lamp is optional. */
export interface LampLayout{tail:Spot[];head:Spot[];left:Spot[];right:Spot[];high:Spot|null;reverse:Spot[]}

/** Still pictures (tools/stills/still.cjs): an indicator in use is drawn lit, never caught in the dark half of its flash; brake lamps are off. */
export const stillLamps={on:false};

/** What is lit now. `flash`: the indicator's lit half of its flash; `dark`: after dark or in rain (the glow spreads). */
export interface LampState{tail:boolean;head:boolean;brake:boolean;indicator:Indicating;flash:boolean;dark:boolean;reverse?:boolean}

/**
 * Brake lamps from a road user's speed: lit while it slows (deceleration over 0.9 m/s², smoothed over a quarter of a
 * second) or stands (a driver holds the brake when stopped), and kept lit at least 0.4 s so they do not flicker. Time is
 * simulation time: with the simulation paused they stay as they were.
 */
export class BrakeWatch{
  lit=false;
  private v=-1;private t=0;private a=0;private since=-Infinity;
  update(speed:number,time:number):boolean{
    if(this.v<0){this.v=speed;this.t=time;this.lit=speed<STOPPED;if(this.lit)this.since=time;return this.lit}
    const dt=time-this.t;
    if(dt<=0)return this.lit;
    this.a+=((speed-this.v)/dt-this.a)*Math.min(1,dt/.25);
    this.v=speed;this.t=time;
    if(speed<STOPPED||this.a<-BRAKING){this.lit=true;this.since=time}
    else if(this.lit&&time-this.since>=HOLD&&this.a>-RELEASE)this.lit=false;
    return this.lit;
  }
}
const STOPPED=.3,BRAKING=.9,RELEASE=.4,HOLD=.4;

/**
 * A lamp cluster from the points that make it up (the vehicle's frame): its centre across and up, its outermost face
 * (rear: largest z; front: smallest), size at least 18 by 8 cm. Only the points within 15 cm of their median height
 * count (a red reflector low on the bumper is not part of the tail lamp above it).
 */
export function clusterSpot(all:ReadonlyArray<readonly [number,number,number]>,facing:'rear'|'front'):Spot|null{
  if(all.length<3)return null;
  const mid=[...all].map(p=>p[1]).sort((a,b)=>a-b)[all.length>>1]!,points=all.filter(p=>Math.abs(p[1]-mid)<=.15);
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z=facing==='rear'?-Infinity:Infinity;
  for(const [x,y,pz] of points){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z=facing==='rear'?Math.max(z,pz):Math.min(z,pz)}
  const out=facing==='rear'?1:-1;
  return {x:(x0+x1)/2,y:(y0+y1)/2,z:z+out*LIFT,nx:0,nz:out,w:Math.min(.7,Math.max(.18,x1-x0)),h:Math.min(.3,Math.max(.08,y1-y0))};
}
/** How far a lamp's glow stands off the surface (clear of it at a distance: no flicker). */
const LIFT=.02;

/** Options for finding a vehicle's lamps. */
export interface LampOptions{
  /** Lamps may be painted into the vertex colours (red at the back, white at the front). */
  vertexColours?:boolean;
  /** Heights (fractions of the height) of the tail and head lamps where none are found on the model. */
  tailHeight?:number;headHeight?:number;
  /** A high-level brake lamp at the top of the back (cars). */
  highBrake?:boolean;
  /** The size of a lamp found on the body surface (metres across and up): a car's 16 by 8 cm. */
  lampSize?:{w:number;h:number};
}

/**
 * Finds where a vehicle's lamps are, in the frame of `frame` (forward −z): its tail and head lamp clusters from the
 * parts drawn as lamps (vehicle-part-taillamp and -headlamp), or from red and white vertex colours at the back and
 * front; where a model has none, on its body surface at the usual heights (a ray in from outside). Indicators sit at
 * the outer ends of the clusters, round the front corners and on the front wings (side repeaters).
 */
export function findLamps(frame:TransformNode,parts:readonly AbstractMesh[],options:LampOptions={}):LampLayout{
  frame.computeWorldMatrix(true);
  const world=frame.getWorldMatrix(),toFrame=Matrix.Invert(world);
  const meshes=parts.filter(m=>m.getTotalVertices()>0&&!('sourceMesh' in m));
  const local=meshes.map(m=>{m.computeWorldMatrix(true);m.refreshBoundingInfo({});return m.getWorldMatrix().multiply(toFrame)});
  const min=new Vector3(Infinity,Infinity,Infinity),max=new Vector3(-Infinity,-Infinity,-Infinity),p=new Vector3();
  const each=(fn:(k:number,i:number,p:Vector3)=>void)=>meshes.forEach((m,k)=>{
    const pos=m.getVerticesData(VertexBuffer.PositionKind);
    if(pos)for(let i=0;i<pos.length;i+=3){Vector3.TransformCoordinatesFromFloatsToRef(pos[i]!,pos[i+1]!,pos[i+2]!,local[k]!,p);fn(k,i/3,p)}
  });
  each((_k,_i,q)=>{min.minimizeInPlace(q);max.maximizeInPlace(q)});
  if(!isFinite(min.x)){min.set(-.9,0,-2.15);max.set(.9,1.45,2.15)}
  const length=max.z-min.z,height=max.y-min.y,cx=(min.x+max.x)/2,half=(max.x-min.x)/2;
  // Lamp parts and lamp colours, in the back and front sixths.
  const found={tail:{left:[] as Array<[number,number,number]>,right:[] as Array<[number,number,number]>},head:{left:[] as Array<[number,number,number]>,right:[] as Array<[number,number,number]>}};
  const colours=meshes.map(m=>{
    const name=m.material?.name;
    const part=name===partMaterialName('taillamp')?'tail':name===partMaterialName('headlamp')?'head':null;
    // (Not the painted body: a red car's own vertex colours are red all over.)
    const vc=!part&&options.vertexColours&&!/-paint-\d+$/.test(name??'')?m.getVerticesData(VertexBuffer.ColorKind):null;
    return {part,vc,stride:vc?vc.length/(m.getTotalVertices()):4};
  });
  each((k,i,q)=>{
    const c=colours[k]!;
    let kind=c.part;
    if(!kind&&c.vc){
      const r=c.vc[i*c.stride]!,g=c.vc[i*c.stride+1]!,b=c.vc[i*c.stride+2]!;
      // (Not the middle third: a number plate is white, a reflector red.)
      kind=Math.abs(q.x-cx)<half*.35?null:r>.45&&g<.2&&b<.25?'tail':r>.9&&g>.9&&b>.9?'head':null;
    }
    if(kind==='tail'&&q.z>max.z-length/6||kind==='head'&&q.z<min.z+length/6)found[kind][q.x<cx?'left':'right'].push([q.x,q.y,q.z]);
  });
  // On the surface where nothing was found: the distance in from `from` along `dir` to the first part hit.
  const hit=(from:Vector3,dir:Vector3,fallback:number):number=>{
    const ray=new Ray(Vector3.TransformCoordinates(from,world),Vector3.TransformNormal(dir,world).normalize(),20);let best=Infinity;
    for(const m of meshes){const r=ray.intersectsMesh(m as Mesh,false);if(r.hit&&r.distance<best)best=r.distance}
    return best<Infinity?best:fallback;
  };
  // A cluster's lamp face where the body stands proud of it (a lens under a clear or tinted cover, a lamp set back in
  // its housing): out on the first surface met from outside, so the body does not hide it.
  // (Over the whole lens, a 3 by 3 grid of rays: the centre alone may fall between the strips of a lamp's graphic.)
  const onSurface=(s:Spot):Spot=>{
    let z=s.z;
    for(const fx of [-.5,0,.5])for(const fy of [-.5,0,.5]){
      const x=s.x+fx*s.w,y=s.y+fy*s.h;
      if(s.nz>0){const d=hit(new Vector3(x,y,max.z+1),new Vector3(0,0,-1),Infinity);if(d<Infinity)z=Math.max(z,max.z+1-d+LIFT)}
      else{const d=hit(new Vector3(x,y,min.z-1),new Vector3(0,0,1),Infinity);if(d<Infinity)z=Math.min(z,min.z-1+d-LIFT)}
    }
    return {...s,z};
  };
  const cluster=(kind:'tail'|'head',side:'left'|'right'):Spot=>{
    const facing=kind==='tail'?'rear':'front',own=clusterSpot(found[kind][side],facing);
    if(own)return onSurface(own);
    // The other side's, mirrored.
    const other=clusterSpot(found[kind][side==='left'?'right':'left'],facing);
    if(other)return onSurface({...other,x:2*cx-other.x});
    const sx=side==='left'?-1:1,x=cx+sx*half*.72,y=min.y+height*(kind==='tail'?options.tailHeight??.55:options.headHeight??.46);
    const {w,h}=options.lampSize??{w:.16,h:.08};
    if(kind==='tail')return {x,y,z:max.z+1-hit(new Vector3(x,y,max.z+1),new Vector3(0,0,-1),1)+LIFT,nx:0,nz:1,w,h};
    return {x,y,z:min.z-1+hit(new Vector3(x,y,min.z-1),new Vector3(0,0,1),1)-LIFT,nx:0,nz:-1,w,h};
  };
  const tail={left:cluster('tail','left'),right:cluster('tail','right')},head={left:cluster('head','left'),right:cluster('head','right')};
  const indicators={left:[] as Spot[],right:[] as Spot[]};
  for(const [side,sx] of [['left',-1],['right',1]] as const){
    const h=head[side],t=tail[side];
    // Front: at the outer end of the head lamp, a little proud of it.
    indicators[side].push({x:h.x+sx*Math.max(0,h.w/2-.06),y:h.y,z:h.z-.006,nx:0,nz:-1,w:.12,h:Math.max(.06,Math.min(.1,h.h*.8))});
    // And round the corner (seen from the side at an angle, as most cars' are).
    {
      const n={x:sx*Math.SQRT1_2,z:-Math.SQRT1_2},px=cx+sx*half*.86,pz=min.z+length*.05;
      const d=hit(new Vector3(px+n.x,h.y,pz+n.z),new Vector3(-n.x,0,-n.z),1);
      indicators[side].push({x:px+n.x*(1-d+LIFT),y:h.y,z:pz+n.z*(1-d+LIFT),nx:n.x,nz:n.z,w:.1,h:.07});
    }
    // Rear: at the outer end of the tail lamp, a little proud of it (amber beside the red, not lost in its heart).
    indicators[side].push(onSurface({x:t.x+sx*Math.max(0,t.w/2-.03),y:t.y,z:t.z+.006,nx:0,nz:1,w:.13,h:Math.max(.07,Math.min(.1,t.h*.8))}));
    // Side repeater: on the front wing, behind the wheel arch.
    const wz=min.z+length*.27,wy=min.y+height*.5;
    const wx=sx*(half+1)+cx-sx*hit(new Vector3(cx+sx*(half+1),wy,wz),new Vector3(-sx,0,0),1);
    indicators[side].push({x:wx+sx*LIFT,y:wy,z:wz,nx:sx,nz:0,w:.1,h:.045});
  }
  let high:Spot|null=null;
  if(options.highBrake){
    const y=max.y-height*.13;
    high={x:cx,y,z:max.z+1-hit(new Vector3(cx,y,max.z+1),new Vector3(0,0,-1),1)+LIFT,nx:0,nz:1,w:.34,h:.045};
  }
  // Reversing lamps: the inner part of each tail lamp, lower.
  const reverse=[tail.left,tail.right].map(t=>({x:t.x+(cx-t.x)*.12,y:t.y-t.h*.2,z:t.z+.004,nx:0,nz:1,w:Math.min(.1,t.w*.4),h:Math.min(.06,t.h*.5)}));
  return {tail:[tail.left,tail.right],head:[head.left,head.right],left:indicators.left,right:indicators.right,high,reverse};
}

/**
 * The lamp groups drawn (unlit): the colour at the heart of the lens, hotter (whiter) than at its rim and in its glow,
 * as a lit lamp looks, so it stands out even on paint of its own colour (red brake lamps on a red car); and how far
 * the glow spreads round the lens (metres) by day and after dark.
 */
const GROUPS={
  tail:{hot:new Color3(1,.32,.26),rim:new Color3(.85,.05,.03),glow:[.1,.22]},
  brake:{hot:new Color3(1,.62,.52),rim:new Color3(1,.1,.05),glow:[.18,.36]},
  head:{hot:new Color3(1,1,1),rim:new Color3(1,.95,.84),glow:[.16,.45]},
  indicator:{hot:new Color3(1,.74,.22),rim:new Color3(1,.46,0),glow:[.22,.34]},
  reverse:{hot:new Color3(1,1,1),rim:new Color3(.9,.93,1),glow:[.08,.22]}
} as const;
type Group=keyof typeof GROUPS;

/** The lamp materials, shared by every vehicle in a scene: unlit, the lens solid and its glow fading out (vertex alpha). */
const materials=new WeakMap<Scene,Record<Group,StandardMaterial>>();
function lampMaterials(scene:Scene):Record<Group,StandardMaterial>{
  let m=materials.get(scene);
  if(!m){
    const make=(g:Group)=>{
      const mat=new StandardMaterial(`vehicle-lamp-${g}`,scene);
      mat.disableLighting=true;mat.diffuseColor=Color3.Black();mat.specularColor=Color3.Black();mat.emissiveColor=GROUPS[g].hot.clone();
      // (Blended by its vertex alpha; drawn over the body, not hidden in it.)
      mat.transparencyMode=2;mat.disableDepthWrite=true;mat.zOffset=-2;mat.backFaceCulling=true;
      return mat;
    };
    m={tail:make('tail'),brake:make('brake'),head:make('head'),indicator:make('indicator'),reverse:make('reverse')};
    materials.set(scene,m);
  }
  return m;
}

/**
 * Lens-and-glow discs, facing out: each lamp an ellipse at `core` alpha to its rim (solid; fainter where the model's
 * own lens is lit), its heart hot and its rim the lamp's colour (`rim`: a fraction of the material's hot colour), then
 * a glow in the rim's colour fading to nothing `glow` metres further out.
 */
function lampMesh(name:string,scene:Scene,spots:readonly Spot[],glow:number,core:number,rim:readonly [number,number,number],material:StandardMaterial,parent:TransformNode):Mesh|null{
  if(spots.length===0)return null;
  const positions:number[]=[],colours:number[]=[],indices:number[]=[];
  const SEG=16,RINGS:Array<[number,number,number]>=[[0,.6,core],[0,1,core],[.3,1,core*.42],[1,1,0]];// [glow fraction (0: the lens), of the lens's size, alpha]
  for(const s of spots){
    const base=positions.length/3,ux=s.nz,uz=-s.nx;// across the lamp (horizontal), and up
    positions.push(s.x,s.y,s.z);colours.push(1,1,1,core);
    for(const [k,[f,size,a]] of RINGS.entries()){
      const rx=s.w/2*size+glow*f,ry=s.h/2*size+glow*f;
      // (The hot heart, most of the lens, fades to the rim's colour at its edge.)
      const c0=k===0?[(3+rim[0])/4,(3+rim[1])/4,(3+rim[2])/4]:rim;
      for(let i=0;i<SEG;i++){
        const t=i/SEG*Math.PI*2,c=Math.cos(t)*rx,sn=Math.sin(t)*ry;
        positions.push(s.x+ux*c,s.y+sn,s.z+uz*c);colours.push(c0[0]!,c0[1]!,c0[2]!,a);
      }
    }
    const tri=(a:number,b:number,c:number)=>indices.push(a,b,c);
    for(let i=0;i<SEG;i++)tri(base,base+1+i,base+1+(i+1)%SEG);
    for(let r=0;r<RINGS.length-1;r++){
      const r0=base+1+r*SEG,r1=base+1+(r+1)*SEG;
      for(let i=0;i<SEG;i++){const j=(i+1)%SEG;tri(r0+i,r1+i,r1+j);tri(r0+i,r1+j,r0+j)}
    }
  }
  let normals:number[]=[];VertexData.ComputeNormals(positions,indices,normals);
  // (Facing out in this scene's handedness: the first lens's normal agrees with the way it faces, else all turned.)
  if(normals[0]!*spots[0]!.nx+normals[2]!*spots[0]!.nz<0){
    for(let i=0;i<indices.length;i+=3){const t=indices[i+1]!;indices[i+1]=indices[i+2]!;indices[i+2]=t}
    normals=[];VertexData.ComputeNormals(positions,indices,normals);
  }
  const mesh=new Mesh(name,scene),data=new VertexData();
  data.positions=positions;data.colors=colours;data.indices=indices;data.normals=normals;
  data.applyToMesh(mesh);
  mesh.hasVertexAlpha=true;mesh.material=material;mesh.parent=parent;mesh.isPickable=false;mesh.isVisible=false;
  // (Indicators drawn over the tail and brake lamps they sit in: amber, not mixed into the red.)
  mesh.alphaIndex=material.name==='vehicle-lamp-indicator'?2:1;
  return mesh;
}

type Part='tail'|'brake'|'high'|'head'|'left'|'right'|'reverse';

/**
 * A vehicle's lamps as drawn: tail, brake (with the high-level lamp), head, indicator and reversing lamps, each group
 * one small mesh shown only while lit: a solid lens with a soft glow round it, small by day and wide after dark, so a
 * lamp reads at a distance and at night without a real light (each of those would make every surface dearer to draw
 * on a phone). Where the model has tail lamp lenses of its own (`lens`: this copy's material for them), they light
 * up and the glow is drawn round them.
 */
export class VehicleLights{
  private readonly spots:Record<Part,Spot[]>;
  private readonly built=new Map<string,Mesh|null>();
  private lensState='';
  constructor(private readonly scene:Scene,private readonly parent:TransformNode,private readonly id:string,layout:LampLayout,private readonly lens:StandardMaterial|null=null){
    this.spots={tail:layout.tail,brake:layout.tail,high:layout.high?[layout.high]:[],head:layout.head,left:layout.left,right:layout.right,reverse:layout.reverse};
  }
  private mesh(part:Part,dark:boolean):Mesh|null{
    const key=`${part}-${dark?'night':'day'}`;
    if(!this.built.has(key)){
      const group:Group=part==='left'||part==='right'?'indicator':part==='high'?'brake':part;
      // (Round the model's own lens where it lights up; the high-level lamp, and lamps on a model without lenses, solid.)
      const core=this.lens&&(part==='tail'||part==='brake')?.5:1,{hot,rim}=GROUPS[group];
      this.built.set(key,lampMesh(`${this.id}-lamps-${key}`,this.scene,this.spots[part],GROUPS[group].glow[dark?1:0],core,
        [rim.r/hot.r,rim.g/hot.g,rim.b/hot.b],lampMaterials(this.scene)[group],this.parent));
    }
    return this.built.get(key)!;
  }
  set(s:LampState):void{
    // (Held for a picture, no one is braking: a parked car's lamps stayed as they last were.)
    if(stillLamps.on)s={...s,brake:false};
    const show=(part:Part,on:boolean)=>{
      const want=on?this.mesh(part,s.dark):null;
      if(want&&!want.isVisible)want.isVisible=true;
      for(const dark of [false,true]){const m=this.built.get(`${part}-${dark?'night':'day'}`);if(m&&m!==want&&m.isVisible)m.isVisible=false}
    };
    // (Tail lamps under the brake lamps' brighter glow: one or the other.)
    show('tail',s.tail&&!s.brake);show('brake',s.brake);show('high',s.brake);show('head',s.head);
    show('left',s.indicator==='left'&&(s.flash||stillLamps.on));show('right',s.indicator==='right'&&(s.flash||stillLamps.on));
    show('reverse',!!s.reverse);
    const lens=s.brake?'brake':s.tail?'tail':'off';
    if(this.lens&&lens!==this.lensState){
      this.lensState=lens;
      this.lens.emissiveColor.copyFrom(lens==='brake'?LENS.brake:lens==='tail'?LENS.tail:LENS.off);
    }
  }
  /** Takes the lamps away, not the materials they are drawn with: those are every vehicle's (lampMaterials). */
  dispose():void{for(const m of this.built.values())m?.dispose(false,false);this.built.clear()}
}
/** A model's own tail lamp lens: unlit (a little of its red in shadow), lit as a tail lamp, lit as a brake lamp. */
const LENS={off:new Color3(.1,0,0),tail:new Color3(.6,.04,.02),brake:new Color3(1,.16,.1)};

/** Lamp layouts found once per model and size (every copy of it is the same). */
const layouts=new Map<string,LampLayout>();
export function lampLayout(key:string,find:()=>LampLayout):LampLayout{
  let l=layouts.get(key);
  if(!l){l=find();layouts.set(key,l)}
  return l;
}
