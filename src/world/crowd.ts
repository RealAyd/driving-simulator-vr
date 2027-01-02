import {Boxes,Spots} from './spots';
import {all,type Steps} from './steps';
import {pointToBox} from './collisions';
import {giveThings,isWith,poseWith} from './peopleWith/way';
import type {Location,Road,Vec2} from '../contracts';
import type {StreetLayout} from './streetscape';
import type {SignPlan} from './signage';
import {nearBuildings} from './townscape';
import {aheadAtQuestions} from './routeWays';
import {onOtherCarriageway,pavementWidthAt,pointAtAlong,roadHalfWidth,onRoad,surfaceAt} from './roadGeometry';

/**
 * Background people: a modest number walking along pavements or waiting at
 * bus stops. Scenery only: they never step off the pavement, have no
 * colliders, are not road users and nothing assesses them. They are kept
 * away from assessed hazards (crossings, the learner's start and the
 * nearside behind it, where a cyclist is watched for in the mirrors), and
 * their clothes avoid the paint colours the mirror checks look for.
 * Pure data and pure functions of simulated time, so tests can check every
 * position they can reach.
 */

export type RGB=[number,number,number];
export interface Appearance{top:RGB;legs:RGB;skin:RGB;hair:RGB;height:number;build:number;coat:number;hair_style:0|1|2}
export interface FigurePose{x:number;y:number;z:number;heading:number;stride:number;walking:boolean;
  /** Standing and looking along the road (for example before crossing, or for the bus). */
  look?:'left'|'right'}
export interface Walker{kind:'walker';id:string;a:Vec2;b:Vec2;y:number;speed:number;offset:number;look:Appearance;child?:boolean;
  /** Away from the road (unit vector): the way they turn round by, never by way of the carriageway. */
  out:Vec2;
  /** One more for a busy set: drawn plain unless near, and never in full in another's place (peopleMesh.ts). */
  extra?:boolean}
export interface Stander{kind:'stander';id:string;x:number;z:number;y:number;heading:number;look:Appearance;child?:boolean;
  /** With someone, not waiting: no looking along the road. */
  talking?:boolean}
export type Person=Walker|Stander;

// Muted clothing: no yellow, purple or saturated red or blue (the colours the mirror checks look for).
const TOPS:RGB[]=[[.2,.24,.3],[.14,.15,.17],[.82,.82,.8],[.72,.67,.57],[.33,.37,.27],[.18,.32,.26],[.4,.18,.2],[.5,.52,.55],[.15,.36,.4],[.58,.42,.32],[.26,.22,.2]];
const LEGS:RGB[]=[[.16,.17,.2],[.25,.31,.42],[.3,.3,.32],[.45,.42,.36],[.12,.12,.13],[.34,.28,.24]];
const SKIN:RGB[]=[[.87,.7,.6],[.8,.6,.48],[.62,.44,.33],[.45,.31,.22],[.3,.2,.15],[.9,.76,.66]];
// No blond: in shade it reads as the cyclist's yellow to the mirror check.
const HAIR:RGB[]=[[.1,.08,.07],[.25,.17,.11],[.4,.28,.19],[.58,.57,.55],[.16,.12,.1]];

function random(seed:number){
  let a=seed>>>0||1;
  return ()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296};
}

export function appearance(seed:number):Appearance{
  const r=random(seed*2654435761);
  const pick=<T>(l:readonly T[])=>l[Math.floor(r()*l.length)]!;
  return {top:pick(TOPS),legs:pick(LEGS),skin:pick(SKIN),hair:pick(HAIR),height:1.58+r()*.28,build:.9+r()*.25,coat:r()<.35?r()*.3:0,hair_style:Math.floor(r()*3) as 0|1|2};
}

/** Seconds a walker spends at each end of their stretch, turning round: brief, and not looking up and down the road
 * (standing at the kerb looking about reads as waiting to cross, and leaves a driver unsure). */
const pauseOf=(p:Walker)=>TURN+.3+(p.offset*7.1%1.2);
/** Seconds to turn round at the end of a stretch: by way of the wall side, so nobody is ever seen facing a road they are not
 * about to cross (a question stops them wherever they are in the turn). */
const TURN=1.2;

/**
 * Where a person is at simulated time t. Walkers walk their stretch of pavement, stop at the end, look about,
 * turn round over a second or so and walk back (as someone waiting for a friend or a shop to open would).
 */
export function personPose(p:Person,t:number):FigurePose{
  // People waiting look along the road now and then (2 s in every 9 s), each at their own moment.
  if(p.kind==='stander'){if(p.talking)return {x:p.x,y:p.y,z:p.z,heading:p.heading,stride:0,walking:false};const c=((t+p.x*7.3)%9+9)%9;return {x:p.x,y:p.y,z:p.z,heading:p.heading,stride:0,walking:false,...(c<2?{look:c<1?'right' as const:'left' as const}:{})}}
  if(isWith(p))return poseWith(p,t);
  const dx=p.b.x-p.a.x,dz=p.b.z-p.a.z,L=Math.hypot(dx,dz)||1;
  const ux=dx/L,uz=dz/L;
  const walk=L/p.speed,pause=pauseOf(p),leg=walk+pause,cycle=2*leg;
  const time=p.offset/p.speed+t;
  const c=((time%cycle)+cycle)%cycle,laps=Math.floor(time/cycle);
  const back=c>=leg,inLeg=back?c-leg:c;
  const walking=inLeg<walk;
  const k=walking?inLeg*p.speed:L;
  const along=back?L-k:k;
  const forward=Math.atan2(ux,-uz),reverse=Math.atan2(-ux,uz);
  // Turning at the end of the pause, towards the way back.
  let heading=back?reverse:forward;
  if(!walking&&inLeg>leg-TURN){
    const f=(inLeg-(leg-TURN))/TURN,e=f*f*(3-2*f);
    // (Clockwise goes by way of their right hand: (−uz, ux) walking there, the other way coming back.)
    const right=(-uz*p.out.x+ux*p.out.z)*(back?-1:1);
    heading=(back?reverse:forward)+(right>=0?Math.PI:-Math.PI)*e;
  }
  const stride=(laps*2+(back?1:0))*L+k;
  return {x:p.a.x+ux*along,y:p.y,z:p.a.z+uz*along,heading,stride,walking};
}

/** Someone walking turns back at least this far short of a road across the way they are going (metres): nearer, they look
 * about to step out where there is nowhere to cross (the owner, 25 December 2026). */
const SHORT_OF_ROAD=8;
/** Nor with another road this near on the wall side, the way they turn round by (metres): a strip of pavement between two roads. */
const ROOM_TO_TURN=3;
/** The stretch from `from` to `to` (metres along the road, `at` a point of it; `side`, the side of the road), cut back at each end from
 * a road ahead, or beside where they turn round; null when less than `least` is left. */
function shortOfRoads(location:Location,at:(s:number)=>Vec2,from:number,to:number,least:number,side:number):[number,number]|null{
  const a=at(from),b=at(to),l=Math.hypot(b.x-a.x,b.z-a.z)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l;
  const within=(p:Vec2,dx:number,dz:number,far:number)=>{for(let d=1;d<=far;d++)if(onRoad(location,p.x+dx*d,p.z+dz*d))return true;return false};
  const road=(p:Vec2,way:1|-1)=>within(p,ux*way,uz*way,SHORT_OF_ROAD)||within(p,-uz*side,ux*side,ROOM_TO_TURN);
  while(to-from>=least&&road(at(to),1))to--;
  while(to-from>=least&&road(at(from),-1))from++;
  return to-from>=least?[from,to]:null;
}

export interface CrowdOptions{
  walkers:number;seed:number;
  /** Keep the nearside pavement behind the start clear (a learner moving off from the kerb checks it for cyclists). */
  clearNearsideBehindStart:boolean;
}
/** How many people each kind of place gets (a modest number: they are scenery). */
export function crowdOptions(location:Location):CrowdOptions{
  // Generated areas (a whole test centre's streets) need many more to feel lived in wherever the car goes.
  if(location.streetParking>0)return {walkers:110,seed:31,clearNearsideBehindStart:false};
  return location.placeName?{walkers:28,seed:31,clearNearsideBehindStart:false}:{walkers:9,seed:17,clearNearsideBehindStart:true};
}

export const layoutCrowd=(location:Location,layout:StreetLayout|null,signs:SignPlan,options=crowdOptions(location)):Person[]=>all(crowdSteps(location,layout,signs,options));
export function* crowdSteps(location:Location,layout:StreetLayout|null,signs:SignPlan,options=crowdOptions(location)):Steps<Person[]>{
  const people:Person[]=[];
  const rand=random(options.seed);
  // Obstacles on pavements: lamp columns, trees, sign posts, bus stop poles and shelters, bins.
  const points:Array<{x:number;z:number;r:number}>=[
    ...(layout?.lamps??[]).map(l=>({x:l.x,z:l.z,r:.6})),
    ...(layout?.trees??[]).map(t=>({x:t.x,z:t.z,r:.9})),
    ...(layout?.bins??[]).map(b=>({x:b.x,z:b.z,r:.8})),
    ...(layout?.town?.busStops??[]).map(s=>({x:s.x,z:s.z,r:.6})),
    ...signs.panels.flatMap(p=>p.posts.map(q=>({x:q.x,z:q.z,r:.5})))
  ];
  // Obstacles by 4 m grid cell (thousands of lamps and trees in a city).
  const cell=(x:number,z:number)=>Math.floor(x/4)*65537+Math.floor(z/4);
  const grid=new Map<number,typeof points>();
  for(const o of points){const k=cell(o.x,o.z);(grid.get(k)??grid.set(k,[]).get(k)!).push(o)}
  const blocked=(p:Vec2,margin:number)=>{
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      if(grid.get(cell(p.x+4*i,p.z+4*j))?.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<o.r+margin-.3))return true;
    return false;
  };
  const inShelter=(p:Vec2,margin:number)=>signs.shelters.some(s=>{
    const dx=p.x-s.x,dz=p.z-s.z;
    return Math.abs(dx*s.axis.x+dz*s.axis.z)<s.length/2+margin&&Math.abs(dx*s.back.x+dz*s.back.z)<s.depth/2+margin;
  });
  const nearBuilding=nearBuildings(location.buildings);
  // Kept clear of assessed hazards: crossings (zebra crossings widely), parked vans that hide a pedestrian,
  // and the learner's start (the nearside behind it is where a cyclist is checked for in the mirrors).
  const crossingsAt=location.crossings.map(c=>{
    const at=pointAtAlong(location.roads.find(r=>r.id===c.roadId)!,c.along);
    return {x:at.x,z:at.z,r:c.kind==='zebra'?45:8};
  });
  const excluded=(p:Vec2)=>{
    for(const c of crossingsAt)if(Math.hypot(p.x-c.x,p.z-c.z)<c.r)return true;
    if(location.blocks.some(b=>b.vehicleModel&&Math.hypot(p.x-b.position.x,p.z-b.position.z)<20))return true;
    const sp=location.spawn,h=sp.headingDeg*Math.PI/180;
    const f={x:Math.sin(h),z:-Math.cos(h)};
    const dx=p.x-sp.position.x,dz=p.z-sp.position.z;
    const ahead=dx*f.x+dz*f.z,lateralLeft=dx*f.z-dz*f.x;
    if(Math.hypot(dx,dz)<6)return true;
    if(options.clearNearsideBehindStart&&lateralLeft>0&&ahead>-70&&ahead<15&&lateralLeft<12)return true;
    return false;
  };
  const joins=new Boxes(location.junctions.map(({position:{x,z},radius})=>({x,z,r:radius+3,x0:x-radius-3,x1:x+radius+3,z0:z-radius-3,z1:z+radius+3})));
  const onPavement=(p:Vec2,edge=.8)=>{
    const s=surfaceAt(location,p.x,p.z);
    if(s?.kind!=='pavement')return false;
    if(joins.at(p).some(j=>Math.hypot(p.x-j.x,p.z-j.z)<j.r))return false;
    return !onOtherCarriageway(location,p.x,p.z,s.roadId,edge);
  };
  const clear=(p:Vec2,margin=.55)=>onPavement(p)&&!blocked(p,margin)&&!inShelter(p,.45)&&!nearBuilding(p,.45)&&!excluded(p);

  // Waiting at bus stops: one in or by each shelter and one by the pole, looking up the road for the bus.
  for(const s of layout?.town?.busStops??[]){
    const shelter=signs.shelters.find(x=>x.id===`${s.id}-shelter`);
    const facing=Math.atan2(-s.traffic.x,s.traffic.z);
    const spots:Array<{x:number;z:number;heading:number}>=[];
    if(shelter)spots.push({x:shelter.x-shelter.back.x*(shelter.depth/2+.45)+shelter.axis.x*.6,z:shelter.z-shelter.back.z*(shelter.depth/2+.45)+shelter.axis.z*.6,heading:facing});
    spots.push({x:s.x+s.out.x*.7-s.traffic.x*1.2,z:s.z+s.out.z*.7-s.traffic.z*1.2,heading:facing});
    for(const spot of spots){
      const surface=surfaceAt(location,spot.x,spot.z);
      if(surface?.kind!=='pavement'||excluded(spot)||nearBuilding(spot,.4))continue;
      people.push({kind:'stander',id:`waiting-${people.length}`,...spot,y:surface.height,look:appearance(people.length*7+3)});
    }
  }

  // Walkers: candidate stretches of pavement along every road, each side, one person per stretch. (On a scenario route
  // they gather along its way instead.)
  const candidates:Array<{a:Vec2;b:Vec2;y:number;out:Vec2}>=[];
  for(const road of location.roads){
    if(road.pavementWidth<1.5||location.gather)continue;
    yield;
    const length=road.centreline.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-road.centreline[i]!.x,p.z-road.centreline[i]!.z),0);
    const half=roadHalfWidth(road);
    for(const side of [-1,1])for(let start=4;start+14<length-4;start+=26){
      const pw=pavementWidthAt(road,start,side);
      const lateral=half+(pw>4.5&&rand()<.5?pw-1.2:Math.min(pw*.62,2.4));
      const at=(along:number)=>{const p=pointAtAlong(road,along);return {x:p.x-p.direction.z*side*lateral,z:p.z+p.direction.x*side*lateral}};
      // The longest clear run (at least 12 m) within this 24 m stretch.
      let runStart=-1,best:[number,number]|null=null;
      for(let s=start;s<=Math.min(start+24,length-4)+1e-6;s+=1){
        const ok=s<=length-4&&clear(at(s));
        if(ok&&runStart<0)runStart=s;
        if((!ok||s+1>Math.min(start+24,length-4))&&runStart>=0){
          const end=ok?s:s-1;
          if(end-runStart>=12&&(!best||end-runStart>best[1]-best[0]))best=[runStart,end];
          runStart=-1;
        }
      }
      const run=best&&shortOfRoads(location,at,best[0],best[1],12,side);
      if(!run)continue;
      const a=at(run[0]),b=at(run[1]);
      // People walk the straight line between the ends: on a curved road check that line itself, body width included.
      const len=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/len,uz=(b.z-a.z)/len;
      let straight=true;
      for(let d=0;d<=len&&straight;d+=.5){
        const p={x:a.x+ux*d,z:a.z+uz*d};
        straight=clear(p)&&[[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([dx,dz])=>surfaceAt(location,p.x+dx!,p.z+dz!)?.kind==='pavement');
      }
      if(!straight)continue;
      candidates.push({a,b,y:road.surfaceHeight+road.kerbHeight,out:{x:-uz*side,z:ux*side}});
    }
  }
  for(let i=candidates.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[candidates[i],candidates[j]]=[candidates[j]!,candidates[i]!]}
  for(const c of candidates.slice(0,options.walkers)){
    const n=people.length;
    people.push({kind:'walker',id:`walker-${n}`,a:c.a,b:c.b,y:c.y,out:c.out,speed:1.15+rand()*.4,offset:rand()*60,...person(n*13+5,options.walkers>50&&n%8===3)});
  }
  const more=!location.gather?[]:yield* gather(location,location.gather,people,(p,margin=.45)=>onPavement(p,margin)&&!blocked(p,margin)&&!inShelter(p,.45)&&!nearBuilding(p,.4));
  yield;
  // Some of them with a pram, a dog, a wheelchair or a cane (peopleWith/): where all of it has room.
  const paved=(x:number,z:number)=>surfaceAt(location,x,z)?.kind==='pavement',
    // (By where they stand: a town has thousands of parked cars, and this is asked at every step of every way tried.)
    solid=new Boxes(location.blocks.map(b=>{
      const {x,z}=b.position,far=Math.hypot(b.size.width,b.size.depth)/2+1;
      return {pose:{position:{x,y:0,z},heading:b.headingDeg*Math.PI/180},w:b.size.width/2,d:b.size.depth/2,far,x0:x-far,x1:x+far,z0:z-far,z1:z+far};
    }),10);
  // (What stands there first: the ground takes the longest to look at.)
  giveThings(people,(p,r)=>!blocked(p,r+.02)&&!solid.at(p).some(b=>Math.hypot(b.pose.position.x-p.x,b.pose.position.z-p.z)<b.far&&pointToBox(p.x,p.z,b.pose,b.w,b.d)<r)&&!nearBuilding(p,r+.05)&&!inShelter(p,r)
    &&onPavement(p)&&paved(p.x+r,p.z)&&paved(p.x-r,p.z)&&paved(p.x,p.z+r)&&paved(p.x,p.z-r));
  people.push(...more);
  return aroundStanders(location,people);
}

/** Nobody walks through somebody standing still (waiting for a bus, or stopped to talk): this near to their way they are on it, and a
 * stretch ends this far short of them (metres). */
const SHOULDER=.6,SHORT_OF_THEM=1;
/** The people with each stretch that has somebody standing on it cut to the longer part beside them; one with too little left is not
 * walked. Last of all, so that everybody else is who and where they were. (Whoever has a pram or a dog was given the room for it on this very stretch: not cut.) */
function aroundStanders(location:Location,people:Person[]):Person[]{
  const standers=people.filter((p):p is Stander=>p.kind==='stander'),gone=new Set<Person>();
  // (Two abreast set off together: what one of them has to be cut by, both are.)
  const together=new Map<string,Walker[]>();
  for(const p of people)if(p.kind==='walker'){const k=isWith(p)?p.id:`${p.offset}|${p.speed}`;together.set(k,[...together.get(k)??[],p])}
  for(const group of together.values()){
    const {a,b,out}=group[0]!,L=Math.hypot(b.x-a.x,b.z-a.z),u={x:(b.x-a.x)/L,z:(b.z-a.z)/L},by:number[]=[];
    for(const p of group)for(const s of standers){
      const x=s.x-p.a.x,z=s.z-p.a.z,along=x*u.x+z*u.z;
      if(along>-SHOULDER&&along<L+SHOULDER&&Math.abs(x*-u.z+z*u.x)<SHOULDER)by.push(along);
    }
    if(!by.length)continue;
    if(isWith(group[0]!)){gone.add(group[0]!);continue}
    const ends=[-SHORT_OF_THEM,...by.sort((p,q)=>p-q),L+SHORT_OF_THEM];
    let part:[number,number]=[0,0];for(let i=1;i<ends.length;i++){const from=Math.max(0,ends[i-1]!+SHORT_OF_THEM),to=Math.min(L,ends[i]!-SHORT_OF_THEM);if(to-from>part[1]-part[0])part=[from,to]}
    const run=shortOfRoads(location,s=>({x:a.x+u.x*s,z:a.z+u.z*s}),...part,STRETCH.least,-out.x*u.z+out.z*u.x>=0?1:-1);
    for(const p of group)if(run){const from=p.a;p.a={x:from.x+u.x*run[0],z:from.z+u.z*run[0]};p.b={x:from.x+u.x*run[1],z:from.z+u.z*run[1]}}else gone.add(p);
  }
  return gone.size?people.filter(p=>!gone.has(p)):people;
}

/** Someone's looks, or a child's (four to twelve years old, by height). */
const person=(seed:number,child:boolean):{look:Appearance;child?:boolean}=>{
  const look=appearance(seed);
  return child?{look:{...look,height:1.08+(look.height-1.58)*1.3,build:.85,coat:0},child}:{look};
};

/** How near a scenario its people are (metres), and how many: a shopping street, homes, and where little is built. */
const GATHER=65,AROUND={shops:24,homes:14,open:4} as const;
/** A stretch someone walks, there and back (metres); shorter by the shops, so there is room for more of them. */
const STRETCH={least:12,most:45,shops:20} as const;
/** Kept clear round a crossing, and round where a route's own people walk (metres): who is crossing is never in doubt. */
const CLEAR={crossing:8,way:8} as const;
/** Two people side by side: how far apart. */
const ABREAST=.62;
/** More people at the questions of a busy set: on the free stretches this near ahead (metres), so many of them two abreast. */
const AHEAD=30,TWOS=.4;

/**
 * People round each of a route's scenarios, so its streets are as busy as streets are: on their own, in twos, with a
 * child, or stopped to talk. As the rest: scenery on the pavements, never in the road, never assessed. Gives those a busy set has besides
 * (`extra`), who change nothing about the others.
 */
function* gather(location:Location,{at:places,clear,busy}:NonNullable<Location['gather']>,people:Person[],free:(p:Vec2,margin?:number)=>boolean):Steps<Person[]>{
  const rand=random(77),dist=(p:Vec2,q:Vec2)=>Math.hypot(p.x-q.x,p.z-q.z);
  const crossings=location.crossings.map(c=>pointAtAlong(location.roads.find(r=>r.id===c.roadId)!,c.along));
  const crossed=new Spots(CLEAR.crossing,crossings),ways=new Boxes(clear.flatMap(way=>way.map((b,i)=>{const a=way[i-1]??b;return {a,b,x0:Math.min(a.x,b.x)-CLEAR.way,x1:Math.max(a.x,b.x)+CLEAR.way,z0:Math.min(a.z,b.z)-CLEAR.way,z1:Math.max(a.z,b.z)+CLEAR.way}})),25);
  const open=(p:Vec2)=>free(p)&&!crossed.near(p,CLEAR.crossing)&&dist(location.spawn.position,p)>6
    &&!ways.at(p).some(({a,b})=>{const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l)):0;return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t)<CLEAR.way});
  const wanted=places.map(at=>{
    const built=location.buildings.filter(b=>dist(b.footprint[0]!,at)<GATHER+15);
    return {at,want:built.filter(b=>b.use==='shop').length>=4?AROUND.shops:built.length>=5?AROUND.homes:AROUND.open};
  });
  // The straight, clear stretches of pavement near a scenario: two lines of them where it is wide enough to pass.
  interface Stretch{a:Vec2;b:Vec2;y:number;key:string;from:number;to:number;length:number;out:Vec2;wide:boolean;taken:boolean}
  const stretches:Stretch[]=[];
  const along=(road:Road,side:number,lane:number,key:string,wide:boolean,lateral:(s:number)=>number,length:number)=>{
    // (Each place along it is asked for again as the stretch is tried a metre longer.)
    const been=new Map<number,Vec2>();
    const p=(s:number):Vec2=>{
      let q=been.get(s);
      if(!q){const c=pointAtAlong(road,s),o=lateral(s);been.set(s,q={x:c.x-c.direction.z*side*o,z:c.z+c.direction.x*side*o})}
      return q;
    };
    const straight=(from:number,to:number)=>{
      const a=p(from),b=p(to),l=dist(a,b)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l;
      for(let s=from+2;s<to;s+=2){const q=p(s);if(Math.abs((q.x-a.x)*-uz+(q.z-a.z)*ux)>.3)return false}
      return true;
    };
    for(let s=3;s<length-3;){
      if(!open(p(s))){s++;continue}
      const from=p(s),most=wanted.some(w=>w.want===AROUND.shops&&dist(w.at,from)<GATHER)?STRETCH.shops:STRETCH.most;
      let to=s;while(to+1<length-3&&to-s<most&&open(p(to+1))&&straight(s,to+1))to++;
      const run=to-s>=STRETCH.least?shortOfRoads(location,p,s,to,STRETCH.least,side):null;
      if(run){
        const a=p(run[0]),b=p(run[1]),l=dist(a,b),u={x:(b.x-a.x)/l,z:(b.z-a.z)/l};
        // (Only one whose middle is by a scenario is ever walked: see `near`.)
        const mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
        let ok=places.some(w=>dist(mid,w)<GATHER);for(let d=0;d<=l&&ok;d+=.75)ok=open({x:a.x+u.x*d,z:a.z+u.z*d});
        if(ok)stretches.push({a,b,y:road.surfaceHeight+road.kerbHeight,key,from:run[0],to:run[1],length:l,out:{x:-u.z*side,z:u.x*side},wide:wide&&lane===0,taken:false});
      }
      s=to+2;
    }
  };
  for(const road of location.roads){
    if(road.pavementWidth<1.4||road.centreline.length<2)continue;
    const xs=road.centreline.map(p=>p.x),zs=road.centreline.map(p=>p.z),x0=Math.min(...xs)-GATHER,x1=Math.max(...xs)+GATHER,z0=Math.min(...zs)-GATHER,z1=Math.max(...zs)+GATHER;
    if(!places.some(p=>p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1))continue;
    const length=road.centreline.slice(1).reduce((n,p,i)=>n+dist(p,road.centreline[i]!),0),half=roadHalfWidth(road);
    for(const side of [-1,1]){
      yield;
      const wide=pavementWidthAt(road,length/2,side)>=2,key=`${road.id}|${side}`;
      along(road,side,0,key,wide,s=>half+Math.max(.5,pavementWidthAt(road,s,side)*(wide?.34:.6)),length);
      if(wide)along(road,side,1,key,wide,s=>{const w=pavementWidthAt(road,s,side);return half+Math.min(w-.45,Math.max(.5,w*.34)+.95)},length);
    }
  }
  const middle=(s:Stretch)=>({x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2});
  const here=(p:Person)=>p.kind==='stander'?p:{x:(p.a.x+p.b.x)/2,z:(p.a.z+p.b.z)/2};
  const add=(one:Person)=>people.push(one);
  for(const {at:place,want} of wanted){
    yield;
    let left=want-people.filter(p=>dist(here(p),place)<GATHER).length;
    const near=stretches.filter(s=>!s.taken&&dist(middle(s),place)<GATHER).map(s=>({s,k:rand()})).sort((p,q)=>p.k-q.k).map(x=>x.s);
    for(const s of near){
      if(left<=0)break;
      if(s.taken)continue;
      s.taken=true;
      const n=people.length,kind=rand(),speed=1.15+rand()*.4,offset=rand()*90,company=s.wide&&kind<.5;
      if(company){
        // Two abreast take the whole width there.
        for(const o of stretches)if(o.key===s.key&&o.from<s.to&&o.to>s.from)o.taken=true;
        const beside=(p:Vec2)=>({x:p.x+s.out.x*ABREAST,z:p.z+s.out.z*ABREAST});
        if([s.a,middle(s),s.b].every(p=>open(beside(p)))){
          if(kind<.1){
            // Stopped to talk, facing each other.
            const c=middle(s),d=beside(c),h=Math.atan2(d.x-c.x,-(d.z-c.z));
            add({kind:'stander',id:`talking-${n}`,...c,y:s.y,heading:h,talking:true,...person(n*13+5,false)});
            add({kind:'stander',id:`talking-${n+1}`,x:d.x,z:d.z,y:s.y,heading:h+Math.PI,talking:true,...person(n*13+18,false)});
          }else{
            add({kind:'walker',id:`walker-${n}`,a:beside(s.a),b:beside(s.b),y:s.y,out:s.out,speed,offset,...person(n*13+5,kind>.32)});
            add({kind:'walker',id:`walker-${n+1}`,a:s.a,b:s.b,y:s.y,out:s.out,speed,offset,...person(n*13+18,false)});
          }
          left-=2;continue;
        }
      }
      add({kind:'walker',id:`walker-${n}`,a:s.a,b:s.b,y:s.y,out:s.out,speed,offset,...person(n*13+5,false)});left--;
    }
  }
  const more:Person[]=[],ahead=busy?aheadAtQuestions(location,AHEAD):()=>false,look=random(78);
  for(const s of stretches){
    if(s.taken||![s.a,middle(s),s.b].some(ahead))continue;
    s.taken=true;
    const n=more.length,speed=1.15+look()*.4,offset=look()*90,two=s.wide&&look()<TWOS,beside=(p:Vec2)=>({x:p.x+s.out.x*ABREAST,z:p.z+s.out.z*ABREAST});
    const one=(a:Vec2,b:Vec2,i:number)=>more.push({kind:'walker',id:`more-${n+i}`,a,b,y:s.y,out:s.out,speed,offset,extra:true,...person((n+i)*13+9,false)});
    one(s.a,s.b,0);
    if(!two)continue;
    for(const o of stretches)if(o.key===s.key&&o.from<s.to&&o.to>s.from)o.taken=true;
    if([s.a,middle(s),s.b].every(p=>open(beside(p))))one(beside(s.a),beside(s.b),1);
  }
  return more;
}
