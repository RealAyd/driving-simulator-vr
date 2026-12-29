import {expect,it} from 'vitest';
import {DIFFICULTIES} from '../../src/app/difficulty';
import {parseLocation} from '../../src/contracts';
import {centreMap} from '../../src/generator/centreMaps';
import {planMock} from '../../src/test/examiner';
import {RoadNetwork} from '../../src/test/route';
import {centralReservations} from '../../src/world/dualCarriageway';
import {closeRoadEnds} from '../../src/world/roadEnds';
import {prepareRoundabouts} from '../../src/world/roundabouts';
import {settleSpawn} from '../../src/world/settleSpawn';

const node=(m:string)=>import(/* @vite-ignore */ m);

// The pages search engines read send visitors to a mock test only where there is one worth the name: at the others the
// examiner has a direction or two, or none, before the end. (If a centre's map has changed: write the list this test wants.)
it('tools/site/short-mock-tests.json names the centres whose mock test has fewer than three directions',async()=>{
  const {gunzipSync}=await node('node:zlib'),{readFileSync,readdirSync}=await node('node:fs');
  const short:string[]=[];
  for(const file of (readdirSync('public/centres') as string[]).filter(f=>f.endsWith('.json.gz'))){
    const read=(f:string)=>JSON.parse(gunzipSync(readFileSync(`public/${f}`)).toString()),pack=read(`centres/${file}`),map=centreMap(pack.centre);
    // (On the bigger map its mock test is on, where it has one: generator/centreMaps.ts.)
    const l=parseLocation(map?.scene?read(`scenes/${map.scene}.json.gz`).location:pack.location);
    if(map){const [x,z,headingDeg,roadId]=map.start;l.spawn={position:{x,z},headingDeg,roadId}}
    // (The streets as the app prepares them: main.ts, openArea and useLocation.)
    prepareRoundabouts(l);centralReservations(l);closeRoadEnds(l);settleSpawn(l);
    const net=new RoadNetwork(l),at=net.locate(l.spawn.position.x,l.spawn.position.z,l.spawn.headingDeg*Math.PI/180);
    if(!at||planMock(net,at,DIFFICULTIES.standard.mockMetres,1).steps.length<3)short.push(pack.centre);
  }
  expect((JSON.parse(readFileSync('tools/site/short-mock-tests.json','utf8')) as string[]).sort()).toEqual(short.sort());
},600_000);
