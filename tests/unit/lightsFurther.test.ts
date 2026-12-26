import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {junctionMouths} from '../../src/world/junctionControls';
import {loadScene} from './decisionDrive';

const has=async(id:string,mouth:string)=>junctionMouths((await loadScene(ALL_ROUTES.find(r=>r.id===id)!)).place).some(m=>m.id===mouth&&m.edge?.length!==0);

// The map cuts the road up a few metres from the junction, and the lights 23 m back stood on the next piece: a give way line was painted
// past them, in the middle of the junction.
it('Swansea 1, Fabian Way: no give way line past the junction\'s lights',async()=>{
  expect(await has('swansea-1','mouth-tertiary-957264352-end')).toBe(false);
},120_000);
// The lights there are a crossing's: whoever goes on to the roundabout after it still gives way.
it('Aylesbury 1, Bicester Road: the give way line of the roundabout stays past the crossing\'s lights',async()=>{
  expect(await has('aylesbury-1','mouth-bicester-road-897670078-end')).toBe(true);
},120_000);
