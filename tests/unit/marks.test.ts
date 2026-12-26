import {describe,expect,it} from 'vitest';
import {assessStage,summarise,type ChallengeLogic,type RecordedFault} from '../../src/decision/assess';
import {counted} from '../../src/decision/marks';
import {asked} from '../../src/decision/plainGreen';
import {ALL_ROUTES} from '../../src/decision/routes';

/** How much each slip counts (src/decision/marks.ts), whatever set it is made in. */
const find=(id:string)=>{const [r,c]=id.split('/');return ALL_ROUTES.find(x=>x.id===r)!.challenges.find(x=>x.id===c)!};
const levels=(c:ChallengeLogic,st:string,seq:string[],before?:Map<string,readonly string[]>)=>assessStage(c,st,seq,before).faults.map(f=>[f.ruleId,f.level]);

describe('how much each slip counts',()=>{
  const red=find('sheffield-middlewood-road-1/middlewood-crossing'),first=red.stages[0]!.id;
  it('at a red light: the brake before the mirror is a reminder, no mirror at all a minor',()=>{
    expect(levels(red,first,['slow-down','mirror-interior','give-way'])).toEqual([['mirror-before-slowing','feedback']]);
    for(const seq of [['give-way'],['slow-down','give-way']])expect(counted(assessStage(red,first,seq).faults,[]).map(f=>f.level),seq.join()).toEqual(['minor']);
  });
  it('through a red light: serious with nobody there, dangerous with somebody, in every set',()=>{
    let nobody=0,somebody=0;
    for(const r of ALL_ROUTES)for(const c of r.challenges)for(const st of c.stages){
      const p=c.place[st.id]!;
      if(p.lights!=='red'||st.safe!=='wait')continue;
      const f=assessStage(c,st.id,['mirror-interior',st.go!]).faults.find(f=>f.at===1&&!f.ruleId.includes('before'));
      expect(f?.level,`${r.id} ${c.id}/${st.id}`).toBe(p.when?'dangerous':'serious');
      if(p.when)somebody++;else nobody++;
    }
    expect(nobody).toBeGreaterThan(50);expect(somebody).toBeGreaterThan(100);
  });
  it('a signal: not needed, or the wrong way, a minor; the turn never signalled, or both ways and the wrong one last, serious',()=>{
    const turn=find('brentwood-1/king-edward-emerge'),st=turn.stages[0]!,right=st.accepted[0]!;
    const wrong=turn.turn==='left'?'signal-right':'signal-left',at=right.indexOf(`signal-${turn.turn}`);
    expect(at).toBeGreaterThan(0);
    const level=(seq:string[])=>assessStage(turn,st.id,seq).faults.filter(f=>f.level!=='feedback').map(f=>f.level);
    expect(level([...right.slice(0,at),wrong,...right.slice(at)])).toEqual(['minor']);
    expect(level(right.map(a=>a===`signal-${turn.turn}`?wrong:a))).toContain('serious');
    expect(level([...right.slice(0,at+1),wrong,...right.slice(at+1)])).toEqual(['serious']);
    const ahead=find('brentwood-2/the-drive-mini');
    expect(assessStage(ahead,'approach',['look-right','signal-right','go']).faults.map(f=>f.level)).toEqual(['minor']);
  });
  it('what is serious by itself when it is never done in the scenario: the signal, the looks out of a side road, the blind spot, the door mirror on the side it turns to',()=>{
    const run=(id:string,without:RegExp)=>{
      const c=find(id),marked:RecordedFault[]=[],history=new Map<string,readonly string[]>();
      for(const st of asked(c)){const seq=st.accepted[0]!.filter(a=>!without.test(a));marked.push(...counted(assessStage(c,st.id,seq,history).faults,marked));history.set(st.id,seq)}
      return marked.filter(f=>f.level!=='feedback').map(f=>f.level).sort();
    };
    const out='brentwood-2/kavanaghs-emerge',off='brentwood-1/rose-valley-move-off';
    expect(run(out,/^look-right/)).toContain('serious');expect(run(out,/^look-left/)).toContain('serious');
    expect(run(out,/^signal/)).toEqual(['serious']);
    expect(run(out,new RegExp(`^mirror-${find(out).turn}`))).toEqual(['minor','serious']);
    expect(run(off,/^blind-spot-right/)).toContain('serious');expect(run(off,/^blind-spot-left/)).toEqual(['minor']);
    expect(run(off,/^mirror-interior/)).toContain('serious');
    // (The interior mirror anywhere else: one minor, whether a signal is given without it or not.)
    expect(run(out,/^mirror-interior/)).toEqual(['minor']);
    expect(run('brentwood-1/chatham-mini',/^mirror-interior/)).toEqual(['minor']);
    expect(run('sheffield-middlewood-road-1/middlewood-crossing',/^mirror-interior/)).toEqual(['minor']);
  });
  const fault=(ruleId:string,challengeId:string,level:RecordedFault['level']='minor'):RecordedFault=>({level,heading:'',title:'',message:'M.',challengeId,stageId:'s',ruleId,at:0});
  it('the same minor for the third time is serious; reminders never count',()=>{
    // (The same, whatever the sets call it: a signal the wrong way.)
    expect(counted([fault('signal-left','3')],[fault('wrong-signal','1'),fault('signal-right','2')])[0]!.level).toBe('serious');
    expect(counted([fault('a','3')],[fault('a','1')])[0]!.level).toBe('minor');
    expect(counted([fault('a','3')],[fault('a','1'),fault('b','2')])[0]!.level).toBe('minor');
    expect(counted([fault('a','3')],[fault('a','1'),fault('a','2')])[0]!.level).toBe('serious');
    expect(counted([fault('a','3')],[fault('a','1','feedback'),fault('a','2','feedback')])[0]!.level).toBe('minor');
    expect(counted([fault('a','3','feedback')],[fault('a','1'),fault('a','2')])[0]!.level).toBe('feedback');
  });
  it('one check forgotten counts once in a scenario, though both its questions ask for it',()=>{
    const off=find('brentwood-1/rose-valley-move-off'),marked:RecordedFault[]=[],history=new Map<string,readonly string[]>();
    for(const st of off.stages){
      const seq=st.accepted[0]!.filter(a=>a!=='blind-spot-left');
      marked.push(...counted(assessStage(off,st.id,seq,history).faults,marked));history.set(st.id,seq);
    }
    expect(marked.filter(f=>f.level==='minor').map(f=>f.missed)).toEqual([['blind-spot-left']]);
    expect(marked.filter(f=>f.level==='serious')).toEqual([]);
  });
  it('three minors in a scenario pass, four fail it and the drive; spread over scenarios they do not add up',()=>{
    const of=(at:string[])=>summarise(['1','2'],at.map((c,i)=>({challengeId:c,verdict:{decision:'go',intervened:false,next:'done',faults:[fault(`r${i}`,c)]}})));
    expect(of(['1','1','1']).passed).toBe(true);
    expect(of(['1','1','1','2','2','2'])).toMatchObject({passed:true,minor:6});
    const spread=(n:number)=>summarise(['1','2','3','4','5','6'],Array.from({length:n},(_,i)=>({challengeId:String(1+i%6),verdict:{decision:'go',intervened:false,next:'done',faults:[fault(`r${i}`,String(1+i%6))]}}))).passed;
    expect([spread(15),spread(16)],'fifteen in the whole drive at most').toEqual([true,false]);
    expect(of(['1','1','1','1'])).toMatchObject({passed:false,serious:0,challenges:[{id:'1',worst:'minor',passed:false},{id:'2',passed:true}]});
  });
});
