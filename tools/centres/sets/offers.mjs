// Every scenario a way round has room for, each set up in full (where it is said, where the car waits, who comes and
// where they are at each question) and thrown out here if the streets do not bear it. What reviewers found wrong in the
// drafted routes (December 2026) is each a test below, so the drives only see what is right on the map.
import {tidy,turnedInto} from './keys.mjs';
import {cumOf,at,project,dist,hdg,roadAt} from '../draft/lib.mjs';
import {CARS,PEOPLE,ORDINAL,marking} from './kinds.mjs';
import {KNOWN_NEAR} from './centre.mjs';
import {OFF_CROSSING} from './number.mjs';
import {pullUpProblems} from '../pullUpPlace.mjs';
import {away,armsAt,drive,half,nameOf,pt,r1,wrap} from './ways.mjs';

/** The car's middle this far short of a give way line, its nose just behind it (metres). */
const LINE=2.9;
/** From the middle of the learner's car to its nose, and how far past the line that is where it waits in a junction, at least (metres). */
const NOSE=2.15,PAST=.5;
/** Said this long before the question where the road allows (seconds at its limit), and at least HEARD: the words take about four,
 * and are to be over some time before it (said_late.mjs). */
const EARLY=9,HEARD=5;
/** Waiting to turn right, this far short of where the way starts to bend (metres). */
const SHORT=6.5;
/** How long before it comes a road user is when the question is asked (seconds): well under the time the turn takes. */
const AWAY={left:2.9,right:3.3,across:3.1,ring:2.8};
/** Kept clear round the car at the kerb, as it pulls up and as it moves off (metres): with less, everyday traffic stood close on a busy street. */
const AT_KERB=48;
/** On two lanes one way before a question, the last TWO_LANES metres are kept clear from so far back (metres): or one stands beside the car. */
const TWO_LANES=80,LANES_FROM=250;
/** Someone stepping out sets off this far back from the road, and this far out in it is crossing, no longer stepping off the kerb
 * (onFootAt.ts; metres). */
const OFF_ROAD=1.4,STEPPED_OFF=1.5;
/** The vans parked and the cyclists coming past, not the same one in every set of a centre. (No words name these colours; nor is one parked white, silver or black.) */
const VANS=['#1e4a7a','#7f1d1d','#166534','#b45309'],RIDERS=['#15803d','#b91c1c','#1d4ed8','#ca8a04'];
const slug=n=>String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g,'').replace(/^the /,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').replace(/-(road|street|lane|avenue|drive|way|close|gardens|crescent)$/,'');
const the=n=>/^[AB]\d/.test(n)?`the ${n}`:n;

export function offers(E,C,W,X){
  const out=[],{place}=C,{samples,metresToMeet}=E.gap,centre=n=>/test centre/i.test(n??'');
  const mph=s=>(W.road(s).speedLimitMph??30),fast=s=>mph(s)*.447,why=X?.why??(()=>{});
  const turns=W.moves.filter(m=>m.turns);
  /** Where a direction can be said: EARLY before the question, after the junction before (and any road it could be taken for). */
  const say=(q,after=0,early=EARLY)=>{
    const last=Math.max(2,after,...turns.filter(m=>m.s<q-3).map(m=>m.s+(m.ring?22:11))),s=Math.max(last,q-Math.max(70,early*fast(q)));
    return q-s>=HEARD*fast(q)?s:null;
  };
  /** Following the road, said as early as there is room for, its words gone from the screen as the question comes: they lay over
   * the one it is about. `by`: where its road users set off, and the latest it is said. */
  const follow=(ask,by)=>Math.min(by,say(ask)??by);
  /** Side roads met on the way, by the side they are on. */
  const sides=(a,b)=>W.sides.filter(q=>q.s>a&&q.s<b);
  let vans=0,riders=0;let car=0;const nextCar=()=>CARS[X.carFrom+car++>=0?(X.carFrom+car)%CARS.length:0];
  const known=pts=>C.known.map(k=>({k,d:Math.min(...pts.map(p=>dist(p,k)))})).sort((a,b)=>a.d-b.d)[0];
  /**
   * Where a road user is so long before it comes to the car's way through the junction (its next `reach` metres), and
   * where it has gone by: `clear` metres past the last of that way, or `follow` metres on where it goes on ahead of the
   * car the same way. (Its way alongside the car's further on, in the other lane of a narrow road, is no meeting.)
   */
  const timed=(path,speed,stop,secs,{reach,clear=6,follow=0})=>{
    const ahead=samples(W.path,stop,stop+reach),cu=cumOf(path),near=(s,d)=>{const q=at(path,cu,s);return ahead.some(a=>dist(a,q)<d)};
    let m=null,last=null;for(let s=0;s<cu.at(-1);s+=.5){if(m===null&&near(s,2))m=s;if(m!==null){if(near(s,3.1))last=s;else if(s-last>14)break}}
    if(m===null||metresToMeet(samples(W.path,stop,stop+45),path,0)===null)return null;
    const wait=m-secs*speed,gone=follow?m+follow:last+clear;if(wait<26||gone>cu.at(-1)-3)return null;
    const p=s=>{const q=at(path,cu,s);return {x:q.x,z:q.z}};
    return {wait:p(wait),gone:p(gone)};
  };
  /** The lane is asked where the approach has two: the car must be in the one that is right. */
  const laneRight=(s,dir)=>{
    const lanes=E.approachLanes(place,W.path,W.at(s));if(lanes<2)return true;
    for(const b of [25,14,2]){const r=W.road(s-b),q=W.at(s-b),l=E.laneOnRoad(r,q,Math.atan2(q.dx,-q.dz),(x,z)=>E.sampleRoad(r,x,z));if(!l||l.lanes<2)continue;if(l.lane!==(dir==='right'?l.lanes:1))return false}
    return true;
  };
  const stands=(s,name)=>{
    const l=W.left(s);
    if(l!==null&&l<.9)return why(name,`would wait ${l.toFixed(1)} m left of the middle`),false;
    if(C.F.cross.some(k=>{const o=W.near(k,Math.max(0,s-4),s+4);return o&&o.d<3.5&&Math.abs(o.s-s)<3.9}))return why(name,'would wait on a crossing'),false;
    return true;
  };
  /** One road left for another at this junction: a turn, or the road goes on by another name. */
  const parts=q=>q.turns||q.from.road.name!==q.to.road.name;
  const add=o=>{
    o.key=tidy(o.key);
    // (It waits at the turn the words name, not at the junction before it: Sheffield Handsworth, Tannery Street for Meetinghouse Lane.)
    if(o.turnAt!==undefined&&W.moves.some(q=>q.s<o.turnAt-1&&q.s>o.stops.at(-1)-2&&parts(q))){why(o.id,'another turn between where it waits and its own');return}
    // (The road a question says the car is on is the one it is on as it is asked, not the one of the crossing or the van ahead: some change their
    // names in between. Sunderland, North Hylton Road and Washington Road.)
    for(const [i,p] of Object.values(o.challenge.place).entries()){const on=/^On (.+?)[,.]/.exec(p.state)?.[1],s=o.stops[i];if(on&&s!==undefined&&on!==the(nameOf(W.road(s))??'')){why(on,`another name (${nameOf(W.road(s))}) where it is asked`);return}}
    // (Earlier on the same lane, on a road driven twice: the app would take the direction to be there.)
    const S0=W.at(o.said);o.twice=passes(W,S0,2.3).filter(s=>s<o.said-8);
    const ask=o.stops[0],from=Math.max(1,ask-LANES_FROM);
    if(o.kind!=='pull'&&ask-from>TWO_LANES&&E.approachLanes(place,W.path,W.at(ask))>1)o.clear=[8,34,60].map(d=>{const p=W.at(ask-d);return [Math.round(p.x),Math.round(p.z),16,...pt(W.at(from)),...pt(W.at(ask))]});
    const pts=[W.at(o.said),W.at(o.end),...o.stops.map(W.at)],k=known(pts);
    out.push({...o,street:nameOf(W.road(Math.min(...o.stops))),known:k&&k.d<KNOWN_NEAR?k.k.name:null,first:Math.min(...o.stops)});
  };
  /** The road someone is on at a place, as the words name it. */
  const roadOf=p=>nameOf(roadAt(place.roads,p)?.road);
  /** Turned into a road that is another by name a few metres on (a short piece at a junction): nothing right to call it. */
  const sameOn=(m,B)=>[14,24].every(d=>{const n=nameOf(W.road(Math.min(W.length,m.s+d)));return n===B});
  const ways=(m)=>`${Math.round(m.at.x/12)},${Math.round(m.at.z/12)}|${m.from.road.name}|${m.to.road.name}|${Math.round(((m.goes%360)+360)%360/30)}`;
  /** The common shape of a scenario where the car stops, waits for someone and then goes. */
  const waitFor=({id,kind,turn,title,where,said,instruction,stop,end,who,colour,speed,path,t,frames,states,quiet,mark,more={},users='car',stages=['approach','clear'],key,sTurn})=>{
    // (Going by the waiting car with room to spare: checked where it stands.)
    if(users==='car'){const q=W.at(stop);if(path.some((p,i)=>i&&project([path[i-1],p],[0,1],q).d<2.35)){why(where,`the ${who} would brush past the car`);return}}
    const actor=`${id}-${who==='cyclist'?'cyclist':users}`;
    add({id,kind,key,said,stops:[stop],end,turnAt:sTurn,challenge:{id,...(turn?{turn}:{}),title,where,instruction,instructAt:pt(W.at(said)),starts:[[actor,...pt(W.at(said)),0]],endAt:pt(W.at(end)),
      quiet:quiet.map(([p,r])=>[Math.round(p.x),Math.round(p.z),r]),
      place:{[stages[0]]:{pause:['stop',...pt(W.at(stop))],when:[actor,...pt(t.wait)],frame:frames[0],state:states[0],...(more.first??{})},
        [stages[1]]:{pause:['stop',...pt(W.at(stop))],when:[actor,...pt(t.gone)],frame:frames[1],state:states[1]}},...(more.all??{}),...mark},
      actors:[{id:actor,name:who,colour,speed,...(users==='car'&&who!=='cyclist'?{}:{kind:who==='cyclist'?'cyclist':'pedestrian'}),path:path.map(pt)}],actor,path,goes:turn});
  };
  /** Where a scenario at a turn ends: `want` metres on, or short of the next bend or turn. Null: too near to it. */
  const ends=(m,want)=>{let e=m.s+14;while(e<m.s+want+6&&Math.abs(W.turned(e+6,8))<34)e+=2;e=Math.min(m.s+want,e-6);return e<m.s+15?null:e};
  const enough=(s,o=0)=>s+o<W.length-4;

  for(const [n,m] of W.moves.entries()){
    if(!m.turns)continue;
    const A=nameOf(m.from.road),B=nameOf(m.to.road),h=W.head(Math.max(0,m.s-16),3),tag=`${A} > ${B}`;
    const lights=C.F.stops.map(q=>W.near(q,Math.max(0,m.s-45),m.s+6)).filter(q=>q&&q.d<3.4).length>0||place.signals.some(g=>g.kind==='junction'&&dist(g.position,m.at)<32);
    if(m.ring){rounds(m,n,A,B);continue}
    if(lights||!B||centre(B)&&!A)continue;
    const dir=m.goes>0?'right':'left',arms=armsAt(C,m.at,m.from.road.level).map(a=>({...a,rel:wrap(a.out-h)})),side=(lo,hi,ok)=>arms.filter(a=>a.rel>lo&&a.rel<hi&&ok(a)).sort((a,b)=>half(b.road)-half(a.road))[0];
    const mouth=C.mouths.map(q=>({q,o:W.near(q.at,Math.max(0,m.s-30),m.s+4)})).filter(q=>q.o&&q.o.d<2.2&&Math.abs(wrap(q.q.heading-W.head(q.o.s)))<40).sort((a,b)=>b.o.s-a.o.s)[0];
    // (Lights or a crossing between where the car would wait and the road it takes: another question than the one asked.)
    if(C.F.stops.some(q=>passes(W,q,3.4).some(s=>s>m.s-32&&s<m.s+15))||C.F.cross.some(q=>passes(W,q,q.half+1).some(s=>s>m.s-24&&s<m.s+15))){why(tag,'lights or a crossing in it');continue}
    if(!centre(B)&&!sameOn(m,B)){why(tag,'the road turned into changes its name');continue}
    const starting=turns[0]===m&&m.s<75,ahead=side(-38,38,a=>a.canOut);
    if(mouth){ // ---- out of a road that gives way
      if(Math.abs(m.goes)<50||mouth.q.kind==='stop')continue;
      const stop=mouth.o.s-LINE,end=ends(m,46),fromCentre=centre(A);if((!A&&!fromCentre)||stop<3||end===null||!enough(end)||!stands(stop,tag))continue;
      if(!laneRight(stop,dir)){why(tag,'in the wrong lane');continue}
      // (Turning right out of a one-way street an examiner wants the car on its right; ours keeps to its middle.)
      if(dir==='right'&&W.road(stop).oneway){why(tag,'right out of a one-way street');continue}
      // (Its name for both: "at the end of Middleton Road, at the edge of Middleton Road".)
      if(A&&B===A){why(tag,'out on to a road of the same name');continue}
      const said=starting?2:say(stop);if(said===null){why(tag,'no room to say it');continue}
      const R=side(35,150,a=>a.canIn),L=side(-150,-35,a=>a.canIn),Ro=side(35,150,a=>a.canOut),Lo=side(-150,-35,a=>a.canOut);
      const opposite=ahead&&!ahead.road.oneway?ahead:null;
      const instruction=fromCentre&&starting?`When you're ready, drive out of the test centre and turn ${dir}, please.`:opposite&&nameOf(opposite.road)?`At the crossroads, turn ${dir}, please.`:ahead?null:`At the end of the road, turn ${dir}, please.`;
      if(!instruction){why(tag,'a road goes on ahead');continue}
      const from=fromCentre?'the test centre\'s road':A,where=fromCentre?`Leaving the test centre: ${dir} on to ${the(B)}`:opposite?`The end of ${the(A)}, ${dir} at the crossroads on to ${the(B)}`:`The end of ${the(A)}, ${dir} on to ${the(B)}`;
      const title=`${fromCentre&&starting?'Leaving the test centre: emerging':'Emerging'}, ${dir} turn`;
      const offer=(kind,inn,outn,who,colour,speed)=>{
        if(!inn||!outn)return;
        const road=nameOf(inn.road);if(!road||centre(road)||road===A)return;
        const cycle=who==='cyclist',path=drive(E,C,inn,outn,cycle?80:115,150);if(!path){why(tag,`${kind}: no way for the ${who}`);return}
        const joins=outn.road===m.to.road&&outn.dir===m.to.dir,secs=dir==='left'?AWAY.left:AWAY.right;
        const t=timed(path,speed,stop,secs,{reach:m.s-stop+(joins?22:7),...(joins?{follow:cycle?20:30}:{clear:cycle?4:6})});if(!t){why(tag,`${kind}: the ${who} does not come across`);return}
        const along=roadOf(t.wait);if(!along||along===A)return;
        waitFor({id:`${slug(B)}-${dir}`,kind,turn:dir,title,where,said,instruction,stop,end,who,colour,speed,path,t,sTurn:m.s,
          frames:kind==='emerge-right-left'?[[60,40,4],[-20,26]]:[[dir==='left'?-45:-50,40,...(dir==='left'?[]:[4])],[dir==='left'?10:-10,26]],
          states:[`At the end of ${the(from)}, at the edge of ${the(B)}.`,'Still at the give way line.'],
          quiet:[[W.at(stop),18],[t.wait,14]],mark:marking(kind==='emerge-left-cyclist'?'emerge-left':kind==='emerge-right-cyclist'?'emerge-right':kind,{who,road:the(along)}),key:`${kind}|${ways(m)}`});
      };
      const slow=speedOn(R?.road??m.to.road);
      if(dir==='left'){offer('emerge-left',R,Lo,...nextCar(),slow);offer('emerge-left-cyclist',R,Lo,'cyclist','#15803d',5.8)}
      else{offer('emerge-right',R,Lo,...nextCar(),slow);offer('emerge-right-left',L,Ro,...nextCar(),slow);offer('emerge-right-cyclist',R,Lo,'cyclist','#15803d',5.8)}
      continue;
    }
    // ---- off a road that has priority, into one that gives way to it
    if(Math.abs(m.goes)<45||!A)continue;
    const theirs=C.mouths.some(q=>q.road.id===m.to.road.id&&dist(q.at,m.at)<half(m.from.road)+16),goesOn=arms.some(a=>Math.abs(a.rel)<40);
    const endsAtCentre=centre(B);
    if(!theirs&&!endsAtCentre||!goesOn){why(tag,'the map does not say who gives way');continue}
    // (Where it starts to bend, seen from where it waits.)
    const back=dir==='right'?SHORT:4.5;let stop=Math.max(m.s-32,...W.moves.filter(q=>q.s<m.s-1&&parts(q)).map(q=>q.s+6));while(stop<m.s&&Math.abs(wrap(W.head(stop+back)-W.head(stop)))<12)stop+=.5;
    const end=endsAtCentre?m.s+14:ends(m,30);if(stop<8||end===null||!enough(end)||!stands(stop,tag)||!laneRight(stop,dir))continue;
    if(sides(stop+3,m.s-6).some(q=>q.side===dir&&q.road!==m.to.road.id)){why(tag,'another road on that side between where it waits and its own');continue}
    // Said after the roads on that side before it, or as the second.
    const same=sides(0,m.s-9).filter(q=>q.side===dir&&q.s>m.s-140&&q.road!==m.to.road.id).map(q=>q.s).sort((a,b)=>b-a);
    let instruction=`Take the next road on the ${dir}, please.`,said=say(stop,(same[0]??-9)+5);
    if(said===null&&same.length){instruction=`Take the second road on the ${dir}, please.`;said=say(stop,(same[1]??-9)+5);if(said!==null&&said>same[0]-12)said=null;if(said!==null&&sides(said,m.s-9).filter(q=>q.side===dir&&q.road!==m.to.road.id).length!==1)said=null}
    if(endsAtCentre){instruction=`Turn ${dir} into the test centre, please.`;said??=say(stop)}
    if(said===null){why(tag,'no room to say it');continue}
    const to=endsAtCentre?'the test centre':turnedInto(A,B),where=`${cap(the(A))}, ${dir} into ${the(to)}`,ID=`${slug(to==='the test centre'?'centre':B)}-${dir}`;
    if(dir==='right'){
      const inn=arms.filter(a=>Math.abs(a.rel)<40&&a.canIn).sort((a,b)=>Math.abs(a.rel)-Math.abs(b.rel))[0],outn=arms.filter(a=>Math.abs(a.rel)>140&&a.canOut)[0];
      if(inn&&outn)for(const [kind,who,colour,speed] of [['right',...nextCar(),speedOn(inn.road)],['right-cyclist','cyclist','#15803d',5.8]]){
        const road=nameOf(inn.road);if(!road)continue;
        const path=drive(E,C,inn,outn,who==='cyclist'?80:115,95);if(!path){why(tag,`${kind}: no way for the ${who}`);continue}
        const t=timed(path,speed,stop,AWAY.across,{reach:m.s-stop+8,clear:who==='cyclist'?5:8});if(!t){why(tag,`${kind}: the ${who} does not come across`);continue}
        const along=roadOf(t.wait);if(!along)continue;
        waitFor({id:ID,kind,turn:'right',title:'Right turn across oncoming traffic',where,said,instruction,stop,end,who,colour,speed,path,t,sTurn:m.s,frames:[[-10,40,-4],[40,32]],
          states:[`Waiting to turn right into ${the(to)}.`,'Still waiting to turn right.'],quiet:[[W.at(stop),14],[t.wait,22],[W.at(said),16]],mark:marking(kind,{who,road:the(along),to:the(to)}),key:`${kind}|${ways(m)}`});
      }
    }
    if(!endsAtCentre){ // ---- someone on foot across the end of the road turned into
      const c=away(C,{road:m.to.road,dir:m.to.dir,from:m.e.o.from},40),w=half(m.to.road),deep=half(m.from.road)+3.2,q=c.find(p=>dist(p,m.at)>=deep)??c.at(-1);
      const u={x:-q.dz,z:q.dx},span=[w+1.5,w*.5,0,-w*.5,-w-1.5],from=(X.carFrom+n)%2?1:-1,walk=span.map(k=>({x:q.x+u.x*k*from,z:q.z+u.z*k*from}));
      const cross=W.near(q,stop,m.s+20),kind=`${dir}-walker`;
      if(c.far>25&&cross&&w<4.5&&[walk[0],walk.at(-1)].every(p=>E.surfaceAt(place,p.x,p.z)?.kind==='pavement')&&!place.roads.some(r=>r.id!==m.to.road.id&&[walk[0],walk.at(-1)].some(p=>onRoad(r,p,.2)))){
        const wc=cumOf(walk),spot=s=>{const p=at(walk,wc,s);return {x:p.x,z:p.z}},mine=project(walk,wc,W.at(cross.s)).s;
        // (Asked as they come up to the car's side of the road, and again when they are well past it.)
        const t={wait:spot(Math.max(1.9,mine-2.4)),gone:spot(Math.min(wc.at(-1)-.4,mine+2.9))};
        if(mine+2.6<wc.at(-1)&&mine>2.6)waitFor({id:`${ID}-walker`,kind,turn:dir,title:dir==='left'?'Left turn, someone crossing the side road':'Right turn into a side road',where:`${cap(the(A))}, ${dir} into ${the(turnedInto(A,B))}`,said,instruction,stop,end,
          who:'pedestrian',users:'pedestrian',colour:PEOPLE[n%4],speed:1.3,path:walk,t,sTurn:m.s,frames:dir==='left'?[[15,40,-2],[15,30]]:[[20,40,4],[30,32]],
          states:[`Waiting to turn ${dir} into ${the(turnedInto(A,B))}.`,`Still waiting to turn ${dir}.`],more:dir==='left'?{first:{panel:'right'}}:{},quiet:[[W.at(stop),16],[q,14],...(dir==='right'?[[W.at(m.s+12),18]]:[])],mark:marking(kind,{road:the(A),to:the(turnedInto(A,B))}),key:`${kind}|${ways(m)}`});
      }
    }
  }

  function speedOn(r){const v=r.speedLimitMph??30;return v<=20?8:v>=50?12:9}
  function cap(s){return s[0].toUpperCase()+s.slice(1)}
  function onRoad(r,p,by){const q=project(r.centreline,cumOf(r.centreline),p);return q.d<half(r)-by&&q.s>1}

  // ---- roundabouts, mini and full
  function rounds(m,n,A,B){
    if(!A||!B||centre(B))return;
    const J=C.net.location.junctions.find(j=>dist(j.position,m.at)<1);if(!J)return;
    const mini=place.junctions.some(j=>j.kind==='mini-roundabout'&&dist(j.position,m.at)<1.5),tag=`${A} ${mini?'mini':'roundabout'} > ${B}`;
    let on=m.s-J.radius-22;while(on<m.s&&dist(W.at(on),J.position)>J.radius+(mini?1.2:.2))on+=.25;let off=on+3;while(off<W.length-1&&dist(W.at(off),J.position)<J.radius+1.5)off+=.5;
    const ring=mini?null:W.rings.find(r=>Math.abs(r.on-on)<14);if(!mini&&!ring){why(tag,'the way does not go on to the ring');return}
    const near=C.mouths.map(q=>W.near(q.at,on-14,on+3)).filter(q=>q&&q.d<2.2)[0];
    const stop=mini?on-2.65-.3:ring.on-2.65,end=(mini?off:ring.off)+24;if(!enough(end)||!stands(stop,tag)||stop<8)return;
    void near;
    // How far round the way out is, from the way in; and each way out before it.
    const p0=W.at(on-6),p1=W.at((mini?off:ring.off)+6),inn=hdg(p0.x-J.position.x,p0.z-J.position.z),round=v=>((v-inn)%360+360)%360,out=round(hdg(p1.x-J.position.x,p1.z-J.position.z)),past=(out<20?out+360:out)-180;
    const arms=armsAt(C,J.position).map(a=>({...a,at:round(a.out)})),exits=arms.filter(a=>a.canOut&&a.at>18&&a.at<342).sort((a,b)=>a.at-b.at),mine=exits.map(a=>Math.abs(a.at-out)).indexOf(Math.min(...exits.map(a=>Math.abs(a.at-out))))+1;
    // (The planner's count of the same exits, and the drawn roads': where they differ nobody can say which it is.)
    const all=m.e.d.options.filter(o=>o.road.id!==m.from.road.id||o.dir!==-m.from.dir),count=all.map(o=>({o,a:round(hdgOf(o,J))})).sort((a,b)=>a.a-b.a).findIndex(q=>q.o===m.e.o)+1;
    if(!mine||mine!==count||mine>4||exits[mine-1].road.id!==m.to.road.id){why(tag,`exit ${mine} by the map, ${count} by the planner`);return}
    const dir=past>=45?'right':past<=-50&&mine===1?'left':past<20&&past>-40?null:undefined;if(dir===undefined||past>150){why(tag,`exit ${Math.round(past)} degrees past ahead: neither way`);return}
    if(!sameOn({s:mini?off:ring.off},B)){why(tag,'the road turned into changes its name');return}
    if(!laneRight(stop,dir)){why(tag,'in the wrong lane');return}
    const said=say(stop);if(said===null){why(tag,'no room to say it');return}
    const first=!dir&&mine===1,kind=`${mini?'mini':'ring'}-${dir??(first?'first':'ahead')}`,ord=ORDINAL[mine];
    // Who comes: in from the right (before straight ahead, coming round), across in front of the car, and off by any road but the car's own.
    const R=arms.filter(a=>a.canIn&&a.at>150&&a.at<335).sort((a,b)=>Math.abs(a.at-270)-Math.abs(b.at-270)),outs=arms.filter(a=>a.canOut&&a.at>20&&a.at<200&&!centre(nameOf(a.road)));
    const someone=(who)=>{for(const a of R)for(const b of outs){
      if(a.road===b.road)continue;const path=drive(E,C,a,b,95,95);if(!path)continue;
      // (It must cross in front of the car, coming from its right.)
      const t=timed(path,who==='cyclist'?5.8:8,stop,AWAY.ring,{reach:Math.min(18,(mini?off:ring.off)-stop),clear:who==='cyclist'?4:6});if(!t)continue;
      const rel=wrap(hdg(t.wait.x-W.at(stop).x,t.wait.z-W.at(stop).z)-W.head(stop));if(rel>125||rel<(mini?-20:12))continue;
      // (From ahead by the road they come out of, too: out of the road on the right of a T-shaped one they wait at much the same bearing. Going ahead at a mini-roundabout, whoever comes out of the road the learner takes is ahead, however it bends.)
      return {path,t,ahead:rel<32&&Math.abs(a.at-180)<35||mini&&!dir&&a.road.id===m.to.road.id};
    }return null};
    if(!R.length||!outs.length){why(tag,'nobody can come from the right');return}
    const what=mini?'mini-roundabout':'roundabout',other=nameOf(R[0].road)??nameOf(outs[0]?.road),name=other&&other!==A?`the ${other} ${what}`:`the ${what}`;
    let any=false;for(const [who,colour] of [nextCar(),['cyclist','#15803d']]){const got=someone(who);if(!got)continue;any=true;
    waitFor({id:`${slug(B===A?A:B)}-${mini?'mini':'roundabout'}`,kind:mini?'mini':'ring',turn:dir??undefined,title:mini?`Mini-roundabout, ${dir?`turn ${dir}`:'ahead'}`:`Roundabout, ${dir?`turn ${dir}`:'ahead'} (${ord} exit)`,
      where:`${cap(the(A))} at ${name}, ${dir??'ahead'}${B===A&&!dir?'':` on to ${the(B)}`}`,said,instruction:mini?(dir?`At the mini-roundabout, turn ${dir}, please.`:'At the mini-roundabout, follow the road ahead, please.'):`At the roundabout, take the ${ord} exit, please.`,
      stop,end,who,colour,speed:who==='cyclist'?5.8:8,path:got.path,t:got.t,sTurn:m.s,frames:[[dir==='right'?-35:-60,40,dir==='right'?-4:2],[-10,28]],states:[`At the give way line of the ${what}.`,'Still at the give way line.'],
      quiet:[[J.position,Math.round(J.radius+(mini?12:5))],[W.at(stop-18),14]],mark:marking(kind,{who,ordinal:ord,towards:got.ahead?what:null}),key:`${mini?'mini':'ring'}${who==='cyclist'?'-cyclist':''}|${ways(m)}`});}
    if(!any)why(tag,'nobody can come from the right');
  }
  function hdgOf(o,J){const c=o.road.centreline,cu=cumOf(c),q=at(c,cu,o.dir>0?Math.min(16,cu.at(-1)):Math.max(0,cu.at(-1)-16));return hdg(q.x-J.position.x,q.z-J.position.z)}

  // ---- traffic lights
  for(const st of C.F.stops){
    const G=C.F.groups.find(g=>g.id===st.group);if(G.kind!=='junction')continue;
    for(const s of passes(W,st,3.3)){
      if(Math.abs(wrap(st.heading-W.head(s)))>45||s<60)continue;
      // (A second line of the same lights, further into a big junction: the car would stand at the first for good, red for the question at this one.)
      if(C.F.stops.some(q=>q!==st&&q.group===st.group&&Math.abs(wrap(q.heading-W.head(s)))<60&&passes(W,q,3.3).some(b=>b<s-4&&b>s-70)))continue;
      const m=W.moves.find(q=>q.turns&&!q.ring&&q.s>s-4&&q.s<s+42),A=nameOf(W.road(s-10));if(!A||W.moves.some(q=>q.ring&&Math.abs(q.s-s)<45))continue;
      const dir=m?(m.goes>0?'right':'left'):null,B=m?nameOf(m.to.road):null,tag=`${A} lights ${dir??'ahead'}`;if(m&&(!B||centre(B)||!sameOn(m,B)))continue;
      const other=B??W.sides.filter(q=>q.name&&q.name!==A&&q.s>s-4&&q.s<s+40).map(q=>q.name)[0]??C.place.roads.filter(r=>r.name&&r.name!==A&&r.centreline.some(p=>dist(p,G)<22)).map(r=>r.name)[0];if(!other)continue;
      const stop=s-6.5,end=m?ends(m,28):s+42,ask=stop-21;if(end===null||!enough(end)||ask<12)continue;
      if(W.moves.some(q=>q!==m&&q.turns&&q.s>ask-6&&q.s<end+3)){why(tag,'another turn too close');continue}
      if(!stands(stop,tag)||!laneRight(stop,dir)||!laneRight(ask,dir)){why(tag,'in the wrong lane');continue}
      // (Said after any lights before these.)
      const before=C.F.stops.filter(q=>q.group!==st.group&&C.F.groups.find(g=>g.id===q.group).kind==='junction').flatMap(q=>passes(W,q,3.3)).filter(q=>q<s-12&&q>s-200);
      const said=say(ask,Math.max(0,...before.map(q=>q+16)));if(said===null){why(tag,'no room to say it');continue}
      const L=[st.x,st.z].map(r1),quiet=[[Math.round(G.x),Math.round(G.z),24]],id=`${slug(other)}-lights`;
      const h=W.head(s-3)*Math.PI/180,over={x:G.x+Math.sin(h)*20,z:G.z-Math.cos(h)*20},facing=place.roads.find(r=>{const c=r.centreline,o=project(c,cumOf(c),over);if(o.d>6)return false;const q=at(c,cumOf(c),o.s),g=Math.abs(wrap(hdg(q.dx,q.dz)-h*180/Math.PI));return (g<35&&!r.oneway||g>145)&&r!==m?.to.road});
      if(dir==='right'&&facing){ // on green, for the car coming the other way
        const J={x:m.at.x,z:m.at.z},arms=armsAt(C,J,m.from.road.level).map(a=>({...a,rel:wrap(a.out-W.head(s-3))})),inn=arms.filter(a=>Math.abs(a.rel)<40&&a.canIn)[0],outn=arms.filter(a=>Math.abs(a.rel)>140&&a.canOut)[0],opposite=nameOf(inn?.road);
        let wait=m.s-30;while(wait<m.s&&Math.abs(wrap(W.head(wait+SHORT)-W.head(wait)))<12)wait+=.5;
        if(!inn||!outn||!opposite){why(tag,'nobody can come the other way');continue}
        // (Waiting in the junction it is past the line, not behind it: in a small one the turn begins too soon for that.)
        if(wait+NOSE<s+PAST){why(tag,'no room to wait past the line');continue}
        const [who,colour]=nextCar(),path=drive(E,C,inn,outn,115,90);if(!path||!stands(wait,tag))continue;
        const t=timed(path,9,wait,AWAY.across,{reach:m.s-wait+8,clear:8});if(!t||roadOf(t.wait)!==opposite)continue;
        const said2=say(Math.min(wait,ask+15),Math.max(0,...before.map(q=>q+16)));if(said2===null)continue;
        waitFor({id,kind:'lights-oncoming',turn:'right',title:'Traffic lights, right turn',where:`${cap(the(A))}, right at the lights into ${the(turnedInto(A,B))}`,said:said2,instruction:'At the traffic lights, turn right, please.',stop:wait,end,who,colour,speed:9,path,t,sTurn:m.s,
          frames:[[0,32,-4],[30,32]],states:[`Waiting in the junction to turn right into ${the(turnedInto(A,B))}. The lights are green.`,'Still waiting in the junction. The lights are green.'],quiet:[[G,24],[t.wait,20]],mark:marking('lights-oncoming',{who,opposite:the(opposite),to:the(turnedInto(A,B))}),
          more:{all:{lights:L}},key:`lights-oncoming|${ways(m)}`});
        continue;
      }
      const on=!m;if(on&&C.place.roads.every(r=>!r.name||r.name===A||!r.centreline.some(p=>dist(p,G)<26)))continue;
      // On green, for someone still on their way across in front of the car: over its own road, from the far side, so that they
      // are off the road as the car goes; and on a crossing the map has, for nobody walks to one that is not there. (Green with nobody there asks nothing: src/decision/plainGreen.ts.)
      const own=W.road(s-3),cx=C.F.cross.flatMap(q=>passes(W,q,q.half+1)).filter(q=>q>s-2&&q<s+9)[0],drawn=cx!==undefined;if(!drawn){why(tag,'no crossing at its lights');continue}
      const X0=W.at(cx),cl=own.centreline,q0=project(cl,cumOf(cl),X0),k=at(cl,cumOf(cl),q0.s),wide=half(own)+1.5;
      const N=Math.abs(k.dx*X0.dx+k.dz*X0.dz)>.94?{x:-X0.dz,z:X0.dx}:null;if(!N||q0.d>half(own)){why(tag,'its own road does not go on to the crossing');continue}
      const walk=[1,.5,0,-.5,-1].map(q=>({x:k.x+N.x*q*wide,z:k.z+N.z*q*wide})),wc=cumOf(walk),mine=project(walk,wc,X0).s;
      if(mine<2.4||wc.at(-1)-mine<2.6||place.roads.some(r=>r!==own&&[walk[0],walk.at(-1)].some(p=>onRoad(r,p,.2)))){why(tag,'nowhere to cross');continue}
      if([walk[0],walk.at(-1)].some(p=>E.surfaceAt(place,p.x,p.z)?.kind!=='pavement')){why(tag,'no pavement at one end of its crossing');continue}
      const spot=d=>{const q=at(walk,wc,d);return {x:q.x,z:q.z}},reach=Math.max(1.9,mine-.6),wait=reach/1.3,from=stop-1.1-Math.min(4,Math.max(0,wait-5))**2;
      if(from<ask+1||wait>9.4){why(tag,'too wide a road to be crossed');continue}
      const actor=`${id}-pedestrian`,where_=pt(W.at(stop)),across=pt(spot(wc.at(-1)-.4)),shot=dir==='left'?{panel:'right'}:{};
      // (Turning: to stop at the red, then to wait on green. Going ahead: only that they are still on the way over.)
      add({id,kind:`lights-${dir??'ahead'}`,key:`lights|${Math.round(G.x/12)},${Math.round(G.z/12)}|${Math.round(st.heading/30)}|${dir??'ahead'}`,said,stops:dir?[ask,stop]:[stop],end,goes:dir,turnAt:m?.s,
        challenge:{id,...(dir?{turn:dir}:{}),title:dir==='left'?'Traffic lights, turn left':dir?'Traffic lights, right turn':'Pedestrian crossing',where:dir?`${cap(the(A))}, ${dir} at the lights on to ${the(turnedInto(A,B))}`:`${cap(the(A))}, the lights at ${the(other)}`,
          instruction:dir?`At the traffic lights, turn ${dir}, please.`:'At the traffic lights, follow the road ahead, please.',instructAt:pt(W.at(said)),starts:[[actor,...pt(W.at(from)),0]],lights:L,endAt:pt(W.at(end)),quiet,
          place:dir?{approach:{pause:['moving',...pt(W.at(ask))],lights:'red',frame:[0,44,dir==='right'?4:-4],state:`Approaching the lights on ${the(A)}. They are red.`},
            green:{pause:['stop',...where_],lights:'red',when:[actor,...pt(spot(reach))],...shot,frame:dir==='left'?[0,30]:[0,36,4],state:'At the stop line. The lights have turned green.'},
            clear:{pause:['stop',...where_],when:[actor,...across],...shot,frame:dir==='left'?[20,30]:[0,36,4],state:'Still at the stop line, on green.'}}
            :{green:{pause:['stop',...where_],lights:'green',when:[actor,...pt(spot(reach))],panel:'right',frame:[0,44,4],state:'Stopped at the lights. They have just turned green.'}},
          ...marking(`lights-${dir??'ahead'}`,{road:the(A),to:B?the(turnedInto(A,B)):''})},
        actors:[{id:actor,name:'pedestrian',colour:PEOPLE[Math.round(s)%4],speed:1.3,kind:'pedestrian',path:walk.map(pt)}]});
    }
  }

  // ---- crossings away from junctions
const atLights=C.F.stops.filter(q=>C.F.groups.find(g=>g.id===q.group).kind==='junction').flatMap(q=>passes(W,q,3.3));
  const straightOn=(a,b)=>Math.abs(wrap(W.head(Math.min(b,W.length))-W.head(Math.max(0,a))))<26&&!turns.some(m=>m.s>a-4&&m.s<b+6)&&!atLights.some(s=>s>a&&s<b);
  for(const k of C.F.cross)for(const s of passes(W,k,k.half+1)){
    const road=W.road(s),A=nameOf(road),z=k.kind==='zebra',tag=`${A} ${k.kind}`;if(!A||!['zebra','signals'].includes(z?'zebra':'signals')||s<90||!enough(s,30))continue;
    if(C.F.groups.some(g=>g.kind==='junction'&&dist(g,k)<34)||C.F.rings.concat(C.F.minis).some(g=>dist(g,k)<g.r+12)){why(tag,'part of a junction');continue}
    if(road.oneway&&place.roads.some(r=>r.oneway&&r!==road&&r.name===A&&Math.min(...r.centreline.map(p=>dist(p,k)))<22)){why(tag,'a dual carriageway');continue}
    const line=z?null:C.F.stops.map(q=>W.near(q,s-14,s+2)).filter(q=>q&&q.d<3.4).sort((a,b)=>a.s-b.s)[0];if(!z&&!line){why(tag,'no stop line');continue}
    const stop=z?s-8.6:Math.min(s-7.5,line.s-6.5),ask=stop-(z?28:27),end=s+24,by=Math.max(say(ask,0,4)??-1,ask-45),said=follow(ask,by);
    if(by<4||ask-by<20||!straightOn(by-2,end)){why(tag,'a turn too close');continue}
    if(!laneRight(stop,null)||!stands(stop,tag))continue;
    const X0=W.at(s),R={x:-X0.dz,z:X0.dx},c0=project(road.centreline,cumOf(road.centreline),k),w=half(road)+1.7,side=(X.carFrom+Math.round(s/50))%2?1:-1;void c0;
    const walk=[-1,-.5,0,.5,1].map(q=>({x:k.x+R.x*q*w*side,z:k.z+R.z*q*w*side})),wc=cumOf(walk),spot=d=>{const q=at(walk,wc,d);return {x:q.x,z:q.z}},mine=project(walk,wc,X0).s,id=`${slug(A)}-${z?'zebra':'crossing'}`,actor=`${id}-pedestrian`,red=z?{}:{lights:'red'};
    const gone=Math.min(wc.at(-1)-.5,Math.max(mine+3.4,wc.at(-1)*.72));if(gone-mine<2.4){why(tag,'too narrow');continue}
    // (From the far side, at every second one: green, and they are still on the way over in front of the car. From the near side: at red.)
    const green=!z&&side<0&&mine>1.7+3.4;
    add({id,kind:z?'zebra':'crossing',key:`${z?'zebra':'crossing'}|${Math.round(k.x/15)},${Math.round(k.z/15)}|${Math.round(W.head(s)/60)}`,said,stops:green?[stop]:[ask,stop],end,
      challenge:{id,title:z?'Zebra crossing':'Pedestrian crossing',where:`${cap(the(A))}, the ${z?'zebra':'signal'} crossing`,instruction:'Follow the road ahead, please.',instructAt:pt(W.at(said)),starts:[[actor,...pt(W.at(by)),0]],...(z?{}:{lights:[r1(k.x),r1(k.z)]}),endAt:pt(W.at(end)),quiet:[[Math.round(k.x),Math.round(k.z),18]],
        place:green?{green:{pause:['stop',...pt(W.at(stop))],lights:'green',when:[actor,...pt(spot(mine-.4))],panel:'right',frame:[0,44,4],state:'Stopped at the crossing. The lights have just turned green.'}}:{approach:{pause:['moving',...pt(W.at(ask))],...red,when:[actor,...pt(spot(Math.max(.9,Math.min(1.4,mine-2))))],panel:'right',frame:[0,44,4],state:`On ${the(A)}, the crossing just ahead.`},clear:{pause:['stop',...pt(W.at(stop))],...red,when:[actor,...pt(spot(gone))],frame:[0,30],state:'Still at the crossing.'}},...marking(z?'zebra':green?'crossing-green':'crossing')},
      actors:[{id:actor,name:'pedestrian',colour:PEOPLE[Math.round(s)%4],speed:1.3,kind:'pedestrian',path:walk.map(pt)}]});
  }

  /** The map within 60 m of a place: all that decides whether a car can pull up there. */
  const around=P=>({roads:place.roads.filter(r=>r.centreline.some((p,i)=>dist(p,P)<60||i>0&&dist(p,r.centreline[i-1])>60&&project([r.centreline[i-1],p],[0,dist(p,r.centreline[i-1])],P).d<60)),furniture:place.furniture.filter(f=>f.kind==='bus-stop'&&dist(f.position,P)<60)});
  // ---- along a straight: pulling up and moving off, someone stepping out, a parked van and a car coming
  const bus=place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position??f);
  for(let s=95;s<W.length-60;s+=9){
    const road=W.road(s),A=nameOf(road);if(!A||centre(A)||road.oneway||(road.speedLimitMph??30)>40||half(road)<2.6||W.road(s-55)?.name!==A||W.road(s+38)?.name!==A)continue;
    if([-28,-14,0,14,28].some(k=>Math.abs(W.turned(s+k,8))>7)||turns.some(m=>m.s>s-64&&m.s<s+52))continue;
    const P=W.at(s),clear=(a,b,room,both)=>!W.kerb.some(k=>{const q=W.near(k,s+a,s+b);return q&&q.s>s+a+.1&&q.s<s+b-.1&&q.d<room&&(both||q.across<0)});
    const feature=d=>C.F.cross.some(q=>dist(q,P)<d+8)||C.F.stops.some(q=>dist(q,P)<d+10)||C.F.minis.concat(C.F.rings).some(q=>dist(q,P)<q.r+d+12),mouth=(a,b)=>W.sides.some(q=>q.s>s+a&&q.s<s+b),cell=`${Math.round(P.x/70)},${Math.round(P.z/70)}|${Math.round(W.head(s)/90)}`;
    const left=W.left(s),gap=half(road)-left-.9;
    // Pulling up: at the kerb, clear of side roads, bus stops and parked cars, with room for others to pass.
    if(left!==null&&gap<1.6&&!feature(18)&&!mouth(-15,15)&&!bus.some(b=>dist(b,P)<24)&&clear(-42,34,8,false)&&clear(-20,24,11,true)&&s>150){
      const in_=Math.max(0,gap-.32),said=say(s-25);
      if(said!==null){
        // (Whoever goes by from behind sets off as the car is this far on, however soon the direction is said: else a long wait at the kerb: the app has them 40 m behind the car as they set off.)
        const I=said,from=Math.max(I,s-64),passed=W.sides.some(q=>q.side==='left'&&q.s>s-30&&q.s<s+14.5),id=slug(A),sh={x:P.x+P.dz*in_,z:P.z-P.dx*in_},end=s+34;
        if(s-25-I>=2.75*fast(s)){
          const by_=(X?.carFrom??0)+riders++,past=by_%3===0?['cyclist','cyclist',RIDERS[(by_/3|0)%RIDERS.length],6.5]:by_%3===1?['car',...nextCar(),8]:['motorbike','motorcyclist',RIDERS[(by_/3|0)%RIDERS.length],8],who=past[0]==='car'?`${id}-car`:past[0];
          const wide=(past[0]==='car'?2.75:2.55)-in_,smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)},ride=[];
          for(let q=Math.max(1,from-92);q<=Math.min(W.length-2,s+120);q+=4){const v=W.at(q),o=wide*Math.min(smooth((q-(s-32))/16),smooth((s+34-q)/16));ride.push({x:v.x-v.dz*o,z:v.z+v.dx*o})}
          const rc=cumOf(ride),by=project(ride,rc,P,rc.at(-1)>200?s-from+20:0).s,spot=d=>{const q=at(ride,rc,by+d);return {x:q.x,z:q.z}},hit=W.kerb.some(k=>ride.some(q=>dist(q,k)<k.halfWidth+1.3));
          if(!hit&&by>70&&W.spans(W.at(s-25),sh,s)&&!pullUpProblems(around(P),{id:'x',title:'Pulling up',instructAt:W.at(I),stages:[{id:'approach'},{id:'stopped'}],place:{approach:{pause:{at:W.at(s-25)}},stopped:{pause:{at:sh}}}},null).length)add({id:`${id}-pull-up`,kind:'pull',key:`pull|${cell}`,said:I,stops:[s-25,s],end,moveSaid:s,shifts:[[...pt(W.at(s-25)),...pt(sh),Math.round(in_*100)/100]],
            challenge:{id:`${id}-pull-up`,turn:'left',title:'Pulling up on the left',where:`${cap(the(A))}, on the straight`,instruction:'Pull up on the left at a convenient place, please.',instructAt:pt(W.at(I)),starts:[[who,...pt(W.at(from)),0]],endAt:pt(sh),selfCancel:false,quiet:[[Math.round(sh.x),Math.round(sh.z),AT_KERB]],
              place:{approach:{pause:['moving',...pt(W.at(s-25))],frame:[-15,28],state:`On ${the(A)}.`},stopped:{pause:['stop',...pt(sh)],frame:[20,30],state:'Stopped at the kerb.'}},...marking(passed?'pull-up-past':'pull-up')},
            also:{id:`${id}-move-off`,turn:'right',title:'Moving off',where:`${cap(the(A))}, from the kerb`,instruction:'Move off when you\'re ready, please.',instructAt:pt(sh),starts:[[who,...pt(W.at(from)),0]],endAt:pt(W.at(end)),quietUntil:pt(W.at(Math.min(W.length-3,s+72))),quiet:[[Math.round(sh.x),Math.round(sh.z),AT_KERB]],
              place:{check:{pause:['stop',...pt(sh)],when:[who,...pt(spot(-21))],frame:[-155,26],state:'Stopped at the kerb, in Park.'},clear:{pause:['stop',...pt(sh)],when:[who,...pt(spot(35))],frame:[-170,26],state:'Still at the kerb.'}},...marking('move-off',{who:past[1]})},
            actors:[{id:who,name:past[1],colour:past[2],speed:past[3],...(past[0]==='car'?{}:{kind:past[0]}),path:ride.map(pt)}]});
        }
      }
    }
    // Someone stepping out, from either side: not at a side road's end, nor from between parked cars; and not near a crossing on this road, where they would cross (the owner: "So why are they headed there?").
    if(!C.F.cross.some(q=>passes(W,q,q.half+3).some(c=>Math.abs(c-s)<OFF_CROSSING))&&!feature(16)&&!mouth(-14,14)&&clear(-26,9,11,true)&&s%18<9){
      const near=Math.round(s/18)%2===0,w=half(road)+OFF_ROAD,c=project(road.centreline,cumOf(road.centreline),P),M=at(road.centreline,cumOf(road.centreline),c.s),l={x:P.dz,z:-P.dx},walk=[1,.5,0,-.5,-1].map(k=>({x:M.x+l.x*k*w*(near?1:-1),z:M.z+l.z*k*w*(near?1:-1)}));
      const wc=cumOf(walk),spot=d=>{const q=at(walk,wc,d);return {x:q.x,z:q.z}},mine=project(walk,wc,P).s,ask=s-38,stop=s-16,end=s+34,off=Math.max(4,ask-20),said=follow(ask,off),id=`${slug(A)}-pedestrian`,gone=Math.min(wc.at(-1)-.4,mine+3);
      // (From the far side they have the whole of the other lane to cross: asked when they are in it.)
      const step=near?1.9:Math.max(1.9,mine-3.4);
      if(straightOn(off-8,end+2)&&!mouth(-20,-12)&&gone-mine>2&&!turns.some(m=>m.s>off-24&&m.s<off)&&mine-step>-.2)add({id,kind:'walker',key:`walker|${cell}`,said,stops:[ask,stop],end,
        challenge:{id,title:'Pedestrian stepping out',where:`${cap(the(A))}, someone stepping out`,instruction:'Follow the road ahead, please.',instructAt:pt(W.at(said)),starts:[[id,...pt(W.at(off)),0]],endAt:pt(W.at(end)),quiet:[[Math.round(P.x),Math.round(P.z),26]],
          place:{approach:{pause:['moving',...pt(W.at(ask))],when:[id,...pt(spot(step))],frame:[0,28,2],state:`On ${the(A)}.`},held:{pause:['stop',...pt(W.at(stop))],when:[id,...pt(spot(gone))],frame:[0,26],state:'Stopped short of where the pedestrian crossed.'}},...marking(step-OFF_ROAD>=STEPPED_OFF?'walker-out':'walker')},
        actors:[{id,name:'pedestrian',colour:PEOPLE[Math.round(s)%4],speed:1.3,kind:'pedestrian',path:walk.map(pt)}]});
    }
    // (Asked with that car by the van, about 33 m off: from 51 m before it was a speck. The app keeps the car in its lane as far as it is to wait, src/decision/holdsLane.ts.)
    // A van parked on the car's side, and a car coming: it has priority, there is no room for both. (No side road as far as its clear
    // stretch goes: one coming out of it, the second question waited for that one until the car it is about was long past.)
    if(half(road)>=2.7&&half(road)<4.2&&s>170&&s%27<9&&!feature(24)&&!mouth(-34,102)&&!bus.some(b=>dist(b,P)<30)&&clear(-62,40,11,true)&&straightOn(s-95,s+45)&&[-60,-45,40].every(k=>Math.abs(W.turned(s+k,8))<9)&&W.road(s-85)?.name===A){
      const off=half(road)-left-1.12,van={x:P.x+P.dz*off,z:P.z-P.dx*off},ask=s-31,stop=s-25,end=s+38,by=Math.max(4,s-85),said=follow(ask,by),[who,colour]=nextCar(),id=`${slug(A)}-meeting`,actor=`${id}-car`,path=[];
      // (Down its own lane, the other side of the middle.)
      const lane=[];for(let q=Math.min(W.length-3,s+105);q>Math.max(3,s-120);q-=3){const l=W.left(q);if(l===null)break;const h=half(W.road(q));lane.push({v:W.at(q),o:l+Math.max(h/2,Math.min(h-1.05,2.7-l))})}
      // (Where one stretch of the road meets the next, a point can lie a metre or two aside: held to its neighbours, or the car jinks there.)
      lane.forEach(({v},i)=>{const o=lane.slice(Math.max(0,i-2),i+3).map(q=>q.o).sort((a,b)=>a-b),k=o[o.length>>1];path.push({x:v.x-v.dz*k,z:v.z+v.dx*k})});
      const pc=cumOf(path),spot=q=>{const v=W.at(q),o=project(path,pc,v),p=at(path,pc,o.s);return {x:p.x,z:p.z}};
      if(path.length>60&&turns.every(m=>m.s<s-130||m.s>s+110)&&!W.kerb.some(k=>path.some(q=>dist(q,k)<k.halfWidth+1.3)))add({id,kind:'meeting',key:`meeting|${cell}`,said,stops:[ask,stop],end,parked:[[r1(van.x),r1(van.z),r1(W.head(s)),'van',VANS[((X?.carFrom??0)+vans++)%VANS.length]]],vanAt:s,
        challenge:{id,turn:'right',title:'Meeting traffic',where:`${cap(the(A))}, a van parked on your side`,instruction:'Follow the road ahead, please.',instructAt:pt(W.at(said)),starts:[[actor,...pt(W.at(by)),0]],endAt:pt(W.at(end)),quiet:[[Math.round(P.x),Math.round(P.z),40],[Math.round(W.at(s+62).x),Math.round(W.at(s+62).z),36]],
          place:{approach:{pause:['moving',...pt(W.at(ask))],when:[actor,...pt(spot(s-3))],frame:[0,30],state:`On ${the(A)}, a van parked on your side ahead.`},held:{pause:['stop',...pt(W.at(stop))],when:[actor,...pt(spot(stop-9))],frame:[0,26],state:'Stopped behind the parked van.'}},...marking('meeting',{who})},
        actors:[{id:actor,name:who,colour,speed:8,path:path.map(pt)}]});
    }
  }
  busStops();if(E.works)roadworks();
  return out;

  // (Asked nearer than there: from 42 m before the cones the car coming was 90 m off and a speck in the picture.)
  // ---- roadworks that close the car's side, the other side free, a car coming or a motorbike moving out ahead (src/world/roadworks/README.md has the distances)
  function roadworks(){
    const {placeOnStretch,standingOn,worksPoint,goingRoundWorks}=E.works,standing={...standingOn(C.layout??null),parked:[]},LONG=38;let n=0;
    for(let s=130;s<W.length-LONG-110;s+=36){
      const road=W.road(s),A=nameOf(road);if(!A||centre(A)||road.oneway||road.lanes.count!==2||[s-88,s+LONG+34].some(q=>W.road(q)?.name!==A)||!straightOn(s-96,s+LONG+60)||W.sides.some(q=>q.s>s-60&&q.s<s+LONG+62))continue;
      const P=W.at(s),{works,written}=placeOnStretch(place,{x:P.x,z:P.z,headingDeg:W.head(s),length:LONG},standing,8);if(!works)continue;
      const first=W.near(worksPoint(works,0,1.6),s-20,s+20).s,at=(d,lat)=>{const p=worksPoint(works,d,lat);return {x:p.x,z:p.z}},ask=first-29,stop=first-23,sets=first-85,end=first+LONG+30,said=follow(ask,sets-4);
      if(said<2||C.F.cross.some(q=>{const o=W.near(q,said,end+20);return o&&o.d<8}))continue;
      const form=n++%3,free=form===2,bike=form===1,[who,colour]=bike?['motorbike','#b91c1c']:nextCar(),id=`${slug(A)}-roadworks`,actor=`${id}-${bike?'motorbike':'car'}`,path=[];
      // (The motorbike waits before the first cone, goes round and pulls back in.)
      const lat=d=>{const k=[[-17,1.5],[-10,.9],[2,-.9],[12,-1.3],[34,-1.3],[50,.6],[62,1.6],[126,1.6]],i=Math.max(1,k.findIndex(q=>q[0]>=d)),[a,p]=k[i-1],[b,q]=k[i];return p+(q-p)*(d-a)/(b-a)};
      if(bike)for(let d=-17;d<=124;d+=3)path.push(at(d,lat(d)));else for(let d=150;d>=-100;d-=5)path.push(at(d,-1.6));
      if(!free&&W.kerb.some(k=>path.some(q=>dist(q,k)<k.halfWidth+1.3)))continue;
      const clear={frame:[0,20],state:`Before the roadworks on ${the(A)}.`};
      add({id,kind:free?'works-clear':bike?'works-motorbike':'works',key:`works|${Math.round(P.x/70)},${Math.round(P.z/70)}|${Math.round(W.head(s)/90)}`,said,stops:free?[ask]:[ask,stop],end,works:[[r1(written.x),r1(written.z),r1(written.headingDeg),written.length]],
        challenge:{id,title:'Going round roadworks',where:`${cap(the(A))}, roadworks on your side`,instruction:'Follow the road ahead, please.',instructAt:pt(W.at(said)),starts:free?[]:[[actor,...pt(W.at(bike?first-52:sets)),0]],endAt:pt(W.at(end)),
          quiet:[-10,10,30,50].map(d=>{const q=at(d,0);return [Math.round(q.x),Math.round(q.z),18]}),
          place:free?{clear:{pause:['moving',...pt(W.at(ask))],...clear}}:{coming:{pause:['moving',...pt(W.at(ask))],when:[actor,...pt(bike?at(-8,.6):at(0,-1.6))],frame:[0,20],state:`On ${the(A)}, roadworks ahead.`},clear:{pause:['stop',...pt(W.at(stop))],when:[actor,...pt(bike?at(48,.4):at(-34,-1.6))],...clear}},
          stages:goingRoundWorks(free?null:bike?{ahead:who}:{coming:who})},
        actors:free?[]:[{id:actor,name:who,colour,...(bike?{kind:'motorbike',speed:6,waits:true}:{speed:8}),path:path.map(pt)}]});
    }
  }

  // ---- a bus at its stop in the car's lane, and a car coming: where tools/centres/bus_stops.mjs would have one
  function busStops(){
    const VIEW=120,BEYOND=40,BUS={long:11.5,wide:2.55},KERB=.25,CAR=1.8,ROOM=1.1;
    const on=p=>E.surfaceAt(place,p.x,p.z)?.kind==='carriageway',kerb=(s,side)=>{const q=W.at(s);let d=0;while(d<9&&on({x:q.x-q.dz*side*d,z:q.z+q.dx*side*d}))d+=.1;return d};
    for(const f of bus)for(const front of passes(W,f,7)){
      const near=W.near(f,front-8,front+8),M=front-BUS.long/2,road=W.road(M),A=nameOf(road),tag=`${A} bus stop`;if(!near||near.across>0||!A||centre(A))continue;
      // (Told, the car coming set off, asked, waited, gone by and back in its lane: along the road, from the middle of the bus, as in Cambridge (Brookmount Court) 1.)
      const ask=M-28.6,stop=M-23.6,end=M+27,sets=M-82,leaves=M+136;if(sets<20||leaves>W.length-30)continue;
      if(road.oneway||road.lanes.count!==2||(road.speedLimitMph??30)>40){why(tag,'not one lane each way');continue}
      let wide=Infinity,left=0,bend=0;for(let s=front-BUS.long-4;s<=front+4;s+=2){const l=kerb(s,-1);wide=Math.min(wide,l+kerb(s,1));left=Math.max(left,l)}
      if(wide<KERB+BUS.wide+ROOM+CAR+.3||left>3.6){why(tag,left>3.6?'a lay-by':'no room beside a bus');continue}
      const a=W.at(stop);for(let s=stop;s<=stop+VIEW;s+=5){const b=W.at(s);bend=Math.max(bend,Math.abs((b.x-a.x)*-a.dz+(b.z-a.z)*a.dx))}
      if(bend>4||!straightOn(sets,M+105)||[M-60,M+60,M+100].some(s=>W.road(s)?.name!==A)){why(tag,'not straight for long enough');continue}
      const free=(list,reach)=>!list.some(q=>{const o=W.near(q,stop-12,front+BEYOND);return o&&o.d<(q.r??0)+reach});
      if(!free(C.F.cross,8)||!free(C.F.stops,8)||!free(C.F.minis,12)||!free(C.F.rings,12)||W.sides.some(q=>q.s>stop-12&&q.s<front+62)){why(tag,'a junction, crossing or lights too near');continue}
      if(W.kerb.some(k=>{const o=W.near(k,stop-20,M+105);return o&&o.d<11&&o.s>stop-19&&o.s<M+104})){why(tag,'parked cars by it');continue}
      const said=follow(ask,Math.min(sets,M-99)),[who,colour]=nextCar(),id=`${slug(A)}-bus`,actor=`${id}-car`,vehicle=`${id}-stopped`;
      // The bus: by the kerb, then out into the lane and on. The car: down its own side, from well beyond the bus to well behind the learner's.
      const over=kerb(M,-1)-KERB-BUS.wide/2,own=[];for(let q=M;q<=Math.min(W.length-3,M+170);q+=10){const v=W.at(q),o=q-M<12?over:over*Math.max(0,1-(q-M-12)/20);own.push({x:v.x+v.dz*o,z:v.z-v.dx*o})}
      const lane=[];for(let q=Math.min(W.length-3,M+104);q>M-128;q-=3){if(q<3)break;const l=W.left(q);if(l===null)break;const h=half(W.road(q));lane.push({v:W.at(q),o:l+Math.max(h/2,Math.min(h-1.05,2.7-l))})}
      const path=lane.map(({v},i)=>{const o=lane.slice(Math.max(0,i-2),i+3).map(q=>q.o).sort((x,y)=>x-y),k=o[o.length>>1];return {x:v.x-v.dz*k,z:v.z+v.dx*k}});if(path.length<65)continue;
      const pc=cumOf(path),spot=s=>{const o=project(path,pc,W.at(s)),p=at(path,pc,o.s);return {x:p.x,z:p.z}},ring=(s,r)=>{const q=W.at(s);return [Math.round(q.x),Math.round(q.z),r]};
      add({id,kind:'bus',key:`bus|${Math.round(f.x/12)},${Math.round(f.z/12)}`,said,stops:[ask,stop],end,
        challenge:{id,passes:vehicle,title:'Passing a stopped bus',where:`${cap(the(A))}, a bus at its stop`,instruction:'Follow the road ahead, please.',instructAt:pt(W.at(said)),
          starts:[[actor,...pt(W.at(sets)),0],[vehicle,...pt(W.at(leaves)),0]],endAt:pt(W.at(end)),quietUntil:pt(W.at(leaves)),quiet:[ring(M-66,14),ring(M-34,16),ring(M,22),ring(M+30,22),ring(M+61,22),ring(M+91,22)],
          place:{coming:{pause:['moving',...pt(W.at(ask))],when:[actor,...pt(spot(M+2))],frame:[8,40,3],state:`On ${the(A)}, a bus at its stop ahead.`},clear:{pause:['stop',...pt(W.at(stop))],when:[actor,...pt(spot(M-62))],frame:[8,40,3],state:`Behind the bus on ${the(A)}.`}},...marking('bus',{who})},
        actors:[{id:actor,name:who,colour,speed:9,path:path.map(pt)},{id:vehicle,name:'bus',colour:'#c8102e',speed:7,kind:'bus',waits:true,path:own.map(pt)}]});
    }
  }
}

/** Every place the way comes within `near` of a point. */
export function passes(W,p,near){
  if(!W.close(p))return [];
  const out=[];let run=null;
  for(let i=1;i<W.path.length;i++){
    const a=W.path[i-1],b=W.path[i];if(Math.abs(a.x-p.x)>40||Math.abs(a.z-p.z)>40)continue;
    const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1e-9))),q={d:Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z),s:W.cum[i-1]+(W.cum[i]-W.cum[i-1])*t};
    if(q.d<near){if(!run||W.cum[i-1]-run.last>12){run={d:q.d,s:q.s,last:W.cum[i]};out.push(run)}else{run.last=W.cum[i];if(q.d<run.d){run.d=q.d;run.s=q.s}}}
  }
  return out.map(q=>q.s);
}

/** The side roads the way goes by, and the side each is on (not the roads it takes). */
export function sidesOf(C,W){
  const out=[];
  for(const r of C.place.roads)for(const [e,n,end] of [[r.centreline[0],r.centreline[1],0],[r.centreline.at(-1),r.centreline.at(-2),1]]){
    for(const s of passes(W,e,9)){
      const q=W.at(s),l=dist(e,n)||1,off=((n.x-e.x)*-q.dz+(n.z-e.z)*q.dx)/l,own=W.road(Math.max(0,s-8)),next=W.road(Math.min(W.length,s+8));
      if(Math.abs(off)<.42||r===own||r===next||(r.level??0)!==(own.level??0))continue;
      out.push({s,side:off>0?'right':'left',road:r.id,name:r.name??null,out:!(r.oneway&&end)});
    }
  }
  // (And the roads that go straight across: a mouth on each side.)
  for(const r of C.place.roads)for(let i=1;i<r.centreline.length-1;i++){
    const e=r.centreline[i],n=r.centreline[i+1];
    for(const s of passes(W,e,4)){
      const q=W.at(s),l=dist(e,n)||1,off=((n.x-e.x)*-q.dz+(n.z-e.z)*q.dx)/l,own=W.road(Math.max(0,s-8)),next=W.road(Math.min(W.length,s+8));
      if(Math.abs(off)<.5||r===own||r===next||(r.level??0)!==(own.level??0))continue;
      const one=off>0?'right':'left',other=off>0?'left':'right';
      out.push({s,side:one,road:r.id,name:r.name??null,out:true},{s,side:other,road:r.id,name:r.name??null,out:!r.oneway});
    }
  }
  return out.sort((a,b)=>a.s-b.s);
}
