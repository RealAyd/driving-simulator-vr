import {beforeAll,describe,expect,it} from 'vitest';
import {LANE_WORDS} from '../../src/lessons/laneCoach';
import {LESSONS} from '../../src/lessons/syllabus';
import {driveLane} from './laneDrive';
import {lessonPlace,type Place} from './lessonDrive';

/** The Country roads lessons, each driven to its end by a careful driver in many patterns: who comes, how fast, and when. */
const ids=['country-bends','country-meeting','country-users'] as const,places=new Map<string,Place>();
beforeAll(async()=>{for(const id of ids)places.set(id,await lessonPlace(LESSONS.find(l=>l.id===id)!.scene!))},60000);
const drive=(id:string,seed=1)=>{const p=places.get(id)!;return driveLane(p.location,p.obstacles,id,{seed})};
const improve=(notes:readonly string[])=>notes.filter(n=>n.startsWith('To improve: ')).map(n=>n.slice(12));

describe('a careful driver, whoever comes and when',()=>{
  it.each(ids.flatMap(id=>Array.from({length:id==='country-bends'?1:8},(_,k)=>[id,k+1] as const)))('%s, pattern %i: to the end, nobody touched, nobody stuck, nothing to work on',(id,seed)=>{
    const r=drive(id,seed);
    expect({done:r.finished,hits:r.hits,off:r.offRoad,improve:improve(r.notes),found:r.findings}).toEqual({done:true,hits:[],off:[],improve:[],found:[]});
    expect(r.stood,r.standing).toBeLessThan(25);expect(r.seconds).toBeLessThan(330);
    expect(r.tally.slow).toBe(r.tally.bends);expect(r.tally.met).toBe(places.get(id)!.location.lane!.users.length);
    for(const m of r.met)expect(m.room,m.id).toBeGreaterThan(.05);
    expect(r.said.some(t=>t.startsWith(LANE_WORDS.bend))).toBe(false);
  },60000);
  it('meeting: into a place on the left, beside one on the right, and back to one for the tractor',()=>{
    const r=drive('country-meeting',2),asked=Object.fromEntries(r.met.map(m=>[m.id,m.asked]));
    expect(asked['car-1']).toContain('in');expect(asked['van']).toContain('opposite');expect(asked['tractor']).toContain('back');expect(asked['car-2']).toContain('in');
    expect(r.reversed).toBeGreaterThan(8);expect(r.met.every(m=>!m.backed)).toBe(true);
    for(const t of [LANE_WORDS.in,LANE_WORDS.opposite,LANE_WORDS.back])expect(r.said).toContain(t);
    for(const s of ['Into the passing place done','Stop opposite the passing place done','Look all round done'])expect(r.steps).toContain(s);
  },60000);
  it('the others: room and patience noted, one by one',()=>{
    const r=drive('country-users',2);
    expect(r.notes).toEqual(expect.arrayContaining(['Patient with someone on foot, with room.','Patient with a cyclist, with room.','Patient with a tractor, with room.','Slowing down for the mud.']));
    expect(r.met.find(m=>m.id==='walker')!.room).toBeGreaterThan(1.5);expect(r.met.find(m=>m.id==='cyclist')!.room).toBeGreaterThan(1.5);
  },60000);
});

