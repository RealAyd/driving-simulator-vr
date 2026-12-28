import {expect,it} from 'vitest';
import {pieceAt,routeSums} from '../../src/actors/routeSums';

// (A bent way with a doubled point on it, as some routes have.)
const way=Array.from({length:400},(_,i)=>({x:Math.sin(i/9)*20+i*.7,z:Math.cos(i/7)*15}));way.splice(200,0,{...way[200]!});

it('adds a route up once, to the very numbers a walk along it comes to',()=>{
  const sums=routeSums(way);let run=0;
  expect(sums).toHaveLength(way.length);expect(sums[0]).toBe(0);
  for(let i=1;i<way.length;i++){run+=Math.hypot(way[i]!.x-way[i-1]!.x,way[i]!.z-way[i-1]!.z);expect(sums[i]).toBe(run)}
  expect(routeSums(way)).toBe(sums);expect(routeSums([...way])).not.toBe(sums);
});
it('finds the piece a walk from the start would come to first',()=>{
  const sums=routeSums(way),walk=(s:number)=>{for(let i=1;i<way.length;i++)if(sums[i]!>=s)return i;return way.length};
  for(const s of [-3,0,.01,sums[1]!,sums[200]!,sums[201]!,sums[202]!-1e-9,sums.at(-1)!])expect(pieceAt(sums,s),String(s)).toBe(walk(s));
  for(let s=0;s<sums.at(-1)!;s+=.37)expect(pieceAt(sums,s)).toBe(walk(s));
  expect(pieceAt(sums,sums.at(-1)!+1)).toBe(way.length);expect(pieceAt(routeSums([{x:0,z:0}]),0)).toBe(1);
});
