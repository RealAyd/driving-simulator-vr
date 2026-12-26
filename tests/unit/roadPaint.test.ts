import {describe,expect,it} from 'vitest';
import {parseLocation,type Location} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {behindLine,hasMiddle,junctionMouths,mouthLane,mouthLinePoint,schoolFrontages} from '../../src/world/junctionControls';
import {lanesOn} from '../../src/world/roadLanes';
import {pointAtAlong,roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {RoadPaint,onStroke,overlaps,type PaintKind} from '../../src/world/roadPaint';
import {prepareRoundabouts,roundaboutRings} from '../../src/world/roundabouts';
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
  it('a school beside a crossing keeps its yellow lines and its words, moved along to where there is room (Rhyl, Lee-on-the-Solent)',async()=>{
    for(const scene of ['rhyl-route-1','lee-on-the-solent-route-1']){
    const l=await place(scene),paint=new RoadPaint(l);
    expect(kinds(paint,'school')).toHaveLength(schoolFrontages(l).length);
    for(const m of kinds(paint,'school'))expect(paint.markings.some(w=>w.id===m.id.replace('zigzag','words')),m.id).toBe(true);
    }
  });
  it('a zebra\'s stripes and lines are between its kerbs, none under the pavement or the strip between two carriageways (Newton Abbot, the station)',async()=>{
    const l=await place('newton-abbot-route-1'),zebras=kinds(new RoadPaint(l),'zebra');
    expect(zebras.length).toBeGreaterThan(2);
    for(const m of zebras){
      const c=l.crossings.find(c=>c.id===m.id)!,road=l.roads.find(r=>r.id===c.roadId)!,p=pointAtAlong(road,c.along),d=p.direction;
      // (Square across the road there, however it bends.)
      const across=(q:{x:number;z:number})=>Math.abs((q.z-p.z)*d.x-(q.x-p.x)*d.z);
      for(const {a,b,width} of m.strokes)expect(Math.max(across(a),across(b))+(Math.hypot(b.x-a.x,b.z-a.z)>1?width/2:0),m.id).toBeLessThanOrEqual(roadHalfWidth(road)-.09);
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
  it('nor where the map has two-way streets each side of the island (Lee-on-the-Solent, Stubbington Lane): only on to the roundabout',async()=>{
    const l=await place('lee-on-the-solent-route-1');
    expect(lines(l,'stubbington-lane-1572253234')).toEqual(['mouth-stubbington-lane-1572253234-end']);
    expect(lines(l,'stubbington-lane-1572253235')).toEqual(['mouth-stubbington-lane-1572253235-start']);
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

describe('at lights',()=>{
  it('no give way line or triangle just past the lights that hold the junction (Swansea, Fabian Way), nor where both ways in have just been let on by them (Gillingham, Sovereign Boulevard; Leeds, Thorpe Park), nor on a way across inside it (Rugby, Lawford Road)',async()=>{
    expect(lines(await place('swansea-route-1'),'fabian-way-846740177')).toEqual([]);
    expect(lines(await place('gillingham-route-2'),'sovereign-boulevard-4373760')).toEqual([]);
    expect(lines(await place('leeds-colton-mill-route-1'),'thorpe-park-link-road-535997646')).toEqual([]);
    expect(lines(await place('rugby-route-1'),'western-relief-road-624469571')).toEqual([]);
  },30_000);
  it('one stays where a slip road past the lights joins another road on its own, or comes to a roundabout (Enfield, Bullsmoor Lane; Gosforth; Newport; High Wycombe, John Hall Way; Derby, Raynesway)',async()=>{
    for(const [scene,road] of [['enfield-innova-route-3','bullsmoor-lane-23735244'],['gosforth-route-1','secondary-link-638752975'],['newport-isle-of-wight-route-1','unclassified-888274668'],['high-wycombe-route-1','john-hall-way-1084336318'],['derby-alvaston-route-1','raynesway-457945701']] as const)
      expect(lines(await place(scene),road),road).toHaveLength(1);
  },30_000);
  it('the street itself does not give way to a slip road that joins it (Middlesbrough, Cargo Fleet Lane; Scarborough, Seamer Road)',async()=>{
    const l=await place('middlesbrough-route-1');
    expect([...lines(l,'cargo-fleet-lane-56444780'),...lines(l,'cargo-fleet-lane-1326306009')]).toEqual([]);
    expect(lines(l,'unclassified-865700889')).toHaveLength(1);
    expect(lines(await place('scarborough-route-1'),'seamer-road-1381067140')).toEqual([]);
  });
  it('no lights where whoever stops still stands in the junction the lights before let them into; the first ones on each way in stay (Grantham, Manthorpe Road; Sheffield, Middlewood Road; Bromley, College Road)',async()=>{
    const near=(l:Location,x:number,z:number)=>l.signals.flatMap(g=>g.stops).filter(s=>{const p=pointAtAlong(l.roads.find(r=>r.id===s.roadId)!,s.along);return Math.hypot(p.x-x,p.z-z)<2.5}).length;
    const grantham=await place('grantham-somerby-route-3'),sheffield=await place('sheffield-middlewood-road-route-1'),bromley=await place('bromley-london-route-1');
    expect([near(grantham,28.9,-1412.1),near(grantham,29.3,-1419.1),near(sheffield,484.8,325.2),near(bromley,-393.3,661.8),near(bromley,-645.8,673.8)]).toEqual([0,0,0,0,0]);
    expect([near(grantham,32,-1445),near(grantham,27,-1395),near(sheffield,486,333),near(bromley,-394,651)]).toEqual([1,1,1,1]);
    // (Two halves of one road are no slip roads: Sale, School Road; Grantham, Barrowby Road, a slip road's end ahead.)
    expect(near(await place('sale-route-1'),-16,-630.4)).toBe(0);
    const g2=await place('grantham-somerby-route-2');expect([near(g2,-1165.4,-1315.6),near(g2,-1175,-1309)]).toEqual([0,1]);
  },30_000);
  it('a two-way road\'s lights stop the traffic going in, not the traffic coming out (Wolverhampton, Manor Road, Millfields Road)',async()=>{
    const l=await place('wolverhampton-route-1'),ways=(road:string,set:string)=>l.signals.find(g=>g.id===set)!.stops.filter(s=>s.roadId===road).map(s=>s.dir);
    expect(ways('manor-road-638579038','signals-8')).toEqual([1]);
    expect(ways('millfields-road-148450676','signals-9')).toEqual([-1]);
  });
  it('nor where people cross just out of the junction, the map with a stop each side of them; a slip road\'s end just behind the line is not the junction (Goodmayes, High Road; Llanelli, Gelli Onn)',async()=>{
    const near=(l:Location,x:number,z:number)=>l.signals.flatMap(g=>g.stops).filter(s=>{const p=pointAtAlong(l.roads.find(r=>r.id===s.roadId)!,s.along);return Math.hypot(p.x-x,p.z-z)<4}).length;
    expect(near(await place('goodmayes-london-route-1'),476.9,-157.2)).toBe(0);
    expect(near(await place('llanelli-route-1'),24.5,392.5)).toBeGreaterThan(0);
  });
  it('nor between two roads of one junction with no room to wait there; a slip road is no road of its own (Boston, Pen Street; Bridlington, the A165); the lights before them stay (Cambridge, Kings Hedges Drive)',async()=>{
    const near=(l:Location,x:number,z:number)=>l.signals.flatMap(g=>g.stops).filter(s=>{const p=pointAtAlong(l.roads.find(r=>r.id===s.roadId)!,s.along);return Math.hypot(p.x-x,p.z-z)<5}).length;
    expect(near(await place('boston-route-1'),741.5,-957)).toBe(0);
    expect(near(await place('bridlington-route-1'),-578,-542.5)).toBe(0);
    expect(near(await place('cambridge-brookmount-court-route-1'),-565.9,-204.5)).toBeGreaterThan(0);
  });
  it('one stop line where the road bends at the lights (Stoke, Newcastle Road)',async()=>{
    const l=await place('stoke-on-trent-newcastle-under-lyme-route-1');
    expect(l.signals.find(g=>g.id==='signals-2')!.stops.filter(s=>s.roadId==='newcastle-road-165955485')).toHaveLength(1);
  });
});

describe('a junction as the manual draws it (Traffic Signs Manual, chapter 3, figure 3-5; chapter 5, figures 5-1 and 6-3)',()=>{
  const ends=(m:{strokes:ReadonlyArray<{a:{x:number;z:number};b:{x:number;z:number}}>})=>m.strokes.flatMap(s=>[s.a,s.b]),gap=(p:{x:number;z:number},q:{x:number;z:number})=>Math.hypot(p.x-q.x,p.z-q.z);
  it('a side road\'s middle line runs right up to its give way line, and the main road\'s edge goes on across the other half (Tottenham, Paisley)',async()=>{
    for(const scene of ['tottenham-route-1','paisley-route-1']){
      const l=await place(scene),paint=new RoadPaint(l),streets=junctionMouths(l).filter(m=>m.edge?.length!==0&&hasMiddle(m.road)&&paint.markings.some(p=>p.id===`${m.id}-line`));
      expect(streets.length).toBeGreaterThan(50);
      // (On to a roundabout it begins at the far end of the painted island.)
      const rings=new Set(roundaboutRings(l).flatMap(g=>[...g.roads])),plain=streets.filter(m=>!rings.has(m.main)),near=plain.filter(m=>{const p=mouthLinePoint(m,.65,mouthLane(m)[0]);return ends(paint.laneLines(m.road)).some(q=>gap(p,q)<.6)});
      expect(near.length/plain.length,scene).toBeGreaterThan(.95);
      const across=streets.filter(m=>m.across),edges=across.filter(m=>paint.markings.some(p=>p.id===`${m.id}-edge`));
      expect(edges.length/across.length,scene).toBeGreaterThan(.95);
      // (It carries on from the give way line's end at the middle, on the side traffic turns in by.)
      for(const m of edges){
        const edge=paint.markings.find(p=>p.id===`${m.id}-edge`)!,middle=mouthLinePoint(m,0,mouthLane(m)[0]);
        for(const s of edge.strokes)expect(s.width).toBe(.1);
        const left=(q:{x:number;z:number})=>(q.x-middle.x)*middle.dir.z-(q.z-middle.z)*middle.dir.x;
        expect(Math.max(...ends(edge).map(left)),m.id).toBeLessThan(.3);
      }
      const joined=edges.filter(m=>{const p=mouthLinePoint(m,0,mouthLane(m)[0]);return ends(paint.markings.find(e=>e.id===`${m.id}-edge`)!).some(q=>gap(p,q)<1)});
      expect(joined.length/edges.length,scene).toBeGreaterThan(.97);
      // None on beyond the line, out in the main road.
      for(const m of streets){const p=mouthLinePoint(m,0,mouthLane(m)[0]);for(const q of ends(paint.laneLines(m.road)))if(gap(p,q)<5)expect((q.x-p.x)*p.dir.x+(q.z-p.z)*p.dir.z,m.id).toBeLessThan(.2)}
    }
  });
  it('two lanes round a roundabout have a line between them all the way, in the longer marks, one road or several (Lanark)',async()=>{
    const l=await place('lanark-route-1'),paint=new RoadPaint(l),rings=roundaboutRings(l);
    expect(rings.length).toBeGreaterThan(1);
    for(const g of rings){
      const round=g.line.slice(1).reduce((n,p,i)=>n+gap(p,g.line[i]!),0),painted=[...g.roads].filter(r=>lanesOn(r,1)>1).reduce((n,r)=>n+paint.laneLines(r).strokes.reduce((m,{a,b})=>m+gap(a,b),0),0);
      if([...g.roads].every(r=>lanesOn(r,1)===2))expect(painted/round).toBeGreaterThan(.6);
    }
  });
  const turn=(p:{a:{x:number;z:number};b:{x:number;z:number}},q:typeof p)=>{const t=Math.atan2(p.b.z-p.a.z,p.b.x-p.a.x)-Math.atan2(q.b.z-q.a.z,q.b.x-q.a.x);return Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))*180/Math.PI};
  it('the edge across a mouth has no spike in it where the side road bends just before its end (Brentwood, Grantham, Aberdeen)',async()=>{
    for(const [scene,id] of [['brentwood-routes','mouth-crescent-road-147241450-end-edge'],['grantham-somerby-route-2','mouth-houghton-road-518530610-end-edge'],['aberdeen-north-route-1','mouth-north-donside-road-6247498-start-edge']] as const){
      const edge=new RoadPaint(await place(scene)).markings.find(m=>m.id===id)!;
      expect(edge.strokes.length,id).toBeGreaterThan(4);
      expect(Math.max(...edge.strokes.slice(1).map((s,i)=>turn(edge.strokes[i]!,s))),id).toBeLessThan(35);
    }
  });
  it('nor any of it on the pavement (Kettering, Waverley Road; Perth, Gilsay Place)',async()=>{
    for(const [scene,id] of [['kettering-route-2','mouth-waverley-road-92097348-start-edge'],['perth-arran-road-route-1','mouth-gilsay-place-1312082841-start-edge']] as const){
      const l=await place(scene),edge=new RoadPaint(l).markings.find(m=>m.id===id)!;
      expect(edge.strokes.length,id).toBeGreaterThan(2);
      for(const {a,b} of edge.strokes)expect(surfaceAt(l,(a.x+b.x)/2,(a.z+b.z)/2)?.kind,id).toBe('carriageway');
    }
  });
  it('no mark goes round a sharp corner: its longer straight part is painted (Swindon, the test centre; Skipton)',async()=>{
    for(const [scene,id] of [['swindon-route-1','driving-test-centre-167486314'],['skipton-route-1','unclassified-82211217']] as const){
      const l=await place(scene),{strokes}=new RoadPaint(l).laneLines(l.roads.find(r=>r.id===id)!);
      expect(strokes.length,id).toBeGreaterThan(4);
      for(const [i,s] of strokes.slice(1).entries())if(Math.min(...[strokes[i]!.a,strokes[i]!.b].flatMap(p=>[gap(p,s.a),gap(p,s.b)]))<.15)expect(Math.min(turn(strokes[i]!,s),180-turn(strokes[i]!,s)),id).toBeLessThan(30);
    }
  });
  const between=(p:{x:number;z:number},ss:ReadonlyArray<{a:{x:number;z:number};b:{x:number;z:number}}>)=>Math.min(...ss.flatMap(s=>[gap(p,s.a),gap(p,s.b)]));
  it('a give way line follows the main road\'s edge past the end of its own road on the map, with no hook or fold in it (Fraserburgh, Bromley, Chichester)',async()=>{
    for(const [scene,id] of [['fraserburgh-route-1','mouth-broad-street-727448374-start'],['bromley-london-route-1','mouth-lytchet-road-607526083-start'],['chichester-route-1','mouth-chichester-bypass-']] as const){
      const l=await place(scene),all=new RoadPaint(l).markings.filter(m=>m.id.startsWith(id)&&m.kind==='line');
      expect(all.length,id).toBeGreaterThan(0);
      for(const {strokes} of all){
        // (Its nearer row, mark by mark.)
        const row=strokes.slice(0,strokes.findIndex((s,i)=>i>0&&gap(strokes[i-1]!.b,s.a)>2)>>>0);
        expect(Math.max(...row.slice(1).map((s,i)=>turn(row[i]!,s))),id).toBeLessThan(45);
      }
    }
  });
  it('two roads that come out side by side have one line, no end of either across the other\'s way (Swansea, Chichester, Elgin)',async()=>{
    for(const [scene,one,other] of [['swansea-route-1','mouth-quay-parade-15215845-end-line','mouth-king-s-road-11362091-end-line'],['chichester-route-1','mouth-arundel-road-1394427592-end-line','mouth-arundel-road-1394427593-end-line'],['elgin-route-1','mouth-bridge-street-67144105-start-line','mouth-lamb-street-67144108-start-line']] as const){
      const l=await place(scene),paint=new RoadPaint(l).markings,[p,q]=[one,other].map(id=>paint.find(m=>m.id===id)!);
      for(const [m,o] of [[p!,q!],[q!,p!]] as const){
        const mouth=junctionMouths(l).find(x=>`${x.id}-line`===o.id)!;
        expect(m.strokes.filter(s=>between(s.a,o.strokes)<4&&behindLine(mouth,{x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2})),`${m.id} across the way to ${o.id}`).toEqual([]);
      }
    }
  });
  it('a line does not run on round its corner across the mouth of a side road just there (Abergavenny, Holywell Road at Fosterville Crescent)',async()=>{
    const l=await place('abergavenny-route-1'),own=l.roads.find(r=>r.id==='holywell-road-53027189')!,side=l.roads.find(r=>r.id==='fosterville-crescent-113944521')!;
    const line=new RoadPaint(l).markings.find(m=>m.id===`mouth-${own.id}-end-line`)!,off=(r:typeof own,p:{x:number;z:number})=>sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r);
    expect(line.strokes.length).toBeGreaterThan(4);
    for(const {a,b} of line.strokes){const p={x:(a.x+b.x)/2,z:(a.z+b.z)/2};expect(off(own,p)>.3&&off(side,p)<0).toBe(false)}
  });
  it('no triangle between a crossing\'s zigzags, and still one before other lines (Belvedere, Nuxley Road; Luton)',async()=>{
    for(const [scene,ids] of [['belvedere-london-route-1',['mouth-nuxley-road-34140317-end','mouth-albert-road-263005741-end']],['luton-route-1',['mouth-alma-street-52031540-end']]] as const){
      const l=await place(scene),paint=new RoadPaint(l);
      for(const id of ids){
        expect(kinds(paint,'line').some(m=>m.id===`${id}-line`),id).toBe(true);
        expect(kinds(paint,'triangle').filter(m=>m.id.startsWith(id)).map(m=>m.id)).toEqual([]);
      }
      expect(kinds(paint,'triangle').length).toBeGreaterThan(kinds(paint,'line').length*.6);
    }
  });
});
