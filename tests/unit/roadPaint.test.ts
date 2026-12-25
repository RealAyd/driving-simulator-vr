import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {junctionMouths,schoolFrontages} from '../../src/world/junctionControls';
import {RoadPaint,onStroke,overlaps,type PaintKind} from '../../src/world/roadPaint';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {oneStopLine} from '../../src/world/signalLines';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(scene:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
  prepareRoundabouts(l);centralReservations(l);oneStopLine(l);return l;
}
const kinds=(p:RoadPaint,kind:PaintKind)=>p.markings.filter(m=>m.kind===kind&&(m.strokes.length||m.words));
const lines=(l:Location,road:string)=>junctionMouths(l).filter(m=>m.road.id===road&&m.edge?.length!==0).map(m=>m.id);

describe('no paint on paint (every scene: tools/centres/paint.mjs)',()=>{
  // Zigzags through a give way triangle; a school's over a crossing's; over the zebra itself; an island over a zebra.
  for(const scene of ['cardiff-llanishen-route-2','cardiff-llanishen-route-4','slough-london-route-1','hastings-ore-route-1','rhyl-route-1','lee-on-the-solent-route-1','wood-green-london-route-2','crewe-route-1'])
    it(scene,async()=>{
      const l=await place(scene),paint=new RoadPaint(l),all=paint.all();
      // (The stop lines at lights are where the lights are: one on another is for signalLines.ts.)
      expect(overlaps(all).filter(o=>o.metres>=.1&&!(o.over.kind==='lights'&&o.under.kind==='lights')).map(o=>`${o.over.id} on ${o.under.id}`)).toEqual([]);
      // And the paint is there: each zebra has zigzags, most give way lines a triangle.
      const zebras=l.crossings.filter(c=>c.kind==='zebra'&&c.zigzagMarks>1),zigzags=kinds(paint,'zigzag');
      for(const c of zebras)expect(zigzags.some(m=>m.id.startsWith(`${c.id}-`)),c.id).toBe(true);
      expect(kinds(paint,'triangle').length).toBeGreaterThan(kinds(paint,'line').length*.6);
    });
  it('a school beside a crossing keeps its yellow lines and its words, clear of it (Rhyl, Lee-on-the-Solent)',async()=>{
    for(const scene of ['rhyl-route-1','lee-on-the-solent-route-1']){
    const l=await place(scene),paint=new RoadPaint(l);
    expect(kinds(paint,'school').length).toBeGreaterThan(schoolFrontages(l).length*.7);
    for(const m of kinds(paint,'school'))expect(paint.markings.some(w=>w.id===m.id.replace('zigzag','words')),m.id).toBe(true);
    }
  });
  it('a stroke of no length covers only its own place',()=>{
    const a={x:0,z:0};expect(onStroke({x:0,z:.1},{a,b:a,width:0},.15)).toBe(true);expect(onStroke({x:3,z:0},{a,b:a,width:0},.15)).toBe(false);
  });
});

describe('a give way line is only where traffic gives way',()=>{
  it('not across the way out of a roundabout, where it meets the way in (Banff, Whinhill Road)',async()=>{
    const l=await place('banff-route-1');
    expect(lines(l,'whinhill-road-498671932')).toEqual([]);
    expect(lines(l,'whinhill-road-498671931')).toHaveLength(1);
  });
  it('not beyond the lights that let the traffic on, on to a road they run as well (Preston, Port Way)',async()=>{
    expect(lines(await place('preston-route-2'),'port-way-81399434')).toEqual([]);
  });
  it('and no triangle lies across a road the traffic goes ahead on (Preston, Watery Lane, between the halves of the road)',async()=>{
    const l=await place('preston-route-2'),car={x:827.3,z:-29.4};
    expect(new RoadPaint(l).markings.filter(m=>m.kind==='triangle'&&m.strokes.some(s=>Math.hypot(s.a.x-car.x,s.a.z-car.z)<4)).map(m=>m.id)).toEqual([]);
  });
  it('one of three roads that meet in a Y gives way, not each to the others (Ballymena, Larne Road Link: the one with the sign)',async()=>{
    const l=await place('ballymena-route-1');
    expect(lines(l,'larne-road-link-114806097')).toEqual([]);
    expect(lines(l,'larne-road-link-933033821')).toHaveLength(1);
  });
});
