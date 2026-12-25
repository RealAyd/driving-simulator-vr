import {describe,expect,it} from 'vitest';
import {DEFAULT_PAINT,LEARNER_PAINT,PARKED_CAR_COLOURS,VAN_PAINT} from '../../src/assets/carSpecs';
import {DECISION_ROUTES as ALL_ROUTES} from '../../src/decision/routes';

/** A paint's hue (0 to 360), how strong the colour is (0 to 1) and how light it looks (0 to 100, CIE L*). */
function look(hex:string){
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number];
  const max=Math.max(r,g,b),d=max-Math.min(r,g,b);
  const hue=!d?0:60*(max===r?((g-b)/d+6)%6:max===g?(b-r)/d+2:(r-g)/d+4);
  const [R,G,B]=[r,g,b].map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4) as [number,number,number];
  const y=.2126*R+.7152*G+.0722*B;
  return {hue,strength:max?d/max:0,light:116*(y>.008856?Math.cbrt(y):7.787*y+16/116)-16};
}
const learner=look(LEARNER_PAINT);
const DRIVES=import.meta.glob('../../content/scenarios/*.json',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
/** Blue enough to be called a blue car. */
const blue=(hex:string)=>{const c=look(hex);return c.hue>=190&&c.hue<=255&&c.strength>.45};
/** A blue that could be taken for the learner's: no clear step darker or lighter. */
const close=(hex:string)=>blue(hex)&&Math.abs(look(hex).light-learner.light)<15;

describe("the learner's car is the one light blue car",()=>{
  it('is blue',()=>expect(blue(LEARNER_PAINT)).toBe(true));

  it("no road user's car, parked car or van on any route could be taken for it",()=>{
    const found=ALL_ROUTES.flatMap(r=>[
      ...r.actors.filter(a=>(a.kind??'car')==='car').map(a=>`${r.id} ${a.id} ${a.colour}`),
      ...(r.parked??[]).filter(p=>p.colour).map(p=>`${r.id} parked ${p.colour}`)
    ]).filter(x=>close(x.slice(-7)));
    expect(found).toEqual([]);
  });

  it('a road user the questions call a blue car is blue',()=>{
    const wrong=ALL_ROUTES.flatMap(r=>r.actors.filter(a=>/\bblue\b/.test(a.name)&&!blue(a.colour)).map(a=>`${r.id} ${a.id} ${a.colour}`));
    expect(wrong).toEqual([]);
  });

  it('nor could a parked car, a van or a practice drive’s car',()=>{
    const drives=Object.values(DRIVES).flatMap(f=>[...f.matchAll(/"colour":\s*"(#[0-9a-f]{6})"/gi)].map(m=>m[1]!.toLowerCase()));
    expect(drives.length).toBeGreaterThan(0);
    expect([...PARKED_CAR_COLOURS,DEFAULT_PAINT,VAN_PAINT,...drives].filter(close)).toEqual([]);
  });
});
