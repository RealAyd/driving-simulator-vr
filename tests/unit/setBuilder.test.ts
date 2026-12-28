import {describe,expect,it} from 'vitest';

/** The set builder (tools/centres/sets): faults it had, each found in sets it made. */
const node=(m:string)=>import(/* @vite-ignore */ m);

interface Offered{key:string;kind:string;where:string;states:string[];names:Record<string,string>}
/** All the builder would offer at a centre, on some thirty ways round its real streets (half a minute). */
async function offered(key:string):Promise<Offered[]>{
  const {spawnSync}=await node('node:child_process'),r=spawnSync('node',['--max-old-space-size=2500','tools/centres/sets/offered.mjs',key],{encoding:'utf8',maxBuffer:1<<28});
  expect(r.status,r.stderr).toBe(0);
  return r.stdout.trim().split('\n').map((l:string)=>JSON.parse(l));
}

describe('the set builder',()=>{
  it('knows which scenario a failed check names, so that it is not made again',async()=>{
    const {spawnSync}=await node('node:child_process'),{readFileSync}=await node('node:fs');
    // (What check.mjs keeps of what vitest prints, as run.mjs reads it: the first three lines. Taken from the file as it stands, wherever it is written.)
    const text=" × southampton-maybush-4 4523ms\nAssertionError: expected [ Array(1) ] to deeply equal []\n- Expected\n+ Received\n- []\n+ [\n+   \"upper-brownhill-pedestrian: wall bus-stop-39: 0.22 m\",\n+ ]\n";
    const line=/^const wrong=.*$/m.exec(readFileSync('tools/centres/sets/check.mjs','utf8'))?.[0]??"import {wrong} from './tools/centres/sets/wrong.mjs';";
    const r=spawnSync('node',['--input-type=module','-e',`${line}\nconsole.log(JSON.stringify(wrong(${JSON.stringify(text)}).slice(0,3)))`],{encoding:'utf8'});
    expect(r.stdout,r.stderr).toContain('upper-brownhill-pedestrian');
  });
  it('has one key for one turn, due north too',async()=>{
    // (The mini-roundabout on Brunel Road, gone over northwards: the same cyclist was in two sets, by 359 degrees and by 1.)
    const keys=new Set((await offered('newton-abbot')).map(o=>o.key)),there=[...keys].filter(k=>k.startsWith('mini-cyclist|5,15|')&&/\|(?:0|12)$/.test(k));
    expect(there).toEqual(['mini-cyclist|5,15|Brunel Road|Brunel Road|0']);
    expect([...keys].filter(k=>/^[^|]*\|[^|]*\|[^|]*\|[^|]*\|12$/.test(k))).toEqual([]);
  },300_000);
  it('names no road twice where one is turned into from another of its name',async()=>{
    // (Longman Drive goes off Longman Drive: "Look into Longman Drive and along Longman Drive, then go".)
    const all=await offered('inverness-longman-drive'),roads=(o:Offered)=>/^(?:The end of )?(.+?), (?:left|right)(?: at the (?:lights|crossroads))? (?:into|on to) (.+)$/.exec(o.where)?.slice(1)??[];
    expect(all.filter(o=>roads(o)[0]!==undefined&&roads(o)[0]===roads(o)[1]).map(o=>o.where)).toEqual([]);
    const off=all.filter(o=>/^Longman Drive, (?:left|right) into the side road$/.test(o.where));
    expect(off.length).toBeGreaterThan(0);
    for(const o of off){
      expect(o.states[0]).toMatch(/into the side road\.$/);
      const put=Object.values(o.names).filter(n=>/Longman Drive|side road/.test(n));
      expect(new Set(put).size,`${o.key} ${put}`).toBe(put.length);
    }
  },300_000);
});
