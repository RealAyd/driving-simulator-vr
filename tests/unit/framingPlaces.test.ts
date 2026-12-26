import {describe,expect,it} from 'vitest';
import {degToRad,type Pose,type Vec3} from '../../src/contracts';
import {bareRound,filled,frameQuestion,fromCar,shotEye,standsBetween,tallThings,type Frame,type Free,type Lens,type Subject} from '../../src/decision/framing';
import {ALL_ROUTES} from '../../src/decision/routes';
import {decisionPath,ringWays} from '../../src/decision/plan';
import {roadHalfWidth,sampleRoad,surfaceAt} from '../../src/world/roadGeometry';
import {porches} from '../../src/world/porches';
import {loadScene} from './decisionDrive';

/** Questions of the real routes whose pictures were wrong (tools/looks/looked-3.md, C3 and C5). */
const lens=(w:number,h:number):Lens=>({halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*h/w)});
const side=(right:boolean):[Free,Lens]=>[{left:right?-1:2*381/844-1,right:right?1-2*381/844:1,bottom:-1,top:1-120/390},lens(844,390)],upright:[Free,Lens]=[{left:-1,right:1,bottom:.1,top:1-120/768},lens(432,768)];
const BODY=[-.8,-.3,.3,.8].flatMap(x=>[-2,-1,0,1,2].flatMap(z=>[.35,.9,1.35].map(y=>({x,y,z}))));
const route=(id:string)=>ALL_ROUTES.find(r=>r.id===id)!;
const carAt=(x:number,z:number,headingDeg:number):Pose=>({position:{x,y:0,z},heading:degToRad(headingDeg)});

describe('the picture at a question, at places where it was wrong',()=>{
  it('no name plate across the learner\'s car (Stirling 1, Randolph Terrace)',async()=>{
    const {place,layout,signs}=await loadScene(route('stirling-1')),car=carAt(-34.28,690.17,69.7),tall=tallThings(place,layout,signs),bare=bareRound(place,car);
    const subject:Subject={at:{x:34.87,z:-3.78},meets:{x:.93,z:-5.57},into:{x:-10.54,z:-6.45},way:[{x:-.3,z:-4},{x:-2.6,z:-5.7},{x:-5.6,z:-6},{x:-7.6,z:-6.2}]};
    const things=fromCar(car,{at:{x:0,z:0}},tall).tall,frame:Frame={yaw:-75,pitch:26};
    for(const [free,l] of [side(false),upright]){
      const shot=frameQuestion(frame,subject,free,l,things,bare)!,e=shotEye(shot),signsHere=things.filter(t=>t.small);
      expect(BODY.filter(p=>standsBetween(e,p,signsHere)).length/BODY.length).toBeLessThan(.12);
      expect(standsBetween(e,{x:34.87,y:.85,z:-3.78},things.filter(t=>!t.low))).toBe(false);
    }
  },60000);

  it('no house over half of the picture (Belvedere 2, the way in to the test centre)',async()=>{
    const {place,layout,signs}=await loadScene(route('belvedere-london-2')),car=carAt(27.51,-128.95,338.6),bare=bareRound(place,car);
    const things=fromCar(car,{at:{x:0,z:0}},tallThings(place,layout,signs)).tall,subject:Subject={at:{x:-4.43,z:-16.87},meets:{x:-4.43,z:-16.87},into:{x:-11.86,z:-20.84}},[free,l]=side(true);
    const shot=frameQuestion({yaw:30,pitch:40,shift:4},subject,free,l,things,bare)!,{built,bare:grass}=filled(shot,free,l,things,bare);
    expect(built+grass).toBeLessThan(.25);
    // (Told apart: with nothing known of what stands there, the camera is where a house and a wall take more.)
    const blind=frameQuestion({yaw:30,pitch:40,shift:4},subject,free,l)!,was=filled(blind,free,l,things,bare);
    expect(was.built+was.bare).toBeGreaterThan(built+grass);
  },60000);

  it('no porch across the picture (Stranraer 1, the crossing on Harbour Street)',async()=>{
    // (The lens stood just over the flat roof above a door: a grey slab lay across the learner's car and the one crossing.)
    const {place,layout,signs}=await loadScene(route('stranraer-1')),car=carAt(-508.76,-352.82,100.6),bare=bareRound(place,car);
    const things=fromCar(car,{at:{x:0,z:0}},tallThings(place,layout,signs)).tall,porch=fromCar(car,{at:{x:0,z:0}},porches(layout!.town!)).tall;
    const subject:Subject={at:{x:-0.32,z:-6.07},meets:{x:-0.32,z:-6.07},way:[{x:0.01,z:-3.0},{x:-0.02,z:-4.0},{x:-0.12,z:-4.99},{x:-0.21,z:-5.99},{x:-0.29,z:-6.99},{x:-0.34,z:-7.98}]},frame:Frame={yaw:0,pitch:44,shift:4},[free,l]=side(true);
    const over=(e:Vec3)=>[...BODY,{...subject.at,y:.85}].filter(p=>standsBetween(e,p,porch)).length;
    expect(over(shotEye(frameQuestion(frame,subject,free,l,things,bare)!))).toBe(0);
    // (Told apart: not knowing of the porch, the camera is where it lies across them.)
    const known=(t:{x:number;z:number})=>porch.some(p=>p.x===t.x&&p.z===t.z);
    expect(over(shotEye(frameQuestion(frame,subject,free,l,things.filter(t=>!known(t)),bare)!))).toBeGreaterThan(0);
  },60000);

  it('name plates stand clear of the road, at the back of the pavement or at its kerb',async()=>{
    const {place,signs}=await loadScene(route('stirling-1')),plates=signs.panels.filter(p=>p.face.kind==='street-name');
    expect(plates.length).toBeGreaterThan(20);
    for(const p of plates)for(const q of p.posts){
      expect(surfaceAt(place,q.x,q.z)?.kind,p.id).toBe('pavement');
      for(const road of place.roads){const s=sampleRoad(road,q.x,q.z);expect(s.distance-roadHalfWidth(road),`${p.id} by ${road.id}`).toBeGreaterThan(.35)}
    }
  },60000);

  it('knows where whoever comes round a roundabout from the right would be (East Kilbride 1)',async()=>{
    const r=route('east-kilbride-1'),{place,keepClear}=await loadScene(r),path=decisionPath(place,r,keepClear)!,ways=ringWays(place,path);
    expect(ways.length).toBeGreaterThan(1);
    const at=(s:number)=>{let k=0;for(let i=1;i<path.length;i++){const d=Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z);if(k+d>=s)return {p:path[i]!,q:path[i-1]!};k+=d}return {p:path.at(-1)!,q:path.at(-2)!}};
    for(const w of ways){
      const {p,q}=at(w.on-3),fx=p.x-q.x,fz=p.z-q.z,n=Math.hypot(fx,fz),dx=w.from!.x-p.x,dz=w.from!.z-p.z;
      // (To the right of the way in, on the road, near enough to be looked at.)
      expect((dx*-fz+dz*fx)/n).toBeGreaterThan(5);
      expect(surfaceAt(place,w.from!.x,w.from!.z)?.kind).toBe('carriageway');
      expect(Math.hypot(dx,dz)).toBeLessThan(30);
    }
  },60000);
});
