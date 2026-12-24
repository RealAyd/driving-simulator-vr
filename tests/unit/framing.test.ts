import {describe,expect,it} from 'vitest';
import {frameQuestion,onScreen,shotEye,type Frame,type Free,type Lens,type Tall} from '../../src/decision/framing';

/** The screens the Simulator is used on: a phone on its side with the panel at the left, one held upright with the panel
 * underneath, and a computer. */
const lens=(w:number,h:number):Lens=>({halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*h/w)});
const SCREENS:Array<[string,Free,Lens]>=[
  ['phone on its side',{left:2*381/844-1,right:1,bottom:-1,top:1-120/390},lens(844,390)],
  ['phone upright',{left:-1,right:1,bottom:.1,top:1-120/844},lens(390,844)],
  ['computer',{left:2*345/1280-1,right:1,bottom:-1,top:1-120/720},lens(1280,720)]
];
const CAR=[-.95,.95].flatMap(x=>[-2.25,2.25].flatMap(z=>[0,1.55].map(y=>({x,y,z}))));

describe('the picture at a question',()=>{
  // (Ahead is negative z.) Where the road user is, and the framing the place was given.
  const cases:Array<[string,Frame,{x:number;z:number}]>=[
    ['from the right at a junction',{yaw:-60,pitch:40,shift:-4},{x:34,z:-3}],
    ['from the right, along a road that slants back',{yaw:-60,pitch:40,shift:-4},{x:27,z:13}],
    ['from the left at a junction',{yaw:60,pitch:32},{x:-30,z:-4}],
    ['oncoming',{yaw:0,pitch:28},{x:3,z:-45}],
    ['stepping out ahead, on the left',{yaw:0,pitch:28},{x:-6,z:-26}],
    ['a cyclist from behind',{yaw:-170,pitch:26},{x:1.5,z:21}]
  ];
  for(const [screen,free,l] of SCREENS)for(const [what,frame,at] of cases)it(`shows the car and the road user, ${what} (${screen})`,()=>{
    const shot=frameQuestion(frame,{at,meets:{x:0,z:-6},way:[{x:0,z:-4},{x:0,z:-8}]},free,l);
    expect(shot).not.toBeNull();
    const eye=shotEye(shot!);
    for(const p of [...CAR,{x:at.x,y:.1,z:at.z},{x:at.x,y:1.6,z:at.z}]){
      const q=onScreen(eye,shot!.look,p,l)!;
      expect(q).not.toBeNull();
      expect(q.x).toBeGreaterThan(free.left);expect(q.x).toBeLessThan(free.right);
      expect(q.y).toBeGreaterThan(free.bottom);expect(q.y).toBeLessThan(free.top);
    }
    // The sky line is in the picture: the street is seen, not only the road.
    const f=shot!.look,down=Math.atan2(eye.y-f.y,Math.hypot(f.x-eye.x,f.z-eye.z));
    expect(Math.tan(down)/Math.tan(l.halfUp)).toBeLessThan(1);
  });

  it('goes to the side a building does not hide the road user from',()=>{
    const [,free,l]=SCREENS[0]!,at={x:30,z:-3},frame={yaw:-60,pitch:30};
    // A house on the corner to the right, between a camera behind the car and the road to the right.
    const house:Tall={x:12,z:9,halfWidth:7,halfDepth:6,heading:0,height:8,from:0};
    const shot=frameQuestion(frame,{at},free,l,[house])!,eye=shotEye(shot);
    for(let k=0;k<=40;k++){const x=eye.x+(at.x-eye.x)*k/40,z=eye.z+(at.z-eye.z)*k/40;expect(Math.abs(x-house.x)<house.halfWidth&&Math.abs(z-house.z)<house.halfDepth).toBe(false)}
  });

  it('keeps a lamp post from across the car',()=>{
    const [,free,l]=SCREENS[0]!,at={x:1.5,z:21},frame={yaw:-170,pitch:26},bare=frameQuestion(frame,{at},free,l)!,eye=shotEye(bare);
    // A post right between the car and where the camera would be.
    const post:Tall={x:eye.x*.6,z:eye.z*.6,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true};
    const across=(e:{x:number;z:number})=>{const d=Math.hypot(e.x,e.z);return Math.abs((post.x*e.z-post.z*e.x)/d)<.3&&(post.x*e.x+post.z*e.z)/d>0};
    expect(across(eye)).toBe(true);
    expect(across(shotEye(frameQuestion(frame,{at},free,l,[post])!))).toBe(false);
  });
});
