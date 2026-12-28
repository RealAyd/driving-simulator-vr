import type {Location,Pose,Vec2} from '../../src/contracts';
import type {StreetLayout} from '../../src/world/streetscape';
import {kindOf} from '../../src/world/trees';
import {describe,expect,it} from 'vitest';
import {BUS_SIZE,BUS_TALL} from '../../src/actors/bus';
import {BUS_MODELS} from '../../src/assets/carSpecs';
import {frameQuestion,fromCar,inTheWay,leaveOut,lensOf,lightsInTheWay,mouthOf,onScreen,shotEye,standsBetween,tallThings,type Frame,type Free,type Lens,type Shot,type Tall} from '../../src/decision/framing';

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
      const q=onScreen(eye,shot!.look,p,lensOf(shot!,l))!;
      expect(q).not.toBeNull();
      expect(q.x).toBeGreaterThan(free.left);expect(q.x).toBeLessThan(free.right);
      expect(q.y).toBeGreaterThan(free.bottom);expect(q.y).toBeLessThan(free.top);
    }
    // The sky line is in the picture: the street is seen, not only the road.
    const f=shot!.look,down=Math.atan2(eye.y-f.y,Math.hypot(f.x-eye.x,f.z-eye.z));
    expect(Math.tan(down)/Math.tan(lensOf(shot!,l).halfUp)).toBeLessThan(1);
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

  it('sees round a tree\'s trunk and a telegraph pole, near the one asked about as near the car (Tottenham 2, the A10 lights)',()=>{
    const layout={trees:[{x:3,z:4,height:10,radius:2}],items:[{kind:'pole',x:-3,z:4},{kind:'bench',x:0,z:0}],colliders:[],lamps:[]} as unknown as StreetLayout;
    const things=tallThings({blocks:[]} as unknown as Location,layout),at=(x:number)=>things.filter(t=>t.x===x&&t.thin&&t.from===0);
    expect([at(3).length,at(-3).length,at(0).length]).toEqual([1,1,0]);
    const [,free,l]=SCREENS[1]!,who={x:-9,z:-23},frame={yaw:25,pitch:32},eye=shotEye(frameQuestion(frame,{at:who},free,l)!);
    const trunk={...at(3)[0]!,x:eye.x+(who.x-eye.x)*.85,z:eye.z+(who.z-eye.z)*.85};
    const car={position:{x:0,y:0,z:0},heading:0} as Pose,kept=fromCar(car,{at:who},[trunk]).tall;
    const off=(e:{x:number;z:number})=>{const dx=who.x-e.x,dz=who.z-e.z,n=Math.hypot(dx,dz);return Math.abs(((trunk.x-e.x)*dz-(trunk.z-e.z)*dx)/n)};
    expect(off(eye)).toBeLessThan(.05);
    // (Seen past it, or the picture taken without it.)
    const shot=frameQuestion(frame,{at:who},free,l,kept)!;
    expect(off(shotEye(shot))>.25||leaveOut(shot,{at:who},free,l,kept).has(trunk.out!)).toBe(true);
    // (One with no name of its own cannot be left out: the camera goes round it.)
    expect(off(shotEye(frameQuestion(frame,{at:who},free,l,kept.map(({out:_,...t})=>t))!))).toBeGreaterThan(.25);
  });

  const sees=(shot:Shot,p:{x:number;y:number;z:number},free:Free,l:Lens)=>{const q=onScreen(shotEye(shot),shot.look,p,lensOf(shot,l));return !!q&&q.x>=free.left&&q.x<=free.right&&q.y>=free.bottom&&q.y<=free.top?q:null};
  const high=(shot:Shot,at:{x:number;z:number},l:Lens,h:number,foot=0,top=1.7)=>{const u=lensOf(shot,l),e=shotEye(shot),q=(y:number)=>onScreen(e,shot.look,{...at,y},u)!.y;return (q(top)-q(foot))*h/2};

  it('keeps the light whose colour the question says in the picture, with nothing before it (Chertsey 2, Abbots Way)',()=>{
    const [,free,l]=SCREENS[0]!,at={x:-9,z:-26},lamp={x:4,z:-30,y:2.6},frame={yaw:0,pitch:40,shift:4},s=(told:boolean)=>({at,way:[{x:0,z:-4},{x:0,z:-8}],also:[{...lamp,...(told?{told}:{})}]});
    const eye=shotEye(frameQuestion(frame,s(false),free,l)!),van:Tall={x:eye.x+(lamp.x-eye.x)*.75,z:eye.z+(lamp.z-eye.z)*.75,halfWidth:.7,halfDepth:.7,heading:0,height:6,from:0,small:true};
    const shot=frameQuestion(frame,s(true),free,l,[van])!;
    expect(standsBetween(eye,lamp,[van])).toBe(true);
    expect(standsBetween(shotEye(shot),lamp,[van])).toBe(false);expect(sees(shot,lamp,free,l)).not.toBeNull();
    // (From its front: from beside it, only its back was in the picture. Uxbridge 2, the test centre.)
    const beside={at:{x:-2.6,z:-5},up:[2.1,3.05] as const,also:[{x:-2.6,z:-5,y:2.6,told:true}]},e=shotEye(frameQuestion({yaw:75,pitch:52,shift:-6},beside,free,l)!);
    expect(e.z+5).toBeGreaterThan(.3*Math.hypot(e.x+2.6,e.z+5)-1e-6);
    // (And what can be left out of the picture is, before it.)
    const post={...van,out:'lamp-1',thin:true,halfWidth:.2,halfDepth:.2,small:false};
    expect(leaveOut({...frameQuestion(frame,s(false),free,l)!},s(true),free,l,[post]).has('lamp-1')).toBe(true);
  });

  it('keeps a lamp post right at the camera out of the picture, though it covers nobody (Tilbury 1, the mini-roundabout: a bar from top to bottom)',()=>{
    const [,free,l]=SCREENS[1]!,at={x:6,z:-14},frame={yaw:0,pitch:26},bare=frameQuestion(frame,{at},free,l)!,eye=shotEye(bare);
    const post:Tall={x:eye.x-1.6,z:eye.z-3.5,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true};
    const bar=(s:Shot)=>[.3,1.5,3,4.5,6].some(y=>{const q=onScreen(shotEye(s),s.look,{x:post.x,y,z:post.z},lensOf(s,l));return !!q&&Math.abs(q.x)<1&&q.y>free.bottom&&q.y<free.top});
    expect(bar(bare)).toBe(true);
    expect(bar(frameQuestion(frame,{at},free,l,[post])!)).toBe(false);
  });

  it('never stands the camera at a lamp post (Maidstone 1, Loose Road: its lamp cut through by the lens)',()=>{
    const [,free,l]=SCREENS[1]!,at={x:-1.5,z:-30},frame={yaw:-15,pitch:28},eye=shotEye(frameQuestion(frame,{at,up:[0,.5]},free,l)!);
    const post:Tall={x:eye.x+1.2,z:eye.z+1.2,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true},now=shotEye(frameQuestion(frame,{at,up:[0,.5]},free,l,[post])!);
    expect(Math.hypot(now.x-post.x,now.z-post.z)).toBeGreaterThan(2.5);
  });

  it('knows the arm of a lamp post, out over the road (Aberfeldy 1, Taybridge Drive)',()=>{
    const things=tallThings({blocks:[]} as never,{colliders:[],trees:[],lamps:[{x:10,z:0,heading:-Math.PI/2,y:0}]} as never),arm=things.find(t=>t.small)!;
    expect(arm.x).toBeLessThan(9.6);expect(arm.z).toBeCloseTo(0);expect(arm.from).toBeGreaterThan(5);
    const [,free,l]=SCREENS[1]!,at={x:22,z:-5},frame={yaw:-60,pitch:32},bare=frameQuestion(frame,{at},free,l)!,eye=shotEye(bare),f=bare.look,n=Math.hypot(f.x-eye.x,f.z-eye.z);
    const near={...arm,x:eye.x+(f.x-eye.x)/n*2.5,z:eye.z+(f.z-eye.z)/n*2.5,from:eye.y-1.2,height:eye.y-.9},shot=frameQuestion(frame,{at},free,l,[near])!,now=shotEye(shot);
    expect(Math.hypot(now.x-near.x,now.z-near.z)>3||leaveOut(shot,{at},free,l,[near]).has(near.out!)).toBe(true);
    const {out:_,...fixed}=near,past=shotEye(frameQuestion(frame,{at},free,l,[fixed])!);
    expect(Math.hypot(past.x-near.x,past.z-near.z)).toBeGreaterThan(3);
  });

  it('draws what is far off closer: someone 45 m away on an upright phone is big enough to make out, the car still whole',()=>{
    const [,free,l]=SCREENS[1]!,at={x:-4,z:-45},shot=frameQuestion({yaw:0,pitch:28},{at},free,l)!;
    expect(high(shot,at,l,844)).toBeGreaterThan(15);
    for(const p of CAR)expect(sees(shot,p,free,l)).not.toBeNull();
  });

  for(const [screen,free,l] of SCREENS)it(`with nobody in the question, shows the lights it is about, large enough for their colour, and the sky line in the upper part (${screen})`,()=>{
    const at={x:-2.6,z:-24},shot=frameQuestion({yaw:0,pitch:17},{at,up:[2.1,3.05]},free,l,lightsInTheWay([at]))!,h=screen==='phone upright'?844:screen==='computer'?720:390;
    for(const y of [2.1,3.05])expect(sees(shot,{...at,y},free,l)).not.toBeNull();
    expect(high(shot,at,l,h,2.1,3.05)).toBeGreaterThan(12);
    const e=shotEye(shot),down=Math.atan2(e.y-shot.look.y,Math.hypot(shot.look.x-e.x,shot.look.z-e.z)),line=Math.tan(down)/Math.tan(lensOf(shot,l).halfUp);
    expect((free.top-line)/(free.top-free.bottom)).toBeLessThan(.34);
  });

  it('keeps a name plate, a person and a parked van from in front of the car and whoever is asked about',()=>{
    const [,free,l]=SCREENS[1]!,at={x:22,z:-5},frame={yaw:-60,pitch:32},bare=shotEye(frameQuestion(frame,{at},free,l)!);
    const between=(p:{x:number;z:number},k:number)=>({x:bare.x+(p.x-bare.x)*k,z:bare.z+(p.z-bare.z)*k});
    const plate:Tall={...between({x:0,z:0},.6),halfWidth:.8,halfDepth:.08,heading:Math.atan2(bare.x,-bare.z),height:2.2,from:.4,small:true};
    const [person,van]=inTheWay([{...between(at,.35),heading:0,halfWidth:.4,halfLength:.4,height:2.6},{...between(at,.75),heading:1,halfWidth:1,halfLength:2.4,height:2.2}]);
    for(const thing of [plate,person!,van!]){
      const shot=frameQuestion(frame,{at},free,l,[thing])!,e=shotEye(shot);
      expect(standsBetween(e,{x:at.x,y:1.2,z:at.z},[thing])).toBe(false);
      expect([-1,1].flatMap(x=>[-2,0,2].map(z=>({x:x*.7,y:.9,z}))).filter(p=>standsBetween(e,p,[thing])).length).toBeLessThan(2);
    }
  });

  it('keeps the camera out of a bus standing behind the car',()=>{
    // (Ludlow 1, the Sheet Road roundabout: the picture was taken from inside one.)
    const heading=.1,c=Math.cos(heading),s=Math.sin(heading);
    for(const [screen,free,l] of SCREENS)for(const at of [{x:12,z:-1},{x:-9,z:-6},{x:3,z:-22}])for(const yaw of [-60,0])for(const [x,z] of [[0,7.5],[-3.4,13],[0,13]] as const){
      const bus=inTheWay([{x,z,heading,halfWidth:BUS_SIZE.halfWidth,halfLength:BUS_SIZE.halfLength,height:BUS_TALL}]),shot=frameQuestion({yaw,pitch:40,shift:-4},{at,meets:{x:0,z:-6}},free,l,bus);
      if(!shot)continue;
      const e=shotEye(shot),dx=e.x-x,dz=e.z-z;
      expect(Math.abs(dx*c+dz*s)<BUS_SIZE.halfWidth+.4&&Math.abs(-dx*s+dz*c)<BUS_SIZE.halfLength+.4&&e.y<BUS_TALL+.4,`${screen}, the bus at ${x}, ${z}, yaw ${yaw}`).toBe(false);
    }
    // (As tall as the taller one is drawn.)
    expect(BUS_TALL).toBeGreaterThanOrEqual(BUS_MODELS.double.height*BUS_SIZE.halfLength*2/BUS_MODELS.double.length-.01);
  });

  it('shows the road turned into, also when whoever was waited for has gone by',()=>{
    for(const [,free,l] of SCREENS)for(const gone of [false,true]){
      const into={x:16,z:-20},shot=frameQuestion({yaw:0,pitch:32},{at:{x:3,z:-34},into,gone},free,l)!;
      expect(sees(shot,{...into,y:.3},free,l)).not.toBeNull();
    }
  });
});

describe('what can stand before a road user',()=>{
  it('a conifer hides what is behind it almost from the ground up; under a broad-leaved crown there is a view',()=>{
    const trees=Array.from({length:60},(_,i)=>({x:i*7,z:3,height:10,radius:2,y:0})),pine=trees.find(t=>kindOf(t)==='conifer')!,oak=trees.find(t=>kindOf(t)==='broad')!;
    const [a,b]=[pine,oak].map(t=>tallThings({blocks:[]} as unknown as Location,{trees:[t]} as unknown as StreetLayout)[0]!);
    expect(a!.from).toBeLessThan(1.3);expect(a!.halfWidth).toBeCloseTo(2,5);
    expect(b!.from).toBeGreaterThan(3);
  });
  it('the pitched roof of a building in the town, over its walls; a flat one its outline at the top of them',()=>{
    const ring=[{x:0,z:0},{x:12,z:0},{x:12,z:8},{x:0,z:8}],of=(roof:string)=>tallThings({blocks:[]} as unknown as Location,{trees:[],town:{buildings:[{walls:[],ring,roof,height:6,y:0}]}} as unknown as StreetLayout);
    const [lid]=of('flat');expect(of('flat')).toHaveLength(1);
    // (Seen down on from above it, and through the open side of an L, but not from the pavement.)
    expect(standsBetween({x:6,y:12,z:14},{x:6,y:0,z:-2},[lid!])).toBe(true);expect(standsBetween({x:6,y:1.6,z:14},{x:6,y:1,z:-14},[lid!])).toBe(false);expect(standsBetween({x:6,y:9,z:12},{x:6,y:7,z:-4},[lid!])).toBe(false);
    const L=[{x:0,z:0},{x:12,z:0},{x:12,z:4},{x:4,z:4},{x:4,z:8},{x:0,z:8}],[bent]=tallThings({blocks:[]} as unknown as Location,{trees:[],town:{buildings:[{walls:[],ring:L,roof:'flat',height:6,y:0}]}} as unknown as StreetLayout);
    expect(standsBetween({x:10,y:12,z:7},{x:10,y:0,z:7.1},[bent!])).toBe(false);expect(standsBetween({x:2,y:12,z:7},{x:2,y:0,z:7.1},[bent!])).toBe(true);
    const [r]=of('pitched');
    expect(r).toMatchObject({x:6,z:4,halfWidth:6,halfDepth:4});expect(r!.from).toBeLessThan(6);
    // (From a camera above the eaves, over the roof, to the street beyond; and over the stacks.)
    expect(standsBetween({x:6,y:9,z:12},{x:6,y:1,z:-14},[r!])).toBe(true);expect(standsBetween({x:6,y:20,z:12},{x:6,y:14,z:-4},[r!])).toBe(false);
  });
  it('the learner\'s car is not lost in the picture: about a twelfth of a wide one, where the road turned into is far round from who is coming',()=>{
    // (A roundabout's line: the next one from the right, the way out to the left. All three fit from 30 m back, the car a speck.)
    const free:Free={left:2*381/844-1,right:1,bottom:-1,top:1-120/390},subject={at:{x:26,z:-5},meets:{x:0,z:-6},into:{x:-11,z:-19}},shot=frameQuestion({yaw:-30,pitch:23},subject,free,lens(844,390))!,eye=shotEye(shot);
    const xs=[-.95,.95].flatMap(x=>[-2.25,2.25].flatMap(z=>[0,1.8].map(y=>onScreen(eye,shot.look,{x,y,z},lensOf(shot,lens(844,390)))!.x)));
    expect((Math.max(...xs)-Math.min(...xs))/2).toBeGreaterThan(1/12*.75);
  });
  it('a post the near plane would cut is left out though it hides nothing',()=>{
    const shot:Shot={yaw:0,pitch:20,back:8.15,look:{x:0,y:0,z:-7}},eye=shotEye(shot),free:Free={left:-1,right:1,bottom:-1,top:.8},post=(x:number):Tall=>({x,z:eye.z-.4,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true,out:'lamp-1'});
    expect([...leaveOut(shot,{at:{x:0,z:-20}},free,lens(844,390),[post(eye.x-1.6)])]).toEqual(['lamp-1']);
    expect([...leaveOut(shot,{at:{x:0,z:-20}},free,lens(844,390),[post(eye.x-12)])]).toEqual([]);
  });
  it('a traffic light with its back to the camera is left out near it; never one that shows its lamps, or the one asked about',()=>{
    const shot:Shot={yaw:0,pitch:20,back:20,look:{x:0,y:0,z:-7}},free:Free={left:-1,right:1,bottom:-1,top:.8},away={x:0,z:-1},toward={x:0,z:1};
    const left=(faces:Array<{x:number;z:number}>,at={x:0,z:-20},z=15)=>[...leaveOut(shot,{at,up:[2,3]},free,lens(844,390),lightsInTheWay([{id:'a',x:3,z,faces}]))];
    expect(left([away])).toEqual(['light-a']);expect(left([toward])).toEqual([]);expect(left([away,toward])).toEqual([]);
    // (Two back to back right under the camera: neither can be read from up there.)
    expect([...leaveOut({...shot,pitch:26,back:13},{at:{x:0,z:-20},up:[2,3]},free,lens(844,390),lightsInTheWay([{id:'a',x:1.6,z:shotEye({...shot,pitch:26,back:13}).z-.8,faces:[away,toward]}]))]).toEqual(['light-a']);
    expect(left([away],{x:3,z:15})).toEqual([]);expect(left([away],{x:0,z:-20},-12)).toEqual([]);
  });
  it('the sign the car waits at is seen past the back of another',()=>{
    const free:Free={left:2*381/844-1,right:1,bottom:-1,top:1-120/390},sign:Tall={x:-2.6,z:-1,halfWidth:.4,halfDepth:.08,heading:0,height:2.6,from:1.8,small:true,says:{x:0,z:1}},back:Tall={x:-2.6,z:1.5,halfWidth:.4,halfDepth:.08,heading:0,height:3,from:2,small:true};
    const subject={at:{x:20,z:-8},meets:{x:0,z:-6}},of=(t:Tall[])=>shotEye(frameQuestion({yaw:-15,pitch:22},subject,free,lens(844,390),t)!);
    expect(standsBetween(of([sign,back]),{x:-2.6,y:2.2,z:-1},[back])).toBe(false);
  });
});

describe('someone on foot, far up the road',()=>{
  const frame:Frame={yaw:0,pitch:28},pixels=(shot:Shot,at:{x:number;z:number},l:Lens,h:number)=>{const [a,b]=[.1,1.6].map(y=>onScreen(shotEye(shot),shot.look,{...at,y},lensOf(shot,l))!.y);return (b!-a!)*h/2};
  const ahead={x:-3,z:-45},about=(at:{x:number;z:number},foot:boolean)=>({at,meets:{x:0,z:at.z},way:[{x:0,z:-4},{x:0,z:-8}],...(foot?{foot:true as const}:{})});
  it.each([[0,390],[2,720]])('is drawn a quarter larger at least, the learner\'s whole car still clear of the panel (screen %i)',(k,h)=>{
    const [,free,l]=SCREENS[k]!;
    for(const at of [ahead,{x:4,z:-38},{x:-5,z:-55}]){
      const usual=frameQuestion(frame,about(at,false),free,l)!,shot=frameQuestion(frame,about(at,true),free,l)!,eye=shotEye(shot);
      expect(pixels(shot,at,l,h)).toBeGreaterThan(pixels(usual,at,l,h)*1.25);
      for(const p of [...CAR,{...at,y:.1},{...at,y:1.6}]){
        const q=onScreen(eye,shot.look,p,lensOf(shot,l))!;
        expect(q.x).toBeGreaterThan(free.left);expect(q.x).toBeLessThan(free.right);
        expect(q.y).toBeGreaterThan(free.bottom);expect(q.y).toBeLessThan(free.top);
      }
    }
  });
  it('never has more of it posts than the picture it would have had, over a twenty-fifth of it',()=>{
    const [,free,l]=SCREENS[0]!,CELLS=[60,20] as const;
    const posts=(shot:Shot,all:readonly Tall[])=>{
      const eye=shotEye(shot),lens=lensOf(shot,l),f={x:shot.look.x-eye.x,y:shot.look.y-eye.y,z:shot.look.z-eye.z},n=Math.hypot(f.x,f.y,f.z),flat=Math.hypot(f.x,f.z);let on=0;
      for(let i=0;i<CELLS[0];i++)for(let j=0;j<CELLS[1];j++){
        const X=(free.left+(free.right-free.left)*(i+.5)/CELLS[0])*Math.tan(lens.halfAcross),Y=(free.bottom+(free.top-free.bottom)*(j+.5)/CELLS[1])*Math.tan(lens.halfUp);
        const d={x:f.x/n-f.z/flat*X-f.x/flat*f.y/n*Y,y:f.y/n+flat/n*Y,z:f.z/n+f.x/flat*X-f.z/flat*f.y/n*Y};
        if(standsBetween(eye,{x:eye.x+d.x*90,y:eye.y+d.y*90,z:eye.z+d.z*90},all))on++;
      }
      return on/(CELLS[0]*CELLS[1]);
    };
    let larger=0,seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
    for(let k=0;k<30;k++){
      const poles:Tall[]=Array.from({length:4+Math.floor(rand()*6)},()=>({x:(rand()<.5?-1:1)*(4.2+rand()*3),z:8-rand()*50,halfWidth:.15,halfDepth:.15,heading:0,height:3+rand()*4,from:0,thin:true as const}));
      const usual=frameQuestion(frame,about(ahead,false),free,l,poles)!,shot=frameQuestion(frame,about(ahead,true),free,l,poles)!;
      expect(posts(shot,poles),`street ${k}`).toBeLessThanOrEqual(Math.max(.045,posts(usual,poles)+.005));
      if(pixels(shot,ahead,l,390)>pixels(usual,ahead,l,390)*1.05)larger++;
    }
    expect(larger).toBeGreaterThan(20);
  });
  it('only someone on foot: the runner says who is, and a car or a cyclist is drawn as ever',()=>{
    const [,free,l]=SCREENS[0]!,seen=fromCar({position:{x:0,y:0,z:0},heading:0},{...about(ahead,true)},[]).subject;
    expect(seen.foot).toBe(true);expect(fromCar({position:{x:0,y:0,z:0},heading:0},about(ahead,false),[]).subject.foot).toBeUndefined();
    // (Gone by, there is nobody to be seen larger.)
    expect(frameQuestion(frame,{...about(ahead,true),gone:true},free,l)).toEqual(frameQuestion(frame,{...about(ahead,false),gone:true},free,l));
  });

  it('a traffic light that can be read stays whole, where another camera would draw them larger and cut it (King\'s Lynn 1, the Tennyson Avenue lights)',()=>{
    const [,free,l]=SCREENS[0]!,at={x:-13.62,z:-40.54},light={x:1.13,z:-27.69},post=(x:number,z:number,half:number,height:number):Tall=>({x,z,halfWidth:half,halfDepth:half,heading:1.76,height,from:0,thin:true});
    const things:Tall[]=[{...post(-5.81,-44.28,.2,6),out:'lamp-1'},{...post(-1.05,-15.78,.2,6),out:'lamp-2'},{...post(-.49,-43.81,.08,2.16),sign:true},{...post(-2.57,-44.51,.08,2.16),sign:true},
      ...lightsInTheWay([{x:.7,z:-42.09,id:'far',faces:[{x:-.95,z:-.32}]}]).slice(0,1),...lightsInTheWay([{...light,id:'asked',faces:[{x:-.18,z:.98},{x:.59,z:-.81}]}])];
    const shot=frameQuestion({yaw:0,pitch:52,shift:-6},{at,meets:at,way:[{x:0,z:-3},{x:.17,z:-8}],into:{x:-7.2,z:-39.04},foot:true,also:[{...light,y:2.58,told:true}]},free,l,things)!,eye=shotEye(shot),d=Math.hypot(light.x-eye.x,light.z-eye.z);
    for(const y of [2.1,3.05])for(const w of [-.2,.2]){
      const q=onScreen(eye,shot.look,{x:light.x-(light.z-eye.z)/d*w,y,z:light.z+(light.x-eye.x)/d*w},lensOf(shot,l))!;
      expect(q.x).toBeGreaterThanOrEqual(free.left);expect(q.x).toBeLessThanOrEqual(free.right);
      expect(q.y).toBeGreaterThanOrEqual(free.bottom);expect(q.y).toBeLessThanOrEqual(free.top);
    }
  });

  /** Where someone or something shows in the whole picture, the part under the question too: from there, so far to its side and so high. */
  const shownAt=(shot:Shot,p:{x:number;z:number},l:Lens,side:number,y:number)=>{const e=shotEye(shot),d=Math.hypot(p.x-e.x,p.z-e.z),q=onScreen(e,shot.look,{x:p.x-(p.z-e.z)/d*side,y,z:p.z+(p.x-e.x)/d*side},lensOf(shot,l));return !!q&&Math.abs(q.x)<1&&Math.abs(q.y)<1};
  it('drawn larger, no post stands within a few metres of the camera, nor under the question (Grantham 4, Harrowby Lane)',()=>{
    const [,free,l]=SCREENS[0]!,clear=frameQuestion(frame,about(ahead,true),free,l)!,e=shotEye(clear),half=Math.tan(lensOf(clear,l).halfAcross);
    for(const x of [-.3,-.5,-.7]){
      // (Five metres in front of the camera, so far to the left in its picture.)
      const f={x:clear.look.x-e.x,z:clear.look.z-e.z},n=Math.hypot(f.x,f.z),k=x*half*5,post:Tall={x:e.x+f.x/n*5-f.z/n*k,z:e.z+f.z/n*5+f.x/n*k,halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true,out:'lamp-1'};
      expect([.3,1.5,3].some(y=>shownAt(clear,post,l,0,y))).toBe(true);
      const shot=frameQuestion(frame,about(ahead,true),free,l,[post])!,c=shotEye(shot);
      expect(Math.hypot(post.x-c.x,post.z-c.z)<8&&!leaveOut(shot,about(ahead,true),free,l,[post]).has('lamp-1')&&[.3,1.5,3].some(y=>shownAt(shot,post,l,0,y)),`post at ${x}`).toBe(false);
      expect(pixels(shot,ahead,l,390)).toBeGreaterThan(20);
    }
  });
  it('drawn larger, nobody near the camera is cut by the edge of the picture (Dundee 1, the crossing)',()=>{
    const [,free,l]=SCREENS[0]!,at={x:.36,z:-29.79},post=(x:number,z:number,half:number,height:number,more:Partial<Tall>={}):Tall=>({x,z,halfWidth:half,halfDepth:half,heading:1.53,height,from:0,thin:true,...more}),walker={x:-3.14,z:11.66};
    const light=(x:number,z:number,id:string,faces:Array<{x:number;z:number}>)=>lightsInTheWay([{x,z,id,faces}]),light1=light(-2.02,-27.1,'a',[{x:0,z:1},{x:-.01,z:-1}]).slice(0,1);
    const things=[post(-12.86,-28.88,.25,2.07,{out:'tree-1'}),post(-2.04,-1,.2,6,{out:'lamp-1'}),post(7.1,-41.47,.2,6,{out:'lamp-2'}),post(7.59,-11.6,.08,3.1,{sign:true}),...light1,...light(7.14,-32.5,'b',[{x:-.01,z:-1},{x:0,z:1}]),
      ...inTheWay([{...walker,heading:0,halfWidth:.25,halfLength:.25,height:1.75,out:'person-1'}])];
    const shot=frameQuestion({yaw:0,pitch:52,shift:-6},{at,meets:at,way:[{x:0,z:-3},{x:0,z:-8}],into:null,foot:true,also:[{x:-2.02,z:-27.1,y:2.58,told:true}]},free,l,things)!,shows=[-.2,.2].flatMap(k=>[.05,.9,1.7].map(y=>shownAt(shot,walker,l,k,y)));
    expect(new Set(shows).size).toBe(1);
    expect(pixels(shot,at,l,390)).toBeGreaterThan(24);
  });
  it('drawn larger, nobody near by on the pavement stands behind a post (Dundee 1, the lamp post on Harefield Road)',()=>{
    const [,free,l]=SCREENS[0]!,clear=frameQuestion(frame,about(ahead,true),free,l)!,e=shotEye(clear),half=Math.tan(lensOf(clear,l).halfAcross),f={x:clear.look.x-e.x,z:clear.look.z-e.z},n=Math.hypot(f.x,f.z);
    for(const x of [-.3,-.5,-.7]){
      const there=(far:number)=>{const k=x*half*far;return {x:e.x+f.x/n*far-f.z/n*k,z:e.z+f.z/n*far+f.x/n*k}},post:Tall={...there(12),halfWidth:.2,halfDepth:.2,heading:0,height:6,from:0,thin:true,out:'lamp-1'},walker=there(15);
      const shot=frameQuestion(frame,about(ahead,true),free,l,[post,...inTheWay([{...walker,heading:0,halfWidth:.25,halfLength:.25,height:1.75,out:'person-1'}])])!;
      expect(shownAt(shot,walker,l,0,1)&&standsBetween(shotEye(shot),{...walker,y:1},[post]),`post at ${x}`).toBe(false);
      expect(pixels(shot,ahead,l,390)).toBeGreaterThan(20);
    }
  });
  it('drawn larger, no part of them is behind a post (Knaresborough 1, the York Road lights)',()=>{
    const [,free,l]=SCREENS[0]!,at={x:-3.4,z:-56.71},light={x:-2.23,z:-43.66},pole=lightsInTheWay([{...light,id:'a',faces:[{x:0,z:1}]}]).slice(0,1);
    const shot=frameQuestion({yaw:0,pitch:52,shift:-6},{at,meets:at,way:[{x:0,z:-3},{x:0,z:-8}],into:{x:-9.12,z:-52.06},foot:true,also:[{...light,y:2.58,told:true}]},free,l,pole)!,e=shotEye(shot),d=Math.hypot(at.x-e.x,at.z-e.z);
    for(const k of [-.2,0,.2])for(const y of [.4,1,1.6])expect(standsBetween(e,{x:at.x-(at.z-e.z)/d*k,y,z:at.z+(at.x-e.x)/d*k},pole)).toBe(false);
    expect(pixels(shot,at,l,390)).toBeGreaterThan(24);
  });

  // (Aberystwyth 4, Skinner Street: a house on the corner between the car and the street on its left.)
  const street=[8,12,16,20,24].map(d=>({x:-d,z:-8})),row=(x:number,z:number,wide:number,deep:number):Tall=>({x,z,halfWidth:wide,halfDepth:deep,heading:0,height:7,from:0}),houses=[row(-10.4,14.5,6.1,16.5),row(18,2,6,23)];
  const turning={at:{x:-6.2,z:-5.2},meets:{x:-6.2,z:-7.2},way:[{x:0,z:-3},{x:-.3,z:-5},{x:-1.4,z:-6.6},{x:-3,z:-7.8},{x:-6,z:-8.2}],into:{x:-11,z:-8},gone:true};
  const sees=(shot:Shot,free:Free,l:Lens,houses:Tall[])=>mouthOf(street).filter(p=>{const q=onScreen(shotEye(shot),shot.look,p,lensOf(shot,l));return !!q&&q.x>=free.left&&q.x<=free.right&&q.y>=free.bottom&&q.y<=free.top&&!standsBetween(shotEye(shot),p,houses)}).length/25;
  it('a wall over the road turned into: a camera that sees into it, the car still large; with the road in sight, or far off, the usual one',()=>{
    const [,free,l]=SCREENS[0]!,frame={yaw:0,pitch:30},usual=frameQuestion(frame,turning,free,l,houses)!,shot=frameQuestion(frame,{...turning,street},free,l,houses)!;
    expect(sees(usual,free,l,houses)).toBeLessThan(.5);
    expect(sees(shot,free,l,houses)).toBeGreaterThan(sees(usual,free,l,houses)+.25);
    const wide=(q:Shot)=>{const x=CAR.map(p=>onScreen(shotEye(q),q.look,p,lensOf(q,l))!.x);return Math.max(...x)-Math.min(...x)};
    expect(wide(shot)).toBeGreaterThan(wide(usual)*.6);
    // (At a roundabout, never for less of the way in from the right: here in the usual picture and not in the other.)
    const inIt=(q:Shot,p:Vec2)=>{const o=onScreen(shotEye(q),q.look,{...p,y:.6},lensOf(q,l));return !!o&&o.x>=free.left&&o.x<=free.right&&o.y>=free.bottom&&o.y<=free.top&&!standsBetween(shotEye(q),{...p,y:.6},houses)};
    const right=Array.from({length:21*21},(_,i)=>({x:i%21-10,z:-Math.floor(i/21)*2})).filter(p=>inIt(usual,p)&&!inIt(shot,p)).slice(0,5);
    expect(right.length).toBeGreaterThan(0);
    const kept=frameQuestion(frame,{...turning,street,right},free,l,houses)!;
    expect(right.every(p=>inIt(kept,p))).toBe(true);
    // (Nothing before it; and the turn a long way on yet.)
    expect(frameQuestion(frame,{...turning,street},free,l,[])).toEqual(frameQuestion(frame,turning,free,l,[]));
    expect(frameQuestion(frame,{...turning,street:street.map(p=>({x:p.x,z:p.z-25}))},free,l,houses)).toEqual(usual);
  });
});
