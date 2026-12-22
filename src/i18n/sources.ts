/**
 * The English teaching text that `tx` and `txs` translate, gathered from the data modules it lives in, by part.
 * The catalogues are written against these lists (tools/i18n/sources.ts prints them); the unit test checks every
 * language has every sentence of the parts marked `all`, and that no language keeps a sentence the app no longer has.
 */
import {DECISION_TOUR,DRIVE_TOUR,HOME_TOUR,PLACE_TOUR,SCENARIOS_TOUR,SCENARIO_VIEW_TOUR} from '../ui/tutorial';
import {GLOSSARY} from '../ui/glossary';
import {ACTION_LABEL} from '../decision/actions';
import {commitQuestion,commitReason,type Commit} from '../decision/commit';
import {BACK_TO_CENTRE,TO_NEXT} from '../decision/runner';
import {LESSONS,LESSONS_COMING} from '../lessons/syllabus';
import {CHAPTERS} from '../lessons/chapters';
import {directions,instructor} from '../audio/phrases';
import {BRIEFING,END,PULL_UP,REDIRECT,TELL_ME_INTRO} from '../test/examiner';
import {BAY_SHOWN,BAY_THANKS,MANOEUVRE_NAMES,MANOEUVRE_SENTENCES,MOVE_OFF_WORDS} from '../test/manoeuvres';
import {collectRouteStrings} from './routeStrings';
import {numbered,sentences} from './text';

export type Part='tour'|'glossary'|'decision'|'lessons'|'spoken'|'routes';

/** A route sentence is translated by hand once this many places use it; the rest wait for the generated catalogue. */
export const SHARED_USES=20;

const upper=(s:string)=>s[0]!.toUpperCase()+s.slice(1);
const unique=(list:readonly string[])=>[...new Set(list.filter(Boolean))];

/** A spoken line as its sentences, each as `txs` looks it up (numbers out, "Then" and "Next time," off). */
function spoken(texts:readonly string[]):string[]{
  const out:string[]=[];
  for(const text of texts)for(let s of sentences(text)){
    if(/^Then /.test(s))continue;
    const next=/^Next time, (.+)\.$/.exec(s);
    if(next)s=`${upper(next[1]!)}.`;
    out.push(numbered(s).key);
  }
  return unique(out);
}

function commits():string[]{
  const out:string[]=[];
  for(const kind of ['roundabout','junction'] as const)for(const direction of ['left','ahead','right'] as const)for(const lanes of [1,2]){
    const c:Commit={kind,direction,lanes};
    out.push(commitQuestion(c),upper(commitReason(c)));
  }
  return [...out,'Right on both.','The wrong lane cuts across anyone beside you.','A signal now tells others you are turning.',
    'Others need to know where you are going.','A left signal tells everyone you are going the other way.','A right signal tells everyone you are going the other way.',
    'The wrong lane for your exit','A signal for a turn you are not making','No left signal','No right signal','A signal for the wrong way','Positioning - lane discipline'];
}

/** The route sentences shared widely enough to translate by hand (and every heading, button word and road user). */
export function sharedRouteStrings():string[]{
  const all=collectRouteStrings();
  const briefing=new Map<string,number>();
  for(const s of all)if(s.kind==='briefing')for(const line of s.en.split('\n').slice(1))for(const x of sentences(line))briefing.set(x,(briefing.get(x)??0)+s.uses);
  return unique([
    ...all.filter(s=>s.kind!=='briefing'&&(s.uses>=SHARED_USES||s.kind==='heading'||s.kind==='label'||s.kind==='actor')).map(s=>s.en),
    ...[...briefing].filter(([,n])=>n>=SHARED_USES).map(([x])=>x)
  ]);
}

/** Every sentence the routes show, whole or by sentence (what a catalogue may translate without being stale). */
export function allRouteStrings():Set<string>{
  const out=new Set<string>();
  for(const s of collectRouteStrings()){out.add(s.en);for(const line of s.en.split('\n'))for(const x of sentences(line))out.add(x)}
  return out;
}

export const SOURCES:Record<Part,{all:boolean;list:()=>string[]}>={
  tour:{all:true,list:()=>unique([HOME_TOUR,PLACE_TOUR,DRIVE_TOUR,SCENARIOS_TOUR,DECISION_TOUR,SCENARIO_VIEW_TOUR].flatMap(tour=>tour.flatMap(s=>[s.title,s.text])))},
  glossary:{all:true,list:()=>unique(GLOSSARY.flatMap(g=>[g.term,g.means]))},
  decision:{all:true,list:()=>unique([...Object.values(ACTION_LABEL),'What first?','What next?','Your decision','Where will you stop?',
    ...commits(),'No signal','Before the junction: your lane and signal.','Known test junction',TO_NEXT,BACK_TO_CENTRE,'The {who} was {seconds} s away.'])},
  lessons:{all:true,list:()=>unique([
    ...LESSONS.flatMap(l=>[l.title,l.summary,l.objective,...l.briefing,l.needs??'']),
    ...LESSONS_COMING.flatMap(l=>[l.title,l.summary]),
    ...CHAPTERS.flatMap(c=>[c.title,c.summary,...c.items.flatMap(i=>i.kind==='lesson'?[]:[i.title,i.summary])]),
    ...Object.values(MANOEUVRE_NAMES)])},
  spoken:{all:true,list:()=>unique([
    ...spoken([TELL_ME_INTRO,BRIEFING,PULL_UP,END,REDIRECT,...directions(),...MANOEUVRE_SENTENCES,...BAY_SHOWN,BAY_THANKS,MOVE_OFF_WORDS,...instructor()]),
    'Then: {rest}','Next time: {rest}'])},
  // (Routes are added all the time: a shared sentence not yet translated reads in English, and the test does not fail.)
  routes:{all:false,list:sharedRouteStrings}
};

/** Every sentence any part has, for the check that a catalogue holds nothing stale. */
export function knownSources():Set<string>{
  const out=allRouteStrings();
  for(const part of Object.values(SOURCES))for(const s of part.list())out.add(s);
  return out;
}
