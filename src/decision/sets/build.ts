import type {Vec2} from '../../contracts';
import type {Stage} from '../assess';
import {withOwnerRules} from '../ownerRules';
import type {ChallengeDef,DecisionRoute} from '../route';
import type {SetIndex,SetRow,SetStatus} from './index';
import {pathPoints,readMarking,readSet,reword,type BuiltChallenge,type BuiltSet,type CentreFile,type ChallengeForm,type MarkingBook,type PlaceForm,type Pt,type SetForm,type SharedFile} from './form';

/**
 * Writing the scenario sets' files (tools/routes/sets.mjs): never in the app. A set comes from a TypeScript route or
 * from a file in content/sets (WrittenSet), and either way is a DecisionRoute first, so both are built the same.
 */

// ---- Sets written as data (content/sets/<id>.json) ----

export interface WrittenChallenge extends ChallengeForm{
  /** The marking of another set's challenge ("worksop-1/leave-test-centre"), its names changed for these. */
  like?:string;names?:Readonly<Record<string,string>>;
  /** Or the stages in full: the owner's rules (ownerRules.ts) are then applied to them, as to a TypeScript route. */
  stages?:readonly Stage[];
}
export interface WrittenSet extends SetForm<WrittenChallenge>{status?:SetStatus}

/** The mistakes that would only show on the drive: a stage with no picture, a road user nobody wrote. */
function check(route:DecisionRoute):void{
  const fail=(what:string)=>{throw new Error(`${route.id}: ${what}`)};
  if(!/^[a-z0-9-]+-\d+$/.test(route.id))fail('an id is the centre\'s key and a number');
  const users=new Set(route.actors.map(a=>a.id)),seen=new Set<string>();
  for(const a of route.actors)if(a.path.length<2)fail(`${a.id} has no path`);
  for(const c of route.challenges){
    if(seen.has(c.id))fail(`two challenges called ${c.id}`);
    seen.add(c.id);
    const stages=c.stages.map(s=>s.id).sort().join(),places=Object.keys(c.place).sort().join();
    if(stages!==places)fail(`${c.id}: its stages are ${stages}, its places ${places}`);
    for(const id of [...c.starts.map(s=>s.actor),...Object.values(c.place).flatMap(p=>p.when?[p.when.actor]:[])])
      if(!users.has(id))fail(`${c.id}: no road user ${id}`);
  }
}

const escaped=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wholeWords=(names:readonly string[])=>new RegExp(`(?<!\\w)(?:${[...names].sort((a,b)=>b.length-a.length).map(escaped).join('|')})(?!\\w)`,'g');
/** Every text in a marking's words, one after another. */
function texts(stages:readonly Stage[]):string[]{const out:string[]=[];for(const st of stages)reword(st,s=>{out.push(s);return s});return out}

/** The route a written set is. `find`: a route by its id, for the markings it takes from others. */
export function fromWritten(set:WrittenSet,find:(id:string)=>DecisionRoute|undefined,rules=withOwnerRules):DecisionRoute{
  const taken=(c:WrittenChallenge):Stage[]=>{
    const fail=(what:string):never=>{throw new Error(`${set.id}: ${c.id}: ${what}`)};
    const [id,challenge]=c.like!.split('/'),from=find(id!)?.challenges.find(x=>x.id===challenge)??fail(`no challenge ${c.like}`);
    if(from.turn!==c.turn)fail(`turns ${c.turn??'nowhere'}, ${c.like} turns ${from.turn??'nowhere'}`);
    const names=c.names??{},words=texts(from.stages);
    if(!Object.keys(names).length)return [...from.stages];
    const re=wholeWords(Object.keys(names));
    for(const n of Object.keys(names))if(!words.some(w=>wholeWords([n]).test(w)))fail(`${c.like} does not say "${n}"`);
    return from.stages.map(s=>reword(s,t=>t.replace(re,m=>names[m]!)));
  };
  for(const c of set.challenges)if(!c.like===!c.stages)throw new Error(`${set.id}: ${c.id}: give it "like" or "stages"`);
  // (A marking taken from another has the owner's rules in it already.)
  const written=readSet(set,c=>c.stages?[...c.stages]:[]),ruled=rules({...written,challenges:written.challenges.filter(c=>c.stages.length)});
  const route={...written,challenges:written.challenges.map((c,i)=>ruled.challenges.find(x=>x.id===c.id)??{...c,stages:taken(set.challenges[i]!)})};
  check(route);
  return toTenths(route);
}

// ---- A route as a set ----

const r1=(n:number)=>Math.round(n*10)/10||0;
/** The route with every position to 0.1 m, as the app has it. */
export function toTenths(route:DecisionRoute):DecisionRoute{
  const walk=(v:unknown):unknown=>{
    if(Array.isArray(v))return v.map(walk);
    if(!v||typeof v!=='object')return v;
    const out=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)]));
    if(typeof out['x']==='number'&&typeof out['z']==='number'){out['x']=r1(out['x']);out['z']=r1(out['z'])}
    return out;
  };
  return walk(route) as DecisionRoute;
}

const pt=(p:Vec2):Pt=>[r1(p.x),r1(p.z)];
const compact=<T extends object>(o:T):T=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==undefined)) as T;

function writePlace({pause,when,frame,spots,...rest}:ChallengeDef['place'][string]):PlaceForm{
  return compact({...rest,pause:[pause.kind,...pt(pause.at)],when:when&&[when.actor,...pt(when.at)],
    frame:frame.shift===undefined?[frame.yaw,frame.pitch]:[frame.yaw,frame.pitch,frame.shift],spots:spots?.map(pt)}) as PlaceForm;
}

/** A route as a set, but for its markings: `marking` says what each challenge has for one. */
export function writeSet<M extends object>(route:DecisionRoute,marking:(c:ChallengeDef)=>M):SetForm<ChallengeForm&M>{
  const {start,through,shifts,clear,parked,works,actors,challenges,...rest}=route;
  return compact({...rest,start:[r1(start.x),r1(start.z),start.headingDeg],through:through.map(pt),
    shifts:shifts?.map(s=>[...pt(s.from),...pt(s.to),s.left,...s.ease===undefined?[]:[s.ease]]),
    clear:clear?.map(k=>[k.x,k.z,k.radius,...pt(k.from),...pt(k.to)]),
    parked:parked?.map(p=>[r1(p.x),r1(p.z),p.headingDeg,p.kind,...(p.colour===undefined?[]:[p.colour])]),
    works:works?.map(w=>[r1(w.x),r1(w.z),w.headingDeg,w.length,...(w.lights?['lights']:[])]),
    actors:actors.map(({path,signals,...a})=>compact({...a,path:path.map(pt),signals:signals?.map(s=>[...pt(s.from),...pt(s.to),s.side])})),
    challenges:challenges.map(({stages:_,instructAt,starts,endAt,quietUntil,lights,quiet,place,...c})=>compact({...c,instructAt:pt(instructAt),
      starts:starts.map(s=>[s.actor,...pt(s.at),s.delay]),endAt:pt(endAt),quietUntil:quietUntil&&pt(quietUntil),lights:lights&&pt(lights),
      quiet:quiet.map(q=>[r1(q.x),r1(q.z),q.radius]),place:Object.fromEntries(Object.entries(place).map(([k,p])=>[k,writePlace(p)])),
      ...marking(challenges.find(x=>x.id===c.id)!)}))}) as unknown as SetForm<ChallengeForm&M>;
}

/** A path as its steps in tenths of a metre (Path). */
function steps(path:readonly Vec2[]):number[]{
  let x=0,z=0;
  return path.flatMap(p=>{const nx=Math.round(p.x*10),nz=Math.round(p.z*10),d=[nx-x||0,nz-z||0];x=nx;z=nz;return d});
}

// ---- Markings: the names taken out, each different one kept once ----

/** A name: capitals, with the small words inside one ("Isle of Wight", "Church on the Hill"). */
const NAME=/\b[A-Z][\w'’-]*(?:(?: (?:of the|on the|of|the|and|on|le|de|upon|in|by) | )(?:[A-Z][\w'’-]*|\d+))*/g;
/** Words that start a phrase in a picture's caption, or name a control: never a name on their own. */
const NOT_NAME=/^(?:At|On|The|In|Still|Stopped|Waiting|Approaching|Leaving|Pulled|Just|Coming|Behind|Drive|Park|Stop|Continue|Give|Go|Green|I|Look|Signal|Mirrors?|Interior|A|Wait|Slow)\b/;

/** What may be a name in this challenge's marking: the road users', and the roads and places its captions name. */
function namesIn(route:DecisionRoute,c:ChallengeDef):string[]{
  const found=new Set(route.actors.map(a=>a.name));
  const add=(n:string)=>{if(n.length>2&&!NOT_NAME.test(n))found.add(n)};
  for(const text of [c.where,...Object.values(c.place).map(p=>p.state)])for(const [m] of text.matchAll(NAME)){
    const words=m.split(' ');
    words.forEach((w,i)=>{if(/^[A-Z]/.test(w))add(words.slice(i).join(' '))});
  }
  // (In the marking itself only inside a sentence: its first word has a capital whatever it is.)
  for(const text of texts(c.stages))for(const m of text.matchAll(NAME))if(/[a-z,;:'] $/.test(text.slice(0,m.index)))add(m[0]);
  return [...found];
}

/** FNV-1a, base 36: a marking's key says what is in it, so files from two builds never mix one up for another. */
function hash(s:string):string{
  let h=0xcbf29ce484222325n;
  for(const c of new TextEncoder().encode(s))h=BigInt.asUintN(64,(h^BigInt(c))*0x100000001b3n);
  return h.toString(36).slice(-8);
}

interface Marked{stages:Stage[];names:string[];key:string}
export function markingOf(route:DecisionRoute,c:ChallengeDef):Marked{
  if(texts(c.stages).some(t=>/[{}]/.test(t)))throw new Error(`${route.id}: ${c.id}: no { or } in a marking's words`);
  const names:string[]=[],re=wholeWords(namesIn(route,c));
  const stages=c.stages.map(st=>reword(st,t=>t.replace(re,m=>{
    if(!names.includes(m))names.push(m);
    return `{${names.indexOf(m)}}`;
  })));
  return {stages,names,key:hash(canonical(stages))};
}
/** JSON with the keys in order: the same marking is one however its fields were written. */
const canonical=(v:unknown):string=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:1)):x);

/** The book of these markings, every part of them once. */
function bookOf(markings:ReadonlyMap<string,readonly Stage[]>):MarkingBook{
  const list=<T>()=>{const at=new Map<string,number>(),items:T[]=[];
    return {items,put:(x:T)=>{const k=canonical(x);let n=at.get(k);if(n===undefined){n=items.length;at.set(k,n);items.push(x)}return n}}};
  const faults=list<MarkingBook['faults'][number]>(),rules=list<object>(),sequences=list<string>(),stages=list<object>();
  const words=(s:readonly string[])=>sequences.put(s.join(' '));
  const out:Record<string,number[]>={};
  for(const [key,ss] of [...markings].sort(([a],[b])=>a<b?-1:1))out[key]=ss.map(s=>stages.put(compact({...s,buttons:words(s.buttons),
    neutral:s.neutral&&words(s.neutral),accepted:s.accepted.map(words),
    rules:s.rules.map(r=>rules.put({...r,fault:faults.put([r.fault.level,r.fault.heading,r.fault.title,r.fault.message])}))})));
  return {faults:faults.items,rules:rules.items,sequences:sequences.items,stages:stages.items,markings:out};
}

export const centreKey=(id:string)=>id.replace(/-\d+$/,'');

/** The files for these routes: the markings two centres or more have in one, the rest in their centre's own. */
export function buildFiles(routes:readonly DecisionRoute[]):{shared:SharedFile;centres:Map<string,CentreFile>}{
  const all=new Map<string,{stages:Stage[];centres:Set<string>}>(),sets=new Map<string,BuiltSet[]>();
  for(const route of routes){
    check(route);
    const centre=centreKey(route.id);
    const set=writeSet(route,(c):Pick<BuiltChallenge,'marking'>=>{
      const {stages,names,key}=markingOf(route,c),was=all.get(key);
      if(was&&canonical(was.stages)!==canonical(stages))throw new Error(`Two markings have the key ${key}`);
      if(was)was.centres.add(centre);else all.set(key,{stages,centres:new Set([centre])});
      return {marking:[key,...names]};
    }) as BuiltSet;
    const built={...set,actors:set.actors.map(a=>({...a,path:steps(pathPoints(a.path))}))};
    sets.set(centre,[...sets.get(centre)??[],built]);
  }
  const some=(keep:(centres:Set<string>)=>boolean)=>bookOf(new Map([...all].filter(([,m])=>keep(m.centres)).map(([k,m])=>[k,m.stages])));
  const shared:SharedFile={version:1,...some(c=>c.size>1)};
  return {shared,centres:new Map([...sets].map(([centre,list])=>[centre,{version:1,centre,own:some(c=>c.size===1&&c.has(centre)),sets:list}]))};
}

/** A built set read back as the app reads it. */
export const readBuilt=(set:BuiltSet,...books:MarkingBook[]):DecisionRoute=>readSet(set,c=>{
  for(const b of books){const m=readMarking(b,c.marking);if(m)return m}
  throw new Error(`${set.id}: no marking ${c.marking[0]}`);
});

// ---- The index (index.json): every set, for the lists, search, links and "next route" ----

/** content/sets/list.json: the centres in the order Scenarios lists them. */
export interface ListedCentre{centre:string;
  /** On its buttons, where not the centre's own name. */
  name?:string;
  /** Its buttons' colours in turn (the first for any more). */
  colours:readonly string[]}
export interface IndexSource{routes:readonly DecisionRoute[];status:(id:string)=>SetStatus|undefined;list:readonly ListedCentre[];centres:Readonly<Record<string,string>>}

export function buildIndex({routes,status,list,centres}:IndexSource):SetIndex{
  const colours:string[]=[],out=new Map<string,{key:string;centre:string;name?:string;place?:number;sets:SetRow[]}>();
  const colour=(c:string)=>{if(!colours.includes(c))colours.push(c);return colours.indexOf(c)};
  for(const r of routes){
    const key=centreKey(r.id),number=Number(r.id.slice(key.length+1)),place=list.findIndex(l=>l.centre===key),listed=list[place],state=status(r.id);
    if(!centres[key])throw new Error(`${r.id}: no centre ${key} in src/decision/routeCentres.ts`);
    if(!listed&&!state)throw new Error(`${r.id}: on offer, but ${key} is not in content/sets/list.json`);
    if(!out.has(key))out.set(key,{key,centre:centres[key],...(listed?.name?{name:listed.name}:{}),...(listed?{place}:{}),sets:[]});
    const row:[number,string,number,string,string]=[number,r.title,listed?colour(listed.colours[number-1]??listed.colours[0]!):0,state??'',r.scene===`${key}-route-${number}`?'':r.scene];
    out.get(key)!.sets.push((row[4]?row:row[3]?row.slice(0,4):row.slice(0,3)) as unknown as SetRow);
  }
  return {colours,centres:[...out.values()]};
}
