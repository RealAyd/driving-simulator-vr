import {expect,it} from 'vitest';
import {FirstDraws} from '../../src/engine/firstDraws';

type Thing=ConstructorParameters<typeof FirstDraws>[0] extends {draw(few:readonly (infer T)[]):void}?T:never;
const thing=(name:string,program:number,size:number,after=0)=>{let asked=0;return {name,isAnInstance:false,getTotalIndices:()=>size,isReady:()=>++asked>after,subMeshes:[{effect:{uniqueId:program}}]} as unknown as Thing&{name:string}};
/** Frames until it is done: what each drew, the chip taking so many frames over each. */
const run=(first:FirstDraws<Thing>,chip:{left:number;drawn:string[][];early:boolean},shown:Thing[],frames=200)=>{
  const at=first.begin(),shares:number[]=[];let asked=0;
  for(let i=0;i<frames&&first.on;i++){chip.left--;first.step(()=>{asked++;return shown});if(first.on)shares.push(at.share)}
  expect(asked).toBe(1);expect(first.on).toBe(false);expect(chip.early).toBe(false);expect(shares).toEqual([...shares].sort((a,b)=>a-b));
};
const chipOf=(frames:number)=>{const c={left:0,drawn:[] as string[][],early:false,draw(few:readonly Thing[]){c.drawn.push(few.map(t=>(t as Thing&{name:string}).name));c.left=Math.max(0,c.left)+frames;if(c.left>2*frames)c.early=true},waiting:()=>frames?Math.max(0,Math.ceil(c.left/frames)):0};return c};

it('draws the smallest thing of each program the picture shows, once, never more than two waiting at the chip',()=>{
  const chip=chipOf(3),first=new FirstDraws<Thing>(chip);
  run(first,chip,[thing('town',1,9000),thing('kerb',1,30),thing('tree',2,60),thing('late',3,10,4),thing('car',4,500)]);
  expect(chip.drawn.flat().sort()).toEqual(['car','kerb','late','tree']);
});
it('has only what is new to come at the next place',()=>{
  const chip=chipOf(0),first=new FirstDraws<Thing>(chip);
  run(first,chip,[thing('a',1,5),thing('b',2,6)]);chip.drawn.length=0;
  run(first,chip,[thing('c',1,5),thing('d',2,6),thing('e',3,7)]);
  expect(chip.drawn.flat()).toEqual(['e']);
});
it('ends though something is never ready, and can be stopped',()=>{
  const chip=chipOf(0),first=new FirstDraws<Thing>(chip),at=performance.now;let now=0;
  performance.now=()=>now+=1;
  try{run(first,chip,[thing('a',1,5),thing('never',2,6,Infinity)],20000)}finally{performance.now=at}
  expect(chip.drawn.flat()).toEqual(['a']);
  first.begin();first.stop();expect(first.on).toBe(false);
});
