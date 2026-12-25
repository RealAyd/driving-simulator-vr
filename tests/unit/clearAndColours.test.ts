import {describe,expect,it} from 'vitest';
import {colourOf} from '../../src/actors/colourNames';
import {Traffic} from '../../src/actors/traffic';
import {CAR_MODELS,parkedSize} from '../../src/assets/carSpecs';
import {actorDefs} from '../../src/decision/actors';
import {HAD_GONE_BY} from '../../src/decision/ownerRules';
import {ALL_ROUTES} from '../../src/decision/routes';
import {DecisionRunner,type RunnerScene} from '../../src/decision/runner';
import {LEARNER_CAR} from '../../src/vehicle/kinematics';
import {fieldPaint} from '../../src/world/groundAreas';
import {boxesMeet} from '../../src/world/townscape';
import {loadScene} from './decisionDrive';

const route=(id:string)=>ALL_ROUTES.find(r=>r.id===id)!;

describe('a clear question is clear, and a colour is that colour',()=>{
  it('the one just waited for has gone by, not off along a road it has yet to come to (Atherton 2, Talbot Road roundabout)',()=>{
    const stage=route('atherton-manchester-2').challenges.find(c=>c.id==='talbot-roundabout')!.stages.find(s=>s.id==='clear')!;
    expect(stage.explain).toContain('the blue car had gone by');
    for(const t of [stage.explain,...stage.rules.map(r=>r.fault.message)])expect(t).not.toMatch(/gone off/);
    expect(HAD_GONE_BY('the green car had gone off down Springhill Drive South. Signal left once you pass it, the exit before yours.'))
      .toBe('the green car had gone by. Signal left once you pass Springhill Drive South, the exit before yours.');
    expect(HAD_GONE_BY('The grey car had gone off along York Road and nothing more was coming round.')).toBe('The grey car had gone by and nothing more was coming round.');
    for(const ahead of ['off up Sutton Road, the way you are going','on along Oving Road ahead of you','off ahead of you, up Stoneferry Road','on ahead of you'])expect(HAD_GONE_BY(`the red car had gone ${ahead}.`)).toBe('the red car had gone on ahead of you.');
    expect(HAD_GONE_BY('the red car had gone round ahead of you, off up Purton Road.')).toBe('the red car had gone by.');
    expect(HAD_GONE_BY('the red car had turned into Park Road ahead of you.')).toBe('the red car had turned into Park Road ahead of you.');
  });

  it('everyday cars out of sight take another colour than the one asked about (Basingstoke 1, Brighton Hill: another orange car close by)',async()=>{
    const from=route('basingstoke-1'),c=from.challenges.find(x=>x.starts.some(s=>s.actor==='brighton-hill-car'))!,still=()=>{};
    const path=[{x:c.instructAt.x,z:c.instructAt.z},{x:c.endAt.x,z:c.endAt.z}];
    const runner=new DecisionRunner({...from,challenges:[c]},path,LEARNER_CAR,{car:()=>({...path[0]!,heading:0,speed:0,steerAngle:0}),actor:()=>undefined,setSignal:still,say:still,freeze:still,finished:still,paused:still} as unknown as RunnerScene);
    expect(runner.named()).toEqual(['orange']);
    const {place}=await loadScene(from),learner={pose:{position:{x:path[0]!.x,y:0,z:path[0]!.z},heading:0},speed:0};
    const traffic=new Traffic(place,{count:30,parked:[],learner:()=>learner,seed:4,careful:true,range:180,named:()=>runner.named()});
    const orange=()=>traffic.cars.filter(q=>q.kind==='car'&&colourOf(q.colour)==='orange'&&!traffic.canSee(q.pose.position));
    expect(traffic.cars.filter(q=>q.kind==='car').length).toBeGreaterThan(20);
    for(let i=0;i<40;i++)traffic.fixedUpdate(1/60);
    expect(orange()).toHaveLength(0);
  },60000);

  it('a silver car is told from a white one and a grey one (South Yardley 2, Derby 3, Tilbury 2)',()=>{
    const light=(r:string,name:string)=>actorDefs(route(r)).filter(a=>a.name===`${name} car`).map(a=>parseInt(a.colour.slice(1,3),16));
    for(const r of ['birmingham-south-yardley-2','derby-alvaston-3','tilbury-2'])expect(Math.max(...light(r,'silver')),r).toBeLessThan(0x70);
    for(const r of ALL_ROUTES)for(const s of light(r.id,'silver'))for(const g of light(r.id,'grey'))expect(s-g,r.id).toBeGreaterThan(0x18);
  });

  it('no two parked cars stand in one another (Northallerton 1: the car park spaces mapped twice)',async()=>{
    const {layout}=await loadScene(route('northallerton-1')),boxes=layout!.cars.map(c=>{const s=parkedSize(CAR_MODELS[c.model]);return {x:c.x,z:c.z,heading:c.heading,halfWidth:s.width/2,halfLength:s.length/2}});
    expect(boxes.length).toBeGreaterThan(50);
    expect(boxes.flatMap((a,i)=>boxes.slice(i+1).filter(b=>Math.hypot(a.x-b.x,a.z-b.z)<7&&boxesMeet(a,b)))).toHaveLength(0);
  },60000);

  it('a ploughed field is earth, not brick (Chester 1)',async()=>{
    const {place}=await loadScene(route('chester-1')),fields=place.areas.filter(a=>a.kind==='field').map(fieldPaint);
    expect(fields.length).toBeGreaterThan(20);
    for(const [r,g,b] of fields)expect(r>g*1.15&&(r-b)/r>.5,`${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)}`).toBe(false);
  },60000);
});
