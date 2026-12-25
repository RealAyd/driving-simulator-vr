import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {kerbClear} from '../../src/decision/kerbClear';
import {layoutRoundabouts,standingBollards} from '../../src/world/roundaboutLayout';
import {loadScene} from './decisionDrive';

/**
 * A splitter island's bollard and the keep-left sign on it stand together or not at all: the sign was taken out of the
 * way of a car and its bollard, white and bare, left in the road (Old Oscott Lane, Birmingham).
 */
const scene=(id:string)=>loadScene(ALL_ROUTES.find(r=>r.scene===id)!);
const signed=(ids:readonly {id:string}[])=>ids.filter(p=>p.id.endsWith('-keep-left')).map(p=>p.id.replace(/-keep-left$/,'')).sort();

describe('keep-left bollards and their signs',()=>{
  // Places where a sign had been taken away: by a place kept clear, and by a road user's way.
  it.each(['birmingham-kingstanding-route-2','hendon-london-route-1','tottenham-route-1','enfield-innova-route-1','birmingham-garretts-green-route-3','upton-route-1'])('stand together: %s',async id=>{
    const {place,signs}=await scene(id),standing=standingBollards(place).map(b=>b.id).sort();
    expect(standing.length).toBeGreaterThan(0);
    expect(signed(signs.panels)).toEqual(standing);
  },60_000);
  it('none stands where a road user drives (Weir Hall Road, Tottenham), and nothing solid is left there',async()=>{
    const {place,signs}=await scene('tottenham-route-1'),standing=new Set(standingBollards(place).map(b=>b.id));
    const gone=layoutRoundabouts(place).bollards.filter(b=>!standing.has(b.id));
    expect(gone.length).toBeGreaterThan(0);
    for(const b of gone)expect(signs.colliders.some(c=>c.id===b.id),b.id).toBe(false);
  },60_000);
  it('the one on Old Oscott Lane, which the car touched as it turned, is gone with its sign',async()=>{
    const {place,signs}=await scene('birmingham-kingstanding-route-2'),there=(q:{x:number;z:number})=>Math.hypot(q.x-114.4,q.z+230)<.2;
    expect(layoutRoundabouts(place).bollards.some(b=>there(b.at))).toBe(true);
    expect(standingBollards(place).some(b=>there(b.at))).toBe(false);
    expect(signs.panels.some(there)).toBe(false);
  },60_000);
  it('a place named to be kept clear takes both away',async()=>{
    const {place}=await scene('birmingham-kingstanding-route-2'),b=layoutRoundabouts(place).bollards[0]!;
    expect(standingBollards({...place,kerbClear:[...kerbClear('birmingham-kingstanding-route-2'),b.at]}).some(q=>q.id===b.id)).toBe(false);
  },60_000);
});
