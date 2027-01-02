import {IMPROVE,INFO,type AttemptResult,type Severity} from '../contracts';
import {renderMarkSheet,type SheetExtras} from './markSheet';

const OUTCOME_TEXT:Record<AttemptResult['outcome'],string>={
  completed:'Exercise completed',
  collision:'Stopped: collision (unsafe)',
  'left-route':'Stopped: the car left the route',
  'time-limit':'Stopped: time limit reached',
  abandoned:'You exited the exercise'
};
const SEVERITY_TEXT:Record<Severity,string>={advice:'Advice',minor:'Minor',serious:'Serious',dangerous:'Dangerous'};

function el<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,className?:string):HTMLElementTagNameMap[K]{
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(className)node.className=className;
  return node;
}

/** How many things to work on a lesson's report leads with; the rest are under More. */
const WORK_ON=3;
/** A lesson's notes: the few things to work on first, then what went well; anything over that is folded away. */
function lessonNotes(items:readonly {kind:string;item:HTMLElement}[]):HTMLElement[]{
  const of=(kind:string)=>items.filter(i=>i.kind===kind).map(i=>i.item);
  const section=(title:string,rows:HTMLElement[])=>{
    if(!rows.length)return [];
    const out:HTMLElement[]=[el('li',title,'notes-head'),...rows.slice(0,WORK_ON)];
    if(rows.length>WORK_ON){
      const more=el('li',undefined,'notes-more'),fold=document.createElement('details'),list=el('ul',undefined,'notes');
      list.append(...rows.slice(WORK_ON));fold.append(el('summary',`${rows.length-WORK_ON} more`),list);more.append(fold);out.push(more);
    }
    return out;
  };
  return [...section('Work on',of('improve')),...section('Done well',of('good')),...of('info')];
}

/** Renders an attempt result. Text only (no innerHTML), so content cannot inject markup. */
export function renderResults(result:AttemptResult,eventTime:(id:string)=>number|undefined,attemptsSaved:number,storage:'indexeddb'|'memory',saveFailed=false,sheet:SheetExtras|null=null):void{
  const mock=result.mockTest,lesson=result.lesson;
  // A mock test reads like the examiner's verdict: pass or fail, then the faults in the marking sheet's terms.
  // A lesson has no verdict: what went well and what to work on.
  const label=(sev:Severity)=>lesson&&sev==='minor'?'To work on':mock&&sev==='minor'?'Driving fault':SEVERITY_TEXT[sev];
  const title=document.getElementById('results-title')!;
  title.textContent=lesson?lesson.title:mock?`Mock test: ${!mock.finished?'ended early':mock.passed?'PASS':'FAIL'}`:OUTCOME_TEXT[result.outcome];
  title.classList.toggle('verdict-pass',!!mock?.passed);
  title.classList.toggle('verdict-fail',!!mock&&mock.finished&&!mock.passed);
  const worst=result.findings[0]?.severity;
  document.getElementById('results-summary')!.textContent=lesson
    ?`${lesson.junctions} ${lesson.lane?'hazard':'junction'}${lesson.junctions===1?'':'s'} · ${lesson.good} done well · ${lesson.improve} to work on`
    :mock
    ?`${mock.driving} driving fault${mock.driving===1?'':'s'} · ${mock.serious} serious · ${mock.dangerous} dangerous${result.outcome!=='completed'?` · ${OUTCOME_TEXT[result.outcome].replace('Stopped: ','stopped: ')}`:''}`
    :result.findings.length===0?'No findings recorded for this attempt.'
    :`${result.findings.length} finding${result.findings.length===1?'':'s'}; most significant: ${SEVERITY_TEXT[worst!]}.`;

  // A mock test: the marking sheet, the route and a map of the drive with the faults on it.
  const keyed=renderMarkSheet(document.getElementById('results-sheet')!,result,sheet);
  const list=document.getElementById('results-findings')!;
  list.replaceChildren();
  list.hidden=keyed;
  for(const f of result.findings){
    const item=el('li',undefined,`finding sev-${f.severity}`);
    const head=el('div',undefined,'finding-head');
    head.append(el('span',label(f.severity),'sev'),el('span',f.upgradedFrom?`(raised from ${label(f.upgradedFrom)})`:'','upgraded'));
    item.append(head,el('p',f.explanation));
    if(lesson){list.append(item);continue}
    const evidence=f.eventIds.map(id=>{const t=eventTime(id);return t===undefined?id:`${id} at ${t.toFixed(1)} s`}).join(', ');
    item.append(el('small',`Rule ${f.ruleId} · incident ${f.incidentId}${evidence?` · evidence: ${evidence}`:''}`));
    list.append(item);
  }
  const notes=document.getElementById('results-notes')!;
  // Notes starting with IMPROVE are things to work on; the rest are things done well.
  const items=result.notes.map(n=>{
    const kind=n.startsWith(IMPROVE)?'improve':n.startsWith(INFO)?'info':'good';
    const item=el('li',kind==='improve'?n.slice(IMPROVE.length):kind==='info'?n.slice(INFO.length):n);
    if(kind!=='good')item.classList.add(kind);
    return {kind,item};
  });
  notes.replaceChildren(...(lesson?lessonNotes(items):items.map(i=>i.item)));
  notes.hidden=result.notes.length===0;
  document.getElementById('results-meta')!.textContent=
    `${result.durationSeconds.toFixed(0)} s · `+
    (attemptsSaved<0?'parked practice: not scored and not saved'
      :saveFailed?'this attempt could not be saved on this device'
      :storage==='indexeddb'?'Saved on this device':'results are not saved in this browser');
}

