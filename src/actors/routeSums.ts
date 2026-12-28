import type {Vec2} from '../contracts';

/** How far along each point of a route is (metres), as added up from its start: once for a route, not at each question about it. */
const kept=new WeakMap<readonly Vec2[],readonly number[]>();
export function routeSums(path:readonly Vec2[]):readonly number[]{
  let sums=kept.get(path);
  if(!sums){
    const out=[0];
    for(let i=1;i<path.length;i++)out.push(out[i-1]!+Math.hypot(path[i]!.x-path[i-1]!.x,path[i]!.z-path[i-1]!.z));
    kept.set(path,sums=out);
  }
  return sums;
}
/** The first piece of a route (by the point it ends at, from 1) that comes as far as `s`; past the last one where none does. */
export function pieceAt(sums:readonly number[],s:number):number{
  let lo=1,hi=sums.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(sums[mid]!<s)lo=mid+1;else hi=mid}
  return lo;
}
