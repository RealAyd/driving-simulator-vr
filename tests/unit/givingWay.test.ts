import {beforeAll,describe,expect,it} from 'vitest';
import type {Location} from '../../src/contracts';
import {EventLog} from '../../src/app/eventLog';
import {giveWayLines,type GiveWayLine,type Vehicle} from '../../src/assessment/giveWayLines';
import {MockTestAssessor} from '../../src/assessment/mockTest';
import {layoutSignage} from '../../src/world/signage';
import {planSignalPoles} from '../../src/world/signalLights';
import {onCrossing} from '../../src/world/zebraBeacons';
import {layoutTownscape} from '../../src/world/townscape';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {roadHalfWidth,surfaceAt} from '../../src/world/roadGeometry';
import {loadCentre} from './trafficDrive';

/**
 * The lines a learner meets in a mock test or a lesson, at real places: marked where they are painted, and only for someone who
 * goes first. (All of public/centres: tools/centres/marked_lines.mjs and free_lines.mjs.)
 */

/** The car's middle to its front (metres). */
const FRONT=2.05;
const heading=(d:{x:number;z:number})=>Math.atan2(d.x,-d.z);
/** What is marked, coming up to a line: stopped with the front `past` it (metres; less than nothing: before it), or driven over (null). */
function marked(place:Location,line:GiveWayLine,past:number|null,traffic:Vehicle[],indicator:'off'|'left'|'right'='left'):string[]{
  let time=0;const events=new EventLog(()=>time),car={x:0,z:0,speed:0};
  const marks=new MockTestAssessor({location:place,events,now:()=>time,traffic:()=>traffic,parked:[],
    learner:()=>({pose:{position:{x:car.x,y:0,z:car.z},heading:heading(line.dir)},speed:car.speed,indicator,surface:'carriageway'})});
  marks.reset();
  const until=past===null?-4:-past,step=(back:number,speed:number)=>{Object.assign(car,{x:line.at.x-line.dir.x*(back+FRONT),z:line.at.z-line.dir.z*(back+FRONT),speed});time+=.03;marks.fixedUpdate(.03)};
  for(let back=12;back>until;back-=.1)step(back,past===null?5:Math.max(.6,Math.min(5,Math.sqrt(4*(back-until)))));
  if(past!==null)for(let t=0;t<2;t+=.03)step(until,0);
  return marks.current.filter(f=>/^junctions-(give-way|observation)$|^traffic-signs$/.test(f.ruleId)).map(f=>f.ruleId);
}
const find=(place:Location,id:string)=>giveWayLines(place).find(l=>l.id===id||l.id.startsWith(`${id}-`))!;
/** Someone `ahead` of the line and `right` of the car's way (metres), going to the car's left (or right). */
const beside=(l:GiveWayLine,ahead:number,right:number,to:'left'|'right',speed=9):Vehicle=>{
  const r={x:-l.dir.z,z:l.dir.x},s=to==='left'?-1:1;
  return {x:l.at.x+l.dir.x*ahead+r.x*right,z:l.at.z+l.dir.z*ahead+r.z*right,heading:heading({x:r.x*s,z:r.z*s}),speed};
};

describe('giving way at a side road (Maidstone, Holtye Crescent)',()=>{
  let place:Location,line:GiveWayLine;
  beforeAll(async()=>{place=await loadCentre('maidstone');line=find(place,'mouth-holtye-crescent-4693483-start')},60_000);
  it('someone coming from the right: marked over the line, not stopped before it or on it',()=>{
    const them=[beside(line,2,13,'left')];
    expect(marked(place,line,-.5,them)).toEqual([]);
    expect(marked(place,line,.1,them)).toEqual([]);
    expect(marked(place,line,1,them)).toEqual(['junctions-give-way']);
    expect(marked(place,line,null,them)).toEqual(['junctions-give-way']);
  });
  it('nobody coming, or nobody the car is in the way of: nothing marked',()=>{
    expect(marked(place,line,null,[])).toEqual([]);
    // Far enough off; standing; going away; its front past the lane already; the car behind.
    for(const them of [beside(line,2,40,'left'),beside(line,2,13,'left',0),beside(line,2,13,'right'),beside(line,2,1,'left',4),{...beside(line,-9,0,'left'),heading:heading(line.dir)}])
      expect(marked(place,line,null,[them])).toEqual([]);
  });
  it('from the left: in the way turning right, not turning left',()=>{
    const them=[beside(line,4,-13,'right')];
    expect(marked(place,line,null,them,'left')).toEqual([]);
    expect(marked(place,line,null,them,'right')).toEqual(['junctions-give-way']);
  });
});

describe('at the line painted',()=>{
  it('a mini-roundabout: over its line, not once in the middle of it; the car behind and one from the left count for nothing (Carmarthen)',async()=>{
    const place=await loadCentre('carmarthen'),line=find(place,'mini-33076931-church-street-108311960'),c=line.centre!,r={x:-line.dir.z,z:line.dir.x};
    const from=(x:number,z:number):Vehicle=>({x:c.x+x,z:c.z+z,heading:heading({x:-x,z:-z}),speed:5}),out=line.radius!+6;
    expect(marked(place,line,-.5,[from(r.x*out,r.z*out)])).toEqual([]);
    expect(marked(place,line,1,[from(r.x*out,r.z*out)])).toEqual(['junctions-observation']);
    expect(marked(place,line,null,[from(-r.x*out,-r.z*out)])).toEqual([]);
    expect(marked(place,line,null,[from(-line.dir.x*out,-line.dir.z*out)])).toEqual([]);
  },60_000);
  it('a roundabout: stopped before its line, nothing is marked, though the car is within the ring as the map has it (Campbeltown)',async()=>{
    const place=await loadCentre('campbeltown'),line=find(place,'mouth-hall-street-26606273-end'),c=line.centre!,round=line.radius!-2,a=Math.atan2(line.at.z-c.z,line.at.x-c.x)-9/round;
    const them:Vehicle={x:c.x+Math.cos(a)*round,z:c.z+Math.sin(a)*round,heading:heading({x:-Math.sin(a),z:Math.cos(a)}),speed:6};
    expect(marked(place,line,-.5,[them])).toEqual([]);expect(marked(place,line,1,[them])).toEqual(['junctions-observation']);
  },60_000);
  it('a STOP line that slants: stopped on it is stopped at it (Peebles, March Street)',async()=>{
    const place=await loadCentre('peebles'),line=find(place,'mouth-march-street-481244936-start');
    expect(line.stop).toBe(true);
    expect(marked(place,line,.1,[])).toEqual([]);expect(marked(place,line,1,[])).toEqual(['traffic-signs']);
  },60_000);
});

describe('the light and the sign stand by their line',()=>{
  it('a side road coming in at the line: the light is just past it, not 8 m back (Macclesfield)',async()=>{
    const place=await loadCentre('macclesfield'),{stops}=new TrafficSignals(place),stop=stops.find(s=>s.id==='signals-3-5')!;
    const at=planSignalPoles(stops,(x,z)=>surfaceAt(place,x,z)?.kind==='carriageway',onCrossing(place)).primaries.find(p=>p.stop===stop)!;
    const on=(at.x-stop.x)*Math.sin(stop.heading)-(at.z-stop.z)*Math.cos(stop.heading);
    expect(at.pole).toBe(true);expect(on).toBeGreaterThan(-3.1);expect(on).toBeLessThan(6.1);
  },60_000);
  it('no room on the left of the line: the sign is on its right (Goodmayes, Ashgrove Road)',async()=>{
    const place=await loadCentre('goodmayes-london'),line=find(place,'mouth-ashgrove-road-17704762-start');
    const sign=layoutSignage(place,layoutTownscape(place)).panels.find(p=>p.id===`${line.id}-sign`)!;
    expect(sign).toBeDefined();expect(Math.hypot(sign.x-line.at.x,sign.z-line.at.z)).toBeLessThan(roadHalfWidth(line.road)*2+13);
  },60_000);
});
