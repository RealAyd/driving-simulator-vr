import {describe,expect,it} from 'vitest';
const {meant}=await import(/* @vite-ignore */ '../../tools/centres/parked_words.mjs' as string) as {meant:(words:string,kerb:Array<{x:number;z:number}>,at:{x:number;z:number},f:{x:number;z:number})=>Array<{k:{x:number}}>};
// The learner at the end of a road, facing north (-z).
const at={x:0,z:0},north={x:0,z:-1},on=(words:string,...cars:Array<[number,number]>)=>meant(words,cars.map(([x,z])=>({x,z})),at,north).map(c=>c.k.x);
describe('words that say a car is parked',()=>{
  it('mean one on the side they name, near enough to be it',()=>{
    const left='Look right, left and right again, then go: the road was clear both ways, and the car along the kerb on the left is parked.';
    expect(on(left,[-20,-8],[20,-8])).toEqual([-20]);
    // (Taken out, and the next one is far along: the words point at nothing.)
    expect(on(left,[-54,-8],[20,-8])).toEqual([]);
    // (The side is the parked car's, not one the rest of the sentence names.)
    expect(on('The car on the left had gone by. The blue car on the right is parked.',[-20,-8],[25,-3])).toEqual([25]);
  });
  it('mean one further off along the learner\'s own road, and one behind where they say so',()=>{
    expect(on('Then turn: nothing was coming. The cars ahead are parked.',[3,-55],[40,40])).toEqual([3]);
    expect(on('Then move off: the white car had gone by, and the blue car behind you is parked.',[0,49],[3,-20])).toEqual([0]);
  });
});
