import {describe,expect,it} from 'vitest';
// (Node's fs without its types: the app's tsconfig has none, as in centreRoutes.test.ts.)
const node=(m:string)=>import(/* @vite-ignore */ m);
const fs:any=await node('node:fs');
import {countryConfig,countryOf} from '../../src/contracts';
import {LISTED_ROUTES} from '../../src/decision/listedRoutes';
import {decisionMarking} from '../../src/decision/marking';
import {routeCentre} from '../../src/decision/routeCentres';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {nextRoute,resolveDeepLink} from '../../src/app/deepLink';
import {LIVE_CENTRE_COUNTRIES,TEST_CENTRES} from '../../src/ui/areaSearch';

/**
 * Ireland's first decision route (ie-tallaght-1): built, checked and driven like any other, and not offered by the
 * app while Ireland is not live. It opens by its address or the test hook only.
 */
const ID='ie-tallaght-1';
const route=DECISION_ROUTES.find(r=>r.id===ID)!;
const html:string=fs.readFileSync('sim/index.html','utf8'),main:string=fs.readFileSync('src/app/main.ts','utf8');
const text=(r:typeof route)=>[r.title,r.briefing,...r.challenges.flatMap(c=>[c.title,c.where,c.instruction,
  ...Object.values(c.place).map(p=>p.state),...c.stages.flatMap(st=>[st.explain,...Object.values(st.labels??{}),...st.rules.flatMap(x=>[x.fault.title,x.fault.message])])])];

describe('the Irish route is built and not offered',()=>{
  it('is in DECISION_ROUTES, in Ireland, on its own scene, marked by the RSA scheme',()=>{
    expect(route).toBeTruthy();
    expect(route.country).toBe('ie');
    expect(countryOf(route)).toBe('ie');
    expect(route.scene).toBe('ie-tallaght-route-1');
    expect(route.challenges).toHaveLength(8);
    expect(decisionMarking(route.country).scheme).toBe('rsa');
    expect(countryConfig(route.country).roundaboutLanes).toBe('clock');
  });
  it('is not among the routes the app lists: Ireland is not live',()=>{
    expect(LIVE_CENTRE_COUNTRIES).toEqual(['gb']);
    expect(LISTED_ROUTES.some(r=>r.id===ID)).toBe(false);
    expect(LISTED_ROUTES.every(r=>countryOf(r)==='gb')).toBe(true);
    // (Great Britain's list is what it was: every other route, in the same order.)
    expect(LISTED_ROUTES.map(r=>r.id)).toEqual(DECISION_ROUTES.map(r=>r.id).filter(id=>id!==ID));
  });
  it('has no button, no test centre in the app and no place in another route\'s "Next"',()=>{
    expect(html).not.toContain(ID);
    expect(html).not.toMatch(/tallaght/i);
    expect(routeCentre(ID)).toBeNull();
    expect(TEST_CENTRES.some(c=>/tallaght/i.test(c.name))).toBe(false);
    const ids=DECISION_ROUTES.map(r=>r.id);
    for(const id of ids)expect(nextRoute(ids,id),id).not.toBe(ID);
    // (The count on the Drive tab is of the listed routes; the app's other lists go by test centre, and it has none.)
    expect(main).toContain('${LISTED_ROUTES.length} routes');
    expect(main).not.toContain('${DECISION_ROUTES.length}');
  });
  it('opens by its address, as any route does',()=>{
    expect(resolveDeepLink(`scenario/${ID}`,DECISION_ROUTES.map(r=>r.id),TEST_CENTRES.map(c=>c.name))).toEqual({kind:'scenario',route:ID,from:0});
  });
});

describe('the Irish route reads as Irish',()=>{
  const all=text(route).join('\n');
  it('says speeds in no unit but km/h, and names the RSA, never the DVSA or the Highway Code',()=>{
    expect(all).not.toMatch(/\bmph\b/i);
    expect(all).not.toMatch(/DVSA|Highway Code/);
    expect(route.briefing).toContain('not an RSA result');
  });
  it('never shows red and amber together, has no em dash, and says yield for give way',()=>{
    expect(all).not.toMatch(/amber/i);
    expect(all).not.toMatch(/—/);
    expect(all).not.toMatch(/give way/i);
    expect(all).toMatch(/yield line/);
    expect(all).not.toMatch(/examiner/i);
  });
  it('asks for the roundabout by the clock: the right lane and a right signal for its exit past 12',()=>{
    const c=route.challenges.find(x=>x.id==='belgard-roundabout')!;
    expect(c.title).toMatch(/right/);
    expect(c.instruction).toBe('At the roundabout, take the second exit, please.');
    expect(c.stages[0]!.accepted[0]).toContain('signal-right');
  });
  it('keeps the button ids the engine knows: the wait is give-way',()=>{
    for(const c of route.challenges)for(const st of c.stages)if(st.wait)expect(st.wait,`${c.id}/${st.id}`).toBe('give-way');
  });
});
