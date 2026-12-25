import {describe,expect,it} from 'vitest';
import {RoomBehind} from '../../src/decision/roomBehind';
import {boxOf,hidden,type Tall} from '../../src/decision/framing';

const BACK=Math.hypot(3.2,7.5),PITCH=Math.atan2(3.2,7.5),car=(x=0,z=0,heading=0)=>({position:{x,y:0,z},heading});
const house=(x:number,z:number):Tall=>({x,z,halfWidth:4,halfDepth:4,heading:0,height:7,from:0});
const DT=1/30;

describe('the camera behind the car as it drives (decision/roomBehind.ts)',()=>{
  it('is where it always was with nothing behind the car, and past trees and posts',()=>{
    const room=new RoomBehind([{...house(0,8),leaves:true},{...house(0,5),halfWidth:.2,halfDepth:.2,thin:true},house(14,8)]);
    for(let i=0;i<60;i++)expect(room.update(DT,car(),8,0,PITCH,BACK)).toEqual({back:BACK,pitch:PITCH});
  });
  it('is nearer and higher with a wall behind the car, and sees the car',()=>{
    const wall=house(0,10),room=new RoomBehind([wall]),at=room.update(DT,car(),0,0,PITCH,BACK);
    expect(at.back).toBeLessThan(BACK-1);expect(at.pitch).toBeGreaterThan(PITCH);
    const eye={x:0,y:at.back*Math.sin(at.pitch),z:at.back*Math.cos(at.pitch)};
    expect(eye.z).toBeLessThan(6);expect(hidden({x:0,y:1.2,z:0},eye,[boxOf(wall)])).toBe(false);
  });
  it('comes in for a bus drawing up behind, never by a jump, and goes out slowly once it has gone',()=>{
    const room=new RoomBehind([]),bus=(z:number):Tall=>({x:0,z,halfWidth:1.275,halfDepth:5.75,heading:0,height:4.3,from:0});
    let was=room.update(DT,car(),0,0,PITCH,BACK).back;const start=was;
    for(let i=0;i<90;i++){const now=room.update(DT,car(),0,0,PITCH,BACK,[bus(Math.max(9.5,20-i*.2))]).back;expect(Math.abs(now-was)).toBeLessThan(.45);was=now}
    expect(was).toBeLessThan(start-2);
    // (Still for a while, and then no faster than a walk.)
    expect(room.update(DT,car(),0,0,PITCH,BACK).back).toBe(was);
    for(let i=0;i<300;i++){const now=room.update(DT,car(),0,0,PITCH,BACK).back;expect(now-was).toBeLessThan(.06);was=now}
    expect(was).toBeCloseTo(BACK,5);
  });
  it('comes in before a turned view goes through a house beside the road',()=>{
    const beside=house(9,0),room=new RoomBehind([beside]);room.update(DT,car(),0,0,PITCH,BACK);
    for(let i=0;i<40;i++)room.update(DT,car(),0,Math.PI/2*Math.min(1,i/30),PITCH,BACK);
    const {back,pitch}=room.update(DT,car(),0,Math.PI/2,PITCH,BACK);
    expect(back*Math.cos(pitch)).toBeLessThan(5);
  });
  it('on the way to a question\'s picture stays this side of a house between, and arrives where the picture is taken from',()=>{
    const between=house(12,6),room=new RoomBehind([between]);let blocked=0;
    // (Round from behind to the right, past the house's corner, and on to straight ahead of the car, 25 m off.)
    for(let i=0;i<=30;i++){
      const k=i/30,yaw=k*Math.PI,back=BACK+(25-BACK)*k,b=room.way(DT,car(),yaw,PITCH,back,k),flat=b*Math.cos(PITCH);
      if(k<.9&&hidden({x:0,y:1.2,z:0},{x:flat*Math.sin(yaw),y:b*Math.sin(PITCH),z:flat*Math.cos(yaw)},[boxOf(between)]))blocked++;
      if(i===30)expect(b).toBeCloseTo(25,5);
    }
    expect(blocked).toBeLessThanOrEqual(1);
  });
  it('a raised camera is brought nearer along its own line only where a wall is between',()=>{
    const at={x:0,y:1.2,z:0},eye={x:0,y:9,z:12},high={x:0,y:20,z:10},room=new RoomBehind([house(0,12)]),e=room.clear(at,{...eye,y:5});
    expect(room.clear(at,high)).toEqual(high);
    expect(e.z).toBeLessThan(8);expect(e.x).toBe(0);expect((e.y-1.2)/e.z).toBeCloseTo((5-1.2)/12,5);
  });
});
