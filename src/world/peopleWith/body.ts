import type {AnimationGroup} from '@babylonjs/core/Animations/animationGroup';
import {Quaternion,Vector3,type TransformNode} from '../../engine/babylon';
import type {FigurePose} from '../crowd';
import {CHAIR,PRAM,dogSide,hash,type Thing,type V3} from './things';
import {Rig,STRAIGHT,add,cross,len,mul,sub,unit,type Bone} from './rig';

/**
 * Somebody walking, turning and standing with something in their hands. Their own walking and standing clips move them; then their
 * feet are kept where they were put down (and step round as they turn), and their hands are put on what they hold. By simulated time and distance, never
 * by frame rate. All lengths in metres, in their own frame: x to their left, y up, z ahead.
 */
const FINGERS=['Finger1','Finger2','Finger3','Finger4'];
const PARTS=['L','R'].flatMap(s=>[`${s} Hand`,`${s} Toe0`]);

/** They change from walking to standing over about so long (seconds), and from this slow (m/s). */
const SETTLE=.3,SLOW=.45;
/** Standing, a foot is put down again once it is this far from where it should be (metres, radians), taking so long over it (seconds), so high (metres). */
const OFF=.1,TWIST=.38,STEP=.32,LIFT=.05;
/** A foot is let go of where it can no longer stay (metres). */
const STRAY=.2;
/** They turn no faster than this (radians a second): a corner on somebody's way is walked round, not snapped to. */
const TURNS=2.2;
/** Moved further than this in one go (metres), they have been put somewhere else. */
const JUMP=1.5;
/** Looking along the road: how far (radians), how fast (radians a second). */
const LOOK=.9,LOOKS=3.5;
/** The ball of the foot counts as on the ground this near it (metres, at the model's own size). */
const DOWN=.022;

interface Foot{side:'L'|'R';held:boolean;x:number;z:number;yaw:number;
  /** How far it is from where the clip has it (metres, on the ground; radians). */
  ox:number;oz:number;oy:number;
  step:{x:number;z:number;yaw:number;t:number}|null}
interface Rest{node:TransformNode;q:Quaternion;p:Vector3;wq:Quaternion;wp:Vector3}

const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a)),ease=(f:number)=>f*f*(3-2*f);
export class Body{
  readonly rig:Rig;
  private readonly rest:Rest[]=[];
  private readonly feet:[Foot,Foot];
  /** Whether the ball of each foot is on the ground through the walk, at 64 places in it; and how high it is then. */
  private readonly down:Record<'L'|'R',boolean[]>={L:[],R:[]};
  private readonly low:number;
  /** Where they are drawn, which way they face, and how far they have gone (metres). */
  x=0;z=0;heading=0;gone=0;
  /** How far this step took them, ahead and to the right, and turned them. */
  moved={ahead:0,right:0,turned:0,dt:0};
  /** How much they are walking (1) or standing (0). */
  walks=0;speed=0;
  private looks=0;private bow=0;private t=NaN;private sink=0;
  /** Turned right and left hand's wheel, for a wheelchair (metres rolled). */
  readonly rolled={L:0,R:0};
  /** Diagnostics: how far each hand and foot ended from where it should be (metres). */
  readonly short={L:0,R:0,feet:0};

  constructor(private readonly root:TransformNode,private readonly clips:{walk:AnimationGroup;idle:AnimationGroup},private readonly pace:number,named:(n:TransformNode)=>string){
    this.rig=new Rig(root,[...PARTS,'Head',...['L','R'].flatMap(s=>[...FINGERS,'Finger0'].map(f=>`${s} ${f}2`))],named);
    const nodes=new Set<TransformNode>([...this.rig.bones.map(b=>b.node),...[clips.walk,clips.idle].flatMap(g=>g.targetedAnimations.map(a=>a.target as TransformNode))]);
    for(const node of nodes){node.rotationQuaternion??=node.rotation.toQuaternion();this.rest.push({node,q:node.rotationQuaternion.clone(),p:node.position.clone(),wq:new Quaternion(),wp:new Vector3()})}
    for(const g of [clips.walk,clips.idle]){g.start(false,1);g.pause()}
    const high:Record<'L'|'R',number[]>={L:[],R:[]};
    for(let i=0;i<64;i++){this.play(clips.walk,i/64);this.rig.read();for(const s of ['L','R'] as const)high[s].push(this.rig.get(`${s} Toe0`).p[1])}
    this.low=Math.min(...high.L,...high.R);
    for(const s of ['L','R'] as const)this.down[s]=high[s].map(y=>y-this.low<DOWN);
    const foot=(side:'L'|'R'):Foot=>({side,held:false,x:0,z:0,yaw:0,ox:0,oz:0,oy:0,step:null});
    this.feet=[foot('L'),foot('R')];
  }

  private play(g:AnimationGroup,at:number):void{g.goToFrame(g.from+(g.to-g.from)*at)}
  private length(g:AnimationGroup):number{return (g.to-g.from)/(g.targetedAnimations[0]?.animation.framePerSecond??30)}
  /** A place on the ground in the world, from their own frame (`k`: their size), and back. */
  private out(p:V3,k:number):{x:number;z:number}{const s=Math.sin(this.heading),c=Math.cos(this.heading);return {x:this.x+(-p[0]*c+p[2]*s)*k,z:this.z+(-p[0]*s-p[2]*c)*k}}
  private into(x:number,z:number,k:number):[number,number]{const s=Math.sin(this.heading),c=Math.cos(this.heading);return [(-x*c-z*s)/k,(x*s-z*c)/k]}

  /** Moves them to a pose at simulated time `t` (`k`: how many times the model's own size they are). */
  place(pose:FigurePose,t:number,k:number,thing:Thing|null,id:string):void{
    let dt=t-this.t;this.t=t;
    const dx=pose.x-this.x,dz=pose.z-this.z,far=Math.hypot(dx,dz),fresh=!(dt>=0)||dt>1||far>JUMP;
    if(fresh){this.heading=pose.heading;dt=0;this.walks=pose.walking?1:0;this.gone=pose.stride;for(const f of this.feet){f.held=false;f.step=null;f.ox=f.oz=f.oy=0}}
    const turn=wrap(pose.heading-this.heading),turned=fresh?0:Math.sign(turn)*Math.min(Math.abs(turn),TURNS*dt);
    this.heading=wrap(this.heading+turned);
    // (As they face half way through the step.)
    const s=Math.sin(this.heading-turned/2),c=Math.cos(this.heading-turned/2);
    this.moved=fresh?{ahead:0,right:0,turned:0,dt:0}:{ahead:dx*s-dz*c,right:dx*c+dz*s,turned,dt};
    this.x=pose.x;this.z=pose.z;
    if(dt>0)this.speed+=((far/dt)-this.speed)*Math.min(1,dt*12);
    if(pose.walking&&!fresh)this.gone+=far;
    const want=pose.walking?Math.min(1,this.speed/SLOW):0;
    if(!fresh)this.walks+=Math.sign(want-this.walks)*Math.min(Math.abs(want-this.walks),dt/SETTLE);

    this.pose(t,k,id);
    const seated=thing==='wheelchair';
    if(seated)this.sit(k,thing);else{this.stand(k,dt,thing);}
    // Looking along the road, or ahead.
    const look=pose.look==='right'?-LOOK:pose.look==='left'?LOOK:0,by=look-this.looks;
    this.looks+=Math.sign(by)*Math.min(Math.abs(by),fresh?9:LOOKS*dt);
    const up:V3=[0,1,0];
    if(this.looks){this.rig.spin(this.rig.get('Neck'),up,this.looks*.35);this.rig.spin(this.rig.get('Head'),up,this.looks*.65)}
  }

  /** Their clips, the one into the other. */
  private pose(t:number,k:number,id:string):void{
    const {walk,idle}=this.clips,w=ease(this.walks);
    for(const r of this.rest){r.node.rotationQuaternion!.copyFrom(r.q);r.node.position.copyFrom(r.p)}
    this.at=((this.gone/(this.pace*k)/this.length(walk))%1+1)%1;
    if(w>0)this.play(walk,this.at);
    if(w<1){
      if(w>0)for(const r of this.rest){r.wq.copyFrom(r.node.rotationQuaternion!);r.wp.copyFrom(r.node.position);r.node.rotationQuaternion!.copyFrom(r.q);r.node.position.copyFrom(r.p)}
      this.play(idle,((t+hash(id)%97)/this.length(idle))%1);
      if(w>0)for(const r of this.rest){Quaternion.SlerpToRef(r.node.rotationQuaternion!,r.wq,w,r.node.rotationQuaternion!);Vector3.LerpToRef(r.node.position,r.wp,w,r.node.position)}
    }
    this.rig.read();
  }
  /** How far through the walk they are (0 to 1). */
  at=0;

  /** Moves all of them (their hips' own bone) by so much. */
  private shift(by:V3):void{const b=this.rig.get('Bip01');b.node.position.addInPlaceFromFloats(by[0],by[1],by[2]);this.rig.read(b)}
  private leg(s:'L'|'R'):[Bone,Bone,Bone,Bone]{return [this.rig.get(`${s} Thigh`),this.rig.get(`${s} Calf`),this.rig.get(`${s} Foot`),this.rig.get(`${s} Toe0`)]}

  /** On their feet: each kept where it is on the ground, or taken on to where it belongs. */
  private stand(k:number,dt:number,thing:Thing|null):void{
    const {rig}=this,walking=this.walks>.5,i=Math.floor(this.at*64)%64;
    const now=this.feet.map(f=>{const [,,ankle,ball]=this.leg(f.side),w=this.out(ball.p,k),d=sub(ball.p,ankle.p);return {f,ankle,ball,...w,yaw:this.heading-Math.atan2(d[0],d[2])}});
    const busy=()=>this.feet.some(f=>f.step);
    for(const n of now){
      const f=n.f,on=!walking||this.down[f.side][i]!;
      const loose=!f.held&&!f.step;
      if(walking){
        f.step=null;
        if(on){
          if(!f.held){f.held=true;f.x=n.x+f.ox;f.z=n.z+f.oz;f.yaw=n.yaw+f.oy}
          f.ox=f.x-n.x;f.oz=f.z-n.z;f.oy=wrap(f.yaw-n.yaw);
          if(Math.hypot(f.ox,f.oz)>STRAY){f.held=false}
        }else f.held=false;
        if(!f.held){const e=Math.exp(-dt*9);f.ox*=e;f.oz*=e;f.oy*=e}
      }else{
        // (Standing: a foot in the air as they stopped is put down beside the other.)
        if(loose){f.step={x:n.x+f.ox,z:n.z+f.oz,yaw:n.yaw+f.oy,t:0};f.x=n.x;f.z=n.z;f.yaw=n.yaw;if(dt===0){f.step=null;f.held=true}}
        if(f.step){
          f.step.t+=dt/STEP;
          const e=ease(Math.min(1,f.step.t)),turn=wrap(n.yaw-f.step.yaw);
          f.x=f.step.x+(n.x-f.step.x)*e;f.z=f.step.z+(n.z-f.step.z)*e;f.yaw=f.step.yaw+turn*e;
          if(f.step.t>=1){f.step=null;f.held=true}
        }
        f.ox=f.x-n.x;f.oz=f.z-n.z;f.oy=wrap(f.yaw-n.yaw);
      }
    }
    if(!walking&&!busy()){
      // The foot furthest from where it belongs steps, if it is far enough: one at a time.
      const worst=[...this.feet].sort((a,b)=>bad(b)-bad(a))[0]!;
      if(bad(worst)>1){worst.step={x:worst.x,z:worst.z,yaw:worst.yaw,t:0};worst.held=false}
    }
    // Where each ankle is then.
    const w=ease(this.walks),to=now.map(n=>{
      const {f}=n,[ox,oz]=this.into(f.ox,f.oz,k),lift=f.step?Math.sin(Math.PI*Math.min(1,f.step.t))*LIFT/k:0,flat=(this.low-n.ball.p[1])*(1-w);
      const c=Math.cos(-f.oy),s=Math.sin(-f.oy),turn=(v:V3):V3=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
      const ball:V3=[n.ball.p[0]+ox,n.ball.p[1]+flat+lift,n.ball.p[2]+oz];
      return {f,ankle:add(ball,turn(sub(n.ankle.p,n.ball.p))),axes:[n.ankle.x,n.ankle.y,n.ankle.z].map(v=>turn(unit(v))) as [V3,V3,V3]};
    });
    // The hips: a little lower the further the feet are apart, and never so high that a leg is straight.
    const apart=Math.hypot(to[0]!.ankle[0]-to[1]!.ankle[0],to[0]!.ankle[2]-to[1]!.ankle[2]);
    let drop=.004+.022*Math.min(1,apart/.75)**2;
    for(const q of to){
      const [hip,knee,foot]=this.leg(q.f.side),all=(len(sub(knee.p,hip.p))+len(sub(foot.p,knee.p)))*STRAIGHT,flat=Math.hypot(q.ankle[0]-hip.p[0],q.ankle[2]-hip.p[2]);
      drop=Math.max(drop,hip.p[1]-q.ankle[1]-Math.sqrt(Math.max(0,all*all-flat*flat)));
    }
    this.sink=dt>0?this.sink+(Math.min(drop,.14)-this.sink)*Math.min(1,dt*14):Math.min(drop,.14);
    this.shift([0,-this.sink,0]);
    // (Leaning into a pram, a little.)
    const lean=thing==='pram'?.05+.03*this.walks:.015;
    rig.spin(rig.get('Spine1'),[1,0,0],lean);rig.spin(rig.get('Neck'),[1,0,0],-lean*.7);
    this.short.feet=0;
    for(const q of to){
      const [hip,knee,foot]=this.leg(q.f.side),out=q.f.side==='L'?.12:-.12;
      this.short.feet=Math.max(this.short.feet,rig.reach(hip,knee,foot,q.ankle,[out,0,1])*k);
      rig.aim(foot,...q.axes);
    }
  }

  /** In a wheelchair: on the seat, feet on the plates, leaning into each push. */
  private sit(k:number,_:Thing):void{
    const {rig}=this,hips=mul(add(rig.get('L Thigh').p,rig.get('R Thigh').p),.5);
    this.shift(sub(mul(CHAIR.hip,1/k),hips));
    const reach=this.walks*Math.max(0,Math.min(1,(this.hand(this.rolled.L).angle-CHAIR.from)/(CHAIR.to-CHAIR.from)));
    this.bow+=(reach-this.bow)*Math.min(1,this.moved.dt*9);
    rig.spin(rig.get('Spine'),[1,0,0],-.04);
    // (The legs hang from the lowest of the back: turned with it, and set after.)
    rig.spin(rig.get('Spine1'),[1,0,0],.12+.24*this.bow);rig.spin(rig.get('Neck'),[1,0,0],-.06-.16*this.bow);
    for(const side of ['L','R'] as const){
      const [hip,knee,foot,ball]=this.leg(side),x=side==='L'?1:-1,sole=foot.p[1]-ball.p[1]+this.low;
      const at:V3=[x*CHAIR.foot.x/k,(CHAIR.foot.y-.01)/k+sole,(CHAIR.foot.z-.06)/k],axes=[foot.x,foot.y,foot.z].map(unit) as [V3,V3,V3];
      this.short.feet=rig.reach(hip,knee,foot,at,[x*.1,1,.9])*k;
      rig.aim(foot,...axes);
    }
  }

  /** Where a hand is on its wheel, that has rolled so far (metres): its angle from the top, and how far off the rim it is. */
  hand(rolled:number):{angle:number;off:number}{
    const {push,from,to,wheel}=CHAIR,on=(to-from)*wheel.r/push,u=((rolled/push)%1+1)%1;
    if(u<on)return {angle:from+u*push/wheel.r,off:0};
    // (Let go: back over the top, just clear of it, to take hold again.)
    const v=(u-on)/(1-on);
    return {angle:to+(from-to)*ease(v),off:.055*Math.sin(Math.PI*v)};
  }

  /** Puts a hand (its palm) at a place, its fingers pointing `along`, its palm facing `palm`; and closes it by `grip` (0 to 1). */
  hold(side:'L'|'R',at:V3,along:V3,palm:V3,k:number,grip:number,elbow?:V3):void{
    const {rig}=this,hand=rig.get(`${side} Hand`),x=unit(along),y=unit(sub(palm,mul(x,palm[0]*x[0]+palm[1]*x[1]+palm[2]*x[2])));
    // The palm is this far on from the wrist, and under it.
    const wrist=sub(mul(at,1/k),add(mul(x,PALM.on),mul(y,PALM.under)));
    this.short[side]=rig.reach(rig.get(`${side} UpperArm`),rig.get(`${side} Forearm`),hand,wrist,elbow??[side==='L'?.55:-.55,-1,-.35])*k;
    const right=cross(x,y),same=dotAxes(hand)>0;
    rig.aim(hand,x,y,same?right:mul(right,-1));
    for(const f of FINGERS)for(const [i,by] of [[`${side} ${f}`,.95],[`${side} ${f}1`,1.15],[`${side} ${f}2`,.6]] as const)this.curl(i,by*grip);
    this.curl(`${side} Finger01`,.35*grip);this.curl(`${side} Finger02`,.5*grip);
  }
  private curl(name:string,by:number):void{
    if(!this.rig.has(name))return;
    // (Nothing asks where the fingers are.)
    this.rig.get(name).node.rotationQuaternion!.multiplyInPlace(Quaternion.RotationAxisToRef(BEND,by,CURL));
  }
  /** Where the middle of a palm is now (metres, their own frame). */
  palm(side:'L'|'R',k:number):V3{const h=this.rig.get(`${side} Hand`);return mul(add(h.p,add(mul(unit(h.x),PALM.on),mul(unit(h.y),PALM.under))),k)}
  /** The ball of each foot now (metres, in the world), and whether it is on the ground. */
  soles(k:number):Array<{side:'L'|'R';x:number;y:number;z:number;held:boolean}>{return this.feet.map(f=>{const p=this.rig.get(`${f.side} Toe0`).p;return {side:f.side,...this.out(p,k),y:p[1]*k,held:f.held}})}

  /** Puts their hands on what is with them. `up`: how much higher or lower that stands than they do (metres). */
  hands(thing:Thing,k:number,id:string,up:number,tip:V3|null):void{
    if(thing==='pram')for(const s of ['L','R'] as const){
      const x=s==='L'?1:-1;
      this.hold(s,[x*PRAM.grip,PRAM.handle.y+up+.014,PRAM.behind+PRAM.handle.z-.01],[-x*.22,-.3,.95],[0,-.95,-.3],k,1);
    }else if(thing==='wheelchair')for(const s of ['L','R'] as const){
      const x=s==='L'?1:-1,h=this.hand(this.rolled[s]),rest=.12,go=ease(this.walks),a=rest+(h.angle-rest)*go,r=CHAIR.rim.r+.012+h.off*go;
      const at:V3=[x*(CHAIR.rim.x+.004),CHAIR.wheel.r+Math.cos(a)*r,Math.sin(a)*r],down:V3=[-x*.12,-Math.cos(a*.6),-Math.sin(a*.6)+.35];
      this.hold(s,at,down,[-x*.9,-.35,0],k,.75,[x*.7,-.1,-1]);
    }else if(thing==='dog'){
      // (The lead is in the hand on the dog's side, a little in front, giving as they walk.)
      const side=dogSide(id),s=side>0?'R':'L',give=Math.sin(this.at*Math.PI*2)*.03*this.walks;
      this.hold(s,[-side*.27,.98*k*1,.2+give],[side*.12,-.45,.9],[side,-.15,0],k,1,[-side*.5,-1,-.5]);
    }else if(tip){
      const at:V3=[-.05,1.02*k,.3],down=unit(sub(tip,at));
      this.hold('R',at,down,[.9,-.1,-.2],k,.9,[-.7,-1,-.3]);
    }
  }
}
/** From the wrist to the middle of the palm: along the hand, and through it (at the model's own size). */
const PALM={on:.078,under:.03} as const;
const dotAxes=(b:Bone)=>{const c=cross(b.x,b.y);return c[0]*b.z[0]+c[1]*b.z[1]+c[2]*b.z[2]};
const BEND=new Vector3(0,0,1),CURL=new Quaternion();
const bad=(f:Foot)=>Math.max(Math.hypot(f.ox,f.oz)/OFF,Math.abs(f.oy)/TWIST);
