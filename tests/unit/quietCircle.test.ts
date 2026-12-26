import {describe,expect,it} from 'vitest';
import {disturbs,type Nearby} from './decisionDrive';

/** The drives' check that nobody else is in a question's picture (decisionDrive.ts, disturbs): the learner at (0, 0), its way up the road. */
describe('an everyday vehicle in a circle kept quiet',()=>{
  const car={x:0,z:0,heading:0},way=Array.from({length:45},(_,i)=>({x:0,z:-i})),line=(x:number,z:number,dx:number,dz:number,n=30)=>Array.from({length:n},(_,i)=>({x:x+dx*i,z:z+dz*i}));
  const one=(o:Partial<Nearby>):Nearby=>({x:0,z:-20,heading:Math.PI,speed:5,halfWidth:.95,halfLength:2.2,way:[],...o});
  // (The one asked about: coming from the right along the road ahead, 16 m short of the learner's way, two seconds off.)
  const who={x:18,z:-10,meets:16,speed:8};
  it('counts on the learner\'s own road ahead, standing or coming the other way',()=>{
    expect(disturbs(one({x:3,speed:0}),car,way,who)).toBe('on the road');
    expect(disturbs(one({x:3,way:line(3,-20,0,1)}),car,way,null)).toBe('on the road');
    // (A cyclist by the far kerb. Wanstead 1, the High Street zebra.)
    expect(disturbs(one({x:4.6,halfWidth:.35,halfLength:.9,way:line(4.6,-20,0,1)}),car,way,null)).toBe('on the road');
  });
  it('counts coming into the learner\'s lane before the one asked about, and not after it',()=>{
    const first=one({x:-8,z:-10,heading:Math.PI/2,speed:8,way:line(-8,-10,1,0)}),next=one({x:30,z:-10,heading:-Math.PI/2,speed:8,way:line(30,-10,-1,0,40)});
    expect(disturbs(first,car,way,who)).toBe('comes first');
    expect(disturbs(next,car,way,who)).toBeNull();
  });
  it('counts coming soon where nobody is to be waited for, standing at its line too',()=>{
    expect(disturbs(one({x:30,z:-10,speed:8,way:line(30,-10,-1,0,40)}),car,way,null)).toBe('comes first');
    expect(disturbs(one({x:12,z:-10,speed:0,way:line(12,-10,-1,0)}),car,way,null)).toBe('comes first');
    expect(disturbs(one({x:12,z:-10,speed:0,way:line(12,-10,1,0)}),car,way,null)).toBeNull();
  });
  it('counts between the learner and the one asked about, hiding it',()=>{
    expect(disturbs(one({x:9,z:-5,heading:0,speed:0,way:line(9,-5,0,1)}),car,way,who)).toBe('hides');
    expect(disturbs(one({x:9,z:5,heading:0,speed:0,way:line(9,5,0,1)}),car,way,who)).toBeNull();
  });
  it('counts on the move ahead, nearer than the one still to come, though it is later in the lane',()=>{
    // (Colchester 2, Blackheath: across the learner's front from the left, with the black car on its way from the right.)
    const across=one({x:-8,z:-3,heading:.2,speed:7.5,way:line(-8,-3,.2,-1)});
    expect(disturbs(across,car,way,who)).toBe('nearer');
    expect(disturbs({...across,speed:0},car,way,who)).toBeNull();
    expect(disturbs({...across,z:3},car,way,who)).toBeNull();
    expect(disturbs({...across,x:-30},car,way,who)).toBeNull();
    // (The one asked about has gone by: "go".)
    expect(disturbs(across,car,way,{...who,meets:null})).toBeNull();
  });
  it('does not count in the next street, or giving way on a roundabout off the learner\'s way',()=>{
    expect(disturbs(one({x:-17,z:-12,speed:8,way:line(-17,-12,0,1)}),car,way,null)).toBeNull();
    expect(disturbs(one({x:-6,z:-14,speed:0,way:line(-6,-14,0,-1)}),car,way,who)).toBeNull();
  });
});
