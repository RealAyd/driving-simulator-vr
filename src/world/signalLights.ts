import {Color3,CreateBox,CreateCylinder,CreateDisc,Matrix,Mesh,StandardMaterial,TransformNode,VertexData,type Scene} from '../engine/babylon';
import {groundAt,rotationYFromHeading} from '../engine/babylonAdapter';
import {roadHalfWidth} from './roadGeometry';
import {KERB_ROOM} from './zebraBeacons';
import {dividerOf} from './roadLanes';
import {LAMP_OUT,signalHoods} from './signalHood';
import {lightId,NONE,rewrite,type LeftOut} from './leaveOut';
import type {Aspect,LiveStop} from './trafficSignals';

/** Where the poles stand: a primary on each stop line's nearside; a secondary across the junction, on the opposing
 * primary's pole or a pole of its own, or none where there is nowhere off the road for one. */
export interface SignalPolePlan{
  /** `pole` false: nowhere off the road near the line (the head is drawn there, with nothing to run into). */
  primaries:Array<{stop:LiveStop;x:number;z:number;pole:boolean;shows?:number}>;
  /** `shows`: how far round from straight ahead its lamps are seen, as a cosine (SHOWS where not given). */
  secondaries:Array<{stop:LiveStop;x:number;z:number;on:LiveStop|null;shows?:number}>;
}

/** From further round than this its hoods hide a light's lamps, as a cosine: 45 degrees off, as the driver sits. Wider, a learner waiting at red saw the green of the road across
 * right beside it (Newtownards 1). */
export const SHOWS=Math.SQRT1_2;
/** What the plan asks of those who come to the lights (lightView.ts): `apart` moves the near ones that stand before one another a little, to where `stands`
 * allows a pole; `shown` widens those that their own road could not see (`shows`). */
export interface LightWays{apart(primaries:SignalPolePlan['primaries'],stands:(x:number,z:number)=>boolean):void;shown(plan:SignalPolePlan):void}

/** This far over the stop line of a light that is not their own (metres), it is not for the driver: dark to them. Their own, whose line they drove over last, stays
 * theirs within so far of it; and a move longer than this is no driving (metres). */
export const OVER=2;const OWN_FOR=40,OWN_STEP=12;
/** Where a driver stopped at the line sits: behind it, and right of the lane's middle (metres); and how far to the side a light across
 * the junction may be to be in view of them (as a tangent: 40 degrees). */
export const SEAT={back:2.7,right:.35};
const IN_VIEW=.84;
/**
 * Pole positions, never in a carriageway (`onRoad`). A primary that would be (a side road's mouth at the line) moves
 * back along its own kerb. The second light is across the junction, in view of a driver stopped at the line: on the
 * opposing light's pole where that is in view, else on a pole of its own past the line, far right or left, wherever it
 * is off the road; with none of these in view, the one nearest to it.
 */
export function planSignalPoles(stops:readonly LiveStop[],onRoad:(x:number,z:number)=>boolean,crossed?:(x:number,z:number)=>boolean,ways?:LightWays):SignalPolePlan{
  // (A pole is 11 cm across: clear of the road by a little more.)
  const clear=(x:number,z:number)=>![[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([dx,dz])=>onRoad(x+dx!,z+dz!));
  // (Best as far back from the kerb all round as on a straight road, and not where people walk on to a crossing: looked for where
  // `crossed` is given. Name plates are placed as if it were not.)
  const best=(x:number,z:number)=>clear(x,z)&&!crossed?.(x,z)&&![0,1,2,3,4,5,6,7].some(k=>onRoad(x+Math.cos(k*Math.PI/4)*KERB_ROOM,z+Math.sin(k*Math.PI/4)*KERB_ROOM));
  const rules=crossed?[best,clear]:[clear];
  const primaries:SignalPolePlan['primaries']=[];
  for(const stop of stops){
    const half=roadHalfWidth(stop.road);
    // Forward (fx, fz); left of travel is (fz, −fx).
    const fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading),lx=fz,lz=-fx;
    const side=half+.45;
    let at:{x:number;z:number}|null=null;
    // On its own kerb by the line or further out, or just past it; failing that, by the line on the far kerb; only then back along
    // either. (Where a side road comes in at the line it went 12 m back along its own kerb, behind the car waiting for it.)
    const near=[side,side+.6,side+1.2],far=[-side,-side-.6];
    search:for(const [across,ahead] of [[near,[.8,-1,-3]],[near,[2.5,4,6]],[far,[.8,-1,-3,2.5,4]],[near,[-5,-8,-12,-16]],[far,[-5,-8,-12,-16]]] as const)for(const stands of rules)for(const v of across)for(const u of ahead){
      const x=stop.x+lx*v+fx*u,z=stop.z+lz*v+fz*u;
      if(stands(x,z)){at={x,z};break search}
    }
    primaries.push(at?{stop,...at,pole:true}:{stop,x:stop.x+lx*side+fx*.8,z:stop.z+lz*side+fz*.8,pole:false});
  }
  ways?.apart(primaries,best);
  const secondaries:SignalPolePlan['secondaries']=[];
  for(const stop of stops){
    const fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading),half=roadHalfWidth(stop.road);
    // How far to the side the driver stopped at the line has it (as a tangent); nowhere ahead: no use.
    const aside=(p:{x:number;z:number})=>{
      const x=p.x-stop.lane.x+fx*SEAT.back-fz*-SEAT.right,z=p.z-stop.lane.z+fz*SEAT.back+fx*-SEAT.right,on=x*fx+z*fz;
      return on<SEAT.back?Infinity:Math.abs(x*fz-z*fx)/on;
    };
    // Back to back with the light of the traffic coming the other way: the nearest that is in view.
    let back:{p:SignalPolePlan['primaries'][number];d:number}|null=null;
    for(const p of primaries){
      const o=p.stop;
      if(o.group!==stop.group||Math.cos(o.heading-stop.heading)>-.85)continue;
      const d=(p.x-stop.x)*fx+(p.z-stop.z)*fz;
      if(d>4&&d<60&&aside(p)<IN_VIEW&&(!back||d<back.d))back={p,d};
    }
    if(back){secondaries.push({stop,x:back.p.x-fx*.26,z:back.p.z-fz*.26,on:back.p.stop});continue}
    // Or on a pole of its own across the junction, on the far right or the far left: the first in view, or the most nearly so.
    let own:{x:number;z:number;aside:number}|null=null;
    search:for(const stands of rules)for(const out of [0,.6,1.2,2.2,3.5])for(const side of [1,-1])for(const ahead of [12,8,16,20,25,30,6,4,.8]){
      const across=side*(half+.45+out),p={x:stop.x+fx*ahead-fz*across,z:stop.z+fz*ahead+fx*across},a=aside(p);
      if(own&&a>=own.aside||!stands(p.x,p.z))continue;
      own={...p,aside:a};
      if(a<IN_VIEW)break search;
    }
    if(own)secondaries.push({stop,x:own.x,z:own.z,on:null});
  }
  const plan={primaries,secondaries};
  ways?.shown(plan);
  return plan;
}

/**
 * How wide a lit lamp is drawn, `far` metres from the eye: as it is near by, and from a way off with a glow round it, as an eye sees a light, so that on
 * a phone on its side it is GLOW_SEEN points across (a picture 844 wide of 95 degrees: a point is 2.6 mm a metre off), four of them solid. Drawn at its own size,
 * a red 40 m ahead was a dot of two points, and the question said "the lights are red": so at 378 of 838.
 */
export const LENS=.22,GLOW_SEEN=5.6,GLOW_FAR=110,GLOW_MOST=.8;
export const glowWidth=(far:number)=>Math.min(GLOW_MOST,Math.max(LENS,far*GLOW_SEEN*.002586));
/** The solid part of the glow, of its width, the rest fading out; and how wide a lamp is solid, so far off. */
const GLOW_HEART=.72;
export const solidWidth=(far:number,faces=1)=>faces<GLOW_FACES?LENS:Math.max(LENS,glowWidth(far)*GLOW_HEART);
/** The glow stands this far before the lamp (metres): clear of its hood. */
const GLOW_BEFORE=.3;
/** Seen from further round than this (as a cosine: 66 degrees), a lamp has none. */
const GLOW_FACES=.4;
/** From one lamp of a head to the next (metres). */
const LAMPS_APART=.3;

/** A pole with its heads: where it is, and which way each head's lamps show (unit vectors). */
export interface LightPole{id:string;x:number;z:number;faces:ReadonlyArray<{x:number;z:number}>}
/**
 * Traffic lights drawn for running signals (trafficSignals.ts): a pole on the nearside of each stop line with a
 * three-aspect head facing the traffic, its lamps lit by the current state, and a white stop line across the lane
 * for each way in (signalLines.ts). Project-owned geometry; the lamps glow (emissive).
 */
export function buildSignalLights(scene:Scene,stops:readonly LiveStop[],onRoad:(x:number,z:number)=>boolean,crossed?:(x:number,z:number)=>boolean,ways?:LightWays,
  /** Where the driver's eye is: from there the hoods hide what they do, whatever the picture is taken from (none: nothing is hidden). */
  seat?:()=>{x:number;z:number}):{update():void;poles:LightPole[];
  /** Not drawn until told otherwise: those poles with all on them (`lightId`). */
  leaveOut(out:LeftOut):void;
  /** The lamps lit now, near (x, z): where and what colour. */
  lit(x:number,z:number,range:number):Array<{x:number;y:number;z:number;colour:readonly number[];/** How squarely it faces there (1: straight at it, 0: side on). */faces:number;
    /** With another of its head lit: 1 the higher of the two, -1 the lower; alone 0. */with:number}>;dispose():void}{
  const root=new TransformNode('signal-lights',scene);
  const mat=(name:string,c:Color3,lit:boolean)=>{
    const m=new StandardMaterial(name,scene);
    m.diffuseColor=c;
    m.specularColor=new Color3(.05,.05,.05);
    if(lit){m.emissiveColor=c;m.disableLighting=true}
    return m;
  };
  const housing=mat('signal-light-housing',new Color3(.07,.07,.07),false);
  const white=mat('stop-line',new Color3(.92,.92,.9),false);
  const hoods=signalHoods(scene,housing,root);
  // (Lit: glowing by itself; not lit: dark glass in the day's light. The colour is each lamp's own.)
  const glowing=mat('signal-lamps-on',new Color3(1,1,1),true),dark=mat('signal-lamps-off',new Color3(1,1,1),false);
  const heads:Head[]=[];
  /** What never changes, by the square it stands in: drawn as one mesh there. `pole`: the pole it is on, by its id. */
  const fixed=new Map<string,Array<{mesh:Mesh;pole:string}>>(),square=(p:{x:number;z:number})=>`${Math.floor(p.x/SQUARE)},${Math.floor(p.z/SQUARE)}`;
  const fix=(at:{x:number;z:number},mesh:Mesh,pole='')=>{const k=`${mesh.material===white?'stop-lines':'signal-posts'}-${square(at)}`;(fixed.get(k)??fixed.set(k,[]).get(k)!).push({mesh,pole})};
  const poles:Array<LightPole&{faces:Array<{x:number;z:number}>}>=[];
  /** A three-aspect head at height on `parent`, its lamps facing local −Z, for `stop`; `pole`: the one it is on, by its id. */
  const addHead=(parent:TransformNode,stop:LiveStop,name:string,pole:string,shows=SHOWS)=>{
    const head=CreateBox(`${name}-head`,{width:.34,height:.96,depth:.24},scene);
    head.position.set(0,2.55,0);head.material=housing;head.parent=parent;fix(parent.position,head,pole);
    ASPECTS.forEach((aspect,i)=>fix(parent.position,hoods.copy(`${name}-hood-${aspect}`,parent,2.85-i*.3,0),pole));
    const world=parent.computeWorldMatrix(true);
    heads.push({stop,pole,square:square(parent.position),lamps:ASPECTS.map((_,i)=>Matrix.Translation(0,2.85-i*.3,-LAMP_OUT).multiply(world)) as Head['lamps'],shown:null,shows,dark:false,drawnDark:false});
  };
  const plan=planSignalPoles(stops,onRoad,crossed,ways);
  const primaries=new Map<LiveStop,{x:number;z:number;node:TransformNode}>();
  for(const {stop,x,z,pole:standing,shows} of plan.primaries){
    const half=roadHalfWidth(stop.road);
    // Forward (fx, fz); left of travel is (fz, −fx).
    const fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading),lx=fz,lz=-fx;
    const node=new TransformNode(`signal-light-${stop.id}`,scene);
    node.parent=root;
    node.position.set(x,groundAt(x,z)+stop.road.surfaceHeight+stop.road.kerbHeight,z);
    // Local −Z faces the oncoming traffic.
    node.rotation.y=rotationYFromHeading(stop.heading+Math.PI);
    if(standing){
      poles.push({id:node.name,x,z,faces:[{x:-fx,z:-fz}]});
      const pole=CreateCylinder(`${node.name}-pole`,{height:2.9,diameter:.11,tessellation:8},scene);
      pole.position.y=1.45;pole.material=housing;pole.parent=node;fix(node.position,pole,node.name);
    }
    addHead(node,stop,node.name,standing?node.name:'',shows);
    primaries.set(stop,{x,z,node});
    if(stop.line){
      // Across the lane(s) this way, from the centreline to the kerb (the whole road if one-way).
      const from=stop.road.oneway?-half:dividerOf(stop.road)*stop.dir,width=half-from,mid=(half+from)/2;
      const line=CreateBox(`stop-line-${stop.id}`,{width,height:.01,depth:.3},scene);
      const cx=stop.x+lx*mid,cz=stop.z+lz*mid;
      line.position.set(cx,groundAt(cx,cz)+stop.road.surfaceHeight+.018,cz);
      line.rotation.y=rotationYFromHeading(stop.heading);
      line.material=white;line.parent=root;fix(line.position,line);
    }
  }
  // Secondary signals: a learner stopped at the line cannot see the primary beside them, so each approach also has
  // a head across the junction, back to back with the opposing traffic's primary (as on UK junctions); where no
  // traffic comes the other way, on its own pole on the far right.
  for(const {stop,x,z,on:shared,shows} of plan.secondaries){
    const front={x:-Math.sin(stop.heading),z:Math.cos(stop.heading)};
    const node=new TransformNode(`signal-secondary-${stop.id}`,scene);
    let on=node.name;
    node.parent=root;
    node.rotation.y=rotationYFromHeading(stop.heading+Math.PI);
    if(shared){
      // On the opposing pole, just behind its head.
      const with_=primaries.get(shared)!.node;
      node.position.set(x,with_.position.y,z);
      const pole=poles.find(p=>p.id===with_.name);
      pole?.faces.push(front);on=pole?.id??'';
    }else{
      node.position.set(x,groundAt(x,z)+stop.road.surfaceHeight+stop.road.kerbHeight,z);
      const pole=CreateCylinder(`${node.name}-pole`,{height:2.9,diameter:.11,tessellation:8},scene);
      pole.position.y=1.45;pole.material=housing;pole.parent=node;fix(node.position,pole,node.name);
      poles.push({id:node.name,x,z,faces:[front]});
    }
    addHead(node,stop,node.name,on,shows);
  }
  /** Which of a square's numbers place each pole and what is on it. */
  const drawn=new Map<string,Array<{mesh:Mesh;at:number;count:number}>>();
  for(const [name,list] of fixed){
    const sizes=list.map(({mesh})=>mesh.getTotalVertices()*3),one=Mesh.MergeMeshes(list.map(({mesh})=>mesh),true,true)!;
    one.name=name;one.parent=root;one.isPickable=false;
    let at=0;
    list.forEach(({pole},i)=>{const count=sizes[i]!;if(pole)(drawn.get(pole)??drawn.set(pole,[]).get(pole)!).push({mesh:one,at,count});at+=count});
  }
  // The lamps of a square: copies of one disc, those lit and those not. Each lamp is in both, and small as a point in one.
  const squares=[...new Set(heads.map(h=>h.square))].map(key=>{
    const here=heads.filter(h=>h.square===key),places=here.flatMap(h=>h.lamps),sets=[glowing,dark].map(material=>{
      const mesh=CreateDisc(`${material.name}-${key}`,{radius:.11,tessellation:16,sideOrientation:2},scene),at=new Float32Array(places.length*16);
      places.forEach((m,i)=>m.copyToArray(at,i*16));
      mesh.material=material;mesh.parent=root;mesh.isPickable=false;
      mesh.thinInstanceSetBuffer('matrix',at,16,false);
      mesh.thinInstanceSetBuffer('color',new Float32Array(places.flatMap((_,i)=>[...COLOURS[ASPECTS[i%3]!][material===glowing?0:1]!,1])),4,true);
      mesh.thinInstanceRefreshBoundingInfo(true);
      return {mesh,at};
    });
    return {here,places,sets};
  });
  // (`stale`: a lamp has changed since the glow was last drawn.)
  let away:LeftOut=NONE,stale=true;
  /** How squarely a head's face is to a place (1: straight at it; under 0: its back). */
  const facing=({lamps:[{m}]}:Head,x:number,z:number)=>((x-m[12]!)*-m[8]!+(z-m[14]!)*-m[10]!)/(Math.hypot(x-m[12]!,z-m[14]!)||1);
  const sat={x:NaN,z:NaN};
  /** How far over a light's stop line a driver is (metres; under 0: not there yet), and how far to a side of its lane. */
  const over=({lane,heading}:LiveStop,p:{x:number;z:number})=>(p.x-lane.x)*Math.sin(heading)-(p.z-lane.z)*Math.cos(heading),
    aside=({lane,heading}:LiveStop,p:{x:number;z:number})=>Math.abs((p.x-lane.x)*Math.cos(heading)+(p.z-lane.z)*Math.sin(heading));
  /** The line the driver has just driven over: its light is still theirs in the junction (waiting in the middle to turn right, they look at it). */
  let own:LiveStop|null=null;
  const drives=(from:{x:number;z:number},to:{x:number;z:number})=>{
    const x=to.x-from.x,z=to.z-from.z,far=Math.hypot(x,z);
    if(own&&(over(own,to)<0||Math.hypot(to.x-own.lane.x,to.z-own.lane.z)>OWN_FOR))own=null;
    // (Set down elsewhere, not driven there: over no line.)
    if(!(far<OWN_STEP)){own=null;return}
    for(const s of stops)if(over(s,from)<0&&over(s,to)>=0&&aside(s,to)<=s.reach+SEAT.right+1&&x*Math.sin(s.heading)-z*Math.cos(s.heading)>far*.7)own=s;
  };
  /** Which lamps their hoods hide from the driver. (A little further in before one lights again, not to flicker.) */
  const hood=()=>{
    const eye=seat?.();if(!eye||Math.hypot(eye.x-sat.x,eye.z-sat.z)<.3)return;
    drives(sat,eye);
    sat.x=eye.x;sat.z=eye.z;
    // (Nor is another road's for them, its line behind them: turned left out of the A167, waiting at the crossing there, they had the red of that road's second
    // light straight ahead, 10 m off, as the answer was "go". Durham 2, and 8 more.)
    for(const h of heads)h.dark=facing(h,eye.x,eye.z)<h.shows+(h.dark?.01:0)||h.stop!==own&&over(h.stop,eye)>OVER-(h.dark?.3:0);
  };
  const update=()=>{
    hood();
    for(const {here,places,sets} of squares){
      let changed=false;
      here.forEach((h,n)=>{
        const now=away.has(lightId(h.pole))?'away':h.stop.state;
        if(h.shown===now&&h.drawnDark===h.dark)return;
        h.shown=now;h.drawnDark=h.dark;changed=stale=true;
        ASPECTS.forEach((aspect,i)=>sets.forEach(({at},s)=>{
          const k=(n*3+i)*16,shown=now!=='away'&&(!h.dark&&LIT[now].includes(aspect))===(s===0);
          places[n*3+i]!.copyToArray(at,k);
          if(!shown)for(let c=0;c<12;c++)at[k+c]=0;
        }));
      });
      if(changed)for(const {mesh} of sets)mesh.thinInstanceBufferUpdated('matrix');
    }
  };
  update();
  // The glow round the lit lamps near the eye, turned to it: one disc, solid in the middle and fading out.
  const halo=(()=>{
    const mesh=new Mesh('signal-glow',scene),SEG=16,positions=[0,0,0],colours=[1,1,1,1],indices:number[]=[];
    for(const [r,a] of [[GLOW_HEART/2,1],[.5,0]] as const)for(let i=0;i<SEG;i++){const t=i/SEG*Math.PI*2;positions.push(Math.cos(t)*r,Math.sin(t)*r,0);colours.push(1,1,1,a)}
    for(let i=0;i<SEG;i++){const j=(i+1)%SEG,a=1+i,b=1+j,c=a+SEG,d=b+SEG;indices.push(0,a,b,a,c,d,a,d,b)}
    const data=new VertexData();data.positions=positions;data.colors=colours;data.indices=indices;data.applyToMesh(mesh);
    const m=new StandardMaterial('signal-glow',scene);
    m.disableLighting=true;m.diffuseColor=Color3.Black();m.specularColor=Color3.Black();m.emissiveColor=Color3.White();
    m.transparencyMode=2;m.disableDepthWrite=true;m.backFaceCulling=false;
    mesh.material=m;mesh.hasVertexAlpha=true;mesh.parent=root;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;mesh.isVisible=false;
    const at=new Float32Array(heads.length*2*16),tint=new Float32Array(heads.length*2*4);
    mesh.thinInstanceSetBuffer('matrix',at,16,false);mesh.thinInstanceSetBuffer('color',tint,4,false);
    // (Never none: made ready to draw with none in it, it was drawn without their colours, white.)
    mesh.thinInstanceCount=Math.min(1,heads.length);
    return {mesh,m,at,tint};
  })();
  let eyeWas={x:NaN,y:NaN,z:NaN};
  const glow=()=>{
    const eye=scene.activeCamera?.globalPosition;if(!eye||!heads.length)return;
    if(!stale&&Math.hypot(eye.x-eyeWas.x,eye.y-eyeWas.y,eye.z-eyeWas.z)<.3)return;
    stale=false;eyeWas={x:eye.x,y:eye.y,z:eye.z};
    let n=0;
    // (The nearest last, over those behind it.)
    const near=lit(eye.x,eye.z,GLOW_FAR).map(l=>({l,d:(eye.x-l.x)**2+(eye.z-l.z)**2})).sort((a,b)=>b.d-a.d);
    for(const {l} of near){
      const dx=eye.x-l.x,dy=eye.y-l.y,dz=eye.z-l.z,far=Math.hypot(dx,dy,dz),wide=glowWidth(far);
      // (Side on, its hood hides it.)
      if(wide<=LENS||l.faces<GLOW_FACES)continue;
      // (Red and amber together: far enough apart to be seen as two, the red higher, the amber lower.)
      const up=l.with?Math.max(0,wide*GLOW_HEART-LAMPS_APART)/2*l.with:0;
      // (Its face to the eye, a little before the lamp and its hood.)
      const f=[dx/far,dy/far,dz/far] as const,flat=Math.hypot(f[0],f[2])||1,r=[f[2]/flat,0,-f[0]/flat] as const,u=[f[1]*r[2],f[2]*r[0]-f[0]*r[2],-f[1]*r[0]] as const,k=n*16;
      halo.at.set([r[0]*wide,0,r[2]*wide,0,u[0]*wide,u[1]*wide,u[2]*wide,0,f[0],f[1],f[2],0,l.x+f[0]*GLOW_BEFORE,l.y+up+f[1]*GLOW_BEFORE,l.z+f[2]*GLOW_BEFORE,1],k);
      halo.tint.set([l.colour[0]!,l.colour[1]!,l.colour[2]!,1],n*4);n++;
    }
    halo.mesh.isVisible=n>0;halo.mesh.thinInstanceCount=Math.max(1,n);
    if(n){halo.mesh.thinInstanceBufferUpdated('matrix');halo.mesh.thinInstanceBufferUpdated('color')}
  };
  const leaveOut=(out:LeftOut)=>{
    for(const [id,parts] of drawn){
      const go=out.has(lightId(id));
      if(go!==away.has(lightId(id)))for(const {mesh,at,count} of parts)rewrite(mesh,'position',at,go?new Float32Array(count).fill(-50):Float32Array.from(mesh.getVerticesData('position')!.slice(at,at+count)));
    }
    away=out;update();
  };
  const lit=(x:number,z:number,range:number)=>heads.flatMap(h=>{
    const at=h.lamps[0]!.m;
    if(!h.shown||h.shown==='away'||Math.hypot(at[12]!-x,at[14]!-z)>range)return [];
    const faces=facing(h,x,z);
    if(faces<0||h.dark)return [];
    const both=LIT[h.shown].length>1;
    return LIT[h.shown].map(l=>{const m=h.lamps[ASPECTS.indexOf(l)]!.m;return {x:m[12]!,y:m[13]!,z:m[14]!,colour:COLOURS[l][0],faces,with:both?l==='red'?1:-1:0}});
  });
  const seen=scene.onBeforeRenderObservable.add(glow);
  return {update,poles,leaveOut,lit,dispose(){scene.onBeforeRenderObservable.remove(seen);halo.m.dispose();root.dispose(false,true);for(const m of [housing,white,glowing,dark])m.dispose()}};
}
type Lamp='red'|'amber'|'green';
const ASPECTS:readonly Lamp[]=['red','amber','green'];
/** Each lamp's colour, lit and not. */
const COLOURS:Record<Lamp,readonly [readonly number[],readonly number[]]>={red:[[1,.12,.08],[.2,.05,.05]],amber:[[1,.6,.05],[.2,.14,.03]],green:[[.15,1,.5],[.04,.16,.08]]};
const LIT:Record<Aspect,readonly Lamp[]>={red:['red'],'red-amber':['red','amber'],amber:['amber'],green:['green']};
/** The squares the lights are gathered in (metres): wide, for there are few triangles in them all. */
const SQUARE=300;
/** A head: the pole it is on, its lamps' places, red first, and the state they show. */
interface Head{stop:LiveStop;pole:string;square:string;lamps:[Matrix,...Matrix[]];shown:Aspect|'away'|null;
  /** How far round its lamps are seen (SignalPolePlan), whether the driver is further round than that now, and whether it is drawn so. */
  shows:number;dark:boolean;drawnDark:boolean}
