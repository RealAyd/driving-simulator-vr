import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Road,type Vec2} from '../../src/contracts';
import {lightsAtEnd,oneStopLine} from '../../src/world/signalLines';
import {pointAtAlong,roadHalfWidth} from '../../src/world/roadGeometry';
import {RoadPaint,overlaps} from '../../src/world/roadPaint';
import {TrafficSignals} from '../../src/world/trafficSignals';
import goodmayesJson from '../../content/locations/goodmayes.json';

/** A street of 200 m west to east (drawn back: `turned`), cut in two at x 50 (`cut`), and lights with a crossing on it. */
function street(stops:Array<[x:number,dir:1|-1]>,crossing:number,kind:'junction'|'crossing'='junction',{turned=false,cut=false}={}):Location{
  const place=structuredClone(parseLocation(goodmayesJson)),like=place.roads.find(r=>!r.oneway&&r.lanes.count===2)!;
  const road=(id:string,a:number,b:number):Road=>{const line:Vec2[]=[{x:a,z:0},{x:b,z:0}],r={...structuredClone(like),id,name:'High Street',level:0,centreline:turned?line.reverse():line};delete r.ends;delete r.pavementProfile;return r};
  const roads=cut?[road('west',0,50),road('east',50,200)]:[road('all',0,200)];
  const on=(x:number)=>{const r=roads.find((q,i)=>i===roads.length-1||x<50)!,a=r.centreline[0]!.x;return {roadId:r.id,along:Math.abs(x-a)}};
  Object.assign(place,{roads,junctions:[],buildings:[],blocks:[],furniture:[],
    crossings:[{id:'c',kind:'signal',...on(crossing),width:3,giveWayOffset:1,zigzagMarks:0}],
    signals:[{id:'s',kind,position:{x:100,z:0},stops:stops.map(([x,dir])=>({...on(x),dir:turned?-dir as 1|-1:dir,line:true})),crossings:['c']}]});
  return place;
}
/** Where the lines are now: across the street, for traffic going east (1) or west (-1). */
const lines=(l:Location)=>l.signals.flatMap(g=>g.stops.filter(s=>s.line).map(s=>{const p=pointAtAlong(l.roads.find(r=>r.id===s.roadId)!,s.along);return {x:Math.round(p.x*100)/100,east:Math.sign(p.direction.x*s.dir)}}));

describe('one stop line for each way in at lights',()=>{
  it.each([{turned:false},{turned:true}])('beyond the crossing: moved back to before it (road drawn back: $turned)',opts=>{
    const l=street([[96,1]],80,'junction',opts);oneStopLine(l);
    expect(lines(l)).toEqual([{x:76.5,east:1}]);
    expect(l.crossings[0]!.line).toBe(false);
  });
  it('on to the piece of the street before, where the map cuts it there',()=>{
    const l=street([[60,1]],51.5,'junction',{cut:true});oneStopLine(l);
    expect(lines(l)).toEqual([{x:48,east:1}]);expect(l.signals[0]!.stops[0]!.roadId).toBe('west');
  });
  it('before the crossing: left there, clear of the studs',()=>{
    const l=street([[74,1]],80);oneStopLine(l);expect(lines(l)).toEqual([{x:74,east:1}]);
    const near=street([[78,1]],80);oneStopLine(near);expect(lines(near)).toEqual([{x:76.5,east:1}]);
  });
  it('none for traffic that has left the junction, and one for traffic coming to it that the map gave none',()=>{
    const l=street([[110,-1]],80);oneStopLine(l);
    // (The crossing is west of the junction: going west over it is going away.)
    expect(lines(l).sort((a,b)=>a.x-b.x)).toEqual([{x:76.5,east:1},{x:110,east:-1}]);
  });
  it('none made up at a crossing the data says is on the way out; a line the map has beyond it is still moved back',()=>{
    const l=street([[110,-1]],80);l.crossings[0]!.out=true;oneStopLine(l);
    expect(lines(l)).toEqual([{x:110,east:-1}]);
    const mapped=street([[96,1]],80);mapped.crossings[0]!.out=true;oneStopLine(mapped);
    expect(lines(mapped)).toEqual([{x:76.5,east:1}]);
  });
  it('at a crossing on its own, one each way',()=>{
    const l=street([[80,1],[80,-1]],80,'crossing');oneStopLine(l);
    expect(lines(l)).toEqual([{x:76.5,east:1},{x:83.5,east:-1}]);
  });
  it('a second line stays where a car has room between a crossing with its own lights and the next',()=>{
    const l=street([[76,1],[95,1]],80,'crossing');oneStopLine(l);expect(lines(l).filter(p=>p.east>0).map(p=>p.x)).toEqual([76,95]);
  });
  it('two the map has a few metres apart are one, and doing it again changes nothing',()=>{
    const l=street([[88,1],[96,1]],80);oneStopLine(l);const once=structuredClone(l.signals);
    expect(lines(l)).toHaveLength(1);oneStopLine(l);expect(l.signals).toEqual(once);
  });
  it('the end of the road is still known to have lights, though its stop is further back',()=>{
    const l=street([[195,1]],176);oneStopLine(l);
    expect(lines(l).filter(p=>p.east>0)).toEqual([{x:172.5,east:1}]);expect(lightsAtEnd(l,l.roads[0]!,true)).toBe(true);expect(lightsAtEnd(l,l.roads[0]!,false)).toBe(false);
    // (One the map has none of is not lights at the end of its road.)
    const added=street([[110,-1]],180,'crossing');oneStopLine(added);expect(lines(added).some(p=>p.x>170)).toBe(true);expect(lightsAtEnd(added,added.roads[0]!,true)).toBe(false);
  });
});

const node=(m:string)=>import(/* @vite-ignore */ m);
describe('lights in mid-road where the map has no crossing',()=>{
  const bare=(stops:Array<[number,1|-1]>)=>{const l=street(stops,80,'crossing');l.crossings=[];l.signals[0]!.crossings=[];oneStopLine(l);return l};
  const painted=(l:Location,kind:string)=>new RoadPaint(l).markings.filter(m=>m.kind===kind&&m.strokes.length);
  it('have the studs between the two ways\' lines, and zig-zags on the way to each',()=>{
    const l=bare([[76,1],[84,-1]]),[studs]=l.signals[0]!.studs!;
    expect(studs!.along).toBeCloseTo(80);expect(lines(l).map(q=>q.x).sort()).toEqual([76,84]);
    expect(painted(l,'crossing')).toHaveLength(1);
    const xs=painted(l,'zigzag').flatMap(m=>m.strokes.flatMap(q=>[q.a.x,q.b.x]));
    expect(xs.length).toBeGreaterThan(0);
    // (Outside the lines, 8 m of them each way.)
    expect(xs.every(x=>x<76&&x>67||x>84&&x<93)).toBe(true);
  });
  it('both ways\' lights at one point: the lines are drawn back to make room; doing it again changes nothing',()=>{
    const l=bare([[80,1],[80,-1]]);
    expect(lines(l).sort((a,b)=>a.x-b.x)).toEqual([{x:76.5,east:1},{x:83.5,east:-1}]);
    const was=JSON.stringify(l.signals);oneStopLine(l);expect(JSON.stringify(l.signals)).toBe(was);
  });
  it('at the end of the road: the line with road behind it goes back for both, and nothing is painted on another',()=>{
    const l=bare([[1,-1]]),[a,b]=lines(l).map(q=>q.x).sort((p,q)=>p-q);
    expect(b!-a!).toBeCloseTo(7);expect(overlaps(new RoadPaint(l).all())).toEqual([]);
  });
  it('none where the map has a zebra there',()=>{
    const l=street([[76,1],[84,-1]],80,'crossing');l.crossings[0]!.kind='zebra';l.signals[0]!.crossings=[];oneStopLine(l);
    expect(l.signals.every(g=>!g.studs)).toBe(true);
  });
  it('one way only: beyond its line',()=>{
    const l=bare([[80,1]]);l.signals[0]!.studs!.forEach(c=>expect(c.along).toBeGreaterThan(80));
    expect(painted(l,'crossing').length).toBeGreaterThan(0);
  });
  it('a crossing at a junction\'s lights has no zig-zags',()=>{const l=street([[70,1]],80);oneStopLine(l);expect(painted(l,'zigzag')).toHaveLength(0)});
});

describe('in the scenes',()=>{
  it.each(['upton-route-1','st-albans-route-1','forfar-route-1','glasgow-baillieston-route-1','worksop-route-1'])('%s: no way in has two lines, and nobody waits on a crossing',async id=>{
    const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
    const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${id}.json.gz`)).toString()).location);
    oneStopLine(l);
    const stops=new TrafficSignals(l).stops,wrong:string[]=[];
    expect(stops.length).toBeGreaterThan(3);
    const from=(s:{x:number;z:number;heading:number},p:Vec2)=>{const fx=Math.sin(s.heading),fz=-Math.cos(s.heading),x=p.x-s.x,z=p.z-s.z;return {on:x*fx+z*fz,off:Math.abs(x*fz-z*fx)}};
    stops.forEach((s,i)=>{
      expect(s.line).toBe(true);
      for(const o of stops.slice(i+1)){const r=from(s,o);if(Math.cos(o.heading-s.heading)>.8&&r.off<3&&Math.abs(r.on)<8)wrong.push(`${s.id} and ${o.id}`)}
      for(const c of l.crossings.filter(c=>c.kind==='signal')){
        const p=pointAtAlong(l.roads.find(r=>r.id===c.roadId)!,c.along),r=from(s,p),along=Math.abs(Math.sin(s.heading)*p.direction.x-Math.cos(s.heading)*p.direction.z);
        // (A car at the line reaches from half a metre to 5 m behind it.)
        if(along>.8&&r.off<3&&r.on+c.width/2>-5&&r.on-c.width/2<1.2)wrong.push(`${s.id} at ${c.id}`);
      }
    });
    expect(wrong).toEqual([]);
    for(const c of l.crossings)if(l.signals.some(g=>g.crossings.includes(c.id)))expect(c.line).toBe(false);
  });
});

describe('zigzags at a crossing with lights',()=>{
  /** Where the zigzags are along the street, west and east of the crossing: from and to (metres), and how many strokes. */
  const zigzags=(l:Location)=>{
    oneStopLine(l);const paint=new RoadPaint(l),all=paint.all();
    expect(overlaps(all).filter(o=>o.metres>=.1).map(o=>`${o.over.id} on ${o.under.id}`)).toEqual([]);
    const strokes=all.filter(m=>m.kind==='zigzag').flatMap(m=>m.strokes),half=roadHalfWidth(l.roads[0]!);
    // Along both kerbs and the middle, on the road.
    for(const {a,b} of strokes)for(const p of [a,b])expect(Math.min(...[-half+.35,0,half-.35].map(z=>Math.abs(p.z-z)))).toBeLessThan(.26);
    // No line down the middle between them.
    const xs=strokes.flatMap(({a,b})=>[a.x,b.x]),lane=all.filter(m=>m.kind==='lane').flatMap(m=>m.strokes).map(({a,b})=>(a.x+b.x)/2);
    expect(lane.filter(x=>xs.length>0&&x>Math.min(...xs)&&x<Math.max(...xs))).toEqual([]);
    return [xs.filter(x=>x<80),xs.filter(x=>x>80)].map(side=>side.length?[Math.round(Math.min(...side)*10)/10,Math.round(Math.max(...side)*10)/10,side.length/2]:[]);
  };
  it.each([{turned:false},{turned:true}])('of its own: eight marks on each side, from its lines on, three abreast (road drawn back: $turned)',opts=>{
    // (Its lines are at 76.5 and 83.5.)
    expect(zigzags(street([[77,1],[83,-1]],80,'crossing',opts))).toEqual([[60.2,76.2,24],[83.8,99.8,24]]);
  });
  it.each([{turned:false},{turned:true}])('on over the place where the map cuts the street (drawn back: $turned)',opts=>{
    const l=street([[53,1],[59,-1]],56,'crossing',{...opts,cut:true});oneStopLine(l);
    const xs=new RoadPaint(l).all().filter(m=>m.kind==='zigzag').flatMap(m=>m.strokes).flatMap(({a,b})=>[a.x,b.x]);
    expect(xs.length/2).toBe(48);expect(Math.min(...xs)).toBeCloseTo(36.2,1);expect(Math.max(...xs)).toBeCloseTo(75.8,1);
  });
  it('none at the lights of a junction',()=>{
    expect(zigzags(street([[96,1]],80,'junction'))).toEqual([[],[]]);
  });
});
