import {describe,expect,it} from 'vitest';
import {BLADES,SPINDLE_V,SWEEP,Wipers,angleAt,beatFor,landed,settleTime} from '../../src/cockpit/wipers';
import {CarControls} from '../../src/vehicle/carControls';
import {conditionsForDrive,conditionsFrom,conditionsFromName,conditionsName,falls,roadLampsOn,startsWith,trafficPace} from '../../src/world/weatherChoice';
import {lampHalos,sprayOf,type OnRoad} from '../../src/world/falling';
import {REACH,inFromKerb} from '../../src/world/kerbMap';
import {VEIL,dazzle,sunAhead} from '../../src/world/lowSun';
import {snowOn} from '../../src/world/wetAndWhite';
import {parseLocation} from '../../src/contracts';
import locationJson from '../../content/locations/representative-residential-straight.json';

const named=conditionsFromName;

describe('the wipers against the drops',()=>{
  /** What the driver looks through: straight ahead of the seat (the glass is .765 m high and the eye .37 m right of the middle). */
  const AHEAD=[.15,.25,.37,.45,.55].flatMap(u=>[.15,.25,.35,.45].map(v=>[u,v] as const));
  const run=(need:'rain'|'heavy'|'snow',speed:number,seconds:number,each:(w:Wipers)=>void)=>{const w=new Wipers();for(let t=0;t<seconds;t+=1/60){w.update(1/60,need,speed);if(t>6)each(w)}return w};

  it('reach all the driver looks through, towards the driver\'s pillar (a British car)',()=>{
    const w=run('rain',0,8,()=>{});
    for(const [u,v] of AHEAD)expect(w.wipedAgo(u,v),`${u}, ${v}`).not.toBeNull();
    // The driver's blade ends its sweep past upright, on the driver's side; both lie pointing to the passenger's side.
    expect(BLADES[0].u).toBeGreaterThan(.37);
    expect(BLADES[0].u-Math.cos(SWEEP)*BLADES[0].length).toBeGreaterThan(BLADES[0].u);
    expect(w.wipedAgo(-.79,.6)).toBeNull();
  });
  it('wipe a spot just as the blade is over it',()=>{
    const w=new Wipers();w.update(1/60,'heavy',0);
    const f=.2,a=angleAt(f),b=BLADES[0],u=b.u-Math.cos(a)*.4,v=SPINDLE_V+Math.sin(a)*.4;
    w.since=f*w.takes-.01;expect(w.wipedAgo(u,v)!).toBeGreaterThan(.5);
    w.since=f*w.takes+.01;expect(w.wipedAgo(u,v)!).toBeCloseTo(.01,3);
    // (And again on the way back down.)
    w.since=(1-f)*w.takes+.02;expect(w.wipedAgo(u,v)!).toBeCloseTo(.02,3);
  });
  it('leave nothing in front of the driver for longer than one wipe and its wait',()=>{
    for(const need of ['rain','heavy','snow'] as const)for(const speed of [0,6,13,30]){
      const beat=beatFor(need,speed);let most=0;
      run(need,speed,30,w=>{for(const [u,v] of AHEAD)most=Math.max(most,w.wipedAgo(u,v)!)});
      expect(most,`${need} ${speed}`).toBeLessThanOrEqual(beat.takes+beat.waits+.05);
      // And the glass is never more than about half full of the drops there is room for.
      expect(landed(most,settleTime(need,speed)),`${need} ${speed}`).toBeLessThan(.52);
    }
  });
  it('go faster in heavier rain and at speed, and more lands',()=>{
    const every=(need:'rain'|'heavy'|'snow',v:number)=>{const b=beatFor(need,v);return b.takes+b.waits};
    expect(every('rain',13)).toBeLessThan(every('rain',0));
    expect(every('heavy',0)).toBeLessThan(every('rain',13));
    expect(every('snow',0)).toBeGreaterThan(every('rain',0));
    expect(settleTime('rain',20)).toBeLessThan(settleTime('rain',0));
    expect(settleTime('heavy',0)).toBeLessThan(settleTime('rain',0));
  });
  it('finish the sweep they are in, then lie still',()=>{
    const w=new Wipers();w.update(.01,'heavy',0);w.update(.3,'heavy',0);
    expect(w.angle).toBeGreaterThan(0);
    w.update(.1,'off',0);expect(w.moving).toBe(true);
    for(let i=0;i<60;i++)w.update(1/30,'off',0);
    expect(w.angle).toBe(0);expect(w.count).toBe(1);
  });
});

describe('which weather a drive has',()=>{
  it('is named in one word, and in the address',()=>{
    for(const n of ['fog','thick-fog','low-sun','snow','heavy-rain','night-fog','night-snow'])expect(conditionsName(named(n))).toBe(n);
    expect(conditionsFrom('?weather=snow')).toEqual({time:'day',rain:false,air:'snow'});
    expect(conditionsFrom('?time=night&weather=fog')).toEqual({time:'night',rain:false,air:'fog'});
    expect(named('night-low-sun')).toEqual({time:'day',rain:false});
    expect(named('hail')).toEqual({time:'day',rain:false});
  });
  it('is never thick fog or snow in a mock test, whatever is chosen',()=>{
    for(const n of ['day','night','rain','fog','thick-fog','snow','low-sun','night-snow','night-thick-fog'])for(const follows of [true,false])for(let seed=0;seed<400;seed++){
      const c=conditionsForDrive(named(n),{mock:true,asks:false,follows,seed});
      expect(['thick-fog','snow']).not.toContain(c.air);
    }
  });
  it('is now and then light fog, rain or low sun in a mock test, only where the driver chose nothing, and the same for the same seed',()=>{
    const of=(seed:number,follows=true)=>conditionsName(conditionsForDrive(named('day'),{mock:true,asks:false,follows,seed})),n:Record<string,number>={};
    for(let s=0;s<4000;s++){const k=of(s);n[k]=(n[k]??0)+1}
    expect(Object.keys(n).sort()).toEqual(['day','fog','low-sun','rain']);
    expect(n['day']!/4000).toBeGreaterThan(.65);
    for(const k of ['fog','low-sun','rain'])expect(n[k]!/4000,k).toBeGreaterThan(.03);
    expect(of(17)).toBe(of(17));
    for(let s=0;s<200;s++)expect(of(s,false)).toBe('day');
  });
  it('stays as it is where questions are asked, but for thick fog, which would hide what they are about',()=>{
    for(const n of ['day','night','rain','night-rain','fog','snow','low-sun'])for(let seed=0;seed<50;seed++)
      expect(conditionsName(conditionsForDrive(named(n),{mock:false,asks:true,follows:false,seed}))).toBe(n);
    expect(conditionsForDrive(named('thick-fog'),{mock:false,asks:true,follows:false,seed:1}).air).toBe('fog');
  });
  it('has heavy rain on some free drives in rain by day; exactly what the address names; and the weather outside as it is',()=>{
    const heavy=(name:string,more={})=>Array.from({length:300},(_,seed)=>conditionsForDrive(named(name),{mock:false,asks:false,follows:false,seed,...more})).filter(c=>c.heavy||c.air==='thick-fog').length;
    expect(heavy('rain')).toBeGreaterThan(40);expect(heavy('rain')).toBeLessThan(120);
    expect(heavy('night-rain')).toBe(0);
    for(const more of [{exact:true},{follows:true},{asks:true},{mock:true}])for(const n of ['rain','fog'])expect(heavy(n,more),`${n} ${JSON.stringify(more)}`).toBe(0);
  });
  it('is light fog on most free drives in fog, thick on some',()=>{
    const airs=Array.from({length:300},(_,seed)=>conditionsForDrive(named('fog'),{mock:false,asks:false,follows:false,seed}).air),thick=airs.filter(a=>a==='thick-fog').length;
    expect(thick).toBeGreaterThan(60);expect(thick).toBeLessThan(150);
  });
});

describe('what road users do about it',()=>{
  it('have their lamps on in fog, rain and snow and after dark, not in the sun',()=>{
    for(const n of ['fog','thick-fog','rain','heavy-rain','snow','night'])expect(roadLampsOn(named(n)),n).toBe(true);
    for(const n of ['day','low-sun'])expect(roadLampsOn(named(n)),n).toBe(false);
  });
  it('drive slower in fog, the more the thicker, and as ever in the dry and the rain',()=>{
    expect(trafficPace(named('thick-fog'))).toBeLessThan(trafficPace(named('fog')));
    expect(trafficPace(named('fog'))).toBeLessThan(1);
    for(const n of ['day','rain','night','low-sun'])expect(trafficPace(named(n)),n).toBe(1);
  });
  it('the learner\'s car starts with dipped headlights in fog and wipers in rain, and each can be switched off',()=>{
    expect(startsWith(named('fog'))).toEqual(['dipped']);
    expect(startsWith(named('rain'))).toEqual(['wipers']);
    expect(startsWith(named('snow'))).toEqual(['dipped','wipers']);
    expect(startsWith(named('day'))).toEqual([]);
    expect(falls(named('fog'))).toBe(false);
    const c=new CarControls({emit:()=>{}} as never);
    c.switchOn('wipers');expect(c.wiping.front).toBe(true);
    c.press('wipers');expect(c.wiping.front).toBe(false);
    c.switchOn('wipers');c.switchOn('wipers',false);expect(c.wiping.front).toBe(false);
  });
  const car=(over:Partial<OnRoad>={}):OnRoad=>({x:0,y:0,z:-40,heading:Math.PI,speed:12,halfLength:2.2,halfWidth:.9,tall:1.5,lamps:true,...over});
  it('show white halos coming and red ones going, none from the side or unlit',()=>{
    const eye={x:0,z:0},coming=lampHalos([car()],eye,false),going=lampHalos([car({heading:0})],eye,false);
    expect(coming).toHaveLength(2);expect(coming[0]!.g).toBeGreaterThan(.8);
    expect(going).toHaveLength(2);expect(going[0]!.g).toBeLessThan(.3);
    expect(lampHalos([car({heading:Math.PI/2}),car({lamps:false}),car({own:true})],eye,false)).toEqual([]);
  });
  it('throw up no spray at walking pace, more the faster they go',()=>{
    expect(sprayOf(3)).toBe(0);expect(sprayOf(9)).toBeGreaterThan(0);expect(sprayOf(13)).toBeGreaterThan(sprayOf(9));expect(sprayOf(40)).toBe(1);
  });
});

describe('the street in it',()=>{
  it('knows how far in from the kerb each spot of a road is',()=>{
    const place=parseLocation(locationJson),road={...place.roads[0]!,centreline:[{x:0,z:-60},{x:0,z:60}],lanes:{...place.roads[0]!.lanes,count:2,width:3}};
    const m=inFromKerb([road] as never,[],-32,-32,128,.5),at=(x:number,z:number)=>m[Math.floor((z+32)/.5)*128+Math.floor((x+32)/.5)]!;
    expect(at(2.75,0)).toBeCloseTo(.25,1);expect(at(-1.25,5)).toBeCloseTo(1.75,1);expect(at(8,0)).toBe(0);
    expect(Math.max(...m)).toBeLessThanOrEqual(REACH);
  });
  it('has snow on the roofs, verges, parked cars and pavements, and on nobody and nothing that moves',()=>{
    for(const n of ['scenery-roof','grass','parked-cars','pavement'])expect(snowOn(n),n).toBeGreaterThan(.4);
    for(const n of ['people','car-paint','traffic-1-paint-2','signage','signal-lamps-on','road-white','vehicle-part-glass'])expect(snowOn(n),n).toBe(0);
  });
  it('a low sun is ahead of the car as the drive starts, and dazzles without hiding',()=>{
    for(const heading of [0,1,2.5,-2]){
      const s=sunAhead(heading),to={x:-s.x,z:-s.z},l=Math.hypot(to.x,to.z);
      expect((to.x*Math.sin(heading)-to.z*Math.cos(heading))/l).toBeGreaterThan(.97);
      expect(-s.y).toBeGreaterThan(.15);expect(-s.y).toBeLessThan(.26);
    }
    expect(dazzle(0)).toBe(VEIL);expect(VEIL).toBeLessThanOrEqual(.25);
    // (On the road 11 degrees under it, less than half of that.)
    expect(dazzle(11.5)).toBeLessThan(VEIL/2);expect(dazzle(40)).toBe(0);
  });
});
