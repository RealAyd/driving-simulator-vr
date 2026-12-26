import type {TransformNode} from '../../engine/babylon';
import {add,cross,dot,len,mul,sub,unit} from './rig';
import type {V3} from './things';

/**
 * How a dog goes: its paws are put down on the ground and stay there until they are lifted, as far apart as its speed asks, and its
 * legs are bent to reach them. Walking, one after another; faster, in twos, corner to corner (a trot). By the distance it goes, so
 * a paw never slides, turning too. The model's bones all stand upright at rest (tools/assets/dogs.mjs).
 */
const LEGS=[
  {name:'BackLeg.L',back:true,side:1,walk:0,trot:0},{name:'FrontUpperLeg.L',back:false,side:1,walk:.25,trot:.5},
  {name:'BackLeg.R',back:true,side:-1,walk:.5,trot:.5},{name:'FrontUpperLeg.R',back:false,side:-1,walk:.75,trot:0}
] as const;
/** The share of each stride a paw is on the ground; and how high it is lifted (of the dog's height). */
const GROUND={walk:.62,trot:.48},LIFT=.13;
/** Trotting from this fast for its size (speed² over height, m/s²). */
const TROTS=2.2;
/** Standing, a paw further than this from where it belongs is put down again (of its height). */
const STRAY=.09;

interface Leg{at:typeof LEGS[number];nodes:TransformNode[];rest:V3[];paw:V3;
  /** Where it is, in the world (and how high), and where it was lifted from. */
  x:number;z:number;up:number;fx:number;fz:number;swing:boolean}
type Q=[number,number,number,number];

const turned=(a:V3,b:V3):Q=>{const c=cross(a,b),w=1+dot(a,b),l=Math.hypot(...c,w)||1;return [c[0]/l,c[1]/l,c[2]/l,w/l]};
const qmul=(a:Q,b:Q):Q=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const back=(q:Q):Q=>[-q[0],-q[1],-q[2],q[3]],ease=(f:number)=>f*f*(3-2*f),wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const euler=(x:number,y:number,z:number):Q=>{
  const X:Q=[Math.sin(x/2),0,0,Math.cos(x/2)],Y:Q=[0,Math.sin(y/2),0,Math.cos(y/2)],Z:Q=[0,0,Math.sin(z/2),Math.cos(z/2)];return qmul(Y,qmul(X,Z));
};

export class DogGait{
  private readonly legs:Leg[];
  private readonly nodes=new Map<string,TransformNode>();
  private readonly rests=new Map<string,V3>();
  private phase=0;private t=NaN;private vx=0;private vz=0;
  x=0;z=0;heading=0;speed=0;
  readonly tall:number;

  /** `floppy`: ears that hang and a tail held low (a retriever's), on the husky's model. */
  constructor(private readonly root:TransformNode,named:(n:TransformNode)=>string,private readonly floppy=false){
    for(const n of root.getChildTransformNodes())this.nodes.set(named(n),n);
    const rest=(name:string):V3=>{
      const had=this.rests.get(name);if(had)return had;
      const n=this.nodes.get(name)!,p=n.parent===root||!this.nodes.has(named(n.parent as TransformNode))?[0,0,0] as V3:rest(named(n.parent as TransformNode)),at=add(p,[n.position.x,n.position.y,n.position.z]);
      this.rests.set(name,at);return at;
    };
    for(const n of this.nodes.keys())if(this.nodes.get(n)!==root)rest(n);
    this.legs=LEGS.map(at=>{
      const s=at.name.slice(-2),names=at.back?[at.name,`BackUpperLeg${s}`,`BackLowerLeg${s}`,`IKBackLeg${s}`,`FFB${s}`]:[at.name,`FrontLowerLeg${s}`,`IKFrontLeg${s}`,`FF${s}`];
      const paw=rest(names.at(-1)!);
      return {at,nodes:names.map(n=>this.nodes.get(n)!),rest:names.map(rest),paw,x:0,z:0,up:0,fx:0,fz:0,swing:false};
    });
    this.tall=rest('Torso3')[1]*1.36;
  }

  private out(p:V3):{x:number;z:number}{const s=Math.sin(this.heading),c=Math.cos(this.heading);return {x:this.x-p[0]*c+p[2]*s,z:this.z-p[0]*s-p[2]*c}}

  /** Moves it to a place and a way to face, at simulated time `t`. */
  place(x:number,z:number,face:number,t:number,busy:number):void{
    let dt=t-this.t;this.t=t;
    const far=Math.hypot(x-this.x,z-this.z),fresh=!(dt>=0)||dt>1||far>1.5;
    if(fresh){dt=0;this.heading=face;this.vx=this.vz=0;this.phase=0}
    if(dt>0){const k=Math.min(1,dt*10);this.vx+=((x-this.x)/dt-this.vx)*k;this.vz+=((z-this.z)/dt-this.vz)*k}
    this.x=x;this.z=z;this.speed=Math.hypot(this.vx,this.vz);
    // It faces the way it goes; standing, the way its person does.
    const want=this.speed>.25?Math.atan2(this.vx,-this.vz):face,turn=wrap(want-this.heading),by=fresh?0:Math.sign(turn)*Math.min(Math.abs(turn)*Math.min(1,dt*7),2.6*dt);
    this.heading=wrap(this.heading+by);
    const {tall}=this,trot=this.speed**2/tall>TROTS,ground=trot?GROUND.trot:GROUND.walk,stride=tall*(trot?1.3:1.15)*Math.max(.55,Math.min(1.15,.45+this.speed*.5));
    const home=(l:Leg)=>this.out([l.paw[0],0,l.paw[2]]);
    if(fresh)for(const l of this.legs){const h=home(l);l.x=h.x;l.z=h.z;l.up=0;l.swing=false}
    // Standing, the legs go on only until every paw is where it belongs.
    const astray=this.legs.some(l=>{const h=home(l);return l.swing||Math.hypot(l.x-h.x,l.z-h.z)>STRAY*tall}),rate=Math.max(this.speed>.06?this.speed/stride:0,astray?1.25*Math.sqrt(.55/tall):0);
    this.phase+=rate*dt;
    const lasts=rate>0?ground/rate:0;
    for(const l of this.legs){
      const u=((this.phase+(trot?l.at.trot:l.at.walk))%1+1)%1,h=home(l);
      if(u<ground||rate===0){if(l.swing){l.swing=false;l.up=0}}
      else{
        if(!l.swing){l.swing=true;l.fx=l.x;l.fz=l.z}
        // On to where it will be needed: half the time it is on the ground, ahead.
        const f=(u-ground)/(1-ground),e=ease(f),ahead=Math.min(lasts,.6)/2+(1-f)*(1-ground)/rate;
        l.x=l.fx+(h.x+this.vx*ahead-l.fx)*e;l.z=l.fz+(h.z+this.vz*ahead-l.fz)*e;l.up=Math.sin(Math.PI*f)*LIFT*tall*Math.min(1,.4+this.speed);
      }
    }
    this.draw(t,trot,busy);
  }

  /** Where each paw is, in the world. */
  paws(){return this.legs.map(l=>({name:l.at.name,x:l.x,z:l.z,up:l.up,down:!l.swing}))}
  /** Where the lead meets its collar (metres, its own frame). */
  collar():V3{const n=this.rests.get('Neck1')!;return [0,n[1]+this.bob+.02*this.tall,n[2]+.09*this.tall]}
  private bob=0;

  private draw(t:number,trot:boolean,busy:number):void{
    const {tall}=this,go=Math.min(1,this.speed/.6),beat=this.phase*Math.PI*4;
    this.bob=-(trot?.022:.01)*tall*(.5+.5*Math.cos(beat))*go;
    const set=(name:string,q:Q)=>{const n=this.nodes.get(name);if(n)(n.rotationQuaternion??=n.rotation.toQuaternion()).copyFromFloats(...q)};
    const body=this.nodes.get('Body')!,b0=this.rests.get('Body')!;body.position.y=b0[1]+this.bob;
    // The tail swings, more when it stands; the head nods with its steps, and looks about.
    const wag=Math.sin(t*(this.speed>.3?7:9)+busy)*(.16+.1*(1-go)),low=this.floppy?-1.15:0;
    set('Tail1',euler(low,wag*.7,0));set('Tail2',euler(this.floppy?.12:0,wag,0));set('Tail3',euler(this.floppy?.12:0,wag*.8,0));
    const glance=Math.sin(t*.55+busy*2)*Math.sin(t*.23+busy)*(.5-.25*go),nod=Math.sin(beat+.6)*.035*go;
    set('Neck2',euler(nod+(this.floppy?.1:0),glance*.5,0));set('Neck3',euler(-nod,glance*.5,0));
    const sway=Math.sin(this.phase*Math.PI*2)*.03*go;
    set('Torso',euler(0,sway,0));set('Torso2',euler(0,-sway,0));
    if(this.floppy)for(const s of [1,-1]){const e=s>0?'.L':'.R';set(`Ear1${e}`,euler(.25,0,-s*1.75));set(`Ear2${e}`,euler(0,0,-s*.55))}
    for(const l of this.legs)this.bend(l);
  }

  /** Bends a leg so that its paw is where it is. */
  private bend(l:Leg):void{
    const s=Math.sin(this.heading),c=Math.cos(this.heading),dx=l.x-this.x,dz=l.z-this.z,{tall}=this,r=l.rest;
    const paw:V3=[-(dx*c+dz*s),l.paw[1]+l.up,dx*s-dz*c],lean=(paw[2]-l.paw[2])/tall,hang=l.up/(LIFT*tall);
    // The paw rolls on to its toes behind, and hangs when it is up.
    const tip=Math.max(0,-lean)*1.7+hang*.75,roll=(v:V3):V3=>{const a=tip,k=Math.cos(a),q=Math.sin(a);return [v[0],v[1]*k-v[2]*q,v[1]*q+v[2]*k]};
    const n=r.length,ankle=add(paw,roll(sub(r[n-2]!,r[n-1]!)));
    // (The shoulder blade goes with the leg, and the hip a little.)
    const top=add(r[0]!,[0,this.bob,(l.at.back?.1:.32)*(paw[2]-l.paw[2])]);
    const joints:V3[]=[top];let end=ankle;
    if(l.at.back){const long=sub(r[2]!,r[3]!),a=Math.max(-.6,Math.min(.9,-lean*1.1+hang*.45)),k=Math.cos(a),q=Math.sin(a);end=add(ankle,[long[0],long[1]*k-long[2]*q,long[1]*q+long[2]*k])}
    const la=len(sub(r[1]!,r[0]!)),lb=len(sub(r[2]!,r[1]!)),way=sub(end,top),d=Math.max(Math.abs(la-lb)*1.02+1e-4,Math.min(len(way),(la+lb)*.995)),u=unit(way),pole:V3=[0,0,l.at.back?1:-1];
    const cos=(la*la+d*d-lb*lb)/(2*la*d),side=unit(sub(pole,mul(u,dot(pole,u)))),knee=add(top,add(mul(u,la*cos),mul(side,la*Math.sqrt(Math.max(0,1-cos*cos)))));
    joints.push(knee,add(top,mul(u,d)));if(l.at.back)joints.push(ankle);
    // Each bone turned from the way it points at rest, with those above it taken off.
    let above:Q=[0,0,0,1];
    for(let i=0;i<joints.length;i++){
      const node=l.nodes[i]!,next=joints[i+1];
      const q=next?turned(unit(sub(r[i+1]!,r[i]!)),unit(sub(next,joints[i]!))):[Math.sin(tip/2),0,0,Math.cos(tip/2)] as Q;
      (node.rotationQuaternion??=node.rotation.toQuaternion()).copyFromFloats(...qmul(back(above),q));
      if(i===0){const h=this.rests.get(`${l.at.back?'Back':'Front'}Shoulder${l.at.name.slice(-2)}`)!;node.position.set(top[0]-h[0],top[1]-h[1]-this.bob,top[2]-h[2])}
      above=q;
    }
    // The toes stay flat on the ground, and hang in the air.
    const toe=l.nodes[n-1]!,flat:Q=[Math.sin(hang*.3),0,0,Math.cos(hang*.3)];
    (toe.rotationQuaternion??=toe.rotation.toQuaternion()).copyFromFloats(...qmul(back(above),flat));
  }
}
