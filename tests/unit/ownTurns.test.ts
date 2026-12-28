import {describe,expect,it} from 'vitest';
import {DECISION_ROUTES} from '../../src/decision/routes';
import {checkSignals,signalsAlong,type Shown} from './ownTurns';

const of=(id:string)=>DECISION_ROUTES.find(r=>r.id===id)!,on=(shown:readonly Shown[],s:number)=>shown.find(v=>v.from<=s&&v.to>=s);

describe('the turns the car makes by itself',()=>{
  // Passed by more than once, or the corner cut wide of the junction; and one the directions call straight on, with a straighter way there.
  it.each([
    ['guildford-1',1674,'right','Old Farm Road into Woking Road'],
    ['stevenage-1',569,'right','Letchmore Road into Trinity Road'],
    ['malton-1',537,'left','off the straighter way, along the same street'],
  ] as const)('%s, %d m on, %s: %s',async(id,at,side,_)=>{
    const d=await signalsAlong(of(id)),t=d.turns.find(t=>Math.abs(t.at-at)<15);
    expect(t?.side).toBe(side);
    expect(on(d.shown,t!.at)).toMatchObject({side,answer:false});
  },120_000);

  it('straight into a turn the other way, its signal comes on just before it (Brentwood 6, round a mini-roundabout and left)',async()=>{
    const d=await signalsAlong(of('brentwood-6')),t=d.turns.find((t,i)=>t.side==='left'&&d.turns[i-1]?.side==='right'&&t.at-d.turns[i-1]!.at<30)!;
    expect(on(d.shown,t.at-4)).toMatchObject({side:'left',answer:false});
  },120_000);

  it('no signal where the street bends and the car goes on along it (Lichfield 1, St John Street into The Friary)',async()=>{
    const d=await signalsAlong(of('lichfield-1'));
    expect(on(d.shown,1735)?.side).toBe('off');
  },120_000);

  it('a turn a question tells of, with no signal among its answers, has one (Halifax 1, Spring Hall Lane)',async()=>{
    const d=await signalsAlong(of('halifax-1')),t=d.turns.find(t=>Math.abs(t.at-384)<15)!;
    expect(on(d.shown,t.at)).toMatchObject({side:'left',answer:false});
  },120_000);

  it('off by a question that says to follow the road ahead, asked as the bend ends (Boston 1, the zebra crossing)',async()=>{
    const d=await signalsAlong(of('boston-1')),q=d.questions.find(q=>Math.abs(q.at-2029)<10)!;
    expect(q.c.instruction).toContain('Follow the road ahead');
    expect(on(d.shown,q.at-5)?.side,'round the bend').toBe('right');
    expect(on(d.shown,Math.ceil(q.at)+1)?.side,'at the question').toBe('off');
  },120_000);

  it('the wrong signal a learner chose stays until it goes off by itself, and only then does the car give its own',async()=>{
    const right=await signalsAlong(of('brentwood-1')),t=right.turns.find(t=>Math.abs(t.at-2706)<15)!,own=right.shown.find(v=>v.side===t.side&&v.from<=t.at&&v.to>=t.at-3)!;
    expect(own.answer).toBe(false);
    const q=[...right.questions].reverse().find(q=>q.at<own.from&&q.st.accepted[0]!.includes('signal-right'))!;
    const answer=q.st.accepted[0]!.map(a=>a==='signal-right'?'signal-left':a);
    const wrong=await signalsAlong(of('brentwood-1'),{[`${q.c.id}/${q.st.id}`]:answer});
    expect(on(wrong.shown,q.at+3)).toMatchObject({side:'left',answer:true});
    expect(on(wrong.shown,t.at)).toMatchObject({side:t.side,answer:false});
  },120_000);
});

// (One set in eight; all of them with the whole drives: decisionDrive.signals.*.)
describe('the car signals for every turn it makes, and for nothing else',()=>checkSignals(0,8));
