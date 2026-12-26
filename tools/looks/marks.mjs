// What can be told by numbers about the picture at a question (questions.cjs writes both). Reads the place as the app builds
// it (houses, parked cars, roads) and what the app said was where; changes nothing.
import {engine} from '../centres/draft/lib.mjs';
import {FAULTS,badness,groundRound,lens,measure,screens} from './picture.mjs';

const CAR={halfWidth:.875,halfLength:2.03};
const SIZE={car:{halfWidth:.9,halfLength:2.15,high:1.5},bus:{halfWidth:1.275,halfLength:5.75,high:3},cycle:{halfWidth:.3,halfLength:.9,high:1.7},motorbike:{halfWidth:.4,halfLength:1.05,high:1.6},person:{halfWidth:.25,halfLength:.25,high:1.7}};
/** On foot: a crossing this near is one being used; a road this near ahead looks about to be stepped into (metres). */
const CROSSING_NEAR=6,ROAD_NEAR=6;
/** How far a wheel may be off the road, or a body over the middle line, before it is marked (metres). */
const OFF=.25,OVER={learner:.15,other:.5,cycle:1};
/** Stood at a painted line: its nose no further past it, or short of it, than this (metres). */
const PAST=.3,SHORT=1.5;
const NEAR=40,RAD=Math.PI/180,r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100,far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const inside=(p,poly)=>{let h=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)h=!h}return h};
const axes=h=>({f:{x:Math.sin(h),z:-Math.cos(h)},r:{x:Math.cos(h),z:Math.sin(h)}});
const point=(b,u,v)=>{const {f,r}=axes(b.heading);return {x:b.x+f.x*u+r.x*v,z:b.z+f.z*u+r.z*v}};
/** How far a point is inside a box (metres; negative: outside). */
const within=(p,b)=>{const {f,r}=axes(b.heading),dx=p.x-b.x,dz=p.z-b.z;return Math.min(b.halfLength-Math.abs(dx*f.x+dz*f.z),b.halfWidth-Math.abs(dx*r.x+dz*r.z))};
/** How far two bodies are in one another (metres; 0: apart), the least of the ways out. */
function overlap(a,b){
  let least=Infinity;
  for(const h of [a.heading,b.heading])for(const n of Object.values(axes(h))){
    const reach=c=>{const {f,r}=axes(c.heading);return c.halfLength*Math.abs(f.x*n.x+f.z*n.z)+c.halfWidth*Math.abs(r.x*n.x+r.z*n.z)};
    least=Math.min(least,reach(a)+reach(b)-Math.abs((a.x-b.x)*n.x+(a.z-b.z)*n.z));
  }
  return Math.max(0,least);
}

/** The signal the learner's car has on at a question of a turning challenge: the last one its model answers before it gave (null: none given yet). */
export const signalGiven=(c,stage)=>{
  const before=c.stages.slice(0,Math.max(0,c.stages.findIndex(s=>s.id===stage)));
  return c.turn?before.flatMap(s=>s.accepted[0]??[]).flatMap(a=>/^signal-(left|right)$/.exec(a)?.[1]??[]).at(-1)??null:null;
};
/** Lines between lanes going the same way that a body `half` wide is over, by how much (metres; 0: in its lane). `lateral`: right of the road's middle the way it goes, `side` half the road, `lanes` of `width` its way. */
export const astride=(lateral,half,side,lanes,width)=>{let by=0;for(let k=1;k<lanes;k++)by=Math.max(by,half-Math.abs(lateral+side-k*width));return by};
/** The colour a question's words say the lights are. */
export const saidColour=t=>/\b(?:are|is|at|on|turned|gone|stay|changed to) (red|amber|green)\b(?! [A-Z])/.exec(t??'')?.[1]??null;
/** The colour a question goes by: what its words say, or its answer ("the lights were red"; none where that names both), or that they are held at red for it. */
export const colourOf=(set,explain)=>{const told=new Set([...(explain??'').matchAll(/\blights? (?:was|were|had turned|turned|at|on) (red|green)\b/g)].map(m=>m[1]));return saidColour(set?.state)??(told.size===1?[...told][0]:set?.pause.kind==='moving'&&set.lights==='red'?'red':null)};
/** Everyday vehicles on the car's way between its front and `to` (both path metres). `on`: a vehicle's place on the way, {s, d: metres aside}. */
export const inBetween=(traffic,front,to,on)=>traffic.filter(t=>{const q=on(t);return !!q&&q.d<t.halfWidth+.9&&q.s+t.halfLength>front&&q.s-t.halfLength<to});
/** A lit lamp's height by its colour (signalLights.ts), and the fewest pixels across it is read at. */
const LAMP={red:2.85,amber:2.55,'red-amber':2.85,green:2.25},LAMP_PX=1.2;

export async function marker(){
  const E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),G=await E.L('/src/world/roadGeometry.ts');
  const {layoutRoundabouts,splitterOutline}=await E.L('/src/world/roundaboutLayout.ts'),F=await E.L('/src/decision/framing.ts'),{tallThings}=F;
  const {polesOf}=await E.L('/src/world/lightView.ts');
  const {roadLines,behind,Way,withStops}=await E.L('/src/decision/stopLines.ts'),{placeRoutePoints}=await E.L('/src/decision/routePoints.ts');
  const {asked}=await E.L('/src/decision/plainGreen.ts'),{routeParking}=await E.L('/src/decision/plan.ts'),{TrafficSignals}=E;
  const {lanesOn,dividerOf}=await E.L('/src/world/roadLanes.ts');
  /** What stands at roadworks and is tall enough to hide something (metres). */
  const WORKS_HIGH={'road-works':2.2,'keep-right':1.3,'keep-left':1.3,end:2,'wait-here':1.6,signal:3,digger:2.4,heap:.9,barrier:1,worker:1.8};
  const route=id=>ALL_ROUTES.find(r=>r.id===id);

  /** A route's place, ready to be asked about one question after another. */
  async function place(id){
    const def=route(id),S=await E.loadScene(def),P=S.place,roads=new Map(P.roads.map(r=>[r.id,r])),lay=layoutRoundabouts(P);
    const islands=lay.splitters.map(s=>splitterOutline(s)),tall=tallThings(P,S.layout),houses=tall.filter(t=>t.from===0&&!t.thin);
    const parked=[...S.kerb,...routeParking(def)].map((b,i)=>({id:b.id??`parked-${i}`,kind:'parked',x:b.x,z:b.z,heading:b.heading,halfWidth:b.halfWidth,halfLength:b.halfLength}));
    const crossings=P.crossings.flatMap(c=>{const r=roads.get(c.roadId);if(!r)return [];const q=G.pointAtAlong(r,c.along);return [{x:q.x,z:q.z,road:r,along:c.along,half:c.width/2,giveWayOffset:c.giveWayOffset,kind:c.kind}]});
    /** The lines painted across a lane, as the car stops at them (stopLines.ts): a give way line follows the curve of its road's mouth. */
    const lines=roadLines(P),NAMES={'give-way':'give way line',mini:'give way line',stop:'STOP line',zebra:'zebra\'s line'};
    /** The painted line the learner's car is at: how far its nose is short of it (metres; negative: past it). */
    const toLine=b=>lines.flatMap(l=>{
      const {f}=axes(b.heading),nose=point(b,b.halfLength,0),aside=(nose.x-l.at.x)*l.dir.z-(nose.z-l.at.z)*l.dir.x;
      if(f.x*l.dir.x+f.z*l.dir.z<.7||aside<l.from-.5||aside>l.to+.5||far(l.at,b)>25)return [];
      const to=behind({front:()=>[-.875,0,.875].map(v=>point(b,2.05,v))},0,l);
      return to>-6&&to<10?[{to:r2(to),what:NAMES[l.kind]??'stop line'}]:[];
    }).sort((a,b)=>Math.abs(a.to)-Math.abs(b.to))[0];
    /** Metres from the nearest crossing's striped ground (across the whole of its road). */
    const toCrossing=p=>Math.min(Infinity,...crossings.map(c=>{const s=G.sampleRoad(c.road,p.x,p.z);return Math.hypot(Math.max(0,Math.abs(s.along-c.along)-c.half),Math.max(0,s.distance-G.roadHalfWidth(c.road)-3))}));
    const on=p=>G.surfaceAt(P,p.x,p.z),surface=p=>on(p)?.kind??'off the road';
    const atJunction=p=>P.junctions.some(j=>far(j.position,p)<j.radius+12);
    /** A vehicle's body against the kerb and the middle line (metres in; the learner's against hatching too). */
    function line(b){
      const out={},here=on(b),{f}=axes(b.heading);
      if(here?.kind!=='carriageway')return {off:'its middle'};
      let kerb=0;
      for(const side of [-1,1])for(const u of [-.7,0,.7]){let v=0;while(v<b.halfWidth&&on(point(b,u*b.halfLength,side*(b.halfWidth-v)))?.kind!=='carriageway')v+=.05;kerb=Math.max(kerb,v)}
      if(kerb)out.kerb=r2(kerb);
      const q=roads.get(here.roadId);
      if(q&&!q.oneway){
        const k=G.sampleRoad(q,b.x,b.z),same=k.direction.x*f.x+k.direction.z*f.z;
        out.middle=r2(Math.sign(same||1)*(k.lateral+dividerOf(q))+b.halfWidth); // (Negative: this far on its own side.)
        out.turning=Math.abs(same)<.97||atJunction(b);
      }
      if(q){
        const k=G.sampleRoad(q,b.x,b.z),same=k.direction.x*f.x+k.direction.z*f.z,way=same<0?-1:1,by=astride(way*k.lateral,b.halfWidth,G.roadHalfWidth(q),lanesOn(q,way),q.lanes.width);
        if(by>0&&Math.abs(same)>.97&&!atJunction(b))out.astride=r2(by);
      }
      let hatch=0;for(const o of islands)if(far(o[0],b)<25)for(let u=-1;u<=1;u+=.2)for(let v=-1;v<=1;v+=.2)if(inside(point(b,u*b.halfLength,v*b.halfWidth),o))hatch=Math.max(hatch,(1-Math.abs(v))*b.halfWidth+.05);
      if(hatch)out.hatching=r2(hatch);
      return out;
    }
    /** Out past a parked car (on its left, or just ahead or behind): said with the mark, being where it should be. */
    const works=S.works??[],closed=works.flatMap(w=>w.things.filter(t=>t.kind==='cone'));
    const passing=b=>{const {f,r}=axes(b.heading);if(closed.some(q=>far(q,b)<25))return ' (passing roadworks)';return parked.some(q=>{const dx=q.x-b.x,dz=q.z-b.z,v=dx*r.x+dz*r.z;return Math.abs(dx*f.x+dz*f.z)<16&&v<0&&v>-5})?' (passing a parked car)':''};
    /** What stands in a line of sight, or null. */
    function blocks(eye,p,things){
      for(const t of things){
        // (A flat roof: by its outline, not the box round it.)
        if(t.roof){if(F.standsBetween(eye,p,[t.roof]))return t.what;continue}
        const {f,r}=axes(t.heading),to=q=>({u:(q.x-t.x)*r.x+(q.z-t.z)*r.z,v:(q.x-t.x)*f.x+(q.z-t.z)*f.z}),a=to(eye),b=to(p);
        let lo=0,hi=1,miss=false;
        for(const [m,d,h] of [[a.u,b.u-a.u,t.w],[a.v,b.v-a.v,t.l]]){
          if(Math.abs(d)<1e-9){if(Math.abs(m)>h)miss=true;continue}
          const x=(-h-m)/d,y=(h-m)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));
        }
        if(miss||lo>=hi)continue;
        const y0=eye.y+(p.y-eye.y)*lo,y1=eye.y+(p.y-eye.y)*hi;
        if(Math.min(y0,y1)<t.top&&Math.max(y0,y1)>t.from)return t.what;
      }
      return null;
    }
    const solid=[...tall.filter(t=>!t.thin).map(t=>({x:t.x,z:t.z,heading:t.heading,w:t.halfWidth,l:t.halfDepth,top:t.height,from:t.from,out:t.out,roof:t.ring?t:null,what:t.leaves?'a tree':'a building'})),
      ...parked.map(b=>({x:b.x,z:b.z,heading:b.heading,w:b.halfWidth,l:b.halfLength,top:1.45,from:0,what:'a parked car'}))];

    // (All that can stand in a picture and stays: houses, trees, posts, signs, lights, parked cars.)
    const stops=new TrafficSignals(P).stops,plan=polesOf(P),front=q=>({x:-Math.sin(q.heading),z:Math.cos(q.heading)});
    const still=[...tallThings(P,S.layout,S.signs),...F.inTheWay([...parked.map(b=>({...b,height:1.5})),...works.flatMap(w=>w.things).filter(t=>WORKS_HIGH[t.kind]).map(t=>({...t,height:WORKS_HIGH[t.kind]}))]),
      ...F.lightsInTheWay([...plan.primaries,...plan.secondaries.filter(p=>!p.on)].map(p=>({id:`signal-${p.on===undefined?'light':'secondary'}-${p.stop.id}`,x:p.x,z:p.z,faces:[front(p.stop),...plan.secondaries.filter(q=>q.on&&q.on===p.stop&&p.on===undefined).map(q=>front(q.stop))]})))];
    /** What picture.mjs measures of the picture as it was taken: its faults by name, and how bad it is all in all. */
    function measured(s,screen,users){
      if(!s.view||!s.about)return null;
      const pose={position:{x:s.car.x,y:0,z:s.car.z},heading:s.car.heading},left=new Set(s.leftOut),moving=F.inTheWay(users.map(u=>({x:u.x,z:u.z,heading:u.heading,halfWidth:u.halfWidth,halfLength:u.halfLength,height:u.kind==='bus'?4.3:u.high,...(u.crowd?{out:`person-${u.id}`}:{})})));
      const q=F.fromCar(pose,s.about,[...still,...moving].filter(t=>!left.has(t.out)&&!left.has(t.back))),{w,h,free}=screens(screen==='side'&&s.panel[0]>s.camera.wide/2?'right':undefined)[screen];
      q.ground=groundRound(P,s.car,G.surfaceAt,G.insidePolygon);
      const m=measure(F,q,s.view,free,lens(w,h)),up=s.about.up,r={...m,screen,px:Math.round(m.high*h),about:up?up[0]>1?'lights':'place':s.about.gone||s.gone?'gone':'user'};
      return {bad:Math.round(badness(r)*100)/100,faults:Object.entries(FAULTS).filter(([,f])=>f(r)>0).map(([n])=>n)};
    }

    // (The car's way, and where on it each question is asked.)
    const path=E.decisionPath(P,def,S.keepClear),way=path&&new Way(path),app=path?withStops(P,def,path):def,points=path?placeRoutePoints(app,path):new Map();
    /** The place on the car's way nearest `p`, from path metre `a` to `b`. */
    const onWay=(p,a,b)=>{let best=null;for(let s=Math.max(0,a);s<=Math.min(way.length,b);s+=.5){const d=far(way.at(s),p);if(!best||d<best.d)best={s,d}}return best};
    /** The lights a challenge is about, those for the way the car comes: their line and state. */
    const ownLights=(c,s)=>{
      const near=stops.filter(q=>Math.cos(q.heading-s.car.heading)>.5).map(q=>({q,d:far(q.lane,c.lights)})).sort((a,b)=>a.d-b.d)[0];
      return near&&near.d<35?{stop:near.q,state:s.states?.find(x=>x.id===near.q.id)?.state}:null;
    };
    /** Why no light of the set can be read in the picture (null: one can). */
    function lampSeen(s,own,users){
      const pose={position:{x:s.car.x,y:0,z:s.car.z},heading:s.car.heading},local=p=>F.fromCar(pose,{at:{x:p.x,z:p.z},meets:{x:p.x,z:p.z},way:[]},[]).subject.at;
      const {w,h,free}=screens(s.screen==='side'&&s.panel[0]>s.camera.wide/2?'right':undefined)[s.screen??'upright'],l=F.lensOf(s.view,lens(w,h)),e=F.shotEye(s.view),left=new Set(s.leftOut);
      const things=F.fromCar(pose,s.about,[...still,...F.inTheWay(users.filter(u=>!left.has(`person-${u.id}`)).map(u=>({x:u.x,z:u.z,heading:u.heading,halfWidth:u.halfWidth,halfLength:u.halfLength,height:u.kind==='bus'?4.3:u.high})))].filter(t=>!left.has(t.out)&&!left.has(t.back))).tall;
      const why=[...plan.primaries,...plan.secondaries].filter(q=>q.stop.group===own.stop.group&&Math.cos(q.stop.heading-own.stop.heading)>.7).map(q=>{
        const f=front(q.stop),at=local(q),to=local({x:q.x+f.x,z:q.z+f.z}),p={...at,y:LAMP[s.states?.find(x=>x.id===q.stop.id)?.state]??2.55},d=Math.hypot(at.x-e.x,at.z-e.z)||1,on=F.onScreen(e,s.view.look,p,l);
        if(((e.x-at.x)*(to.x-at.x)+(e.z-at.z)*(to.z-at.z))/d<.25)return 'only their backs or sides';
        if(!on||on.x<free.left||on.x>free.right||on.y<free.bottom||on.y>free.top)return 'out of the picture';
        if(.22/Math.hypot(d,p.y-e.y)/Math.tan(l.halfAcross)*w/2<LAMP_PX)return 'too small';
        return F.standsBetween(e,p,things.filter(t=>Math.hypot(t.x-p.x,t.z-p.z)>.6))?'behind something':null;
      });
      return why.includes(null)?null:[...new Set(why)].join(', ')||'none for this way';
    }

    /** What the app said at a question, made into one line of the file: who is where, and what is wrong with it. */
    return function lineOf(s){
      const challenge=def.challenges.find(c=>c.id===s.challenge),stage=challenge?.stages.find(x=>x.id===s.stage),set=challenge?.place[s.stage];
      const about=new Set([set?.when?.actor,stage?.safe==='approach'?null:s.gap?.id].filter(Boolean)),marks=[],mark=(kind,who,text)=>marks.push({kind,who,text});
      const car={id:'learner',kind:'car',x:s.car.x,z:s.car.z,heading:s.car.heading,...CAR};
      const waits=new Set((challenge?.starts??[]).map(q=>q.actor).filter(a=>def.actors.find(x=>x.id===a)?.waits));
      const users=[
        ...s.actors.filter(a=>a.present||!a.started&&waits.has(a.id)).map(a=>{const d=def.actors.find(x=>x.id===a.id),kind={cyclist:'cycle',pedestrian:'person'}[d?.kind]??'car';return {id:a.id,name:d?.name,kind,route:true,x:a.x,z:a.z,heading:a.heading,speed:a.speed,...SIZE[kind]}}),
        ...s.traffic.map(t=>({...t,...SIZE[t.kind]??SIZE.car})),
        ...s.crowd.map(p=>({...p,kind:'person',crowd:p.kind,...SIZE.person}))
      ].map(u=>({...u,away:far(u,car)})).filter(u=>u.away<=NEAR||about.has(u.id)).sort((a,b)=>a.away-b.away);

      // The learner's car.
      const own=line(car);
      if(own.off)mark('learner-off-road','learner','the learner\'s car is not on a road');
      if(own.kerb>.1)mark('learner-kerb','learner',`the learner's car is ${own.kerb} m over the kerb`);
      if(own.middle>OVER.learner&&!own.turning)mark('learner-middle','learner',`the learner's car is ${own.middle} m over the middle line${passing(car)}`);
      if(own.astride>OVER.learner)mark('learner-astride','learner',`the learner's car is ${own.astride} m over the line between two lanes${passing(car)}`);
      const given=challenge?signalGiven(challenge,s.stage):null,side=s.car.indicator;
      if(given&&side!==given&&!(given==='right'&&side==='left'))mark('learner-signal','learner',`the learner's car signals ${side==='off'?'nothing':side}, and its signal ${given} was given at the question before`);
      if(challenge?.turn==='left'&&side==='right'||!challenge?.turn&&challenge&&side!=='off'&&!challenge.passes)mark('learner-signal','learner',`the learner's car signals ${side}, and ${challenge.turn?'turns left':'goes ahead'}`);
      if(own.hatching>.1)mark('learner-hatching','learner',`the learner's car is ${own.hatching} m on the hatching`);

      const line_=set?.pause.kind==='stop'?toLine(car):null;
      if(line_?.to<-PAST)mark('learner-past-line','learner',`the learner's car is ${-line_.to} m past the ${line_.what}`);
      // (Not one that waits in the junction to turn, the line of the way out before it, nor one asked before a footway.)
      if(line_?.to>SHORT&&!/footway|in the junction/.test(set.state)&&!(challenge.turn==='right'&&line_.what==='stop line'&&line_.to>5))mark('learner-short','learner',`the learner's car is ${line_.to} m short of the ${line_.what}`);

      const name=u=>u.name?`${u.name} (${u.id})`:u.id,rows=[];
      // (All that is on the road, however far: a bus 50 m off hides the lights as well as a near one.)
      const abroad=[...users.filter(u=>u.route||u.kind==='person'),...s.traffic.map(t=>({...t,...SIZE[t.kind]??SIZE.car,away:far(t,car)}))];
      // The lights: the colour the words say, and one of them to be read in the picture (not once the car is past them).
      const own_=challenge?.lights?ownLights(challenge,s):null,colour=colourOf(set,stage?.explain),ahead=own_&&(own_.stop.lane.x-car.x)*Math.sin(car.heading)-(own_.stop.lane.z-car.z)*Math.cos(car.heading)>-1;
      if(colour&&own_?.state&&own_.state!==colour)mark('light-colour',own_.stop.id,`the question is about ${colour} lights, and they are ${own_.state}`);
      if(colour&&ahead&&s.view&&s.about){const why=lampSeen(s,own_,abroad);if(why)mark('light-unseen',own_.stop.id,`no ${colour} light to be seen: ${why}`)}
      // Everyday traffic on the car's way, before what the question is about: the crossing or line, or where the two ways meet.
      const asked=points.get(app.challenges.find(c=>c.id===s.challenge)?.place[s.stage]?.pause.at),to=ahead?own_.stop.lane:s.about?.meets??s.about?.at;
      if(way&&asked!==undefined&&to){
        const at=onWay(car,asked-25,asked+25),end=onWay(to,at.s,at.s+140),between=end.d<12?inBetween(abroad.filter(u=>!u.route),at.s+2.05,end.s-1,u=>onWay(u,at.s-5,at.s+145)):[];
        for(const u of between)mark('traffic-between',u.id,`${u.kind==='cycle'?'a cyclist':u.kind==='bus'?'a bus':`an everyday ${u.kind}`} (${u.id}), ${Math.round(u.away)} m off, is between the learner's car and what is asked about`);
      }
      for(const u of users){
        const row={id:u.id,kind:u.kind,...(u.name?{name:u.name}:{}),...(about.has(u.id)?{about:true}:{}),x:r1(u.x),z:r1(u.z),headingDeg:Math.round((u.heading/RAD%360+360)%360),mph:r1((u.speed??0)*2.237),away:r1(u.away),on:surface(u),...(u.why?{why:u.why}:{})};
        if(u.kind==='person'){
          const near=toCrossing(u);
          if(row.on==='carriageway'&&near>CROSSING_NEAR)mark(about.has(u.id)||u.route?'crosses-anywhere':'on-road',u.id,`${name(u)} is on the road, ${near<200?`${Math.round(near)} m from a crossing`:'no crossing near'}`);
          if(row.on==='carriageway'&&about.has(u.id)&&stage?.safe==='go')mark('still-crossing',u.id,`${name(u)} is still on the road, and the answer is to go`);
          if(row.on!=='carriageway'&&!u.route&&u.crowd!=='talking'){
            const {f}=axes(u.heading);
            for(let d=.5;d<=ROAD_NEAR;d+=.5){const p={x:u.x+f.x*d,z:u.z+f.z*d};
              if(surface(p)==='carriageway'){if(toCrossing(p)>CROSSING_NEAR&&!/^waiting/.test(u.id))mark(u.walking?'walks-to-road':'faces-road',u.id,`${name(u)} ${u.walking?'walks towards':'stands facing'} the road ${d} m ahead, no crossing there`);break}}
          }
        }else{
          const l=line(u);Object.assign(row,l.kerb?{kerb:l.kerb}:{},l.middle!==undefined?{middle:l.middle}:{});
          if(l.off&&!(def.actors.find(a=>a.id===u.id)?.parks))mark('vehicle-off-road',u.id,`${name(u)} is not on a road`);
          else if(l.kerb>OFF&&u.kind!=='cycle'&&!atJunction(u))mark('vehicle-kerb',u.id,`${name(u)} is ${l.kerb} m over the kerb`);
          if(l.middle>(u.kind==='cycle'?OVER.cycle:OVER.other)&&!l.turning)mark('vehicle-middle',u.id,`${name(u)} is ${l.middle} m over the middle line${passing(u)}`);
        }
        const house=houses.find(t=>within(u,{x:t.x,z:t.z,heading:t.heading,halfWidth:t.halfWidth,halfLength:t.halfDepth})>.2);
        if(house)mark('in-building',u.id,`${name(u)} is inside a building`);
        rows.push(row);
      }
      // How much of a street is in the picture: people, traffic, parked cars within 80 m.
      const {position:at,forward:ahead_,halfAcross}=s.camera,shown=p=>{const x=p.x-at[0],z=p.z-at[2],on=x*ahead_[0]+z*ahead_[2],l=Math.hypot(ahead_[0],ahead_[2])||1;return on/l>1&&Math.abs(x*ahead_[2]-z*ahead_[0])/l<on/l*halfAcross&&Math.hypot(x,z)<80};
      const street={people:users.filter(u=>u.kind==='person'&&!about.has(u.id)&&shown(u)).length,traffic:s.traffic.filter(shown).length,parked:parked.filter(shown).length};
      if(!street.people&&!street.traffic)mark('empty-street','',`nobody about but who is asked about${street.parked?` (${street.parked} parked)`:', and no parked car'}`);
      // Bodies in one another.
      const bodies=[car,...users.filter(u=>u.away<=NEAR),...parked.filter(b=>far(b,car)<=NEAR)];
      for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
        const a=bodies[i],b=bodies[j];if(a.kind==='parked'&&b.kind==='parked'||far(a,b)>8)continue;
        const by=overlap(a,b);if(by>.12)mark('overlap',a.id,`${name(a)} and ${name(b)} are ${r2(by)} m in one another`);
      }
      // The road user the question is about: in the picture, above the panel, and with nothing before it.
      const seen=[],eye=s.camera.position,F=s.camera.forward,U=s.camera.up,R={x:U[2]*F[1]-U[1]*F[2],y:U[0]*F[2]-U[2]*F[0],z:U[1]*F[0]-U[0]*F[1]};
      const show=p=>{const v=[p.x-eye[0],p.y-eye[1],p.z-eye[2]],z=v[0]*F[0]+v[1]*F[1]+v[2]*F[2];if(z<.1)return null;const t=s.camera.halfAcross;return {x:(v[0]*R.x+v[1]*R.y+v[2]*R.z)/z/t,y:(v[0]*U[0]+v[1]*U[1]+v[2]*U[2])/z/(t*s.camera.high/s.camera.wide),z}};
      const me=show({x:car.x,y:.7,z:car.z});
      if(me&&(1-me.y)/2*s.camera.high>s.panelTop)mark('learner-under-panel','learner','the learner\'s car is under the question\'s panel');
      for(const id of about){
        const u=users.find(q=>q.id===id);
        if(!u){if(set?.when?.actor===id&&stage?.safe!=='go')mark('subject-missing',id,`${id} is not there`);continue}
        const gone=stage?.safe==='go'&&(s.gap?.id!==id||/\b(gone|across|passed your side|turned off)\b/.test(stage.explain??''));
        const top=show({x:u.x,y:u.high,z:u.z}),foot=show({x:u.x,y:0,z:u.z}),mid=show({x:u.x,y:u.high*.6,z:u.z});
        const e={x:eye[0],y:eye[1],z:eye[2]},things=[...solid.filter(t=>!t.out||!(s.leftOut??[]).includes(t.out)),...users.filter(q=>q!==u&&q.kind!=='person').map(q=>({x:q.x,z:q.z,heading:q.heading,w:q.halfWidth,l:q.halfLength,top:q.high,from:.2,what:name(q)})),{x:car.x,z:car.z,heading:car.heading,w:CAR.halfWidth,l:CAR.halfLength,top:1.4,from:0,what:'the learner\'s car'}];
        const px=top&&foot?Math.round((top.y-foot.y)*s.camera.high/2):0,out=!mid||Math.abs(mid.x)>1||Math.abs(mid.y)>1,under=!out&&(1-mid.y)/2*s.camera.high>s.panelTop;
        const by=out?null:[.35,.65,.95].map(k=>blocks(e,{x:u.x,y:u.high*k,z:u.z},things)),hid=by?.every(Boolean)?by[0]:null;
        seen.push({id,px,at:mid?[Math.round((mid.x+1)/2*s.camera.wide),Math.round((1-mid.y)/2*s.camera.high)]:null,...(hid?{behind:hid}:{}),...(gone?{gone:true}:{})});
        if(gone)continue; // (Gone by: the question is that nobody comes.)
        if(out)mark('subject-out',id,`${name(u)}, ${Math.round(u.away)} m off, is out of the picture`);
        else if(under)mark('subject-under-panel',id,`${name(u)} is under the question's panel`);
        else if(hid)mark('subject-hidden',id,`${name(u)}, ${Math.round(u.away)} m off, is behind ${hid}`);
        else if(px<12)mark('subject-small',id,`${name(u)} is ${px} pixels high, ${Math.round(u.away)} m off`);
      }
      return {route:id,scenario:s.challenge,title:challenge?.title,stage:s.stage,said:challenge?.still??challenge?.instruction,state:set?.state,safe:stage?.safe,answer:stage?.explain,model:s.model,
        panelTop:Math.round(s.panelTop),panel:s.panel,file:s.file,shot:s.shot,leftOut:s.leftOut,simTime:r1(s.time),car:{x:r2(car.x),z:r2(car.z),headingDeg:r1((car.heading/RAD%360+360)%360),mph:r1(s.car.speed*2.237),signal:s.car.indicator,on:surface(car),middle:own.middle??null,kerb:own.kerb??0,hatching:own.hatching??0,...(own.astride?{astride:own.astride}:{}),toLine:line_?.to??null},
        lights:s.lights,subject:seen,users:rows,marks,street,numbers:measured({...s,gone:seen.some(q=>q.gone)},s.screen??'upright',users)};
    };
  }
  return {place,route,asked,ids:ALL_ROUTES.map(r=>r.id),close:()=>E.vite.close()};
}
