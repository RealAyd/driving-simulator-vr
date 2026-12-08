import {CHAPTERS} from '../lessons/chapters';
import {routeCentre} from '../decision/routeCentres';

/**
 * Links straight into training: vr.drivingpractice.live/practice/moving-off, /scenario/brentwood-1, /test/brentwood.
 * The host sends those paths to the app as `/?go=<path>` (hostless/static.ts in the preview repository); the app
 * opens what the path names, ready to start. Anything it does not know opens the home screen, never an error.
 *
 * Paths:
 * - `/practice/<focus>`: the Driving Practice app's "what you failed on" list (PRACTICE_FOCUS), or any chapter,
 *   lesson, drill or manoeuvre by its id (`/practice/parallel-park`, `/practice/left-turns`).
 * - `/scenario/<route>` (`brentwood-1`), `/scenario/<route>/<n>` (from scenario n), `/scenario/<centre>` (its first
 *   route), `/scenarios` (the list). `/route/...` is the same.
 * - `/test/<centre>`: a mock test at that test centre; `/drive/<centre>`: a free drive there.
 */
export type DeepLink=
  |{kind:'item';chapter:string;index:number}
  |{kind:'chapter';chapter:string}
  |{kind:'scenario';route:string;from:number}
  |{kind:'scenarios'}
  |{kind:'centre';mode:'test'|'free';centre:string|null};

/** The app's focus values and what each opens. Values not here (speed, meeting-traffic, steering) open home. */
export const PRACTICE_FOCUS:Readonly<Record<string,string>>={
  'moving-off':'drill:moving-off',
  junctions:'chapter:junctions',
  mirrors:'scenarios',
  roundabouts:'chapter:roundabouts',
  'traffic-lights':'lesson:traffic-lights',
  crossings:'lesson:crossings',
  positioning:'lesson:right-turns',
  hazards:'scenarios',
  signals:'lesson:signals',
  manoeuvres:'page:manoeuvres',
  'emergency-stop':'manoeuvre:emergency-stop',
  'independent-driving':'test'
};

const slug=(s:string)=>s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/** A chapter item by `lesson:<id>`, `drill:<exercise>` or `manoeuvre:<kind>`. */
function item(key:string):DeepLink|null{
  for(const c of CHAPTERS){
    const index=c.items.findIndex(i=>(i.kind==='lesson'?`lesson:${i.id}`:i.kind==='drill'?`drill:${i.exercise}`:`manoeuvre:${i.manoeuvre}`)===key);
    if(index>=0)return {kind:'item',chapter:c.id,index};
  }
  return null;
}

function practice(name:string):DeepLink|null{
  const mapped=PRACTICE_FOCUS[name];
  if(mapped==='scenarios')return {kind:'scenarios'};
  if(mapped==='test')return {kind:'centre',mode:'test',centre:null};
  if(mapped?.startsWith('chapter:'))return {kind:'chapter',chapter:mapped.slice(8)};
  if(mapped?.startsWith('page:'))return {kind:'chapter',chapter:mapped.slice(5)};
  if(mapped)return item(mapped);
  if(CHAPTERS.some(c=>c.id===name))return {kind:'chapter',chapter:name};
  return item(`lesson:${name}`)??item(`drill:${name}`)??item(`manoeuvre:${name}`);
}

/**
 * The /practice/<focus> slug for a lesson, drill or manoeuvre (`lesson:<id>`, `drill:<exercise>`,
 * `manoeuvre:<kind>`), for Practical's readiness score: the app's focus value that opens it, else its chapter's, else
 * its own id (which /practice/ opens too).
 */
export function focusOf(key:string):string|undefined{
  const named=(v:string)=>Object.entries(PRACTICE_FOCUS).find(([,x])=>x===v)?.[0];
  const c=CHAPTERS.find(x=>x.items.some(i=>(i.kind==='lesson'?`lesson:${i.id}`:i.kind==='drill'?`drill:${i.exercise}`:`manoeuvre:${i.manoeuvre}`)===key));
  if(!c)return undefined;
  return named(key)??named(`chapter:${c.id}`)??named(`page:${c.id}`)??key.slice(key.indexOf(':')+1);
}

/** Opens the chapter's page (a list to choose from) rather than its next item. */
export const chapterPage=(focus:string)=>PRACTICE_FOCUS[focus]?.startsWith('page:')??false;

/**
 * What a path opens, or null for the home screen. `routes` are the Scenarios route ids in order; `centres` the
 * test centre names.
 */
export function resolveDeepLink(path:string,routes:readonly string[],centres:readonly string[]):DeepLink|null{
  const parts=path.toLowerCase().split('/').filter(Boolean);
  const [section,name,extra]=parts;
  if(!section||parts.length>3)return null;
  if(section==='practice'||section==='learn')return name&&!extra?practice(name):null;
  if(section==='scenarios'||section==='scenario'||section==='route'||section==='routes'){
    if(!name)return {kind:'scenarios'};
    const from=extra===undefined?1:Number(extra);
    if(!Number.isInteger(from)||from<1)return null;
    const at=(r:string)=>[r.replace(/-\d+$/,''),slug(routeCentre(r)??'')];
    const route=routes.includes(name)?name:routes.find(r=>at(r).includes(name))??routes.find(r=>at(r).some(a=>a.startsWith(`${name}-`)));
    return route?{kind:'scenario',route,from:from-1}:null;
  }
  if(section==='test'||section==='drive'){
    const mode=section==='test'?'test':'free';
    if(!name)return {kind:'centre',mode,centre:null};
    if(extra)return null;
    const centre=centres.find(c=>slug(c)===name)??centres.find(c=>slug(c).startsWith(`${name}-`));
    return centre?{kind:'centre',mode,centre}:null;
  }
  return null;
}

/** The route after `id` at the same test centre (brentwood-1, then brentwood-2), or null at the last. */
export function nextRoute(routes:readonly string[],id:string):string|null{
  const centre=id.replace(/-\d+$/,'');
  return routes.slice(routes.indexOf(id)+1).find(r=>r.replace(/-\d+$/,'')===centre)??null;
}

/** The link's path from the page address: `?go=practice/moving-off`. */
export const deepLinkPath=(search:string)=>new URLSearchParams(search).get('go');
