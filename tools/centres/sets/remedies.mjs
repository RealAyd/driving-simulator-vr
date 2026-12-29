// What cured a scenario by hand that failed with everyday traffic, tried by the builder before it gives the scenario up: the same streets, the same question, and
// only what is kept clear, or when the other car sets off, changed. Each as often as it says; then the scenario goes like any other.
import {cumOf,at,project} from '../draft/lib.mjs';

/** The road ahead of the car on its way to a parked van or a bus is kept clear from so far back (metres), a circle of RING every EACH: nobody leads it there and stands between. */
const AHEAD=640,RING=45,EACH=95;
/** Up the road whoever comes from the right at a mini-roundabout comes by: circles of ARM_RING, this far from it (metres); straight on
 * back from where that one's own way begins. With the first two only, the next one came through; the rest a second time. */
const ARM=[[25,60,95,130],[165,200,235]],ARM_RING=24;
/** The other car sets off so much further along the car's way (metres), and no nearer to the question than LAST. */
const LATER=45,LAST=28;
const pt=p=>[Math.round(p.x*10)/10,Math.round(p.z*10)/10];

/** One more try for the offer `o` ({challenge,actors,clear?,tried?}) after the fault `f`, on the way `W` ({at,near,length}): what was done, in words; null when nothing is left to try. */
export function remedy(o,W,f){
  const c=o.challenge,tried=o.tried??={},once=(k,n=1)=>(tried[k]=(tried[k]??0)+1)<=n,first=Object.values(c.place)[0].pause,s0=W.near({x:first[1],z:first[2]}).s;
  // (Cardigan 5: a bus came to the van just ahead of the car. Kept clear only near the van, or with the other car a little later, it did so in another pattern.)
  if(f.check==='traffic'&&/ in front/.test(f.text)&&/meeting|bus/i.test(c.title)&&once('ahead')){
    const from=Math.max(2,s0-AHEAD);if(s0-from<120)return null;
    const ring=[];for(let s=s0-60;s>=from+60;s-=EACH){const p=W.at(s);ring.push([Math.round(p.x),Math.round(p.z),RING,...pt(W.at(from)),...pt(W.at(s0))])}
    if(!ring.length)return null;o.clear=[...o.clear??[],...ring];return 'the road ahead kept clear from further back';
  }
  // (Grantham 4: a bus with priority from the right as "go" was asked, let through as it would be past in time.)
  if(f.check==='at go'&&/^Mini/i.test(c.title)&&once('arm',ARM.length)){
    const last=Object.values(c.place).at(-1).pause,a=o.actors.find(a=>a.id===c.starts[0]?.[0]);if(!a)return null;
    const path=a.path.map(([x,z])=>({x,z})),cum=cumOf(path),by=project(path,cum,{x:last[1],z:last[2]}).s,back=s=>{const p=at(path,cum,Math.max(0,s)),more=Math.min(0,s);return {x:p.x+p.dx*more,z:p.z+p.dz*more}};
    c.quiet=[...c.quiet,...ARM[tried.arm-1].map(d=>{const p=back(by-d);return [Math.round(p.x),Math.round(p.z),ARM_RING]})];return 'more of the road on the right kept clear';
  }
  // (Inverness 3, Yeading 2: one of the everyday traffic turned into the road as the other car came out of it, nose to nose.)
  const held=/^stands \d+ s\b.*\(waiting for ([^)]+)\)/.exec(f.text)?.[1];
  if(held&&c.starts.some(s=>s[0]===held)&&once(`later ${held}`,2)){
    const st=c.starts.find(s=>s[0]===held),s=W.near({x:st[1],z:st[2]}).s+LATER;if(s>s0-LAST)return null;
    [st[1],st[2]]=pt(W.at(s));return `${held} sets off ${LATER} m later`;
  }
  return null;
}
