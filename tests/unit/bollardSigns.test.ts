import {describe,expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {kerbClear} from '../../src/decision/kerbClear';
import {layoutRoundabouts,standingBollards} from '../../src/world/roundaboutLayout';
import {sampleRoad} from '../../src/world/roadGeometry';
import {loadScene,segDistance} from './decisionDrive';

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
  it('one in the way of a car at the nose stands further back in the hatching (Old Oscott Lane, which the car touched as it turned)',async()=>{
    const {place,signs}=await scene('birmingham-kingstanding-route-2'),all=layoutRoundabouts(place);
    const b=all.bollards.find(q=>Math.hypot(q.at.x-114.4,q.at.z+230)<.2)!,now=standingBollards(place).find(q=>q.id===b.id)!,s=all.splitters.find(q=>`${q.id}-bollard`===b.id)!;
    expect(now.at).not.toEqual(b.at);
    // (On the road's middle, between the hatching's two ends; its sign and what is solid with it.)
    const on=sampleRoad(s.road,now.at.x,now.at.z);
    expect(on.distance).toBeLessThan(.05);
    expect((on.along-s.noseAlong)/(s.tailAlong-s.noseAlong)).toBeGreaterThan(0);expect((on.along-s.noseAlong)/(s.tailAlong-s.noseAlong)).toBeLessThan(.5);
    expect(signs.panels.find(p=>p.id===`${b.id}-keep-left`)).toMatchObject(now.at);
    expect(signs.colliders.find(c=>c.id===b.id)!.position).toMatchObject(now.at);
  },60_000);
  it('none stands where a road user drives (Weir Hall Road, Tottenham), and nothing solid is left there',async()=>{
    const {place,signs}=await scene('tottenham-route-1'),standing=new Set(standingBollards(place).map(b=>b.id));
    const gone=layoutRoundabouts(place).bollards.filter(b=>!standing.has(b.id));
    expect(gone.length).toBeGreaterThan(0);
    for(const b of gone)expect(signs.colliders.some(c=>c.id===b.id),b.id).toBe(false);
  },60_000);
  it('nor over a car\'s way further back: every one is clear of where road users drive',async()=>{
    const {place}=await scene('worcester-route-1'),ways=place.gather!.driven;
    for(const b of standingBollards(place))for(const w of ways)expect(Math.min(...w.slice(1).map((p,i)=>segDistance(w[i]!,p,b.at))),b.id).toBeGreaterThan(.95);
  },60_000);
  it('a place named to be kept clear moves both or takes both away',async()=>{
    const {place}=await scene('birmingham-kingstanding-route-2'),b=layoutRoundabouts(place).bollards[0]!;
    const now=standingBollards({...place,kerbClear:[...kerbClear('birmingham-kingstanding-route-2'),b.at]}).find(q=>q.id===b.id);
    expect(!now||Math.hypot(now.at.x-b.at.x,now.at.z-b.at.z)>1).toBe(true);
  },60_000);
});
