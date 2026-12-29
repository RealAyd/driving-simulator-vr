// A chosen set in the form of content/sets (tools/routes/README.md).
import {r1} from './ways.mjs';

/** Names said twice in a set get a number, and so do their road users. */
function numbered(chosen){
  const seen=new Map(),out=[];
  for(const o of chosen){
    const parts=[o.challenge,...(o.also?[o.also]:[])],base=o.id,n=(seen.get(base)??0)+1;seen.set(base,n);
    let text=JSON.stringify({c:parts,a:o.actors});
    if(n>1){const stem=base.replace(/-pull-up$/,'');text=text.replaceAll(`"${base}`,`"${stem}-${n}${base.slice(stem.length)}`);if(o.also)text=text.replaceAll(`"${stem}-move-off`,`"${stem}-${n}-move-off`)}
    out.push(JSON.parse(text));
  }
  return out;
}
/** The two roads driven most, for the title: not a pair another set of the centre has, either way round. */
export function titleOf(C,W,taken){
  const by=new Map();
  for(const l of W.round.legs){const n=l.road.name;if(!n||/test centre/i.test(n))continue;by.set(n,(by.get(n)??0)+Math.abs(l.to-l.from))}
  const names=[...by].sort((a,b)=>b[1]-a[1]).map(q=>q[0]);
  for(let j=1;j<names.length;j++)for(let i=0;i<j;i++){const t=(a,b)=>`${C.name}: ${a} and ${b}`;if(!taken.has(t(names[i],names[j]))&&!taken.has(t(names[j],names[i])))return t(names[i],names[j])}
  return `${C.name}: ${names[0]}`;
}
export function writeSet(C,W,chosen,{id,title}){
  const parts=numbered(chosen);
  // (In to the kerb to pull up; and at a corner the car leaves the road at without it, the one the centre's published route
  // has there. Otherwise the planner keeps the car in its lane by itself.)
  const shifts=[...(W.lent??[]).map(h=>[r1(h.from.x),r1(h.from.z),r1(h.to.x),r1(h.to.z),h.left]),...chosen.flatMap(o=>o.shifts??[])],parked=chosen.flatMap(o=>o.parked??[]),works=chosen.flatMap(o=>o.works??[]),clear=chosen.flatMap(o=>o.clear??[]);
  return {id,title,scene:C.scene,...(parts.reduce((n,p)=>n+p.c.length,0)===7?{seven:true}:{}),
    briefing:`${title}: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.`,
    start:[C.start.x,C.start.z,C.start.headingDeg],through:W.through.map(p=>[r1(p.x),r1(p.z)]),...(shifts.length?{shifts}:{}),...(clear.length?{clear}:{}),...(parked.length?{parked}:{}),...(works.length?{works}:{}),
    actors:parts.flatMap(p=>p.a),challenges:parts.flatMap(p=>p.c)};
}
/** As a file: a line for each road user, a few for each scenario. */
export function pretty(set){
  const line=JSON.stringify,{actors,challenges,...head}=set;
  return `{\n${Object.entries(head).map(([k,v])=>`  ${line(k)}: ${line(v)}`).join(',\n')},\n  "actors": [\n${actors.map(a=>`    ${line(a)}`).join(',\n')}\n  ],\n  "challenges": [\n${challenges.map(c=>`    {${Object.entries(c).map(([k,v])=>`${line(k)}: ${line(v)}`).join(',\n      ')}}`).join(',\n')}\n  ]\n}\n`;
}
