import {beforeEach,expect,it,vi} from 'vitest';
import {DriveReports,REPORTS_KEY,type DriveReport} from '../../src/access/driveReports';

const kept=new Map<string,string>();
beforeEach(()=>{
  kept.clear();
  vi.stubGlobal('localStorage',{getItem:(k:string)=>kept.get(k)??null,setItem:(k:string,v:string)=>void kept.set(k,v),removeItem:(k:string)=>void kept.delete(k)});
});
const done=(id:string):DriveReport=>({id,status:'completed',outcome:'completed'});

it('a drive finished without a connection is told at the next start, and then no more',async()=>{
  const sent:string[]=[];
  expect(await new DriveReports(async()=>0).tell(done('one'))).toBe(false);
  // (The app closed and opened again.)
  const next=new DriveReports(async r=>{sent.push(r.id);return 200});
  expect(await next.flush()).toBe(true);
  expect(await next.flush()).toBe(false);
  expect(sent).toEqual(['one']);
  expect(kept.has(REPORTS_KEY)).toBe(false);
});

it('those that wait go in order; the server starting or busy is asked again, one it does not know is let go',async()=>{
  const sent:string[]=[];let answer=503;
  const r=new DriveReports(async x=>{sent.push(x.id);return answer});
  await r.tell(done('one'));answer=429;await r.tell(done('two'));
  expect(sent).toEqual(['one','one']);
  answer=404;await r.tell(done('three'));
  expect(sent.slice(2)).toEqual(['one','two','three']);
  expect(await r.flush()).toBe(false);
});

it('told twice at the same moment, each goes once',async()=>{
  const sent:string[]=[],r=new DriveReports(async x=>{await new Promise(d=>setTimeout(d,5));sent.push(x.id);return 200});
  await Promise.all([r.tell(done('one')),r.flush(),r.tell(done('two'))]);
  expect(sent).toEqual(['one','two']);
});
