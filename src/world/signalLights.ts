import {Color3,CreateBox,CreateCylinder,CreateDisc,StandardMaterial,TransformNode,type Mesh,type Scene} from '../engine/babylon';
import {groundAt,rotationYFromHeading} from '../engine/babylonAdapter';
import {roadHalfWidth} from './roadGeometry';
import {LAMP_OUT,signalHoods} from './signalHood';
import {lightId,type LeftOut} from './leaveOut';
import type {Aspect,LiveStop} from './trafficSignals';

/** Where the poles stand: a primary on each stop line's nearside; a secondary across the junction, on the opposing
 * primary's pole or a pole of its own, or none where there is nowhere off the road for one. */
export interface SignalPolePlan{
  /** `pole` false: nowhere off the road near the line (the head is drawn there, with nothing to run into). */
  primaries:Array<{stop:LiveStop;x:number;z:number;pole:boolean}>;
  secondaries:Array<{stop:LiveStop;x:number;z:number;on:LiveStop|null}>;
}

/** Where a driver stopped at the line sits: behind it, and right of the lane's middle (metres); and how far to the side a light across
 * the junction may be to be in view of them (as a tangent: 40 degrees). */
const SEAT={back:2.7,right:.35},IN_VIEW=.84;
/**
 * Pole positions, never in a carriageway (`onRoad`). A primary that would be (a side road's mouth at the line) moves
 * back along its own kerb. The second light is across the junction, in view of a driver stopped at the line: on the
 * opposing light's pole where that is in view, else on a pole of its own past the line, far right or left, wherever it
 * is off the road; with none of these in view, the one nearest to it.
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
    const fx=Math.sin(stop.heading),fz=-Math.cos(stop.heading),half=roadHalfWidth(stop.road);
    // How far to the side the driver stopped at the line has it (as a tangent); nowhere ahead: no use.
    const aside=(p:{x:number;z:number})=>{
      const x=p.x-stop.lane.x+fx*SEAT.back-fz*-SEAT.right,z=p.z-stop.lane.z+fz*SEAT.back+fx*-SEAT.right,on=x*fx+z*fz;
      return on<SEAT.back?Infinity:Math.abs(x*fz-z*fx)/on;
    };
    // Back to back with the light of the traffic coming the other way: the nearest that is in view.
    let best:{p:SignalPolePlan['primaries'][number];d:number}|null=null;
    for(const p of primaries){
      const o=p.stop;
      if(o.group!==stop.group||Math.cos(o.heading-stop.heading)>-.85)continue;
      const d=(p.x-stop.x)*fx+(p.z-stop.z)*fz;
      if(d>4&&d<60&&aside(p)<IN_VIEW&&(!best||d<best.d))best={p,d};
    }
    if(best){secondaries.push({stop,x:best.p.x-fx*.26,z:best.p.z-fz*.26,on:best.p.stop});continue}
    // Or on a pole of its own across the junction, on the far right or the far left: the first in view, or the most nearly so.
    let own:{x:number;z:number;aside:number}|null=null;
    search:for(const out of [0,.6,1.2,2.2,3.5])for(const side of [1,-1])for(const ahead of [12,8,16,20,25,30,6,4,.8]){
      const across=side*(half+.45+out),p={x:stop.x+fx*ahead-fz*across,z:stop.z+fz*ahead+fx*across},a=aside(p);
      if(own&&a>=own.aside||!clear(p.x,p.z))continue;
      own={...p,aside:a};
      if(a<IN_VIEW)break search;
    }
    if(own)secondaries.push({stop,x:own.x,z:own.z,on:null});
  }
  return {primaries,secondaries};
}

/** A pole with its heads: where it is, and which way each head's lamps show (unit vectors). */
export interface LightPole{id:string;x:number;z:number;faces:ReadonlyArray<{x:number;z:number}>}
/**
 * Traffic lights drawn for running signals (trafficSignals.ts): a pole on the nearside of each stop line with a
 * three-aspect head facing the traffic, its lamps lit by the current state, and a white stop line across the lane
 * for each way in (signalLines.ts). Project-owned geometry; the lamps glow (emissive).
 */
export function buildSignalLights(scene:Scene,stops:readonly LiveStop[],onRoad:(x:number,z:number)=>boolean):{update():void;poles:LightPole[];
  /** Not drawn until told otherwise: those poles with all on them (`lightId`). */
  leaveOut(out:LeftOut):void;dispose():void}{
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
  const lamps={
    red:{on:mat('lamp-red-on',new Color3(1,.12,.08),true),off:mat('lamp-red-off',new Color3(.2,.05,.05),false)},
    amber:{on:mat('lamp-amber-on',new Color3(1,.6,.05),true),off:mat('lamp-amber-off',new Color3(.2,.14,.03),false)},
    green:{on:mat('lamp-green-on',new Color3(.15,1,.5),true),off:mat('lamp-green-off',new Color3(.04,.16,.08),false)}
  };
  const lit:Record<Aspect,Array<'red'|'amber'|'green'>>={red:['red'],'red-amber':['red','amber'],amber:['amber'],green:['green']};
  const heads:Array<{stop:LiveStop;lenses:Record<'red'|'amber'|'green',Mesh>;shown:Aspect|null}>=[];
  const poles:Array<LightPole&{faces:Array<{x:number;z:number}>}>=[],on=new Map<string,TransformNode[]>();
  /** A three-aspect head at height on `parent`, its lamps facing local −Z, for `stop`. */
  const addHead=(parent:TransformNode,stop:LiveStop,name:string,z=0)=>{
    const head=CreateBox(`${name}-head`,{width:.34,height:.96,depth:.24},scene);
    head.position.set(0,2.55,z);head.material=housing;head.parent=parent;
    const lenses={} as Record<'red'|'amber'|'green',Mesh>;
    (['red','amber','green'] as const).forEach((aspect,i)=>{
      const lens=CreateDisc(`${name}-${aspect}`,{radius:.11,tessellation:16,sideOrientation:2},scene);
      lens.position.set(0,2.85-i*.3,z-LAMP_OUT);
      hoods.add(`${name}-hood-${aspect}`,parent,2.85-i*.3,z);
      lens.material=lamps[aspect].off;
      lens.parent=parent;
      lenses[aspect]=lens;
    });
    heads.push({stop,lenses,shown:null});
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
      poles.push({id:node.name,x,z,faces:[{x:-fx,z:-fz}]});on.set(node.name,[node]);
      const pole=CreateCylinder(`${node.name}-pole`,{height:2.9,diameter:.11,tessellation:8},scene);
      pole.position.y=1.45;pole.material=housing;pole.parent=node;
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
      line.material=white;line.parent=root;line.isPickable=false;
    }
  }
  // Secondary signals: a learner stopped at the line cannot see the primary beside them, so each approach also has
  // a head across the junction, back to back with the opposing traffic's primary (as on UK junctions); where no
  // traffic comes the other way, on its own pole on the far right.
  for(const {stop,x,z,on:shared} of plan.secondaries){
    const front={x:-Math.sin(stop.heading),z:Math.cos(stop.heading)};
    const node=new TransformNode(`signal-secondary-${stop.id}`,scene);
    node.parent=root;
    node.rotation.y=rotationYFromHeading(stop.heading+Math.PI);
    if(shared){
      // On the opposing pole, just behind its head.
      const with_=primaries.get(shared)!.node;
      node.position.set(x,with_.position.y,z);
      poles.find(p=>p.id===with_.name)?.faces.push(front);on.get(with_.name)?.push(node);
    }else{
      node.position.set(x,groundAt(x,z)+stop.road.surfaceHeight+stop.road.kerbHeight,z);
      const pole=CreateCylinder(`${node.name}-pole`,{height:2.9,diameter:.11,tessellation:8},scene);
      pole.position.y=1.45;pole.material=housing;pole.parent=node;
      poles.push({id:node.name,x,z,faces:[front]});on.set(node.name,[node]);
    }
    addHead(node,stop,node.name);
  }
  const update=()=>{
    for(const h of heads){
      if(h.shown===h.stop.state)continue;
      h.shown=h.stop.state;
      const now=lit[h.stop.state];
      for(const aspect of ['red','amber','green'] as const)h.lenses[aspect].material=now.includes(aspect)?lamps[aspect].on:lamps[aspect].off;
    }
  };
  update();
  // (The lamps not lit just now too: no mesh has them.)
  let away:LeftOut=new Set();
  const leaveOut=(out:LeftOut)=>{
    for(const [id,nodes] of on){const go=out.has(lightId(id));if(go!==away.has(lightId(id)))for(const n of nodes)n.setEnabled(!go)}
    away=out;
  };
  return {update,poles,leaveOut,dispose(){root.dispose(false,true);for(const m of [housing,white,...Object.values(lamps).flatMap(l=>[l.on,l.off])])m.dispose()}};
}
