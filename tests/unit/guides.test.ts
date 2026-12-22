import {describe,expect,it} from 'vitest';
import {GUIDES,GUIDE_FOR_ITEM,GUIDE_MODES,GUIDE_UI,guideById,guideStrings,guidesFor} from '../../src/guides/content';
import {CAR,DEMOS,LAYOUTS,corners,onRoad,overlap,poseAt,timeline,travel,type Layout} from '../../src/guides/demos';
import {DECISION_LINKS} from '../../src/guides/links';
import {assessStage} from '../../src/decision/assess';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {moveOffRoutine} from '../../src/decision/ownerRules';
import {CHAPTERS,itemKey} from '../../src/lessons/chapters';
import {LESSONS} from '../../src/lessons/syllabus';
import {ANGLE_ALLOWED,BAY_CORRECTIONS_ALLOWED,GAPS,KERB_ALLOWED,KERB_GOOD,KERB_SERIOUS,MAX_DRIVING_FAULTS,CLEAN_RUNS_TO_PASS,judgeAngle,judgeBay,judgeKerbGap} from '../../src/examiner/rules';
import {STOP_PROMPT,STOP_SERIOUS} from '../../src/test/manoeuvres';
import {DRIVE_TOUR} from '../../src/ui/tutorial';

const allText=(id:string)=>{const g=guideById(id)!;return [g.title,...g.steps.map(s=>s.text),...g.rules.map(r=>r.text)].join(' ')};

describe('How to do it: the guides',()=>{
  it('has at least one guide for every practice mode',()=>{
    for(const mode of GUIDE_MODES)expect(guidesFor(mode).length,mode).toBeGreaterThan(0);
    expect(GUIDES.every(g=>GUIDE_MODES.includes(g.mode))).toBe(true);
  });
  it('keeps ids unique: guides, and the steps and rules inside each',()=>{
    expect(new Set(GUIDES.map(g=>g.id)).size).toBe(GUIDES.length);
    for(const g of GUIDES){
      expect(new Set(g.steps.map(s=>s.id)).size,g.id).toBe(g.steps.length);
      expect(new Set(g.rules.map(r=>r.id)).size,g.id).toBe(g.rules.length);
      for(const id of [g.id,...g.steps.map(s=>s.id),...g.rules.map(r=>r.id)])expect(id,g.id).toMatch(/^[a-z0-9-]+$/);
    }
  });
  it('is a short numbered sequence: 5 to 9 steps, one short line each',()=>{
    for(const g of GUIDES){
      expect(g.steps.length,g.id).toBeGreaterThanOrEqual(5);
      expect(g.steps.length,g.id).toBeLessThanOrEqual(9);
      for(const s of [...g.steps,...g.rules]){
        expect(s.text.length,`${g.id}/${s.id}`).toBeLessThanOrEqual(100);
        expect(s.text,`${g.id}/${s.id}`).not.toMatch(/\n/);
      }
    }
  });
  it('has no em dashes (or en dashes) anywhere in its text',()=>{
    for(const [key,text] of Object.entries(guideStrings()))expect(text,key).not.toMatch(/[—–]/);
  });
  it('gives every string a stable key for translation',()=>{
    const strings=guideStrings();
    const count=Object.keys(GUIDE_UI).length+GUIDES.reduce((n,g)=>n+1+g.steps.length+g.rules.length,0);
    expect(Object.keys(strings).length).toBe(count);
    expect(strings['guide.ui.open']).toBe('How to do it');
    expect(strings['guide.scn-move-off.step.drive']).toBe('Select Drive.');
    for(const text of Object.values(strings))expect(text.trim().length).toBeGreaterThan(0);
  });
});

describe('How to do it: Guided Practice covers the syllabus',()=>{
  it('has a guide for every lesson, drill and manoeuvre in the chapters',()=>{
    for(const l of LESSONS)expect(guideById(GUIDE_FOR_ITEM[`lesson:${l.id}`]??''),l.id).toBeTruthy();
    for(const c of CHAPTERS)for(const i of c.items){
      const guide=guideById(GUIDE_FOR_ITEM[itemKey(i)]??'');
      expect(guide,itemKey(i)).toBeTruthy();
      expect(guidesFor('guided').includes(guide!),itemKey(i)).toBe(true);
    }
  });
  it('lists the mock test\'s manoeuvres in the mock test too',()=>{
    const mock=guidesFor('mock').map(g=>g.id);
    for(const id of ['mock-emergency-stop','mock-pull-up-right','mock-parallel-park'])expect(mock).toContain(id);
  });
});

describe('How to do it: the Scenarios guides against the decision engine',()=>{
  const challenges=DECISION_ROUTES.flatMap(r=>r.challenges.map(c=>({route:r.id,c})));
  for(const [guideId,links] of Object.entries(DECISION_LINKS)){
    it(`${guideId}: its order is judged fault-free on every matching challenge of every route`,()=>{
      const guide=guideById(guideId)!;
      expect(guide.mode).toBe('scenarios');
      links.forEach((link,n)=>{
        // (Every button belongs to a step of the guide, and the steps come in the guide's order.)
        const order=link.stages.flat().map(([,step])=>guide.steps.findIndex(s=>s.id===step));
        expect(order.every(i=>i>=0),`${guideId} link ${n}: steps exist`).toBe(true);
        expect([...order].sort((a,b)=>a-b),`${guideId} link ${n}: in the guide's order`).toEqual(order);
        const matches=challenges.filter(({c})=>link.match(c));
        expect(matches.length,`${guideId} link ${n}: challenges matched`).toBeGreaterThan(0);
        let model=0;
        for(const {route,c} of matches){
          expect(c.stages.length,`${route}/${c.id}`).toBe(link.stages.length);
          const history=new Map<string,readonly string[]>();
          c.stages.forEach((stage,i)=>{
            const sequence=link.stages[i]!.map(([a])=>a);
            const verdict=assessStage(c,stage.id,sequence,history);
            expect(verdict.faults.map(f=>`${f.level}: ${f.title}`),`${route}/${c.id}/${stage.id}: ${sequence.join(' > ')}`).toEqual([]);
            expect(verdict.intervened,`${route}/${c.id}/${stage.id}`).toBe(false);
            history.set(stage.id,sequence);
          });
          if(c.stages.every((stage,i)=>stage.accepted.some(q=>q.join()===link.stages[i]!.map(([a])=>a).join())))model++;
        }
        // (And it is, word for word, an accepted sequence of the stage on at least one of them.)
        expect(model,`${guideId} link ${n}: an accepted sequence somewhere`).toBeGreaterThan(0);
      });
    });
  }
  it('covers most of the challenges on the routes',()=>{
    const links=Object.values(DECISION_LINKS).flat();
    const covered=challenges.filter(({c})=>links.some(l=>l.match(c))).length;
    expect(covered/challenges.length).toBeGreaterThan(.6);
  });
  it('moving off: the checks are the owner\'s routine, in its order',()=>{
    const first=DECISION_LINKS['scn-move-off']![0]!.stages[0]!.map(([a])=>a);
    expect(first.slice(1,6)).toEqual(moveOffRoutine('right'));
    expect(first[0]).toBe('drive');
  });
});

describe('How to do it: the figures are the marking\'s own',()=>{
  const cm=(m:number)=>`${Math.round(m*100)} cm`;
  it('pass rule',()=>{
    expect(allText('mock-pass-rule')).toContain(`Up to ${MAX_DRIVING_FAULTS} driving faults`);
    expect(allText('mock-pass-rule')).toContain(`${MAX_DRIVING_FAULTS+1} or more`);
    expect(allText('scn-faults')).toContain(`no more than ${MAX_DRIVING_FAULTS} driving faults`);
  });
  it('kerb and angle tolerances',()=>{
    for(const id of ['mock-parallel-park','mock-pull-up-right']){
      expect(allText(id)).toContain(`Within ${cm(KERB_GOOD)}`);
      expect(allText(id)).toContain(`Up to ${cm(KERB_ALLOWED)}`);
      expect(allText(id)).toContain(cm(KERB_SERIOUS).replace(' cm',''));
    }
    for(const id of ['mock-parallel-park','guided-forward-bay','guided-reverse-bay'])expect(allText(id)).toContain(`${ANGLE_ALLOWED} degrees`);
    expect(allText('guided-reverse-bay')).toContain(`Up to ${BAY_CORRECTIONS_ALLOWED} corrections`);
  });
  it('emergency stop times, gaps and clean runs',()=>{
    expect(allText('mock-emergency-stop')).toContain(`within ${STOP_PROMPT} seconds`);
    expect(allText('mock-emergency-stop')).toContain(`${STOP_PROMPT} to ${STOP_SERIOUS} seconds`);
    const gap=(g:{tooSmall:number;expected:number})=>new RegExp(`under ${g.tooSmall} seconds.*${g.expected} seconds or more`,'i');
    expect(allText('scn-emerge-left')).toMatch(gap(GAPS['turn-left']));
    expect(allText('scn-emerge-right')).toMatch(gap(GAPS['turn-right']));
    expect(allText('scn-turn-right')).toMatch(gap(GAPS['right-across-oncoming']));
    expect(allText('scn-roundabout')).toMatch(gap(GAPS.roundabout));
    expect(allText('scn-wait-or-go')).toMatch(gap(GAPS['turn-left']));
    expect(allText('scn-wait-or-go')).toMatch(gap(GAPS.cross));
    expect(allText('drill-zebra')).toContain(`${CLEAN_RUNS_TO_PASS} clean runs`);
  });
});

describe('How to do it: the demonstrations',()=>{
  const SAMPLES=40;
  it('has one for every guide, and only for steps the guide has',()=>{
    for(const g of GUIDES){
      const demo=DEMOS[g.id];
      expect(demo,g.id).toBeTruthy();
      for(const step of Object.keys(demo!.steps))expect(g.steps.some(s=>s.id===step),`${g.id}/${step}`).toBe(true);
    }
    expect(Object.keys(DEMOS).every(id=>guideById(id))).toBe(true);
  });
  it('keeps the car on the road and clear of parked cars, all the way through',()=>{
    for(const g of GUIDES){
      const demo=DEMOS[g.id]!,layout:Layout=LAYOUTS[demo.layout];
      for(const f of timeline(demo,g.steps.map(s=>s.id)))for(let i=0;i<=SAMPLES;i++){
        const p=poseAt(f.from.car,f.step.moves,i/SAMPLES),at=`${g.id}/${f.id} ${i}/${SAMPLES} (${p.x.toFixed(1)}, ${p.z.toFixed(1)}, ${p.h.toFixed(0)}°)`;
        for(const c of corners(p,CAR.length-.6,CAR.width-.4))expect(onRoad(layout,c.x,c.z),at).toBe(true);
        for(const parked of layout.parked??[])expect(overlap(p,parked),at).toBe(false);
      }
    }
  });
  it('never drives the car through another road user',()=>{
    for(const g of GUIDES){
      const demo=DEMOS[g.id]!;
      for(const f of timeline(demo,g.steps.map(s=>s.id)))for(let i=0;i<=SAMPLES;i++){
        const p=poseAt(f.from.car,f.step.moves,i/SAMPLES);
        for(const a of demo.actors??[]){
          const q=poseAt(f.from.actors[a.id]!,f.step.actors?.[a.id],i/SAMPLES);
          expect(overlap(p,q),`${g.id}/${f.id} ${i}/${SAMPLES}: ${a.id}`).toBe(false);
        }
      }
    }
  });
  it('moves the car in the manoeuvre guides (the others show a still or simple view)',()=>{
    for(const g of GUIDES){
      const demo=DEMOS[g.id]!;
      if(demo.animated)expect(Object.values(demo.steps).reduce((n,s)=>n+travel(s.moves),0),g.id).toBeGreaterThan(5);
    }
    for(const id of ['scn-move-off','scn-pull-up','scn-emerge-left','scn-emerge-right','scn-turn-right','scn-roundabout','scn-mini-roundabout','scn-crossings','scn-lights','scn-meeting',
      'mock-emergency-stop','mock-pull-up-right','mock-parallel-park','guided-forward-bay','guided-reverse-bay'])expect(DEMOS[id]!.animated,id).toBe(true);
  });
  const finish=(id:string)=>{const g=guideById(id)!;return timeline(DEMOS[id]!,g.steps.map(s=>s.id))};
  const kerbGap=(id:string,step:string)=>{
    const p=finish(id).find(f=>f.id===step)!.to.car,kerb=(LAYOUTS[DEMOS[id]!.layout] as Layout).kerbX!;
    return {gap:Math.abs(kerb-p.x)-CAR.width/2,angle:Math.abs(((p.h+90)%180+180)%180-90)};
  };
  it('parallel park: finishes as the marking wants it',()=>{
    const {gap,angle}=kerbGap('mock-parallel-park','finish');
    expect(judgeKerbGap(gap).zone).toBe('good');
    expect(judgeAngle(angle).severity).toBeNull();
    // (Within two car lengths of the car parked ahead, and not touching it.)
    const p=finish('mock-parallel-park').at(-1)!.to.car,ahead=LAYOUTS.parallel.parked[0]!;
    const space=(p.z-CAR.length/2)-(ahead.z+CAR.length/2);
    expect(space).toBeGreaterThan(.5);
    expect(space).toBeLessThanOrEqual(2*CAR.length);
  });
  it('pull up on the right: close to the right-hand kerb, then about two car lengths back',()=>{
    const {gap,angle}=kerbGap('mock-pull-up-right','finish');
    expect(judgeKerbGap(gap).zone).toBe('good');
    expect(judgeAngle(angle).severity).toBeNull();
    expect(travel(DEMOS['mock-pull-up-right']!.steps['reverse']!.moves)).toBeCloseTo(2*CAR.length,1);
  });
  it('pulling up and moving off: at the kerb when stopped, in the lane when going',()=>{
    expect(judgeKerbGap(kerbGap('scn-pull-up','stop').gap).zone).toBe('good');
    expect(judgeKerbGap(kerbGap('lesson-moving-off-stopping','place').gap).zone).toBe('good');
    expect(finish('scn-move-off').at(-1)!.to.car.x).toBeCloseTo(-1.8,1);
  });
  it('the bay parks: inside the lines and straight, as judgeBay wants',()=>{
    for(const [id,step] of [['guided-forward-bay','stop'],['guided-reverse-bay','stop']] as const){
      const p=finish(id).find(f=>f.id===step)!.to.car,bay=LAYOUTS.bays.bay;
      const angle=Math.abs(((p.h+90)%180+180)%180-90),across=p.x-bay.x;
      const place={left:bay.w/2-CAR.width/2+across,right:bay.w/2-CAR.width/2-across,back:(p.z-CAR.length/2)-(bay.z-bay.d/2),
        inside:(bay.z+bay.d/2)-(p.z+CAR.length/2),angle,across};
      expect(judgeBay(place,bay.w),id).toEqual([]);
    }
  });
});

describe('How to do it: the tour',()=>{
  it('has one step about it, in the drive\'s tour (the Tutorial button), pointing at Pause where it is found',()=>{
    const steps=DRIVE_TOUR.filter(s=>s.title==='How to do it');
    expect(steps.map(s=>s.target)).toEqual(['#hud-pause']);
    // (Only when a Tutorial button is pressed: left out of the tour that runs by itself on a first drive.)
    expect(steps[0]!.asked).toBe(true);
    expect(DRIVE_TOUR.filter(s=>s.asked).length).toBe(1);
    expect(steps[0]!.text).not.toMatch(/[—–]/);
    // (Straight after the Pause step.)
    expect(DRIVE_TOUR[DRIVE_TOUR.indexOf(steps[0]!)-1]!.title).toBe('Pause');
  });
  it('signals when moving off and pulling up in every mode, as the Scenarios rule has it',()=>{
    for(const g of GUIDES)for(const s of g.steps)expect(s.text,`${g.id}/${s.id}`).not.toMatch(/if it helps/);
  });
});
