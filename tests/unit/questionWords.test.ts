import {expect,it} from 'vitest';
import {examinerPhrases} from '../../src/audio/phrases';
import {noticeOf} from '../../src/decision/notice';
import {ALL_ROUTES} from '../../src/decision/routes';
import {SCENARIO_VIEW_TOUR} from '../../src/ui/tutorial';

const all=ALL_ROUTES.flatMap(r=>r.challenges.map(c=>({id:`${r.id}/${c.id}`,c})));
const find=(id:string)=>all.find(x=>x.id===id)!.c;

it('shows at a question only what is left of the direction, not a roundabout already behind the car',()=>{
  const zebra=find('canterbury-1/watling-zebra');
  expect(zebra.instruction).toBe('At the roundabout, take the third exit, please.');
  expect(zebra.still).toBe('Follow the road ahead, please.');
  // (Two in one: the second is still to do.)
  expect(find('chelmsford-3/victoria-mini').still).toBe('At the mini-roundabout, turn right, please.');
  // (Not one the question is about.)
  expect(find('canterbury-1/rhodaus-roundabout').still).toBeUndefined();
});

it('shows words the examiner says somewhere already, but for the one line to be recorded',()=>{
  const sentences=(s:string)=>s.split(/(?<=[.?!]) +/),given=new Set(all.flatMap(x=>sentences(x.c.instruction))),said=new Set(examinerPhrases());
  const left=[...new Set(all.flatMap(x=>x.c.still?sentences(x.c.still):[]))];
  expect(left.filter(s=>!given.has(s))).toEqual(['Turn right at the traffic lights, and right again at the next lights, please.']);
  for(const s of left)expect(said.has(s),s).toBe(true);
});

it('gives no speed the car may not be doing, and does not call a car at the left "in position" to turn right',()=>{
  for(const {id,c} of all)for(const p of Object.values(c.place)){
    expect(p.state,id).not.toMatch(/ at (?:up to )?\d+ mph/);
    expect(p.state,id).not.toMatch(/in position/i);
  }
});

it('starts every set in the same words: scenarios, not decisions or challenges',()=>{
  for(const r of ALL_ROUTES)expect(r.briefing,r.id).toMatch(/^.+: scenarios\n\nThe car drives itself\. At each scenario the scene stops: /);
  expect(ALL_ROUTES.length).toBeGreaterThan(400);
});

it('has the notice of every set for its start card, whole: whose map, no confirmed test route, no official result',()=>{
  for(const r of ALL_ROUTES){
    const notice=noticeOf(r.briefing);
    expect(r.briefing.endsWith(`\n\n${notice}`),r.id).toBe(true);
    expect(notice,r.id).toMatch(/built from OpenStreetMap data/i);
    expect(notice,r.id).toMatch(/not a confirmed test route|Your test route may differ/);
    expect(notice,r.id).toMatch(/not a DVS?A result\.$/);
    expect(notice,r.id).not.toMatch(/The car drives itself|[\u2013\u2014]/);
  }
});

it('says in the tutorial that the car drives itself, as the start card does not',()=>{
  expect(SCENARIO_VIEW_TOUR.map(s=>s.text).join(' ')).toMatch(/^The car drives itself\. /);
});
