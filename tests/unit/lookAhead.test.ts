import {describe,expect,it} from 'vitest';
import {distanceText,featureAhead,featureLabel,featureSources,passes,percentDone,routeFeatures,type FeatureSources} from '../../src/decision/lookAhead';
import {decisionPath} from '../../src/decision/plan';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadScene} from './decisionDrive';

// A straight road north (scene z falls going north), 400 m, a point every 5 m.
const path=Array.from({length:81},(_,i)=>({x:0,z:-i*5}));
const none:FeatureSources={junctions:[],stops:[],crossings:[],turns:[]};
const NORTH=0,SOUTH=Math.PI;

describe('Coming up: features on the way',()=>{
  it('finds a point each time the path passes it, where it first comes near',()=>{
    const p=passes(path,{x:0,z:-100},10);
    expect(p).toHaveLength(1);
    expect(p[0]!.enter).toBeCloseTo(90,5);
    expect(p[0]!.at).toBeCloseTo(100,5);
    // There and back: passed twice.
    const back=[...path,...path.slice(0,-1).reverse()];
    expect(passes(back,{x:0,z:-100},3).map(x=>Math.round(x.at))).toEqual([100,700]);
  });

  it('a mini-roundabout or a roundabout from its disc, reached at its edge',()=>{
    const f=routeFeatures(path,{...none,junctions:[{x:0,z:-100,radius:8,ring:false},{x:2,z:-300,radius:20,ring:true},{x:60,z:-200,radius:10,ring:false}]});
    expect(f.map(x=>[x.kind,Math.round(x.s)])).toEqual([['mini-roundabout',92],['roundabout',280]]);
  });

  it('traffic lights only from the stop line facing the car, with the stop to read its light',()=>{
    const f=routeFeatures(path,{...none,stops:[
      {id:'a-0',x:.5,z:-150,heading:NORTH,crossing:false},
      {id:'a-1',x:-.5,z:-170,heading:SOUTH,crossing:false},
      {id:'b-0',x:0,z:-250,heading:NORTH,crossing:true}
    ]});
    expect(f).toEqual([{kind:'lights',s:150,stop:'a-0'},{kind:'signal-crossing',s:250,stop:'b-0'}]);
  });

  it('zebras, and signal crossings with no running lights; a lit one comes from its stop line only',()=>{
    const f=routeFeatures(path,{...none,
      stops:[{id:'c-0',x:0,z:-196,heading:NORTH,crossing:true}],
      crossings:[{kind:'zebra',x:0,z:-60,width:4},{kind:'signal',x:0,z:-200,width:4},{kind:'signal',x:0,z:-320,width:4},{kind:'zebra',x:40,z:-100,width:4}]});
    expect(f.map(x=>[x.kind,Math.round(x.s),x.stop??null])).toEqual([['zebra',58,null],['signal-crossing',196,'c-0'],['signal-crossing',318,null]]);
  });

  it('a junction where the route gives a direction, unless it is a roundabout or lights already',()=>{
    const f=routeFeatures(path,{...none,junctions:[{x:0,z:-200,radius:8,ring:false}],turns:[{x:0,z:-50},{x:0,z:-205}]});
    expect(f.map(x=>[x.kind,Math.round(x.s)])).toEqual([['junction',36],['mini-roundabout',192]]);
  });

  it('the next one ahead within 150 m, counting down, kept until just passed',()=>{
    const f=routeFeatures(path,{...none,junctions:[{x:0,z:-200,radius:8,ring:false}],crossings:[{kind:'zebra',x:0,z:-300,width:4}]});
    expect(featureAhead(f,0)).toBeNull();
    expect(featureAhead(f,50)).toEqual({feature:f[0],metres:142});
    expect(featureAhead(f,190)).toEqual({feature:f[0],metres:2});
    expect(featureAhead(f,195)!.metres).toBe(0);
    expect(featureAhead(f,197)!.feature.kind).toBe('zebra');
    expect(featureAhead(f,400)).toBeNull();
  });

  it('reads as the chip says it',()=>{
    expect(featureLabel('mini-roundabout')).toBe('Mini roundabout');
    expect(featureLabel('lights')).toBe('Traffic lights');
    expect(featureLabel('zebra')).toBe('Zebra crossing');
    expect(distanceText(142)).toBe('150 m');
    expect(distanceText(24)).toBe('30 m');
    expect(distanceText(11)).toBe('20 m');
    expect(distanceText(10)).toBe('now');
    expect(distanceText(0)).toBe('now');
  });

  it('per cent done, from where the drive started to its end',()=>{
    expect(percentDone(0,0,1000)).toBe(0);
    expect(percentDone(425,0,1000)).toBe(43);
    expect(percentDone(600,200,1000)).toBe(50);
    expect(percentDone(1200,0,1000)).toBe(100);
    expect(percentDone(-5,0,1000)).toBe(0);
    expect(percentDone(5,10,10)).toBe(0);
  });
});

describe('Coming up on a real route (Brentwood route 1)',()=>{
  it('finds its roundabouts, lights, crossings and turns from the scene, in order',async()=>{
    const {place,keepClear}=await loadScene(BRENTWOOD_ROUTE_1);
    const path=decisionPath(place,BRENTWOOD_ROUTE_1,keepClear)!;
    const f=routeFeatures(path,featureSources(place,path,new TrafficSignals(place).stops));
    const kinds=new Set(f.map(x=>x.kind));
    for(const k of ['junction','mini-roundabout','roundabout','lights','signal-crossing','zebra'] as const)expect(kinds,k).toContain(k);
    expect(f.map(x=>x.s)).toEqual([...f.map(x=>x.s)].sort((a,b)=>a-b));
    // Lights carry a live stop line of the place's own.
    const ids=new Set(new TrafficSignals(place).stops.map(s=>s.id));
    for(const x of f.filter(x=>x.kind==='lights'))expect(ids).toContain(x.stop);
    // Leaving the test centre, the first thing is the turn out of it.
    expect(f[0]!.kind).toBe('junction');
  },120_000);
});
