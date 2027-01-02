import {describe,expect,it} from 'vitest';
import {focusOf,nextRoute,PRACTICE_FOCUS,resolveDeepLink} from '../../src/app/deepLink';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {CHAPTERS} from '../../src/lessons/chapters';
import {TEST_CENTRES} from '../../src/ui/areaSearch';

const routes=DECISION_ROUTES.map(r=>r.id),centres=TEST_CENTRES.map(c=>c.name);
const go=(path:string)=>resolveDeepLink(path,routes,centres);
/** The Driving Practice app's "what you failed on" values. */
const APP_FOCUS=['moving-off','junctions','mirrors','roundabouts','traffic-lights','crossings','meeting-traffic','positioning','hazards','speed','signals','manoeuvres','emergency-stop','independent-driving','steering'];

describe('links straight into training',()=>{
  it('opens each supported app focus on real training, and the rest on the home screen',()=>{
    for(const f of APP_FOCUS){
      const link=go(`/practice/${f}`);
      if(f in PRACTICE_FOCUS)expect(link,f).not.toBeNull();
      else expect(link,f).toBeNull();
    }
    expect(Object.keys(PRACTICE_FOCUS).every(f=>APP_FOCUS.includes(f))).toBe(true);
  });
  it('opens moving off on the moving-off drill and the emergency stop on its manoeuvre',()=>{
    const drill=go('/practice/moving-off'),stop=go('practice/emergency-stop');
    expect(drill?.kind).toBe('item');expect(stop?.kind).toBe('item');
    const at=(l:typeof drill)=>l?.kind==='item'?CHAPTERS.find(c=>c.id===l.chapter)!.items[l.index]:null;
    expect(at(drill)).toMatchObject({kind:'drill',exercise:'moving-off'});
    expect(at(stop)).toMatchObject({kind:'manoeuvre',manoeuvre:'emergency-stop'});
  });
  it('takes any chapter, lesson, drill or manoeuvre by its id',()=>{
    expect(go('/practice/lights-crossings')).toEqual({kind:'chapter',chapter:'lights-crossings'});
    expect(go('/practice/left-turns')?.kind).toBe('item');
    expect(go('/practice/zebra')?.kind).toBe('item');
    expect(go('/practice/parallel-park')?.kind).toBe('item');
    expect(go('/learn/crossroads')?.kind).toBe('item');
  });
  it('opens a Scenarios route by id, by centre, or from a later scenario',()=>{
    expect(go('/scenario/brentwood-1')).toEqual({kind:'scenario',route:'brentwood-1',from:0});
    expect(go('/scenario/brentwood-1/4')).toEqual({kind:'scenario',route:'brentwood-1',from:3});
    expect(go('/scenario/brentwood')).toEqual({kind:'scenario',route:'brentwood-1',from:0});
    expect(go('/route/morden')).toEqual({kind:'scenario',route:'morden-london-1',from:0});
    expect(go('/scenarios')).toEqual({kind:'scenarios'});
    expect(go('/scenario/nowhere')).toBeNull();
    expect(go('/scenario/brentwood-1/0')).toBeNull();
  });
  it('opens a mock test or free drive at a test centre',()=>{
    expect(go('/test/brentwood')).toEqual({kind:'centre',mode:'test',centre:'Brentwood (London)'});
    expect(go('/drive/salisbury')).toEqual({kind:'centre',mode:'free',centre:'Salisbury'});
    expect(go('/test')).toEqual({kind:'centre',mode:'test',centre:null});
    expect(go('/test/nowhere-at-all')).toBeNull();
  });
  it('leaves anything else on the home screen',()=>{
    for(const p of ['','/','/practice','/practice/speed','/admin','/practice/moving-off/extra','/a/b/c/d'])expect(go(p),p).toBeNull();
  });
  it('goes from one route to the next at the same centre',()=>{
    expect(nextRoute(routes,'brentwood-1')).toBe('brentwood-2');
    expect(nextRoute(routes,'brentwood-2')).toBe('brentwood-3');
    expect(nextRoute(routes,'brentwood-3')).toBe('brentwood-4');
    expect(nextRoute(routes,'brentwood-4')).toBe('brentwood-5');
    expect(nextRoute(routes,'brentwood-5')).toBe('brentwood-6');
    // (Were there no 5: the next one there is.)
    expect(nextRoute(routes.filter(id=>id!=='brentwood-5'),'brentwood-4')).toBe('brentwood-6');
    expect(nextRoute(routes,'brentwood-6')).toBeNull();
    expect(nextRoute(routes,'bodmin-1')).toBe('bodmin-2');
    expect(nextRoute(routes,'pontefract-1')).toBe('pontefract-2');
    expect(nextRoute(routes,'pontefract-2')).toBe('pontefract-3');
    expect(nextRoute(routes,'pontefract-3')).toBe('pontefract-4');
    expect(nextRoute(routes,'pontefract-4')).toBeNull();
  });
});

describe('focusOf: the /practice/ slug Practical gets for a drill or lesson',()=>{
  it('the app\'s focus value when one names it, else its chapter\'s, else its own id; every one opens again',()=>{
    expect(focusOf('drill:moving-off')).toBe('moving-off');
    expect(focusOf('lesson:traffic-lights')).toBe('traffic-lights');
    expect(focusOf('manoeuvre:emergency-stop')).toBe('emergency-stop');
    expect(focusOf('lesson:nothing-like-this')).toBe(undefined);
    for(const c of CHAPTERS)for(const i of c.items){
      const key=i.kind==='lesson'?`lesson:${i.id}`:i.kind==='drill'?`drill:${i.exercise}`:`manoeuvre:${i.manoeuvre}`;
      const f=focusOf(key)!;
      expect(f,key).toMatch(/^[a-z0-9][a-z0-9-]*$/);
      expect(resolveDeepLink(`/practice/${f}`,[],[]),key).not.toBe(null);
    }
  });
});
