import type {Severity} from '../contracts';
import {isClean,verdict,type Mark} from './rules';

/** One fault as the debrief tells it. */
export interface DebriefFault extends Mark{
  /** What happened, in a sentence. */
  text:string;
  /** Where: the road's name, if known. */
  where?:string;
  /** What to do next time. */
  next?:string;
  /** Seconds into the run. */
  at:number;
}
export interface Debrief{
  /** One line: "Clean run: …" or "Not clean: 2 things to work on." */
  verdict:string;
  clean:boolean;
  faults:Array<{line:string;severity:Severity}>;
  /** Driving, serious and dangerous faults under each heading, most first. */
  byHeading:Array<{heading:string;driving:number;serious:number;dangerous:number}>;
  /** Time spent waiting at give-way lines (s). */
  waited:number;
  /** The one obvious next step. */
  next:string;
}
const ORDER:Record<Severity,number>={dangerous:0,serious:1,minor:2,advice:3};
const GRADE:Record<Severity,string>={dangerous:'Dangerous',serious:'Serious',minor:'Driving fault',advice:'Note'};

/**
 * The debrief after every run. `good`: what went right, for a clean run's line ("right of way read correctly, waited
 * for the gap, took it"). `nextDrill`: the drill to move on to when this one is clean.
 */
export function debrief(faults:readonly DebriefFault[],opts:{good?:string[];waited?:number;nextDrill?:string;retry?:string}={}):Debrief{
  const real=faults.filter(f=>f.severity!=='advice');
  const clean=isClean(real);
  const v=verdict(real);
  const sorted=[...real].sort((a,b)=>ORDER[a.severity]-ORDER[b.severity]||a.at-b.at);
  const heads=new Map<string,{driving:number;serious:number;dangerous:number}>();
  for(const f of real){
    const h=heads.get(f.heading)??{driving:0,serious:0,dangerous:0};
    if(f.severity==='minor')h.driving++;else if(f.severity==='serious')h.serious++;else h.dangerous++;
    heads.set(f.heading,h);
  }
  const weight=(h:{driving:number;serious:number;dangerous:number})=>h.dangerous*100+h.serious*10+h.driving;
  const n=real.length;
  const good=opts.good?.length?`: ${opts.good.join(', ')}`:'';
  const worst=sorted[0];
  return {
    clean,
    verdict:clean?`Clean run${good}.`:`Not clean: ${n} thing${n===1?'':'s'} to work on${v.passed?'':' (this would fail a test)'}.`,
    faults:sorted.map(f=>({severity:f.severity,line:`${GRADE[f.severity]}: ${f.text}${f.where?` (${f.where})`:''}${f.next?` Next time: ${f.next}.`:''}`})),
    byHeading:[...heads].map(([heading,h])=>({heading,...h})).sort((a,b)=>weight(b)-weight(a)),
    waited:Math.round(opts.waited??0),
    next:clean?opts.nextDrill?`Next: ${opts.nextDrill}`:'Next: run it again in Test':`Retry: ${opts.retry??worst!.text.replace(/\.$/,'').replace(/^./,c=>c.toLowerCase())}`
  };
}
