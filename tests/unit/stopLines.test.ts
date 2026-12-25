import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Road,type Vec2} from '../../src/contracts';
import {giveWayWhereWaited} from '../../src/decision/giveWay';
import {decisionPath,routeBlocks} from '../../src/decision/plan';
import {placeRoutePoints} from '../../src/decision/routePoints';
import {ALL_ROUTES,AUTHORED_ROUTES} from '../../src/decision/routes';
import type {DecisionRoute,RouteActor,StagePlace} from '../../src/decision/route';
import {STOP_BEHIND,behind,linesOn,openingAfter,shortOf,standFor,Way,withStops} from '../../src/decision/stopLines';
import {roadHalfWidth} from '../../src/world/roadGeometry';
import {junctionMouths} from '../../src/world/junctionControls';
import {centralReservations} from '../../src/world/dualCarriageway';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {oneStopLine} from '../../src/world/signalLines';
import {giveLanes} from '../../src/world/roadLanes';
import roadLanes from '../../content/roadLanes.json';
import {settleSpawn} from '../../src/world/settleSpawn';
import goodmayesJson from '../../content/locations/goodmayes.json';

/**
 * The learner's car stands at its line (src/decision/stopLines.ts). Every route: `STOPS=all [PART=1/4] npx vitest run
 * tests/unit/stopLines.test.ts` (about 3 minutes a quarter); without it, the routes with exceptions and one in thirty.
 */

/** A main road west to east and a side road south from its middle, each drawn one way or the other. */
function streets(mainBack:boolean,sideBack:boolean,more:(l:Location,main:Road,side:Road)=>void=()=>{}):Location{
  const place=structuredClone(parseLocation(goodmayesJson)),like=place.roads.find(r=>!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,line:Vec2[],back:boolean):Road=>{
    const r={...structuredClone(like),id,name:id,level:0,centreline:back?line.reverse():line};
    delete r.ends;delete r.pavementProfile;
    return r;
  };
  const main=road('main',[{x:-100,z:0},{x:0,z:0},{x:100,z:0}],mainBack),side=road('side',[{x:0,z:0},{x:0,z:40},{x:0,z:90}],sideBack);
  Object.assign(place,{roads:[main,side],junctions:[],signals:[],crossings:[],buildings:[],blocks:[],furniture:[]});
  more(place,main,side);
  return place;
}
const LANE=1.8;
/** Out of the side road, left along the main road. */
const OUT:Vec2[]=[{x:-LANE,z:80},{x:-LANE,z:40},{x:-LANE,z:9},{x:-3,z:5},{x:-6,z:LANE+.4},{x:-10,z:LANE},{x:-90,z:LANE}];
/** Along the main road going east, and right into the side road. */
const IN:Vec2[]=[{x:-90,z:-LANE},{x:-40,z:-LANE},{x:-5,z:-LANE},{x:-2,z:-1.2},{x:.4,z:.8},{x:1.5,z:3.2},{x:LANE,z:6},{x:LANE,z:80}];
const AHEAD:Vec2[]=[{x:-90,z:-LANE},{x:90,z:-LANE}],WEST:Vec2[]=[{x:90,z:LANE},{x:-90,z:LANE}];

type Stop={at:Vec2;state?:string;when?:StagePlace['when']};
function route(stops:Record<string,Stop>,more:{turn?:'left'|'right';lights?:Vec2;actors?:RouteActor[]}={},path:Vec2[]=OUT):DecisionRoute{
  const {actors=[],...rest}=more,frame={yaw:0,pitch:20};
  return {id:'t',title:'',scene:'',briefing:'',start:{...path[0]!,headingDeg:0},through:[],actors,challenges:[{
    id:'c',title:'',where:'',instruction:'',instructAt:path[0]!,endAt:path.at(-1)!,quiet:[],...rest,
    starts:actors.map(a=>({actor:a.id,at:path[0]!,delay:0})),stages:Object.keys(stops).map(id=>({id})),
    place:Object.fromEntries(Object.entries(stops).map(([id,s])=>[id,{pause:{kind:'stop',at:s.at},state:s.state??'',frame,...s.when?{when:s.when}:{}}]))
  }]} as unknown as DecisionRoute;
}
/** Where the car's front is once put at its line: metres from the start of the way, by stage. */
const stood=(place:Location,r:DecisionRoute,path:Vec2[])=>{
  const app=withStops(place,r,path),at=placeRoutePoints(app,path);
  return Object.fromEntries(Object.entries(app.challenges[0]!.place).map(([id,p])=>[id,at.get(p.pause.at)!]));
};
const ways=[[false,false],[true,false],[false,true],[true,true]] as const;

describe('the car stands at its line',()=>{
  it.each(ways)('a give way line, written short of it or past it (main road drawn back: %s, side road: %s)',(a,b)=>{
    const place=streets(a,b),way=new Way(OUT),[line]=linesOn(place,way);
    expect(line!.line.kind).toBe('give-way');
    for(const z of [16,11,8,5]){
      const s=stood(place,route({line:{at:{x:-LANE,z}}}),OUT)['line']!;
      expect(behind(way,s,line!.line),`written at ${z}`).toBeCloseTo(STOP_BEHIND,1);
    }
  });
  it('the next line on its way, however far back it was written, where it is said to be at one',()=>{
    const place=streets(false,false),way=new Way(OUT),[line]=linesOn(place,way),at={x:-LANE,z:30};
    expect(behind(way,stood(place,route({line:{at,state:'At the give way line of the roundabout.'}}),OUT)['line']!,line!.line)).toBeCloseTo(STOP_BEHIND,1);
    expect(way.at(stood(place,route({held:{at,state:'Waiting behind the van.'}}),OUT)['held']!).z).toBeCloseTo(30,1);
  });
  it('but not one a loop of the way comes to later, near as it is across the ground (Bradford Thornbury 1)',()=>{
    // (Out along the main road, round and back up the side road: its line is 30 m from the stop, and 300 on.)
    const loop:Vec2[]=[{x:-32,z:LANE},{x:-90,z:LANE},{x:-95,z:130},{x:-LANE,z:130},{x:-LANE,z:40},{x:-LANE,z:9},{x:-6,z:LANE},{x:-90,z:LANE}];
    const place=streets(false,false),way=new Way(loop),at={x:-60,z:LANE};
    expect(linesOn(place,way)[0]!.s).toBeGreaterThan(200);
    expect(way.at(stood(place,route({line:{at,state:'At the give way line.'}},{},loop),loop)['line']!).x).toBeCloseTo(-60,1);
  });
  it.each(ways)('a STOP line (%s, %s)',(a,b)=>{
    const place=streets(a,b,(_,__,side)=>{side.ends={[b?'end':'start']:'stop'} as Road['ends'] & {}}),way=new Way(OUT),[line]=linesOn(place,way);
    expect(line!.line.kind).toBe('stop');
    expect(behind(way,stood(place,route({line:{at:{x:-LANE,z:12}}}),OUT)['line']!,line!.line)).toBeCloseTo(STOP_BEHIND,1);
  });
  it.each([['zebra',AHEAD,false],['zebra',WEST,true],['signal',AHEAD,true],['signal',WEST,false]] as const)('a %s crossing, coming from either side',(kind,path,back)=>{
    const place=streets(back,false,l=>{l.crossings.push({id:'x',roadId:'main',kind,along:back?140:60,width:4,giveWayOffset:1,zigzagMarks:4})});
    const way=new Way(path),line=linesOn(place,way).find(l=>l.line.id.startsWith('x'))!;
    // The front of the car half a metre behind the paint: the crossing's middle at x -40, half its width and the offset.
    const s=stood(place,route({clear:{at:way.at(line.s-7)}},{},[...path]),[...path])['clear']!,front=way.at(s+2.05).x;
    expect(Math.abs(front+40)).toBeCloseTo(3+(kind==='zebra'?.1:.15)+STOP_BEHIND,1);
  });
  it('lights, and of two lines together the first',()=>{
    const place=streets(false,false,l=>{
      l.crossings.push({id:'x',roadId:'main',kind:'signal',along:63,width:3,giveWayOffset:1,zigzagMarks:0});
      l.signals.push({id:'s',kind:'crossing',position:{x:-38,z:0},stops:[{roadId:'main',along:58,dir:1,line:true}],crossings:['x']});
    });
    const way=new Way(AHEAD),lines=linesOn(place,way);
    expect(lines.map(l=>l.line.kind)).toEqual(['lights','crossing']);
    for(const x of [-49,-45,-42])expect(behind(way,stood(place,route({clear:{at:{x,z:-LANE}}},{lights:{x:-42,z:-LANE}},AHEAD),AHEAD)['clear']!,lines[0]!.line),`written at ${x}`).toBeCloseTo(STOP_BEHIND,1);
  });
  it.each([false,true])('a mini-roundabout, its road starting there or ending there (%s)',back=>{
    const place=streets(false,back,(l,main)=>{
      main.centreline=[{x:-100,z:0},{x:-5,z:0}];
      l.junctions.push({id:'mini',kind:'mini-roundabout',position:{x:0,z:0},radius:6,discDiameter:3,entries:['side','main']});
    });
    const way=new Way(OUT),line=linesOn(place,way).find(l=>l.line.kind==='mini')!;
    expect(line.line.at.z).toBeCloseTo(6.65,1);
    expect(behind(way,stood(place,route({line:{at:{x:-LANE,z:15}}}),OUT)['line']!,line.line)).toBeCloseTo(STOP_BEHIND,1);
  });
});

describe('a right turn is waited for level with the side road',()=>{
  it.each(ways)('the front level with its middle or a little before it, straight and on its own side (%s, %s)',(a,b)=>{
    const place=streets(a,b),way=new Way(IN),at={x:-20,z:-LANE};
    const s=stood(place,route({approach:{at,state:'Waiting to turn right.'}},{turn:'right'},IN),IN)['approach']!,opening=openingAfter(place,way,s)!;
    expect(opening.at.x).toBeCloseTo(0,1);
    expect(shortOf(way,s,opening)).toBeGreaterThanOrEqual(0);
    expect(shortOf(way,s,opening)).toBeLessThan(3);
    for(const p of way.front(s))expect(p.z).toBeLessThanOrEqual(0);
  });
  it('on one side of a dual carriageway, in its right-hand lane',()=>{
    const place=streets(false,false,(_,main)=>{main.oneway=true}),lane=IN.map(p=>p.z<0?{...p,z:p.z+LANE*2}:p.z<4?{x:p.x+2,z:p.z+4}:p),way=new Way(lane);
    const s=stood(place,route({approach:{at:{x:-20,z:LANE},state:'Waiting to turn right.'}},{turn:'right'},lane),lane)['approach']!;
    expect(shortOf(way,s,openingAfter(place,way,s)!)).toBeLessThan(3);
  });
  it('not at the end of a road, nor where the car only stops for lights, nor moving off from the kerb',()=>{
    const place=streets(false,false),way=new Way(IN),at={x:-20,z:-LANE},written=20;
    const on=(r:DecisionRoute)=>standFor(place,way,[],r.challenges[0]!,'line',70).s-70+written;
    expect(on(route({line:{at,state:'At the end of the road, at the edge of the next.'}},{turn:'right'},IN))).toBe(written);
    expect(on(route({line:{at,state:'Stopped.'}},{turn:'right',lights:at},IN))).toBe(written);
    const off=route({line:{at,state:'Still there.'}},{turn:'right'},IN);
    expect(on({...off,challenges:[{...off.challenges[0]!,id:'main-move-off'}]})).toBe(written);
  });
});

describe('what stays as it is written',()=>{
  const place=streets(false,false),far={x:-LANE,z:60};
  it('a stop well away from any line',()=>{expect(stood(place,route({held:{at:far}}),OUT)['held']).toBeCloseTo(20,1)});
  it('a question asked further back on purpose, before the one at the line; and they keep their order',()=>{
    const s=stood(place,route({footway:{at:{x:-LANE,z:16}},line:{at:{x:-LANE,z:8}},clear:{at:{x:-LANE,z:8}}}),OUT);
    expect(s['footway']).toBeCloseTo(64,1);
    expect(s['line']).toBeGreaterThan(s['footway']!);expect(s['clear']).toBeCloseTo(s['line']!,2);
  });
  it('room for whoever goes by in front of the car',()=>{
    const walker={id:'p',name:'',colour:'',speed:1.3,kind:'pedestrian',path:[{x:-8,z:8},{x:8,z:8}]} as RouteActor;
    const s=stood(place,route({line:{at:{x:-LANE,z:14}}},{actors:[walker]}),OUT)['line']!;
    expect(new Way(OUT).at(s+2.05).z).toBeGreaterThanOrEqual(8.7);
  });
  it('one waited for sets off before the car is at its line, though it was written to set off past there',()=>{
    const car={id:'a',name:'',colour:'',speed:9,path:[{x:60,z:LANE},{x:-60,z:LANE}]} as RouteActor,r=route({line:{at:{x:-LANE,z:5},when:{actor:'a',at:{x:10,z:LANE}}}},{actors:[car]});
    r.challenges[0]!.starts=[{actor:'a',at:{x:-LANE,z:6},delay:0}];
    const app=withStops(place,r,OUT),at=placeRoutePoints(app,OUT),c=app.challenges[0]!;
    expect(at.get(c.starts[0]!.at)!).toBeLessThan(at.get(c.place['line']!.pause.at)!-.5);
  });
  it('and put there once, it is put there again',()=>{
    for(const [r,path] of [[route({line:{at:{x:-LANE,z:14}}}),OUT],[route({approach:{at:{x:-20,z:-LANE}}},{turn:'right'},IN),IN]] as const){
      const once=withStops(place,r,path);expect(stood(place,once,path)).toEqual(stood(place,r,path));
    }
  });
});

describe('who the car sets going as it comes to its line',()=>{
  const place=streets(false,false),car={id:'c1',name:'',colour:'',speed:9,path:[{x:60,z:-LANE},{x:-60,z:-LANE}]} as RouteActor;
  const app=(at:Vec2)=>{const r=route({line:{at:{x:-LANE,z:5},when:{actor:'c1',at:{x:20,z:-LANE}}}},{actors:[car]});return withStops(place,{...r,challenges:[{...r.challenges[0]!,starts:[{actor:'c1',at,delay:0}]}]},OUT)};
  it('is set going though the car now stands short of the point written (Sheffield 1, out of the test centre)',()=>{
    const {starts,place:p}=app({x:-LANE,z:5}).challenges[0]!;
    expect(p['line']!.pause.at.z).toBeGreaterThan(5.4);
    expect(starts[0]!.at.z).toBeGreaterThan(p['line']!.pause.at.z+1.2);
  });
  it('and where it was written well before the line, as it is',()=>{expect(app({x:-LANE,z:40}).challenges[0]!.starts[0]!.at.z).toBe(40)});
});

describe('someone stepping off the kerb is at it as the question comes',()=>{
  const place=streets(false,false),half=roadHalfWidth(place.roads[0]!),walker=(from:number):RouteActor=>({id:'p',name:'',colour:'',speed:1.3,kind:'pedestrian',path:[{x:30,z:-half-from},{x:30,z:-half},{x:30,z:half+3}]});
  const asked=(from:number,at:number,safe:'wait'|'go'='wait')=>{
    const r=route({approach:{at:{x:-20,z:-LANE},when:{actor:'p',at:{x:30,z:-half+at}}}},{actors:[walker(from)]},AHEAD);
    r.challenges[0]!.place['approach']!.pause.kind='moving';(r.challenges[0]!.stages as unknown as Array<{safe:string}>)[0]!.safe=safe;
    const app=withStops(place,r,AHEAD);
    return {out:app.challenges[0]!.place['approach']!.when!.at.z+half,from:-half-app.actors[0]!.path[0]!.z,app};
  };
  it('written further back, in a garden: brought to the kerb, and sets off from there',()=>{
    const {out,from,app}=asked(5,-4);
    expect(out).toBeGreaterThan(1.1);expect(out).toBeLessThan(1.5);expect(from).toBeGreaterThan(.3);expect(from).toBeLessThan(.8);
    expect(withStops(place,app,AHEAD)).toEqual(app);
  });
  it('already out in the road, or gone across: as it is written',()=>{
    expect(asked(5,2).out).toBeCloseTo(2,5);expect(asked(5,2).from).toBeCloseTo(5,5);
    expect(asked(5,-4,'go').out).toBeCloseTo(-4,5);
  });
});

/** Stops that stand further than a metre from their line, and why. Each is where one of the scenario's road users goes by in
 * front of the car on this side of the line, or is asked before a footway that is crossed first. */
const EXCEPTIONS:Record<string,string>={
  'brentwood-1/leave-test-centre/footway':'asked before the footway',
  'sheffield-middlewood-road-1/leave-test-centre/footway':'asked before the footway',
  'pembroke-dock-1/dimond-right':'the car it waits for turns across just past the line',
  'clacton-on-sea-1/carnarvon-crossing':'the pedestrian walks before the line',
  'chelmsford-2/primrose-emerge':'the pedestrian crosses before the line',
  'chichester-2/oving-lights':'the pedestrian walks close by the line',
  'wrexham-1/croesnewydd-crossing':'the pedestrian walks before the line',
  'atherton-manchester-2/mealhouse-crossing':'the pedestrian walks close by the line'
};
const node=(m:string)=>import(/* @vite-ignore */ m);
const env=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env??{};
const [part,of]=(env['PART']??'1/1').split('/').map(Number) as [number,number];
const named=new Set(Object.keys(EXCEPTIONS).map(k=>k.split('/')[0]!));
const ROUTES=env['STOPS']==='all'?AUTHORED_ROUTES.filter((_,i)=>i%of===part-1):AUTHORED_ROUTES.filter((r,i)=>named.has(r.id)||i%30===7);

describe('on the routes',()=>{
  it.each(ROUTES.map(r=>r.id))('%s: every question at a line stands within a metre of it, and none past it',async id=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs'),written=AUTHORED_ROUTES.find(r=>r.id===id)!;
    const place=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${written.scene}.json.gz`)).toString()).location);
    giveLanes(place,roadLanes);place.blocks.push(...routeBlocks(written));prepareRoundabouts(place);giveWayWhereWaited(place,ALL_ROUTES.filter(r=>r.scene===written.scene));centralReservations(place);oneStopLine(place);settleSpawn(place);
    const path=decisionPath(place,written)!,way=new Way(path),lines=linesOn(place,way),was=placeRoutePoints(written,path),app=withStops(place,written,path),now=placeRoutePoints(app,path),wrong:string[]=[];
    expect(junctionMouths(place).length).toBeGreaterThan(0);
    written.challenges.forEach((c,n)=>{
      let last=-Infinity;
      for(const st of c.stages){
        const pause=app.challenges[n]!.place[st.id]!.pause,s=now.get(pause.at)!,key=`${id}/${c.id}`;
        if(s<last-.1)wrong.push(`${key}/${st.id}: before the question before it`);
        last=s;
        const {line}=pause.kind==='stop'?standFor(place,way,lines,c,st.id,was.get(c.place[st.id]!.pause.at)!):{line:undefined};
        // (Never at a line of another place the way comes to later: 776 m on, the car stood at red lights for good. Hinckley 1, Brookside.)
        const from=was.get(c.place[st.id]!.pause.at)!;
        if(Math.abs(s-from)>40)wrong.push(`${key}/${st.id}: ${(s-from).toFixed(0)} m on from where it is written`);
        if(!line)continue;
        const by=behind(way,s,line.line),excused=EXCEPTIONS[key]??EXCEPTIONS[`${key}/${st.id}`];
        if(by<0||by>1&&!excused)wrong.push(`${key}/${st.id}: ${by.toFixed(2)} m behind ${line.line.id}`);
        if(excused&&by<=1&&!EXCEPTIONS[key])wrong.push(`${key}/${st.id}: at its line now, no exception`);
      }
    });
    expect(wrong).toEqual([]);
  },60_000);
});
