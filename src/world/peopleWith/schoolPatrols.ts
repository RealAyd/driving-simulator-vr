import type {Location} from '../../contracts';
import {lookFirst,type StepOut} from '../../actors/stepOut';
import type {Scene} from '../../engine/babylon';
import type {DynamicFootprint} from '../collisions';
import {appearance} from '../crowd';
import type {StaticObstacles} from '../obstacles';
import type {Figure} from '../peopleMesh';
import {pointAtAlong,roadHalfWidth,sampleRoad} from '../roadGeometry';
import {schoolFrontages} from '../junctionControls';
import {Patrol} from './patrol';
import {SchoolCrossing,patrolPlaces,type Coming} from './schoolCrossing';

type Vehicle=Coming&{speed?:number|undefined};
interface Around{
  obstacles:StaticObstacles;
  /** This drive's roadworks: nobody is seen over the road among them. */
  works:ReadonlyArray<{x:number;z:number}>;
  learner():{pose:Vehicle['pose'];halfWidth:number;halfLength:number;speed?:number};
  traffic():{cars:ReadonlyArray<{id:string;visible:boolean;pose:Vehicle['pose'];speed:number;halfWidth:number;halfLength:number}>;way(id:string):readonly {x:number;z:number}[]}|null;
  groundAt(x:number,z:number):number}

/** A patrol is at least this far from any roadworks (metres). */
const WORKS=45;

/** Whether a drive has them: a free drive by day. (A scenario set's own scenario is called a free drive too: never there.) */
export const hasPatrols=(drive:{freeDrive:boolean;set:boolean;day:boolean})=>drive.freeDrive&&!drive.set&&drive.day;

/** Longest the loading screen waits for them (ms): on a slow line they come a little later. */
const WAIT=4000;
/** Where there is a school, has what the lollipop people are drawn with fetched. */
export async function patrolsReady(scene:Scene,place:Location):Promise<void>{
  if(!schoolFrontages(place).length)return;
  await Promise.race([Patrol.ready(scene),new Promise(done=>setTimeout(done,WAIT))]);
}

/** The lollipop people of a place, for one free drive: what the app draws, moves, and has traffic wait for. Null where no school has one. */
export function schoolPatrols(scene:Scene,place:Location,see:Around){
  const places=patrolPlaces(place,(p,r)=>!see.obstacles.firstCollision({position:{x:p.x,y:0,z:p.z},heading:0},r,r))
    .filter(p=>{const c=pointAtAlong(p.road,p.along);return !see.works.some(w=>Math.hypot(w.x-c.x,w.z-c.z)<WORKS)});
  if(!places.length)return null;
  let gone=false;
  const all=places.map(at=>{
    // (They look as anyone stepping out does; the learner's way: on along the road the crossing is on.)
    const looker={path:[] as {x:number;z:number}[],stepsOut:[] as readonly StepOut[],looks:null as ((step:StepOut)=>boolean)|null};
    const way=()=>{
      const l=see.learner(),p=l.pose.position,q=sampleRoad(at.road,p.x,p.z),h=l.pose.heading,dir=Math.sin(h)*q.direction.x-Math.cos(h)*q.direction.z>=0?1:-1;
      if(q.distance>roadHalfWidth(at.road)+1)return {path:Array.from({length:12},(_,i)=>({x:p.x+Math.sin(h)*i*6,z:p.z-Math.cos(h)*i*6})),s:0};
      return {path:Array.from({length:16},(_,i)=>{const c=pointAtAlong(at.road,q.along+dir*i*5);return {x:c.x-c.direction.z*q.lateral,z:c.z+c.direction.x*q.lateral}}),s:0};
    };
    const crossing=new SchoolCrossing(at,{safe:step=>looker.looks!(step),
      vehicles:()=>{const l=see.learner();return [{...l,speed:Math.abs(l.speed??0)},...(see.traffic()?.cars??[]).filter(c=>c.visible)]}});
    looker.path=[...crossing.step.line];
    lookFirst(looker,place,{learner:see.learner,learnerWay:way,traffic:see.traffic,lights:()=>[]});
    const one:{crossing:SchoolCrossing;drawn:Patrol|null}={crossing,drawn:null};
    void Patrol.load(scene,crossing,see.groundAt).then(p=>{if(gone)p?.dispose();else one.drawn=p});
    return one;
  });
  const people=all.flatMap(({crossing:c})=>[c.patrol,...c.children].map(o=>({c,o})));
  return {
    modules:all.map(a=>a.crossing),
    others:()=>all.flatMap(a=>a.crossing.others()),
    footprints:people.map(({o}):DynamicFootprint=>({id:o.id,shape:()=>({kind:'circle',x:o.x,z:o.z,radius:.28})})),
    figures:people.filter(({o})=>o.kind==='child').map(({c,o},i):Figure=>({id:o.id,look:{...appearance(i*31+7),height:o.height,build:.85,coat:0},child:true,pose:()=>c.figure(o,see.groundAt(o.x,o.z))})),
    draw:(t:number,eye:{x:number;z:number})=>{for(const a of all)a.drawn?.update(t,eye)},
    dispose:()=>{gone=true;for(const a of all)a.drawn?.dispose()}
  };
}
export type SchoolPatrols=NonNullable<ReturnType<typeof schoolPatrols>>;
