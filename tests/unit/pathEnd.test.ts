import {expect,it} from 'vitest';
import {BODY_SIZE,PassingVehicle} from '../../src/actors/passingVehicle';
import {gapBetween} from './decisionDrive';

// Brentwood 2, Mascalls Gardens: an everyday car stood just past where the brown car's path ends. It was not seen there: the brown car sped up again and drove into its back.
it('a question\'s own car stops for somebody standing just past the end of its path, and goes on once they have',()=>{
  const {halfWidth,halfLength}=BODY_SIZE.car;
  for(const past of [2.6,3.2,3.8,4.2])for(const aside of [0,.6,1.2]){
    // (Its path 40 m along +x; the other's middle `past` beyond the end of it, `aside` to the side.)
    const it=new PassingVehicle({id:'own',type:'passing-vehicle',body:'car',speed:9,delaySeconds:0,path:[{x:0,z:0},{x:40,z:0}]} as never);it.goneAtEnd=true;
    const other={pose:{position:{x:40+past,y:0,z:aside},heading:Math.PI/2},halfWidth,halfLength,speed:0};it.traffic=()=>[other];
    let least=Infinity;
    const gap=()=>{if(it.present)least=Math.min(least,gapBetween({x:it.pose.position.x,z:it.pose.position.z,heading:it.pose.heading,halfWidth,halfLength},{x:other.pose.position.x,z:other.pose.position.z,heading:other.pose.heading,halfWidth,halfLength}))};
    for(let k=0;k<12*60;k++){it.fixedUpdate(1/60);gap()}
    expect(least,`${past} m past, ${aside} aside`).toBeGreaterThan(1);
    expect(it.present,'still there, behind it').toBe(true);
    other.speed=5;
    for(let k=0;k<12*60;k++){other.pose.position.x+=5/60;it.fixedUpdate(1/60);gap()}
    expect(it.present,'gone on').toBe(false);
  }
});
