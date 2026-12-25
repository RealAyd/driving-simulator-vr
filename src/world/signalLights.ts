import {Color3,CreateBox,CreateCylinder,CreateDisc,Matrix,Mesh,StandardMaterial,TransformNode,type Scene} from '../engine/babylon';
import {groundAt,rotationYFromHeading} from '../engine/babylonAdapter';
import {roadHalfWidth} from './roadGeometry';
import {LAMP_OUT,signalHoods} from './signalHood';
import type {Aspect,LiveStop} from './trafficSignals';

/** Where the poles stand: a primary on each stop line's nearside; a secondary across the junction, on the opposing
 * primary's pole or a pole of its own, or none where there is nowhere off the road for one. */
export interface SignalPolePlan{
  /** `pole` false: nowhere off the road near the line (the head is drawn there, with nothing to run into). */
  primaries:Array<{stop:LiveStop;x:number;z:number;pole:boolean}>;
  secondaries:Array<{stop:LiveStop;x:number;z:number;on:LiveStop|null}>;
}

/**
 * Pole positions, never in a carriageway (`onRoad`). A primary that would be (a side road's mouth at the line) moves
 * back along its own kerb. A secondary with no opposing pole to share stood 12 m past the line on the far side: at a
 * junction that is often in the road beyond (the owner's report, Wakefield: a pole in the middle of the lane, and the
 * assisted car ran into it). It now stands where it is off the road (past the line or at it, on the far side), or not
 * at all.
 */
export function planSignalPoles(stops:readonly LiveStop[],onRoad:(x:number,z:number)=>boolean):SignalPolePlan{
  // (A pole is 11 cm across: clear of the road by a little more.)
  const clear=(x:number,z:number)=>![[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([dx,dz])=>onRoad(x+dx!,z+dz!));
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
    search:for(const [across,ahead] of [[near,[.8,-1,-3]],[near,[2.5,4,6]],[far,[.8,-1,-3,2.5,4]],[near,[-5,-8,-12,-16]],[far,[-5,-8,-12,-16]]] as const)for(const v of across)for(const u of ahead){
      const x=stop.x+lx*v+fx*u,z=stop.z+lz*v+fz*u;
      if(clear(x,z)){at={x,z};break search}
    }
    primaries.push(at?{stop,...at,pole:true}:{stop,x:stop.x+lx*side+fx*.8,z:stop.z+lz*side+fz*.8,pole:false});
  }
  const secondaries:SignalPolePlan['secondaries']=[];
  for(const stop of stops){
    const fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading);
    let best:{p:SignalPolePlan['primaries'][number];d:number}|null=null;
    for(const p of primaries){
      const o=p.stop;
      if(o.group!==stop.group||Math.cos(o.heading-stop.heading)>-.85)continue;
      const d=(p.x-stop.x)*fx+(p.z-stop.z)*fz;
      if(d>4&&d<60&&(!best||d<best.d))best={p,d};
    }
    if(best){secondaries.push({stop,x:best.p.x-fx*.26,z:best.p.z-fz*.26,on:best.p.stop});continue}
    const half=roadHalfWidth(stop.road);
    for(const ahead of [12,8,4,.8]){
      const x=stop.x+fx*ahead-fz*(half+.45),z=stop.z+fz*ahead+fx*(half+.45);
      if(clear(x,z)){secondaries.push({stop,x,z,on:null});break}
    }
  }
  return {primaries,secondaries};
}

/**
 * Traffic lights drawn for running signals (trafficSignals.ts): a pole on the nearside of each stop line with a
 * three-aspect head facing the traffic, its lamps lit by the current state, and a white stop line across the lane
 * for each way in (signalLines.ts). Project-owned geometry; the lamps glow (emissive).
 */
export function buildSignalLights(scene:Scene,stops:readonly LiveStop[],onRoad:(x:number,z:number)=>boolean):{update():void;poles:Array<{id:string;x:number;z:number}>;dispose():void}{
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
  /** What never changes, by the square it stands in: drawn as one mesh there. */
  const fixed=new Map<string,Mesh[]>(),square=(p:{x:number;z:number})=>`${Math.floor(p.x/SQUARE)},${Math.floor(p.z/SQUARE)}`;
  const fix=(at:{x:number;z:number},mesh:Mesh)=>{const k=`${mesh.material===white?'stop-lines':'signal-posts'}-${square(at)}`;(fixed.get(k)??fixed.set(k,[]).get(k)!).push(mesh)};
  const poles:Array<{id:string;x:number;z:number}>=[];
  /** A three-aspect head at height on `parent`, its lamps facing local −Z, for `stop`. */
  const addHead=(parent:TransformNode,stop:LiveStop,name:string,z=0)=>{
    const head=CreateBox(`${name}-head`,{width:.34,height:.96,depth:.24},scene);
    head.position.set(0,2.55,z);head.material=housing;head.parent=parent;fix(parent.position,head);
    ASPECTS.forEach((aspect,i)=>fix(parent.position,hoods.copy(`${name}-hood-${aspect}`,parent,2.85-i*.3,z)));
    const world=parent.computeWorldMatrix(true);
    heads.push({stop,square:square(parent.position),lamps:ASPECTS.map((_,i)=>Matrix.Translation(0,2.85-i*.3,z-LAMP_OUT).multiply(world)),shown:null});
  };
  const plan=planSignalPoles(stops,onRoad);
  const primaries=new Map<LiveStop,{x:number;z:number;node:TransformNode}>();
  for(const {stop,x,z,pole:standing} of plan.primaries){
    const half=roadHalfWidth(stop.road);
    // Forward (fx, fz); left of travel is (fz, −fx).
    const fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading),lx=fz,lz=-fx;
    const node=new TransformNode(`signal-light-${stop.id}`,scene);
    node.parent=root;
    node.position.set(x,groundAt(x,z)+stop.road.surfaceHeight+stop.road.kerbHeight,z);
    // Local −Z faces the oncoming traffic.
    node.rotation.y=rotationYFromHeading(stop.heading+Math.PI);
    if(standing){
      poles.push({id:node.name,x,z});
      const pole=CreateCylinder(`${node.name}-pole`,{height:2.9,diameter:.11,tessellation:8},scene);
      pole.position.y=1.45;pole.material=housing;pole.parent=node;fix(node.position,pole);
    }
    addHead(node,stop,node.name);
    primaries.set(stop,{x,z,node});
    if(stop.line){
      // Across the lane(s) this way, from the centreline to the kerb (the whole road if one-way).
      const width=stop.road.oneway?2*half:half,mid=stop.road.oneway?0:half/2;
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
  for(const {stop,x,z,on} of plan.secondaries){
    const node=new TransformNode(`signal-secondary-${stop.id}`,scene);
    node.parent=root;
    node.rotation.y=rotationYFromHeading(stop.heading+Math.PI);
    if(on){
      // On the opposing pole, just behind its head.
      node.position.set(x,primaries.get(on)!.node.position.y,z);
    }else{
      node.position.set(x,groundAt(x,z)+stop.road.surfaceHeight+stop.road.kerbHeight,z);
      const pole=CreateCylinder(`${node.name}-pole`,{height:2.9,diameter:.11,tessellation:8},scene);
      pole.position.y=1.45;pole.material=housing;pole.parent=node;fix(node.position,pole);
      poles.push({id:node.name,x,z});
    }
    addHead(node,stop,node.name);
  }
  for(const [name,meshes] of fixed){
    const one=Mesh.MergeMeshes(meshes,true,true)!;
    one.name=name;one.parent=root;one.isPickable=false;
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
  const update=()=>{
    for(const {here,places,sets} of squares){
      let changed=false;
      here.forEach((h,n)=>{
        if(h.shown===h.stop.state)return;
        h.shown=h.stop.state;changed=true;
        ASPECTS.forEach((aspect,i)=>sets.forEach(({at},s)=>{
          const k=(n*3+i)*16,shown=LIT[h.stop.state].includes(aspect)===(s===0);
          places[n*3+i]!.copyToArray(at,k);
          if(!shown)for(let c=0;c<12;c++)at[k+c]=0;
        }));
      });
      if(changed)for(const {mesh} of sets)mesh.thinInstanceBufferUpdated('matrix');
    }
  };
  update();
  return {update,poles,dispose(){root.dispose(false,true);for(const m of [housing,white,glowing,dark])m.dispose()}};
}
type Lamp='red'|'amber'|'green';
const ASPECTS:readonly Lamp[]=['red','amber','green'];
/** Each lamp's colour, lit and not. */
const COLOURS:Record<Lamp,readonly [readonly number[],readonly number[]]>={red:[[1,.12,.08],[.2,.05,.05]],amber:[[1,.6,.05],[.2,.14,.03]],green:[[.15,1,.5],[.04,.16,.08]]};
const LIT:Record<Aspect,readonly Lamp[]>={red:['red'],'red-amber':['red','amber'],amber:['amber'],green:['green']};
/** The squares the lights are gathered in (metres): wide, for there are few triangles in them all. */
const SQUARE=300;
/** A head: its lamps' places, red first, and the state they show. */
interface Head{stop:LiveStop;square:string;lamps:Matrix[];shown:Aspect|null}
