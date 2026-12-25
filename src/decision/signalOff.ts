import type {Vec2} from '../contracts';

/** The way is bending where it turns this much in a metre (radians), and still in the same turn after this much straight (metres). */
const BENDS=.02,STRAIGHT=8;
/** A turn at a junction comes to this much or more in all (radians); where the way has none so sharp, roads meeting at a slant, to this. */
const TURN=.8,SLANT=.44;
/** Looked for from a little before the question, where the car may have begun to turn, to a little past the scenario's end (metres). */
const BEFORE=6,AFTER=25;
/** Moving off, the car is out from the kerb and straight in its lane this far on (metres). */
const OUT=18;

/**
 * Where the signal given for a turn goes off (metres along the car's way), as a car's own does once the wheel comes straight again:
 * at the end of the first turn to that side after the last question (`from`); moving off, once out from the kerb. Null where the way
 * has no such turn: then where the scenario is over (`to`).
 */
export function signalOffAt(at:(s:number)=>Vec2,from:number,to:number,side:'left'|'right',movingOff=false):number|null{
  if(movingOff)return Math.min(to,from+OUT);
  const heading=(s:number)=>{const a=at(s-1),b=at(s+1);return Math.atan2(b.x-a.x,a.z-b.z)};
  const bends:{end:number;turned:number}[]=[];let was=heading(from-BEFORE);
  for(let s=from-BEFORE+1;s<=to+AFTER;s++){
    const now=heading(s),by=Math.atan2(Math.sin(now-was),Math.cos(now-was))*(side==='right'?1:-1),last=bends.at(-1);was=now;
    if(by<=BENDS)continue;
    if(last&&s-last.end<=STRAIGHT){last.turned+=by;last.end=s}else bends.push({end:s,turned:by});
  }
  return (bends.find(b=>b.turned>=TURN)??bends.find(b=>b.turned>=SLANT))?.end??null;
}
