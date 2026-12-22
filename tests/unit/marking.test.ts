import {describe,expect,it} from 'vitest';
import {COUNTRY_CONFIGS,COUNTRY_IDS,type Severity} from '../../src/contracts';
import {DVSA,MARKING_SCHEMES,RSA,RSA_HEADING_IDS,RSA_LIMITS,rsaVerdict,type RsaHeading,type RsaMark} from '../../src/examiner/marking';
import {MAX_DRIVING_FAULTS,verdict} from '../../src/examiner/rules';
import {DL25_SECTIONS} from '../../src/ui/markSheet';

const marks=(spec:Partial<Record<Severity,number>>)=>(Object.entries(spec) as [Severity,number][])
  .flatMap(([severity,n])=>Array.from({length:n},(_,i)=>({heading:`h${i%5}`,severity})));

describe('the DVSA scheme (Great Britain)',()=>{
  it('gives the same verdict as before',()=>{
    for(const spec of [{},{minor:15},{minor:16},{minor:3,serious:1},{dangerous:1},{advice:40},{minor:15,advice:3}]){
      const m=marks(spec);
      expect(DVSA.verdict(m)).toEqual(verdict(m));
    }
    expect(DVSA.verdict(marks({minor:15})).passed).toBe(true);
    expect(DVSA.verdict(marks({minor:16})).passed).toBe(false);
    expect(DVSA.verdict(marks({serious:1})).passed).toBe(false);
    expect(MAX_DRIVING_FAULTS).toBe(15);
  });
  it('keeps the DL25 sheet as the mark sheet shows it',()=>{
    expect(DL25_SECTIONS).toBe(DVSA.headings);
    expect(DVSA.headings.length).toBe(26);
    expect(DVSA.headings[0]!.label).toBe('Controlled stop – promptness');
    expect(DVSA.headings.at(-1)!.label).toBe('Awareness and planning');
    expect(new Set(DVSA.headings.map(h=>h.id)).size).toBe(DVSA.headings.length);
  });
});

describe('the RSA scheme (Ireland), as data',()=>{
  const g=(heading:RsaHeading,grade:1|2|3,fault='a'):RsaMark=>({heading,grade,fault});
  const many=(n:number,f:(i:number)=>RsaMark)=>Array.from({length:n},(_,i)=>f(i));

  it('does not count Grade 1',()=>{
    const v=rsaVerdict(many(30,i=>g(RSA_HEADING_IDS[i%RSA_HEADING_IDS.length]!,1)));
    expect(v).toMatchObject({passed:true,grade2:0,grade3:0,reasons:[]});
  });
  it('fails on any Grade 3',()=>{
    const v=rsaVerdict([g('speed',3)]);
    expect(v.passed).toBe(false);
    expect(v.reasons).toEqual(['grade-3']);
  });
  it('fails on 4 of the same Grade 2 fault, not 3',()=>{
    expect(rsaVerdict(many(3,()=>g('mirrors',2,'moving-off'))).passed).toBe(true);
    const v=rsaVerdict(many(4,()=>g('mirrors',2,'moving-off')));
    expect(v.passed).toBe(false);
    expect(v.reasons).toEqual(['same-fault']);
    expect(v.repeated).toEqual(['mirrors:moving-off']);
  });
  it('fails on 6 Grade 2 under one heading, not 5',()=>{
    const items=['a','b','c','d','e','f'];
    expect(rsaVerdict(many(5,i=>g('observation',2,items[i]))).passed).toBe(true);
    const v=rsaVerdict(many(6,i=>g('observation',2,items[i])));
    expect(v.reasons).toEqual(['heading']);
    expect(v.headingsOver).toEqual(['observation']);
    expect(v.byHeading.observation).toBe(6);
  });
  it('fails on 9 Grade 2 in all, not 8',()=>{
    const spread=(n:number)=>many(n,i=>g(RSA_HEADING_IDS[i]!,2,`f${i}`));
    expect(rsaVerdict(spread(8))).toMatchObject({passed:true,grade2:8});
    const v=rsaVerdict(spread(9));
    expect(v).toMatchObject({passed:false,grade2:9,reasons:['total']});
    expect(RSA_LIMITS).toEqual({sameFault:4,heading:6,total:9});
  });
  it('lists every rule a result fails on',()=>{
    const v=rsaVerdict([...many(4,()=>g('position',2,'same')),...many(2,i=>g('position',2,`x${i}`)),...many(3,i=>g('signals',2,`s${i}`)),g('speed',3)]);
    expect(v.reasons).toEqual(['grade-3','same-fault','heading','total']);
  });
  it('has 19 headings in its sheet order and three grades',()=>{
    expect(RSA.headings.map(h=>h.id)).toEqual([...RSA_HEADING_IDS]);
    expect(RSA.headings.length).toBe(19);
    expect(RSA.levels.map(l=>l.id)).toEqual(['grade-1','grade-2','grade-3']);
  });
});

describe('each country names a scheme that exists',()=>{
  it('gb is DVSA and ie is RSA',()=>{
    for(const id of COUNTRY_IDS)expect(MARKING_SCHEMES[COUNTRY_CONFIGS[id].markingScheme].id).toBe(COUNTRY_CONFIGS[id].markingScheme);
    expect(COUNTRY_CONFIGS.gb.markingScheme).toBe('dvsa');
    expect(COUNTRY_CONFIGS.ie.markingScheme).toBe('rsa');
  });
});
