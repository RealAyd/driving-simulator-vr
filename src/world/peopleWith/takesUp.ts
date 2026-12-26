import type {Pose} from '../../contracts';
import {GOES,type Thing} from './things';

/**
 * The room a road user takes up, for the learner's car and for traffic: somebody with a pram, a dog, a wheelchair or a cane, as far as
 * that reaches in front of them. `traffic`: no more than half a metre from its middle to its ends (traffic knows whoever is on foot by that).
 */
export function takesUp(p:{pose:Pose;size:{halfWidth:number;halfLength:number};def:{with?:Thing|undefined}},traffic=false):{pose:Pose;halfWidth:number;halfLength:number}{
  if(!p.def.with)return {pose:p.pose,...p.size};
  const {ahead,half}=GOES[p.def.with],on=(ahead-p.size.halfLength)/2,{x,y,z}=p.pose.position,h=p.pose.heading;
  return {pose:{position:{x:x+Math.sin(h)*on,y,z:z-Math.cos(h)*on},heading:h},halfWidth:half,halfLength:Math.min(traffic?.49:9,(ahead+p.size.halfLength)/2)};
}
