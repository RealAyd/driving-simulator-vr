// Runs in the page after pageClock.js: a person at the wheel for the manoeuvres, and the camera on them. The controls go
// in as a game controller's (stick and pedals by degrees, as the app takes them), so nothing of the app is by-passed.
// Each manoeuvre's steering is worked out before the car moves, with the car's own geometry: so far straight, the wheel
// over, held, back. It is then driven once, by the distance gone: no hunting about, no correcting back and forth.
(()=>{
  // ---- The controls: a controller whose stick and pedals the app reads each frame ----
  const pad={id:'film-wheel',connected:true,mapping:'',buttons:[],axes:[0,0,0]};
  const driver={
    /** The controller is there (the run-up and other films do without it). */
    on:false,
    /** The manoeuvre being driven (a generator: a frame each), and the camera's shot now. */
    act:null,shot:null,
    /** What was done, and when (seconds of the film clock): `mark`s a clip's `from` can be counted from. */
    marks:{},log:[],
    /** Whether the film is taller than wide (record.cjs says). */
    upright:false
  };
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>driver.on?[pad]:[]});
  try{localStorage.setItem('dp.controller.bindings.v1',JSON.stringify({[pad.id]:{steer:{kind:'axis',index:0,direction:1},accelerate:{kind:'axis',index:1,direction:1},brake:{kind:'axis',index:2,direction:1}}}))}catch{}
  // (The app's own curves, undone: a pedal's axis counts from .55, the stick from .12 and finer near the middle.)
  const pedal=v=>v>.005?.55+.45*(Math.min(1,v)-.01):0,stick=v=>Math.abs(v)<.002?0:Math.sign(v)*(.12+.88*Math.min(1,Math.abs(v))**(2/3));

  // ---- The car (src/vehicle/kinematics.ts LEARNER_CAR) ----
  const WHEELBASE=2.6,LOCK=.55,HALF_WIDTH=.9,HALF_LENGTH=2.15,DT=1/30;
  const app=()=>window.__drivingPractice,car=()=>{const v=app().vehicle();return {x:v.position.x,z:v.position.z,h:v.heading,v:v.speed,w:v.steerAngle}};
  const fwd=h=>({x:Math.sin(h),z:-Math.cos(h)}),turned=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  const ease=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};

  /** The pedals for a speed wanted (m/s, signed: negative in reverse), no harder than `most` (m/s²). */
  const pedals=(want,most=1.6)=>{
    const {v}=car(),back=app().gear()==='reverse',now=back?-v:v,to=Math.abs(want);
    if(to===0&&now<.03)return [0,.4];
    const a=Math.max(-most,Math.min(back?.9:most,(to-now)/.3));
    if(a>0||to>.05&&a>-.3)return [Math.max(0,a)/(back?1.1*(1-now/2.7):2.6*(1-now/31.3)),0];
    return [0,Math.max(0,-a-.35)/7.5];
  };
  /** The most the wheels turn at a speed (radians): less than full lock over about 10 mph. */
  const most=v=>Math.min(LOCK,Math.atan(4.5*WHEELBASE/Math.max(v*v,1e-6)));
  const set=(steer,want,hard)=>{const [go,stop]=pedals(want,hard);pad.axes=[stick(steer*LOCK/most(car().v)),pedal(go),pedal(stop)]};

  // ---- Steering worked out beforehand: turns of the wheel along the way (metres), each eased on and off ----
  /** `turns`: [from, held, how far over (−1 full left … 1 full right)], each with `ramp` metres to go on and to come off. */
  const wheelAt=(turns,ramp)=>s=>turns.reduce((n,[from,held,over])=>n+over*(ease((s-from)/ramp)-ease((s-from-ramp-held)/ramp)),0);
  /** Where the car gets to over `length` metres (`way` −1: backwards) with the wheel so. */
  const drive=(at,wheel,length,way,each)=>{
    let {x,z,h}=at;const d=.02;
    for(let s=0;s<length;s+=d){
      const turn=way*d/WHEELBASE*Math.tan(LOCK*wheel(s+d/2)),f=fwd(h+turn/2);
      x+=f.x*d*way;z+=f.z*d*way;h+=turn;
      if(each)each({x,z,h},s+d);
    }
    return {x,z,h};
  };
  /** The value from `lo` to `hi` where `f` comes to nothing (f rising or falling throughout). */
  const solve=(f,lo,hi)=>{const up=f(hi)>f(lo);for(let i=0;i<40;i++){const m=(lo+hi)/2;if((f(m)>0)===up)hi=m;else lo=m}return (lo+hi)/2};
  /** How far one place is ahead of, and to the right of, another facing `h`. */
  const from=(o,h,p)=>{const f=fwd(h),dx=p.x-o.x,dz=p.z-o.z;return {ahead:dx*f.x+dz*f.z,right:-dx*f.z+dz*f.x}};

  /** The least room (metres) between the car over such a drive and boxes standing by ({x,z,h,half: [across, along]}). */
  const room=boxes=>{
    let least=9;
    const outline=(o,[w,l])=>{const f=fwd(o.h);return [[-1,-1],[-1,-.5],[-1,0],[-1,.5],[-1,1],[0,1],[1,1],[1,.5],[1,0],[1,-.5],[1,-1],[0,-1]].map(([a,b])=>({x:o.x-f.z*a*w+f.x*b*l,z:o.z+f.x*a*w+f.z*b*l}))};
    const gap=(o,[w,l],p)=>{const q=from(o,o.h,p),a=Math.abs(q.right)-w,b=Math.abs(q.ahead)-l;return a>0&&b>0?Math.hypot(a,b):Math.max(a,b)};
    const CAR=[HALF_WIDTH,HALF_LENGTH],corners=boxes.map(b=>outline(b,b.half));let n=0;
    return {get least(){return least},see(p){
      if(n++%5)return;
      const mine=outline(p,CAR);
      boxes.forEach((b,i)=>{if(Math.hypot(b.x-p.x,b.z-p.z)<7)for(const [o,half,points] of [[b,b.half,mine],[p,CAR,corners[i]]])for(const q of points)least=Math.min(least,gap(o,half,q))});
    }};
  };

  // ---- What a manoeuvre is made of (each a generator: one frame to a turn) ----
  const wait=function*(seconds){for(let t=0;t<seconds;t+=DT){set(0,0);yield}};
  /**
   * Drives `length` metres with the wheel as `wheel` says, up to `speed` and stopping at the end (or going on, `on`), and
   * the last of it gently. `at`: things to do on the way, [[metres, what]].
   */
  const go=function*(length,wheel,{speed=1,back=false,on=false,most=1.2,slow=.55,at=[]}={}){
    let s=0,last=car(),still=0;const todo=[...at];
    for(;;){
      const c=car();s+=Math.hypot(c.x-last.x,c.z-last.z);last=c;
      while(todo.length&&s>=todo[0][0])todo.shift()[1]();
      const left=length-s;
      if(left<=.004||!on&&Math.abs(c.v)<.02&&left<.06&&++still>2)break;
      const cap=on?speed:Math.min(speed,Math.sqrt(2*slow*Math.max(0,left-.01))+.03);
      // (Where the car will be half way through the frame.)
      set(wheel(s+Math.abs(c.v)*DT/2),back?-cap:cap,most);yield;
    }
    if(!on)while(Math.abs(car().v)>.01){set(0,0);yield}
  };
  const straight=()=>0;
  const act=what=>app().act(what);
  const lamp=side=>{const now=app().vehicle().indicator;if(now!==(side??'off'))act(`indicator-${side??now}`)};
  const gear=back=>{if((app().gear()==='reverse')!==back)act('gear')};
  /** Looks one after the other, from the driver's seat, standing or on the move (the camera goes with them if `seen`). */
  const looks=function*(views,{each=.75,seen=true,drive:keep=null}={}){
    const shot=driver.shot;
    if(seen){driver.shot=null;app().overhead(null);app().behindView(false)}
    for(const view of views){app().holdView(view);for(let t=0;t<each;t+=DT){if(keep)keep();else set(0,0);yield}}
    app().holdView(null);
    if(seen){app().behindView(true);driver.shot=shot}
  };
  /** Looks taken while the camera is outside and the car does what it is doing: one after the other, `each` seconds. */
  const glances={queue:[],until:0,each:.65,every:0,last:0,side:0};
  const glance=(views,each=.65)=>{glances.queue.push(...views);glances.each=each};
  const glancing=()=>{
    const t=app().simTime();
    if(glances.every&&car().v<-.2&&!glances.until&&!glances.queue.length&&t-glances.last>glances.every)glance([glances.side++%2?'right-shoulder':'left-shoulder']);
    if(glances.until&&t<glances.until)return;
    if(glances.queue.length){app().holdView(glances.queue.shift());glances.until=glances.last=t+glances.each}
    else if(glances.until){app().holdView(null);glances.until=0}
  };
  const looked=function*(){while(glances.queue.length||glances.until)yield* wait(DT)};
  /** All round before the car goes back: the mirrors from the seat, then over each shoulder (seen from outside: `then`, the shot). */
  const allRound=function*(then,seen=['interior','left-door','right-door']){
    yield* looks(seen,{each:.65});
    if(then)driver.shot=then;
    glance(['right-shoulder','left-shoulder'],.7);
    yield* looked();
  };
  const mark=name=>{driver.marks[name]=app().simTime()};
  const say=(...a)=>driver.log.push([+app().simTime().toFixed(2),...a]);

  // ---- The camera: beside, behind or above, with the car or standing ----
  /**
   * A shot: `back`, `side` (right), `up` (metres) of the camera from what it looks at, `lens` (degrees across), `look`
   * ({ahead, right, up} from the car). It keeps to a heading (`along`), so the car is seen to turn under it, and to a place
   * (`at`), or goes with the car. A change of shot with `over` seconds is a move, not a cut.
   */
  const camera={now:null,was:null,since:0};
  const eye=s=>{
    const c=car(),f=fwd(c.h),lead={x:c.x+f.x*c.v*DT,z:c.z+f.z*c.v*DT},h=s.along??c.h,g=fwd(h),r={x:-g.z,z:g.x},o=s.at??lead,l={ahead:0,right:0,up:.6,...s.look};
    const to={x:o.x+g.x*l.ahead+r.x*l.right,y:l.up,z:o.z+g.z*l.ahead+r.z*l.right};
    return {x:to.x-g.x*s.back+r.x*s.side,z:to.z-g.z*s.back+r.z*s.side,height:s.up,target:to,lens:s.lens??60};
  };
  const film=()=>{
    const s=driver.shot;
    if(!s){camera.now=null;return}
    if(s!==camera.now){camera.was=camera.now&&s.over?camera.now:null;camera.now=s;camera.since=0;app().behindView(true)}
    let v=eye(s);
    if(camera.was){
      const k=ease((camera.since+=DT)/s.over),a=eye(camera.was),m=(p,q)=>p+(q-p)*k;
      if(k>=1)camera.was=null;
      else v={x:m(a.x,v.x),z:m(a.z,v.z),height:m(a.height,v.height),lens:m(a.lens,v.lens),target:{x:m(a.target.x,v.target.x),y:m(a.target.y,v.target.y),z:m(a.target.z,v.target.z)}};
    }
    app().overhead(v);
  };
  /** The film's shape (the page is small and wide until the film starts: not asked of the page). */
  const upright=()=>driver.upright;

  // ---- The manoeuvres ----
  /** Straight on to the left or right by `across` metres (− left) and straight again, in `length` metres at most gentle. */
  const across=(shift,length,ramp=length*.22)=>{
    const c={x:0,z:0,h:0};
    // Two turns of the wheel the same, one each way: the car comes out facing as it went in.
    const held=length/2-2*ramp,turns=over=>[[0,held,over],[length/2,held,-over]];
    const over=solve(o=>drive(c,wheelAt(turns(o),ramp),length,1).x-shift,-1,1);
    return {length,wheel:wheelAt(turns(over),ramp),over};
  };
  /** The kerb-side gap now (metres from the car's side), left and right: the road as the app knows it. */
  const gaps=()=>{
    const c=car(),f=fwd(c.h),kerb=side=>{for(let d=.9;d<9;d+=.02)if(app().surfaceAt(c.x-side*f.z*d,c.z+side*f.x*d)!=='carriageway')return d-HALF_WIDTH;return 9};
    return {left:kerb(-1),right:kerb(1)};
  };
  /** The nearest car parked at the left kerb ahead (metres ahead and to the right of this one). */
  const parkedAhead=(beyond=4)=>{const c=car();return app().parkedAt().map(p=>({p,...from(c,c.h,p)})).filter(q=>q.ahead>beyond&&q.ahead<beyond+60&&q.right<0&&q.right>-3.4).sort((a,b)=>a.ahead-b.ahead)[0]??null};
  /** The bay to park in: its middle, and how deep it is. */
  const greenBay=()=>driver.bays[app().examiner().manoeuvre.bay];
  /** The cars in the bays either side of a bay. */
  const beside=bay=>[-1,1].map(n=>({x:bay.x+bay.row.x*n*bay.width,z:bay.z+bay.row.z*n*bay.width,h:bay.h,half:[.95,2.35]}));
  /** Lines the car up with the road (placed on it, it can be a hair off). */
  const settle=()=>{const c=car(),r=app().roadAt(c.x,c.z),h=Math.atan2(r.dx,-r.dz),along=Math.abs(turned(h,c.h))<Math.PI/2?h:h+Math.PI;app().placeCar(c.x,c.z,along*180/Math.PI)};
  /** The road clear for `ahead` metres the other way and `behind` metres our way (nobody about to come by; a car crossing at a junction further on is not in the way). */
  const clear=(ahead=45,behind=35)=>{const c=car();return !app().traffic().some(t=>{if(!t.visible||Math.abs(Math.cos(t.pose.heading-c.h))<.5)return false;const q=from(c,c.h,t.pose.position);
    // (Ahead and going our way: it has been and gone.)
    if(q.ahead>8&&Math.cos(t.pose.heading-c.h)>0)return false;
    return Math.abs(q.right)<6&&q.ahead>-behind&&q.ahead<ahead&&t.speed>.5})};

  const acts={
    /** Alongside the parked car, a look round, back round it to the kerb. */
    *'parallel-park'({beside=.9,behind=1.3,gap=.24,run=13,speed=6,creep=1.15,beyond=4}={}){
      settle();
      const c0=car(),h=c0.h,t=parkedAhead(beyond);
      if(!t)throw new Error('no parked car ahead');
      const width=HALF_WIDTH*2,up=upright(),road={along:h};
      const near={...road,back:up?10.5:8.5,side:up?1.6:2.6,up:up?4.8:3.6,lens:up?46:62,look:{ahead:1.5,right:-.8,up:.4}};
      driver.shot=near;
      // Alongside: moved over to `beside` metres from it, the backs of the two cars level.
      const shift=t.right+width+beside,stop=t.ahead+.35,over=across(shift,Math.min(14,stop-6));
      yield* go(Math.max(0,stop-run),straight,{speed,on:true});
      mark('start');lamp('left');
      const rest=stop-Math.max(0,stop-run),wheel=s=>over.wheel(s-1);
      yield* go(rest,wheel,{speed,slow:1.1,most:2});
      mark('beside');
      gear(true);
      yield* wait(.3);
      yield* allRound();
      // The way back: straight, the wheel left, across, the wheel right, straight along the kerb. Of the ways that end at
      // the kerb, the one that finishes nearest `behind` metres behind the car and passes it with room.
      const at=car(),target=from(at,h,t.p),kerb=gaps().left,D=kerb-gap,ramp=.95,OVER=1;
      let best=null;
      for(let first=0;first<=2.4;first+=.1)for(let mid=0;mid<=2.6;mid+=.2){
        const turns=held=>[[first,held,-OVER],[first+2*ramp+held+mid,held,OVER]],len=held=>first+4*ramp+2*held+mid+.35;
        const miss=held=>-from(at,h,drive(at,wheelAt(turns(held),ramp),len(held),-1)).right-D;
        if(miss(0)>0||miss(3.4)<0)continue;
        const held=solve(miss,0,3.4),wheelBack=wheelAt(turns(held),ramp),clear=room([{x:t.p.x,z:t.p.z,h,half:[.9,2.15]}]);
        const end=drive(at,wheelBack,len(held),-1,clear.see),left=target.ahead-from(at,h,end).ahead-2*HALF_LENGTH;
        if(clear.least<.35)continue;
        const cost=Math.abs(left-behind)+.15*mid;
        if(!best||cost<best.cost)best={cost,wheel:wheelBack,length:len(held),left,room:clear.least,held,first,mid};
      }
      if(!best)throw new Error(`no way in: ${JSON.stringify({kerb,target})}`);
      say('parallel park',{kerb:+kerb.toFixed(2),...best,wheel:undefined});
driver.shot={along:h,at:{x:at.x,z:at.z},back:up?10.5:9.6,side:up?2.2:3.4,up:up?8.6:5.6,lens:up?41:58,look:{ahead:up?-5.6:-5.8,right:up?-2.4:-1.8,up:0}};
      mark('back');
      yield* go(best.length,best.wheel,{speed:creep,back:true,slow:.5});
      mark('parked');
      lamp(null);
      say('ended',{...gaps(),off:+(turned(car().h,h)*57.3).toFixed(1)});
      yield* wait(6);
    },

    /** Mirrors, a signal, over to the right kerb; back two car lengths along it; a look round, and off again on the left. */
    *'pull-up-right'({speed=6,run=30,length=19,gap=.25,reverse=6.6,away=null}={}){
      settle();
      const h=car().h,up=upright(),follow={along:h,back:up?10.5:9,side:up?-2.6:-3.4,up:up?4.9:3.6,lens:up?48:64,look:{ahead:2,right:1,up:.4}};
      driver.shot=follow;
      yield* go(run,straight,{speed,on:true});
      const onward=()=>set(0,speed);
      glance(['interior','right-door'],.75);
      for(let t=0;t<1.6;t+=DT){onward();yield}
      lamp('right');
      for(let t=0;t<1.2;t+=DT){onward();yield}
      const lane=gaps().left,over=across(gaps().right-gap,length);
      yield* go(length+1,over.wheel,{speed,slow:1.3,most:1.8,at:[[6,()=>mark('start')]]});
      mark('stopped');lamp(null);
      yield* wait(.4);
      gear(true);
      const c=car(),back={along:h,at:{x:c.x,z:c.z},back:up?9.5:8,side:up?-2.8:-4,up:up?7.4:4.6,lens:up?46:60,look:{ahead:-3.6,right:-.6,up:0}};
      yield* allRound(back,['interior','right-door']);
      mark('back');
      yield* go(reverse,straight,{speed:1.6,back:true,slow:.7});
      mark('reversed');gear(false);
      say('beside the kerb',gaps());
      // (The examiner's thanks first.)
      yield* wait(1.52);
      lamp('left');
      glance(['left-shoulder','left-door','interior','right-door','right-shoulder'],.42);
      yield* looked();
      for(let i=0;i<20/DT&&!clear();i++)yield* wait(DT);
      mark('off');
      driver.shot={...follow,side:-follow.side};
      yield* go(22,across(-(gaps().left-(away??lane)),22).wheel,{speed:5,on:true});
      lamp(null);
      yield* go(40,straight,{speed:8,on:true});
    },

    /** Mirrors, a signal, in to the left kerb. */
    *'pull-up-left'({speed=7.5,run=20,length=20,gap=.25,turn=54,hold=0}={}){
      settle();
      // (The traffic is what it is at that moment: a few seconds later it is another street.)
      yield* wait(hold);
      const c0=car(),h=c0.h,up=upright(),follow={along:h,back:up?10.5:9,side:up?1.8:3.2,up:up?4.9:3.6,lens:up?48:64,look:{ahead:2,right:-.6,up:.4}};
      const lane=gaps().left;
      driver.shot=follow;
      yield* go(run,straight,{speed,on:true});
      mark('start');
      const onward=()=>set(0,speed);
      for(let t=0;t<1.6;t+=DT){onward();yield}
      yield* looks(['interior','left-door'],{each:.85,drive:onward});
      lamp('left');mark('signal');
      // (In to the kerb from `turn` metres on: past the parked cars.)
      yield* go(turn-from(c0,h,car()).ahead,straight,{speed,on:true});
      const over=across(-(gaps().left-gap),length);
      driver.shot={along:h,back:up?9:8,side:up?3.6:4.8,up:up?5.2:3.2,lens:up?48:60,look:{ahead:1,right:-.8,up:.4},over:4};
      yield* go(length+2,over.wheel,{speed,slow:1,most:1.8});
      mark('stopped');
      say('beside the kerb',{...gaps(),off:+(turned(car().h,h)*57.3).toFixed(1)});
      yield* wait(.8);lamp(null);
      yield* wait(1);
      lamp('right');
      yield* looks(['interior','right-door'],{each:.75});
      driver.shot={...follow,over:undefined};
      glance(['left-shoulder','left-door','right-shoulder'],.6);
      yield* looked();
      for(let i=0;i<30/DT&&!clear();i++){if(i%30===0)say('waiting for',app().traffic().filter(t=>t.visible&&t.speed>.5).map(t=>[t.id,from(car(),h,t.pose.position)]).filter(([,q])=>Math.abs(q.right)<6&&Math.abs(q.ahead)<60).map(([id,q])=>`${id} ${Math.round(q.ahead)} m`));yield* wait(DT)}
      mark('off');
      yield* go(20,across(lane-gaps().left,20).wheel,{speed,on:true,most:2,at:[[14,()=>lamp(null)]]});
      yield* go(60,straight,{speed,on:true});
    },

    /** In to the kerb and the briefing (not filmed), then off, up to speed, and "Stop!". */
    *'emergency-stop'({speed=10,length=24,gap=.4,reaction=.45}={}){
      settle();
      const h=car().h,up=upright(),lane=gaps().left,follow={along:h,back:up?10:8.5,side:up?2.6:3.4,up:up?5.4:3.6,lens:up?48:66,look:{ahead:2.4,right:-.4,up:.5}},phase=()=>app().examiner()?.manoeuvre?.phase;
      driver.shot=follow;
      yield* go(16,straight,{speed:5,on:true});
      lamp('left');
      yield* go(length+1,across(-(gaps().left-gap),length).wheel,{speed:5});
      lamp(null);
      for(let i=0;i<30/DT&&phase()!=='brief';i++)yield* wait(DT);
      yield* wait(15);
      lamp('right');
      for(let i=0;i<40/DT&&!clear(80,60);i++)yield* wait(DT);
      mark('start');
      glance(['left-shoulder','left-door','interior','right-door','right-shoulder']);
      yield* looked();
      for(let i=0;i<40/DT&&!clear(70,45);i++)yield* wait(DT);
      yield* wait(.3);
      const away=across(lane-gaps().left,20);
      yield* go(20,away.wheel,{speed,on:true,most:2.4,at:[[13,()=>lamp(null)]]});
      for(let i=0;i<30/DT&&phase()!=='stopping';i++){set(0,speed,2.4);yield}
      mark('stop');
      for(let t=0;t<reaction;t+=DT){set(0,speed);yield}
      driver.shot={...follow,side:up?3.4:5.8,back:up?8.4:6.4,up:up?3.4:2.4,look:{ahead:up?1.2:.3,right:0,up:up?.7:.6},over:.9};
      while(car().v>.02){pad.axes=[0,0,pedal(1)];yield}
      mark('stopped');
      yield* wait(4.6);
      yield* looks(['interior','left-door'],{each:.7});
      driver.shot={...follow,over:undefined};
      glance(['left-shoulder','right-door','right-shoulder'],.6);
      yield* looked();
      yield* go(60,straight,{speed:8,on:true});
    },

    /** Past the bay, a look round, and back into it. */
    *'reverse-bay'({speed=2.6,past=5.4,creep=1.15,back=.45,run=6}={}){
      const c0=car(),h=c0.h,up=upright();
      yield* wait(.8);
      const bay=greenBay(),b=from(c0,h,bay),side=Math.sign(b.right);
      driver.shot={along:h,back:10.5,side:up?-side*2.4:-side*3.4,up:up?7.2:5.6,lens:up?50:66,look:{ahead:up?2.5:.6,right:side*1.2,up:up?.2:0}};
      const stop=b.ahead+past;
      yield* go(stop-run,straight,{speed,on:true});
      mark('start');
      yield* go(run,straight,{speed,slow:.8});
      mark('beside');
      // (Stopped on it: the pin would fill the windows.)
      app().showMeshes('bay-pin',false);
      yield* wait(.4);
      const at=car(),t=from(at,h,bay),ramp=1.1,neighbours=beside(bay);
      const wheel=(first,held)=>wheelAt([[first,held,side]],ramp),full=held=>2*ramp+held;
      const held=solve(n=>turned(drive(at,wheel(0,n),full(n)+.1,-1).h,h-side*Math.PI/2),2,8);
      const first=solve(f=>from(at,h,drive(at,wheel(f,held),f+full(held)+.1,-1)).ahead-t.ahead,0,4);
      const turnedIn=drive(at,wheel(first,held),first+full(held)+.1,-1),len=first+full(held)+.1+side*(t.right-from(at,h,turnedIn).right)+bay.depth/2-HALF_LENGTH-back,space=room(neighbours);
      drive(at,wheel(first,held),len,-1,space.see);
      say('reverse bay',{first,held,len,room:space.least});
      // (Seen from beyond the bay, the back of the car coming towards the camera.)
      yield* allRound({along:h-side*Math.PI/2,at:bay,back:up?10.5:9,side:up?1.4:1.6,up:up?8.4:5.8,lens:up?48:62,look:{ahead:up?2.6:2.6,right:up?1.6:1.4,up:0}});
      gear(true);yield* wait(.2);
      mark('back');
      yield* go(len,wheel(first,held),{speed:creep,back:true,slow:.4});
      mark('parked');
      say('ended',app().examiner()?.manoeuvre?.fit);
      yield* wait(7);
    },

    /** Into the bay, a look round, and back out of it. */
    *'forward-bay'({speed=2.6,creep=1.6,back=.5,run=2.6}={}){
      const c0=car(),h=c0.h,up=upright();
      yield* wait(.8);
      const bay=greenBay(),b=from(c0,h,bay),side=Math.sign(b.right),ramp=1.35,neighbours=beside(bay);
      driver.shot={along:h,back:10.5,side:up?-side*2.4:-side*3.4,up:up?7.2:5.6,lens:up?50:66,look:{ahead:up?2.5:.6,right:side*1.2,up:up?.2:0}};
      const wheel=(first,held,way=side)=>wheelAt([[first,held,way]],ramp),full=held=>2*ramp+held;
      const held=solve(n=>turned(drive(c0,wheel(0,n),full(n)+.1,1).h,h+side*Math.PI/2),2,8);
      const reach=from(c0,h,drive(c0,wheel(0,held),full(held)+.1,1)),first=b.ahead-reach.ahead,len=first+full(held)+.1+side*b.right-side*reach.right+bay.depth/2-HALF_LENGTH-back,space=room(neighbours);
      drive(c0,wheel(first,held),len,1,space.see);
      say('forward bay',{first,held,len,room:space.least});
      const over={along:h,at:bay,back:up?12.5:9.5,side:up?-side*5.4:-side*7.5,up:up?10.5:7,lens:up?41:60,look:{ahead:up?-1.4:-.4,right:-side*2.7,up:0},over:2.6};
      // (The door mirror on the bay's side once more, just before turning in.)
      const drives=wheel(first,held),turnAt=first;
      yield* go(turnAt-run,straight,{speed,on:true});
      mark('start');app().holdView(side>0?'right-door':'left-door');
      driver.shot=over;
      const slower=go(len-(turnAt-run),s=>drives(s+turnAt-run),{speed:1.75,slow:.5,most:1,at:[[1.6,()=>app().holdView(null)]]});
      yield* slower;
      mark('parked');
      say('ended',app().examiner()?.manoeuvre?.fit);
      yield* wait(.35);
      const at=car();
      let out=null;
      // Straight back until the front can swing clear of the cars either side, then round, to face on along the aisle.
      const n=solve(m=>turned(drive(at,wheel(0,m),full(m)+.1,-1).h,h),2,8);
      for(let f=1;f<4.6;f+=.05){const clear=room(neighbours);drive(at,wheel(f,n),f+full(n)+.1,-1,clear.see);if(clear.least>=.25){out={first:f,held:n,room:clear.least};break}}
      if(!out)throw new Error('no way out of the bay');
      say('out',out);
      yield* allRound({...over,over:undefined,look:{ahead:-3,right:-side*3,up:0}},['interior','right-door']);
      gear(true);yield* wait(.2);
      mark('back');
      yield* go(out.first+full(n)+.15,wheel(out.first,n),{speed:creep+.1,back:true,slow:.9});
      mark('out');say('in the aisle',car());
      yield* wait(7);
    }
  };

  Object.assign(driver,{
    pad,gaps,car,acts,
    /** The car park's bays by id ({x, z, h, width, depth, row}: record.cjs reads them from content/locations). */
    bays:{},
    begin(name,settings){
      driver.on=true;driver.marks={};driver.log=[];Object.assign(glances,{queue:[],until:0,every:1.6,last:0,side:0});app().behindView(true);
      driver.act=acts[name](settings);
    },
    /** One frame: the controls and the camera for it (before the clock is moved on). False once the manoeuvre is over. */
    frame(){
      if(!driver.act)return false;
      const {done}=driver.act.next();
      if(done){driver.act=null;set(0,0)}
      glancing();film();
      return !done;
    }
  });
  Object.defineProperty(window,'__driver',{value:driver});
})();
