import {describe,expect,it} from 'vitest';
import {parseLocation,type Location,type Road} from '../../src/contracts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {junctionMouths} from '../../src/world/junctionControls';
import {prepareRoundabouts} from '../../src/world/roundabouts';

const node=(m:string)=>import(/* @vite-ignore */ m);
async function place(scene:string):Promise<Location>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync}=await node('node:fs');
  const l=parseLocation(JSON.parse(gunzipSync(readFileSync(`public/scenes/${scene}.json.gz`)).toString()).location);
  prepareRoundabouts(l);centralReservations(l);return l;
}
/** The roads with a line at their end or start, by the mouth's id. */
const lines=(l:Location)=>new Set(junctionMouths(l).filter(m=>m.edge?.length!==0).map(m=>m.id));
const with_=(l:Location,change:(r:Road)=>Road,more:Road[]=[]):Location=>({...l,roads:[...l.roads.map(change),...more]});

describe('a one-way road that only goes on ahead gives way to nobody beside its own other carriageway',()=>{
  it('no line: Belvedere, Woolwich Road; Paisley, Pegasus Avenue; Slough, High Street; Stafford, Chell Road',async()=>{
    for(const [scene,id] of [['belvedere-london-route-1','mouth-woolwich-road-34068976-end'],['paisley-route-1','mouth-pegasus-avenue-1441858977-end'],['slough-london-route-1','mouth-high-street-775537001-end'],['stafford-route-2','mouth-chell-road-4785299-end']] as const)
      expect(lines(await place(scene)).has(id),id).toBe(false);
  });
  it('a side road, a slip road joining and a one-way road that ends at another keep theirs',async()=>{
    const has=lines(await place('belvedere-london-route-1')),slips=lines(await place('derby-alvaston-route-1'));
    for(const id of ['mouth-hadlow-road-5173134-start','mouth-langley-road-5173136-start','mouth-conference-road-32396127-end','mouth-st-josephs-court-34069127-end'])expect(has.has(id),id).toBe(true);
    for(const id of ['mouth-raynesway-107249572-end','mouth-unclassified-501747873-end'])expect(slips.has(id),id).toBe(true);
  });
  it('the same end has its line where the road beside it runs the same way, is another street, or somebody joins there',async()=>{
    const l=await place('belvedere-london-route-1'),own='mouth-woolwich-road-34068976-end',beside='woolwich-road-34069064',end=l.roads.find(r=>r.id==='woolwich-road-34068976')!.centreline.at(-1)!;
    const turned=with_(l,r=>r.id===beside?{...r,centreline:[...r.centreline].reverse()}:r);
    const other=with_(l,r=>r.id===beside?{...r,name:'Another Road'}:r);
    const joined=with_(l,r=>r,[{...l.roads.find(r=>r.id===beside)!,id:'joins',name:'Joining Road',centreline:[{x:end.x+5,z:end.z+30},{x:end.x,z:end.z}]}]);
    for(const [what,place] of Object.entries({turned,other,joined}))expect(lines(place).has(own),what).toBe(true);
  });
});
