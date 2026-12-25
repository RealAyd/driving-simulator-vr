// Writes content/locations/practice-car-park.json: the made-up supermarket car park for the bay parking drills.
// Run: node --experimental-strip-types tools/carpark/make-car-park.mjs  (deterministic: the same file every time).
// Layout (local metres, x east, z = -north): two blocks of bays, each a 16.6 m "road" (a 7 m aisle between two rows of
// 2.5 x 4.8 m bays), joined by cross aisles at both ends, a planted island between them, the shop to the west and a
// terrace of houses to the east. The practice bay is in the right-hand row of the first aisle, empty, with cars either
// side; the learner starts in the aisle facing it.
import {writeFileSync} from 'node:fs';
import {CAR_MODELS,PARKED_CAR_COLOURS,driveCarModels,parkedSize,useVehicleSet} from '../../src/assets/carSpecs.ts';

const BAY={width:2.5,depth:4.8},AISLE=7,HALF=AISLE/2+BAY.depth;            // 8.3 m from the aisle's middle to the bay ends
const BLOCKS=[{id:'aisle-a',x:0},{id:'aisle-b',x:27}],END=44,ROWS=31,FIRST=-37.5;
const PRACTICE={block:'aisle-a',side:1,z:7.5};
let seed=20261204;
const rnd=()=>{seed|=0;seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const r2=v=>Math.round(v*1000)/1000;

const roads=BLOCKS.map(b=>({id:b.id,name:'Car park',centreline:[{x:b.x,z:END},{x:b.x,z:-END}],
  lanes:{count:4,width:r2(HALF*2/4)},surfaceHeight:0,pavementWidth:2,kerbHeight:.12,markings:{centre:'none',edges:false}}));
for(const [id,z] of [['cross-north',-END],['cross-south',END]])
  roads.push({id,name:'Car park',centreline:[{x:-HALF-2,z},{x:27+HALF+2,z}],lanes:{count:2,width:3.5},surfaceHeight:0,pavementWidth:2,kerbHeight:.12,markings:{centre:'none',edges:false}});

// Parked cars: those of the streets (the set the app draws: src/assets/carSpecs.ts) that fit a bay, at their parked sizes
// and in the streets' colours. Not the earlier set's two: close by, as here, they read as one colour all over.
useVehicleSet('traffic');
const MODELS=driveCarModels().filter(id=>id.startsWith('tc-')).map(id=>{const s=parkedSize(CAR_MODELS[id]);return [id,r2(s.width),r2(s.length),r2(s.height)]});
const COLOURS=PARKED_CAR_COLOURS;
// The two beside the practice bay, seen closest: the models drawn best close by, and neither blue like the learner's car.
const BESIDE=[['tc-minivan','#8e1f1f'],['tc-saloon','#2f4a3a']];
const bays=[],blocks=[];
for(const b of BLOCKS)for(const side of [-1,1])for(let k=0;k<ROWS;k++){
  const z=FIRST+k*BAY.width,x=b.x+side*(AISLE/2+BAY.depth/2);
  const id=`${b.id}-${side<0?'w':'e'}${k+1}`;
  const practice=b.id===PRACTICE.block&&side===PRACTICE.side&&Math.abs(z-PRACTICE.z)<.01;
  // Blue badge bays by the shop's door (the first aisle's left-hand row, the middle).
  const disabled=b.id==='aisle-a'&&side<0&&Math.abs(z)<4;
  bays.push({id,position:{x:r2(x),z:r2(z)},headingDeg:side>0?90:270,width:BAY.width,depth:BAY.depth,...(disabled?{kind:'disabled'}:{}),...(practice?{practice:true}:{})});
  // The practice bay is empty, its neighbours taken; elsewhere about three in four are.
  const near=b.id===PRACTICE.block&&side===PRACTICE.side&&Math.abs(z-PRACTICE.z)<=BAY.width+.01;
  if(practice||(!near&&rnd()>(disabled?.35:.74)))continue;
  const beside=near?BESIDE[z<PRACTICE.z?0:1]:null,drawn=MODELS[Math.floor(rnd()*MODELS.length)];
  const [model,w,len,h]=beside?MODELS.find(m=>m[0]===beside[0]):drawn;
  // Most in nose first, some reversed in; a little off the bay's middle, as people park.
  const reversed=rnd()<.3,skew=(rnd()-.5)*2;
  const inset=BAY.depth/2-len/2-.25;   // their fronts (or backs) a little short of the bay's end
  const colour=COLOURS[Math.floor(rnd()*COLOURS.length)];
  blocks.push({id:`bay-car-${id}`,kind:'parked-vehicle',vehicleModel:model,colour:beside?.[1]??colour,
    position:{x:r2(x+side*Math.max(0,inset)),z:r2(z+(rnd()-.5)*.16)},
    headingDeg:r2((side>0?90:270)+(reversed?180:0)+skew),size:{width:w,depth:len,height:h}});
}

const buildings=[
  // The supermarket along the west side, its front (and door) facing the first aisle.
  {id:'shop',footprint:[{x:-14,z:-36},{x:-14,z:36},{x:-46,z:36},{x:-46,z:-36}],height:8,levels:2,heightSource:'estimated',use:'shop',name:'Market Hall Foods',business:'supermarket',source:'approximate',roof:'flat'},
  // A terrace of houses beyond the second aisle (the east side).
  ...Array.from({length:9},(_,i)=>({id:`terrace-${i+1}`,footprint:[{x:40,z:-40+i*9},{x:40,z:-40+(i+1)*9-.2},{x:49,z:-40+(i+1)*9-.2},{x:49,z:-40+i*9}],height:8.5,levels:2,heightSource:'estimated',use:'residential',source:'approximate',roof:'pitched'})),
  // Beyond the cross aisles: offices to the north, a low parade to the south.
  {id:'offices',footprint:[{x:-8,z:-54},{x:30,z:-54},{x:30,z:-70},{x:-8,z:-70}],height:11,levels:3,heightSource:'estimated',use:'office',source:'approximate',roof:'flat'},
  {id:'parade',footprint:[{x:-8,z:54},{x:-8,z:66},{x:30,z:66},{x:30,z:54}],height:6.5,levels:2,heightSource:'estimated',use:'shop',name:'Station Parade',business:'cafe',source:'approximate',roof:'pitched'}
];
// Trees on the island between the aisles, and round the edge (none just behind the practice bay: the raised view
// looks down from over the island there).
const trees=[];
for(let z=-36;z<=36;z+=9)if(Math.abs(z-PRACTICE.z)>6)trees.push({x:13.5,z});
for(const z of [-30,-10,10,30])trees.push({x:36.8,z});
const areas=[{kind:'green',polygon:[{x:10.3,z:-40.5},{x:16.7,z:-40.5},{x:16.7,z:40.5},{x:10.3,z:40.5}]}];

// Keeping left in the aisle (4.8 m from the right-hand row's bays: room to swing into one), facing north.
const spawnZ=30,spawnX=AISLE/2-4.8;
const location={schemaVersion:2,id:'practice-car-park',name:'Supermarket car park',fidelity:'representative',drivingSide:'left',
  description:'A made-up UK supermarket car park for the bay parking drills: two aisles of 2.5 x 4.8 m bays with parked cars, a planted island, lamp columns, the shop on one side and houses on the other. Not a real place.',
  sources:[{title:'Authored layout (tools/carpark/make-car-park.mjs)',licence:'Project-owned',notes:'Bay size 2.5 x 4.8 m and a 7 m aisle, as in UK car park design guidance. Buildings are placeholders; parked cars use the project\'s own vehicle models.'}],
  reviewStatus:'unreviewed',roads,blocks,bays,buildings,trees,ground:'grass',areas,townLampSpacing:24,
  spawn:{position:{x:r2(spawnX),z:spawnZ},headingDeg:0,roadId:'aisle-a'}};
writeFileSync(new URL('../../content/locations/practice-car-park.json',import.meta.url),JSON.stringify(location,null,1)+'\n');
console.log(`${bays.length} bays, ${blocks.length} parked cars`);
