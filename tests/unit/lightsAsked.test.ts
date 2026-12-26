import {describe,expect,it} from 'vitest';
import {decisionPath} from '../../src/decision/plan';
import {ALL_ROUTES} from '../../src/decision/routes';
import {withStops} from '../../src/decision/stopLines';
import {TrafficSignals} from '../../src/world/trafficSignals';
import {loadScene} from './decisionDrive';

/** A question about lights is about the car's own, near enough to make out (tools/centres/lights_seen.mjs looks at every route). */
async function asked(id:string,scenario:string){
  const written=ALL_ROUTES.find(r=>r.id===id)!,{place,keepClear}=await loadScene(written),path=decisionPath(place,written,keepClear)!;
  const c=withStops(place,written,path).challenges.find(c=>c.id===scenario)!,stops=new TrafficSignals(place).stops,at=c.lights!;
  const off=(s:(typeof stops)[number])=>Math.hypot(s.lane.x-at.x,s.lane.z-at.z),own=[...stops].sort((a,b)=>off(a)-off(b))[0]!;
  const from=(stage:string)=>{const p=c.place[stage]?.pause.at;return p&& {far:Math.hypot(p.x-at.x,p.z-at.z),ahead:((at.x-p.x)*Math.sin(own.heading)-(at.z-p.z)*Math.cos(own.heading))}};
  return {off:off(own),from};
}
describe('the lights a question is about',()=>{
  it.each([
    ['northwich-1','winnington-lane-lights','the same'],
    ['southampton-maybush-1','romsey-crossing','the line of the way back was nearer; asked 78 m off'],
    ['hinckley-1','brookside-lights','the car stood at a line half a kilometre on'],
    ['portsmouth-1','western-road-lights','its point 31 m past the line'],
    ['guildford-1','moorfield-lights','the line moved back from where the map had it'],
    ['birmingham-kingstanding-4','kingstanding-lights','a line inside the junction was nearer its point'],
    ['grantham-somerby-3','barrowby-crossing','asked 86 m off']
  ])('%s, %s: the line the car comes to (%s)',async(id,scenario)=>{
    const {off,from}=await asked(id,scenario);
    expect(off).toBeLessThan(3);
    // (Turning green with someone still crossing, it is asked at the line alone.)
    const first=from('approach'),last=from('clear')??from('green')!;
    if(first){expect(first.far).toBeLessThan(47);expect(first.ahead).toBeGreaterThan(10)}
    expect(last.far).toBeLessThan(6);expect(last.ahead).toBeGreaterThan(0);
  },120_000);
  // (Its point in the middle of a wide junction: none were held. Asked once now, the lights changing with the car almost at the line.)
  it('cambridge-brookmount-court-1, hedges-drive-lights: the line the car comes to, asked close to it',async()=>{
    const {off,from}=await asked('cambridge-brookmount-court-1','hedges-drive-lights'),at=from('amber')!;
    expect(off).toBeLessThan(3);expect(at.far).toBeLessThan(12);expect(at.ahead).toBeGreaterThan(5);
  },120_000);
});
