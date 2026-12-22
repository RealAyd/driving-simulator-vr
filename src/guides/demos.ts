/**
 * "How to do it": what the 3D demonstration shows at each step of a guide (content.ts has the words; nothing here is
 * shown as text). Pure data and geometry: no scene, no DOM. guideStage.ts draws it.
 *
 * A demonstration is a small made-up place (a `Layout`: tarmac, paint, parked cars), where the car starts, and for
 * each step of the guide what happens: the car's moves, its signal, where the driver looks, what other road users do.
 * A move is a distance along an arc (`d` metres, negative in reverse; `k` the curvature, 1/radius, positive to the
 * right), so the car always moves as a car does: it never slides sideways.
 *
 * Metres: x east, z south. A heading of 0 faces north (−z); positive turns right. Traffic drives on the left.
 */

export interface Pose{x:number;z:number;h:number}
export interface Move{d:number;k?:number}
export type LookAt='interior'|'left-door'|'right-door'|'left-shoulder'|'right-shoulder'|'left'|'right'|'ahead';
export type Aspect='red'|'red-amber'|'green'|'amber';
export interface StepDemo{
  moves?:readonly Move[];
  signal?:'left'|'right'|'off';
  /** Where the driver looks during the step, one after the other. */
  looks?:readonly LookAt[];
  /** Brake lights on for the step. */
  brake?:boolean;
  /** Other road users' moves during the step, by id. */
  actors?:Readonly<Record<string,readonly Move[]>>;
  /** The traffic lights from this step on. */
  lights?:Aspect;
}
export interface Actor{id:string;kind:'car'|'person'|'cyclist';colour:string;at:Pose}
export type Paint='tarmac'|'pavement'|'white'|'bay'|'island';
export type Shape={kind:'rect';x:number;z:number;w:number;d:number;paint:Paint}|{kind:'disc';x:number;z:number;r:number;paint:Paint};
export interface Layout{
  shapes:readonly Shape[];
  /** Cars parked for the whole demonstration (solid: the car's path keeps clear of them). */
  parked?:readonly Pose[];
  /** Traffic light poles, facing the car. */
  lights?:readonly Pose[];
  /** The kerb the car finishes beside (its x; the car faces north or south along it), for the tolerance checks. */
  kerbX?:number;
  /** The bay parked in: its middle, width and depth (its lines run north to south). */
  bay?:{x:number;z:number;w:number;d:number};
}
export interface Demo{
  layout:LayoutId;
  start:Pose;
  actors?:readonly Actor[];
  steps:Readonly<Record<string,StepDemo>>;
  /** The car carries out the manoeuvre step by step (false: a still or simple outside view behind the car). */
  animated:boolean;
}

/** The learner car's size as the manoeuvres measure it (src/test/manoeuvres.ts). */
export const CAR={length:4.2,width:1.8};
const RAD=Math.PI/180;
const HALF=3.6,LANE=1.8;

// ---- Geometry ----

/** The pose after a move. */
export function advance(p:Pose,m:Move):Pose{
  const k=m.k??0,h=p.h*RAD;
  if(Math.abs(k)<1e-9)return {x:p.x+Math.sin(h)*m.d,z:p.z-Math.cos(h)*m.d,h:p.h};
  const h2=h+m.d*k;
  return {x:p.x+(Math.cos(h)-Math.cos(h2))/k,z:p.z+(Math.sin(h)-Math.sin(h2))/k,h:h2/RAD};
}
export const travel=(moves:readonly Move[]|undefined):number=>(moves??[]).reduce((n,m)=>n+Math.abs(m.d),0);
/** The pose a fraction `t` (0 to 1) of the way through the moves, by distance. */
export function poseAt(from:Pose,moves:readonly Move[]|undefined,t:number):Pose{
  let left=travel(moves)*Math.max(0,Math.min(1,t)),p=from;
  for(const m of moves??[]){
    const len=Math.abs(m.d);
    if(left<len)return len?advance(p,{...m,d:m.d*left/len}):p;
    p=advance(p,m);left-=len;
  }
  return p;
}
export const endPose=(from:Pose,moves:readonly Move[]|undefined):Pose=>poseAt(from,moves,1);

export interface DemoState{car:Pose;actors:Record<string,Pose>;signal:'left'|'right'|'off';lights:Aspect|null}
export interface DemoFrame{id:string;from:DemoState;to:DemoState;step:StepDemo}
/** The state before and after each step of a guide, in order (a step the demonstration says nothing for changes nothing). */
export function timeline(demo:Demo,stepIds:readonly string[]):DemoFrame[]{
  let state:DemoState={car:demo.start,actors:Object.fromEntries((demo.actors??[]).map(a=>[a.id,a.at])),signal:'off',lights:(LAYOUTS[demo.layout] as Layout).lights?'green':null};
  return stepIds.map(id=>{
    const step=demo.steps[id]??{};
    const to:DemoState={car:endPose(state.car,step.moves),
      actors:Object.fromEntries(Object.entries(state.actors).map(([a,p])=>[a,endPose(p,step.actors?.[a])])),
      signal:step.signal??state.signal,lights:step.lights??state.lights};
    const frame={id,from:state,to,step};
    state=to;
    return frame;
  });
}

/** The corners of a car (or anything `length` by `width`) at a pose. */
export function corners(p:Pose,length=CAR.length,width=CAR.width):{x:number;z:number}[]{
  const h=p.h*RAD,fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h);
  return [[1,1],[1,-1],[-1,-1],[-1,1]].map(([f,r])=>({x:p.x+fx*f!*length/2+rx*r!*width/2,z:p.z+fz*f!*length/2+rz*r!*width/2}));
}
/** Whether two cars overlap (separating axes). */
export function overlap(a:Pose,b:Pose):boolean{
  const A=corners(a),B=corners(b);
  for(const p of [a,b])for(const off of [0,90]){
    const h=(p.h+off)*RAD,ax=Math.sin(h),az=-Math.cos(h);
    const pa=A.map(c=>c.x*ax+c.z*az),pb=B.map(c=>c.x*ax+c.z*az);
    if(Math.max(...pa)<Math.min(...pb)||Math.max(...pb)<Math.min(...pa))return false;
  }
  return true;
}
/** Whether a point is on something driven on (tarmac or a bay), not grass or pavement. */
export function onRoad(layout:Layout,x:number,z:number):boolean{
  return layout.shapes.some(s=>(s.paint==='tarmac'||s.paint==='bay')&&(s.kind==='rect'?Math.abs(x-s.x)<=s.w/2&&Math.abs(z-s.z)<=s.d/2:Math.hypot(x-s.x,z-s.z)<=s.r));
}

// ---- Places ----

const rect=(x0:number,x1:number,z0:number,z1:number,paint:Paint):Shape=>({kind:'rect',x:(x0+x1)/2,z:(z0+z1)/2,w:Math.abs(x1-x0),d:Math.abs(z1-z0),paint});
/** A road running north to south with a pavement each side and a broken centre line. */
const roadNS=(z0:number,z1:number,gaps:readonly [number,number][]=[]):Shape[]=>{
  const out:Shape[]=[rect(-HALF-2.4,HALF+2.4,z0,z1,'pavement'),rect(-HALF,HALF,z0,z1,'tarmac')];
  for(let z=z0+2;z<z1-3;z+=7)if(!gaps.some(([a,b])=>z+3>a&&z<b))out.push(rect(-.07,.07,z,z+3,'white'));
  return out;
};
/** A road running east to west across z = `zc`. */
const roadEW=(zc:number,x0:number,x1:number,gaps:readonly [number,number][]=[]):Shape[]=>{
  const out:Shape[]=[rect(x0,x1,zc-HALF-2.4,zc+HALF+2.4,'pavement'),rect(x0,x1,zc-HALF,zc+HALF,'tarmac')];
  for(let x=x0+2;x<x1-3;x+=7)if(!gaps.some(([a,b])=>x+3>a&&x<b))out.push(rect(x,x+3,zc-.07,zc+.07,'white'));
  return out;
};
/** A broken give way line across the car's lane at z. */
const giveWay=(z:number):Shape[]=>[0,1,2].map(i=>rect(-HALF+.2+i*1.2,-HALF+1+i*1.2,z-.25,z+.25,'white'));
const stopLine=(z:number):Shape=>rect(-HALF,0,z-.2,z+.2,'white');

const EMERGE_Z=-13.6,CROSS_Z=-17.6,RING={x:0,z:-32,r:14,island:5.5,lane:9.75};
export const LAYOUTS={
  road:{shapes:roadNS(-110,40)},
  /** The left kerb, to pull up at or move off from. */
  kerb:{shapes:roadNS(-110,40),kerbX:-HALF},
  'kerb-right':{shapes:roadNS(-110,40),kerbX:HALF},
  /** A side road meeting a main road: the car comes up the side road to the give way line. */
  emerge:{shapes:[...roadEW(EMERGE_Z,-70,70,[[-HALF,HALF]]),rect(-HALF-2.4,HALF+2.4,-10,40,'pavement'),rect(-HALF,HALF,-10.1,40,'tarmac'),
    ...roadNS(-8,40).filter(s=>s.paint==='white'),...giveWay(-10.3)]},
  /** A main road with a side road each side. */
  cross:{shapes:[...roadEW(CROSS_Z,-70,70,[[-HALF,HALF]]),...roadNS(-110,40,[[CROSS_Z-HALF,CROSS_Z+HALF]])]},
  lights:{shapes:[...roadEW(CROSS_Z,-70,70,[[-HALF,HALF]]),...roadNS(-110,40,[[CROSS_Z-HALF-3,CROSS_Z+HALF+4]]),stopLine(CROSS_Z+HALF+.8)],
    lights:[{x:-HALF-.8,z:CROSS_Z+HALF+.6,h:180},{x:HALF+.8,z:CROSS_Z-HALF-.6,h:180}]},
  mini:{shapes:[...roadEW(CROSS_Z,-70,70,[[-HALF-3,HALF+3]]),...roadNS(-110,40,[[CROSS_Z-HALF-3,CROSS_Z+HALF+3]]),...giveWay(CROSS_Z+HALF+.5),
    {kind:'disc',x:0,z:CROSS_Z,r:1.3,paint:'white'}]},
  roundabout:{shapes:[...roadEW(RING.z,-75,75,[[-RING.r,RING.r]]),...roadNS(-110,40,[[RING.z-RING.r,RING.z+RING.r]]),
    {kind:'disc',x:RING.x,z:RING.z,r:RING.r,paint:'tarmac'},{kind:'disc',x:RING.x,z:RING.z,r:RING.island,paint:'island'},...giveWay(RING.z+RING.r-.2)]},
  /** A zebra crossing. */
  crossing:{shapes:[...roadNS(-110,40,[[-26,-15]]),...[0,1,2,3,4,5].map(i=>rect(-HALF+.3+i*1.2,-HALF+.9+i*1.2,-22,-19,'white')),...giveWay(-17.6)]},
  /** Cars parked on the car's side of the road. */
  meeting:{shapes:roadNS(-110,40),parked:[{x:-2.45,z:-22,h:0},{x:-2.45,z:-27.5,h:0},{x:-2.45,z:-33,h:0}]},
  /** One car parked at the left kerb, to park behind. */
  parallel:{shapes:roadNS(-110,40),parked:[{x:-2.45,z:-30,h:0}],kerbX:-HALF},
  /** A car park: bays along the north side of an aisle, the one to park in marked. */
  bays:{shapes:[rect(-26,26,-9.5,8,'tarmac'),rect(-1.15,1.15,-8.2,-3.6,'bay'),rect(-8.8,8.8,-8.4,-8.26,'white'),
    ...[-8.75,-6.25,-3.75,-1.25,1.25,3.75,6.25,8.75].map(x=>rect(x-.06,x+.06,-8.3,-3.5,'white'))],
    parked:[{x:-7.5,z:-5.9,h:0},{x:7.5,z:-5.9,h:180}],bay:{x:0,z:-5.9,w:2.5,d:4.8}}
} satisfies Record<string,Layout>;
export type LayoutId=keyof typeof LAYOUTS;

// ---- The demonstrations ----

const s=(d:number):Move=>({d});
/** An arc to the left, or to the right, of radius `r` (metres) for `d` metres. */
const l=(d:number,r:number):Move=>({d,k:-1/r});
const r=(d:number,r:number):Move=>({d,k:1/r});
/** Moving over sideways by `by` metres (positive: to the right) on two arcs of radius `rad`, forwards. */
function over(by:number,rad:number):Move[]{
  const a=Math.acos(1-Math.abs(by)/(2*rad)),d=rad*a;
  return by>0?[r(d,rad),l(d,rad)]:[l(d,rad),r(d,rad)];
}
/** How far forward moving over by `by` takes. */
const forward=(by:number,rad:number):number=>2*rad*Math.sin(Math.acos(1-Math.abs(by)/(2*rad)));
const QUARTER=Math.PI/2;
const LANE_X=-LANE,KERB_X=-HALF+.28+CAR.width/2,RIGHT_KERB_X=HALF-.28-CAR.width/2;
const car=(id:string,x:number,z:number,h:number,colour='#b91c1c'):Actor=>({id,kind:'car',colour,at:{x,z,h}});
const ALL_ROUND_FROM_LEFT:LookAt[]=['interior','left-door','left-shoulder','right-shoulder','right-door'];

/** The way on to the roundabout from the south and off to the north (ahead): arcs that meet the ring's lane exactly. */
const RING_IN=(()=>{
  const stop=RING.z+16,r1=((stop-RING.z)**2+LANE**2-RING.lane**2)/(2*(RING.lane-LANE));
  const turn=Math.atan2(stop-RING.z,LANE+r1);
  return {stop,r1,d1:r1*turn,round:RING.lane*2*turn};
})();
const ringAhead=():Move[]=>[l(RING_IN.d1,RING_IN.r1),r(RING_IN.round,RING.lane),l(RING_IN.d1,RING_IN.r1)];

const EMERGE_STOP=-7.8,TURN_L=4.5,TURN_R=6.5;
const emergeLeft=(look:string,wait:string,go:string,extra:Record<string,StepDemo>={}):Demo=>({layout:'emerge',start:{x:LANE_X,z:20,h:0},animated:true,
  actors:[car('from-right',45,EMERGE_Z+LANE,-90)],
  steps:{...extra,[look]:{looks:['right','left']},[wait]:{brake:true,looks:['right'],actors:{'from-right':[s(95)]}},
    [go]:{looks:['right','left'],moves:[l(QUARTER*4,4),s(30)]}}});

const turnLeftSide=(ids:{mi:string;ml:string;sig:string;speed:string;wait?:string;look:string;go:string}):Demo=>({layout:'cross',start:{x:LANE_X,z:30,h:0},animated:true,
  actors:[{id:'walker',kind:'person',colour:'#0e7490',at:{x:-7.2,z:CROSS_Z-HALF-1,h:180}}],
  steps:{[ids.mi]:{moves:[s(8)],looks:['interior']},[ids.ml]:{moves:[s(8)],looks:['left-door']},[ids.sig]:{moves:[s(8)],signal:'left'},
    [ids.speed]:{moves:[s(30-24-(CROSS_Z+LANE+TURN_L)-3)],brake:true},
    [ids.look]:{looks:['left'],moves:[s(3)],brake:true},
    ...(ids.wait?{[ids.wait]:{brake:true,actors:{walker:[s(9.6)]}}}:{}),
    [ids.go]:{moves:[l(QUARTER*TURN_L,TURN_L),s(28)],signal:'off'}}});

const turnRightSide=(ids:{mi:string;mr:string;sig:string;position?:string;speed:string;wait:string;look:string;go:string}):Demo=>({layout:'cross',start:{x:LANE_X,z:34,h:0},animated:true,
  actors:[car('oncoming',LANE,-75,180)],
  steps:{[ids.mi]:{moves:[s(8)],looks:['interior']},[ids.mr]:{moves:[s(8)],looks:['right-door']},[ids.sig]:{moves:[s(6)],signal:'right'},
    ...(ids.position?{[ids.position]:{moves:over(1.1,30)}}:{}),
    [ids.speed]:{moves:[s(34-22-(CROSS_Z-LANE+TURN_R)-(ids.position?forward(1.1,30):0))],brake:true,actors:{oncoming:[s(30)]}},
    [ids.wait]:{brake:true,looks:['ahead'],actors:{oncoming:[s(70)]}},
    [ids.look]:{looks:['right']},
    [ids.go]:{moves:[r(QUARTER*TURN_R,TURN_R),s(28)],signal:'off'}}});

const LIGHT_STOP=CROSS_Z+HALF+.8+.3+CAR.length/2;
const still=(steps:Record<string,StepDemo>={},layout:LayoutId='road'):Demo=>({layout,start:{x:LANE_X,z:20,h:0},animated:false,steps});

export const DEMOS:Readonly<Record<string,Demo>>={
  'scn-how-it-works':{...emergeLeft('see','decide','review',{listen:{moves:[s(14)]},pause:{moves:[s(20-14-EMERGE_STOP)],brake:true},first:{looks:['interior']},next:{looks:['left-door'],signal:'left'}}),animated:false},
  'scn-routine':turnLeftSide({mi:'mirror-interior',ml:'mirror-side',sig:'signal',speed:'speed',look:'look',go:'decide'}),
  'scn-move-off':{layout:'kerb',start:{x:KERB_X,z:10,h:0},animated:true,actors:[car('passing',.3,70,0)],
    steps:{'mirror-interior':{looks:['interior']},'mirror-kerb':{looks:['left-door']},'blind-spot-kerb':{looks:['left-shoulder']},'blind-spot-road':{looks:['right-shoulder']},
      'mirror-road':{looks:['right-door']},signal:{signal:'right'},wait:{brake:true,looks:['right-door'],actors:{passing:[s(130)]}},
      go:{looks:ALL_ROUND_FROM_LEFT,moves:[...over(LANE_X-KERB_X,15),s(30)],signal:'off'}}},
  'scn-pull-up':{layout:'kerb',start:{x:LANE_X,z:20,h:0},animated:true,
    steps:{'mirror-interior':{moves:[s(10)],looks:['interior']},'mirror-left':{moves:[s(10)],looks:['left-door']},place:{moves:[s(8)]},signal:{moves:[s(8)],signal:'left'},
      stop:{moves:[...over(KERB_X-LANE_X,15),s(4)],brake:true},park:{brake:true},cancel:{signal:'off'}}},
  'scn-emerge-left':emergeLeft('look','wait','go',{'mirror-interior':{moves:[s(7)],looks:['interior']},'mirror-left':{moves:[s(7)],looks:['left-door']},signal:{moves:[s(6)],signal:'left'},
    line:{moves:[s(20-20-EMERGE_STOP)],brake:true}}),
  'scn-emerge-right':{layout:'emerge',start:{x:LANE_X,z:20,h:0},animated:true,
    actors:[car('from-right',45,EMERGE_Z+LANE,-90),car('from-left',-60,EMERGE_Z-LANE,90,'#1d4ed8')],
    steps:{'mirror-interior':{moves:[s(7)],looks:['interior']},'mirror-right':{moves:[s(7)],looks:['right-door']},signal:{moves:[s(6)],signal:'right'},
      line:{moves:[s(-EMERGE_STOP)],brake:true},look:{looks:['right','left']},
      wait:{brake:true,looks:['right','left'],actors:{'from-right':[s(100)],'from-left':[s(115)]}},
      go:{looks:['right','left'],moves:[s(EMERGE_STOP-(EMERGE_Z-LANE+5.5)),r(QUARTER*5.5,5.5),s(30)],signal:'off'}}},
  'scn-turn-left':turnLeftSide({mi:'mirror-interior',ml:'mirror-left',sig:'signal',speed:'speed',wait:'wait',look:'look',go:'go'}),
  'scn-turn-right':turnRightSide({mi:'mirror-interior',mr:'mirror-right',sig:'signal',speed:'speed',wait:'wait',look:'look',go:'go'}),
  'scn-roundabout':{layout:'roundabout',start:{x:LANE_X,z:22,h:0},animated:true,
    actors:[car('from-right',52,RING.z+LANE,-90)],
    steps:{'mirror-interior':{moves:[s(8)],looks:['interior']},'mirror-side':{moves:[s(6)],looks:['left-door']},signal:{moves:[s(6)]},lane:{moves:[s(6)]},
      look:{moves:[s(22-26-RING_IN.stop)],brake:true,looks:['right']},
      wait:{brake:true,looks:['right'],actors:{'from-right':[s(52-16),...ringAhead(),s(40)]}},
      go:{looks:['right'],moves:ringAhead().slice(0,2).map((m,i)=>i===1?{...m,d:m.d*.55}:m)},
      leave:{signal:'left',moves:[r(RING_IN.round*.45,RING.lane),l(RING_IN.d1,RING_IN.r1),s(24)]}}},
  'scn-mini-roundabout':{layout:'mini',start:{x:LANE_X,z:24,h:0},animated:true,
    actors:[car('from-right',48,CROSS_Z+LANE,-90)],
    steps:{'mirror-interior':{moves:[s(8)],looks:['interior']},'mirror-side':{moves:[s(6)],looks:['left-door']},signal:{moves:[s(6)]},
      speed:{moves:[s(24-20-(CROSS_Z+HALF+.5+.4+CAR.length/2))],brake:true},look:{looks:['right','left']},
      wait:{brake:true,looks:['right'],actors:{'from-right':[s(100)]}},go:{moves:[s(45)]}}},
  'scn-crossings':{layout:'crossing',start:{x:LANE_X,z:24,h:0},animated:true,
    actors:[{id:'walker',kind:'person',colour:'#0e7490',at:{x:-5,z:-20.5,h:90}}],
    steps:{spot:{moves:[s(10)]},'mirror-interior':{moves:[s(8)],looks:['interior']},speed:{moves:[s(24-18-(-17.6+.5+CAR.length/2))],brake:true},
      wait:{brake:true,actors:{walker:[s(10)]}},look:{looks:['right','left']},go:{moves:[s(45)]}}},
  'scn-lights':{layout:'lights',start:{x:LANE_X,z:24,h:0},animated:true,
    steps:{spot:{moves:[s(10)],lights:'red'},'mirror-interior':{moves:[s(8)],looks:['interior']},stop:{moves:[s(24-18-LIGHT_STOP)],brake:true},
      amber:{brake:true,lights:'red-amber'},'mirror-again':{looks:['interior'],lights:'green'},continue:{moves:[s(40)]},turning:{}}},
  'scn-meeting':{layout:'meeting',start:{x:LANE_X,z:20,h:0},animated:true,actors:[car('oncoming',LANE,-80,180)],
    steps:{spot:{moves:[s(8)]},'mirror-interior':{moves:[s(8)],looks:['interior']},speed:{moves:[s(10)],brake:true,actors:{oncoming:[s(30)]}},
      wait:{brake:true,actors:{oncoming:[s(75)]}},'mirror-right':{looks:['right-door']},
      go:{moves:[...over(2.2,12),s(22),...over(-2.2,12),s(14)]}}},
  'scn-wait-or-go':{...emergeLeft('look','small','clear',{who:{looks:['right']},between:{},again:{}}),start:{x:LANE_X,z:EMERGE_STOP,h:0}},
  'scn-faults':still({driving:{moves:[s(10)]},serious:{moves:[s(10)]},dangerous:{moves:[s(10)]}}),

  'mock-what-happens':still({'move-off':{looks:ALL_ROUND_FROM_LEFT},directions:{moves:[s(25)]},'show-me':{moves:[s(20)]},'pull-up':{signal:'left',moves:[...over(KERB_X-LANE_X,15),s(3)],brake:true},report:{signal:'off'}},'kerb'),
  'mock-pass-rule':still(),
  'mock-show-tell':still({'show-when':{moves:[s(15)]},safe:{moves:[s(15)]},control:{moves:[s(15)]},'carry-on':{moves:[s(15)]}}),
  'mock-emergency-stop':{layout:'road',start:{x:LANE_X,z:30,h:0},animated:true,
    steps:{told:{moves:[s(30)]},brake:{moves:[s(7)],brake:true},straight:{brake:true},stopped:{looks:['interior'],brake:true},
      'all-round':{looks:ALL_ROUND_FROM_LEFT},go:{moves:[s(30)]}}},
  'mock-pull-up-right':{layout:'kerb-right',start:{x:LANE_X,z:26,h:0},animated:true,actors:[car('oncoming',LANE,-70,180)],
    steps:{mirrors:{moves:[s(8)],looks:['interior','right-door']},signal:{moves:[s(6)],signal:'right'},
      wait:{moves:[s(4)],brake:true,actors:{oncoming:[s(110)]}},cross:{moves:[...over(RIGHT_KERB_X-LANE_X,10),s(8)],brake:true,signal:'off'},
      look:{looks:['left-shoulder','right-shoulder']},reverse:{moves:[s(-2*CAR.length)],looks:['right-shoulder']},finish:{brake:true},
      rejoin:{looks:['interior','left-door','left-shoulder'],signal:'left',moves:[...over(LANE_X-RIGHT_KERB_X,10),s(16)]}}},
  'mock-parallel-park':{layout:'parallel',start:{x:LANE_X,z:6,h:0},animated:true,
    steps:{alongside:{moves:[s(23),...over(.13-LANE_X,15),s(32+6-23-forward(.13-LANE_X,15))],brake:true,signal:'left'},
      look:{looks:['left-shoulder','right-shoulder']},back:{moves:[s(-3.6)],looks:['left-shoulder']},
      in:{moves:[{d:-3.65,k:-1/5}],looks:['left-shoulder','right-shoulder']},out:{moves:[{d:-3.65*.8,k:1/5}],looks:['left-door']},
      straight:{moves:[{d:-3.65*.2,k:1/5}]},finish:{brake:true,signal:'off'}}},

  'lesson-moving-off-stopping':{layout:'kerb',start:{x:KERB_X,z:20,h:0},animated:true,
    steps:{prepare:{brake:true},'all-round':{looks:ALL_ROUND_FROM_LEFT},'right-again':{looks:['right-shoulder']},go:{moves:[...over(LANE_X-KERB_X,15),s(24)]},
      'pull-up':{moves:[s(10)],looks:['interior','left-door']},signal:{moves:[s(8)],signal:'left'},place:{moves:[...over(KERB_X-LANE_X,15),s(4)],brake:true}}},
  'drill-moving-off':{layout:'kerb',start:{x:KERB_X,z:10,h:0},animated:true,actors:[{id:'cyclist',kind:'cyclist',colour:'#ca8a04',at:{x:.2,z:60,h:0}}],
    steps:{'mirror-interior':{looks:['interior']},'mirror-left':{looks:['left-door']},'blind-left':{looks:['left-shoulder']},
      'blind-right':{looks:['right-shoulder'],actors:{cyclist:[s(40)]}},'mirror-right':{looks:['right-door'],actors:{cyclist:[s(60)]}},signal:{signal:'right'},
      go:{looks:['right-shoulder'],moves:[...over(LANE_X-KERB_X,15),s(26)],signal:'off'}}},
  'lesson-left-turns':turnLeftSide({mi:'mirror-interior',ml:'mirror-left',sig:'signal',speed:'speed',look:'look',go:'turn'}),
  'lesson-right-turns':turnRightSide({mi:'mirror-interior',mr:'mirror-right',sig:'signal',position:'position',speed:'speed',wait:'wait',look:'look',go:'turn'}),
  'lesson-emerging':{...emergeLeft('look','creep','gap',{routine:{moves:[s(20)],looks:['interior','left-door'],signal:'left'},line:{moves:[s(-EMERGE_STOP)],brake:true}})},
  'lesson-crossroads':still({look:{looks:['right','left','ahead']},routine:{moves:[s(20)],looks:['interior','right-door'],signal:'right'}},'cross'),
  'lesson-signals':still({mirrors:{moves:[s(8)],looks:['interior','left-door']},time:{moves:[s(8)],signal:'left'},ahead:{moves:[s(8)],signal:'off'},cancel:{signal:'off'}},'cross'),
  'lesson-mini-roundabouts':{layout:'mini',start:{x:LANE_X,z:24,h:0},animated:true,actors:[car('from-right',48,CROSS_Z+LANE,-90)],
    steps:{routine:{moves:[s(14)],looks:['interior']},left:{moves:[s(2)],signal:'left'},ahead:{moves:[s(2)],signal:'off'},right:{moves:[s(2)],signal:'right'},
      'give-way':{moves:[s(24-20-(CROSS_Z+HALF+.5+.4+CAR.length/2))],brake:true,signal:'off',looks:['right'],actors:{'from-right':[s(100)]}},
      round:{moves:[s(14)]},leave:{moves:[s(30)],signal:'left'}}},
  'lesson-traffic-lights':{layout:'lights',start:{x:LANE_X,z:24,h:0},animated:true,
    steps:{speed:{moves:[s(14)],lights:'red'},red:{moves:[s(24-14-LIGHT_STOP)],brake:true},'red-amber':{brake:true,lights:'red-amber'},green:{lights:'green'},
      amber:{},look:{looks:['right','left']},clear:{moves:[s(40)]}}},
  'lesson-crossings':{layout:'crossing',start:{x:LANE_X,z:24,h:0},animated:true,actors:[{id:'walker',kind:'person',colour:'#0e7490',at:{x:-5,z:-20.5,h:90}}],
    steps:{spot:{moves:[s(10)]},mirror:{moves:[s(8)],looks:['interior']},speed:{moves:[s(24-18-(-17.6+.5+CAR.length/2))],brake:true},
      zebra:{brake:true,actors:{walker:[s(10)]}},go:{moves:[s(45)]}}},
  'drill-zebra':{layout:'crossing',start:{x:LANE_X,z:24,h:0},animated:true,actors:[{id:'walker',kind:'person',colour:'#0e7490',at:{x:-5,z:-20.5,h:90}}],
    steps:{spot:{moves:[s(10)]},mirror:{moves:[s(8)],looks:['interior']},speed:{moves:[s(10)],brake:true},stop:{moves:[s(24-28-(-17.6+.5+CAR.length/2))],brake:true},
      wait:{brake:true,actors:{walker:[s(10)]}},go:{looks:['right','left'],moves:[s(45)]}}},
  'lesson-mixed':still({listen:{moves:[s(12)]},routine:{moves:[s(12)],looks:['interior','left-door']},ahead:{moves:[s(12)]},speed:{moves:[s(12)]},gaps:{moves:[s(12)]},space:{moves:[s(12)]}}),
  'lesson-manoeuvres':{layout:'kerb',start:{x:KERB_X,z:10,h:0},animated:false,
    steps:{'look-first':{looks:['left-shoulder','right-shoulder']},'keep-looking':{moves:[s(-6)],looks:['right-shoulder']},stop:{brake:true},rejoin:{looks:ALL_ROUND_FROM_LEFT}}},
  'guided-forward-bay':{layout:'bays',start:{x:-16,z:1,h:90},animated:true,
    steps:{slow:{moves:[s(8)]},mirror:{moves:[s(3)],looks:['left-door']},turn:{moves:[l(QUARTER*5*.8,5)]},straighten:{moves:[l(QUARTER*5*.2,5)]},stop:{moves:[s(1.9)],brake:true},
      look:{looks:['left-shoulder','right-shoulder']},out:{moves:[s(-1.9),{d:-QUARTER*5,k:-1/5}],looks:['right-shoulder','left-shoulder']}}},
  'guided-reverse-bay':{layout:'bays',start:{x:-16,z:1.5,h:90},animated:true,
    steps:{past:{moves:[s(14)]},point:{moves:[s(6)],brake:true},look:{looks:['left-shoulder','right-shoulder']},
      reverse:{moves:[{d:-QUARTER*4*.8,k:-1/4}],looks:['left-shoulder','right-shoulder']},straighten:{moves:[{d:-QUARTER*4*.2,k:-1/4}],looks:['left-door','right-door']},
      back:{moves:[s(-2.4)]},stop:{moves:[s(-1)],brake:true}}},

  'free-controls':still({go:{moves:[s(20)]},brake:{moves:[s(8)],brake:true},steer:{moves:[s(15)]},keys:{moves:[s(10)]}}),
  'free-gears':still({drive:{moves:[s(10)]},reverse:{moves:[s(-6)]},'stop-first':{brake:true},look:{looks:['left-shoulder','right-shoulder']}}),
  'free-mirrors':still({interior:{looks:['interior']},door:{looks:['left-door','right-door']},shoulder:{looks:['left-shoulder','right-shoulder']},around:{looks:ALL_ROUND_FROM_LEFT}}),
  'free-signals':still({mirrors:{looks:['interior','left-door']},on:{signal:'left'},time:{moves:[s(15)]},off:{signal:'off'},ahead:{moves:[s(15)]}}),
  'free-speed':still({sign:{moves:[s(12)]},pulse:{moves:[s(12)]},limit:{moves:[s(12)]},slower:{moves:[s(8)],brake:true},progress:{moves:[s(12)]},gap:{moves:[s(12)]}})
};
