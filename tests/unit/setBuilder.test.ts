import {describe,expect,it} from 'vitest';

/** The set builder (tools/centres/sets): faults it had, each found in sets it made. */
const node=(m:string)=>import(/* @vite-ignore */ m);

describe('the set builder',()=>{
  it('knows which scenario a failed check names, so that it is not made again',async()=>{
    const {spawnSync}=await node('node:child_process'),{readFileSync}=await node('node:fs');
    // (What check.mjs keeps of what vitest prints, as run.mjs reads it: the first three lines. Taken from the file as it stands, wherever it is written.)
    const text=" × southampton-maybush-4 4523ms\nAssertionError: expected [ Array(1) ] to deeply equal []\n- Expected\n+ Received\n- []\n+ [\n+   \"upper-brownhill-pedestrian: wall bus-stop-39: 0.22 m\",\n+ ]\n";
    const line=/^const wrong=.*$/m.exec(readFileSync('tools/centres/sets/check.mjs','utf8'))?.[0]??"import {wrong} from './tools/centres/sets/wrong.mjs';";
    const r=spawnSync('node',['--input-type=module','-e',`${line}\nconsole.log(JSON.stringify(wrong(${JSON.stringify(text)}).slice(0,3)))`],{encoding:'utf8'});
    expect(r.stdout,r.stderr).toContain('upper-brownhill-pedestrian');
  });
});
