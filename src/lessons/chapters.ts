import {LESSONS} from './syllabus';
import type {ManoeuvreKind} from '../test/manoeuvres';

/**
 * The Learn tab: the lessons and drills in chapters, in the order a learner takes them. A lesson is one of the
 * instructor's lessons (syllabus.ts) at Goodmayes; a drill is a short scored exercise (main.ts EXERCISES); a manoeuvre
 * is one of the test's manoeuvres on its own, asked for as soon as the car is moving (at Goodmayes; the bay parks at
 * once, in a car park).
 */
export type ChapterItem={kind:'lesson';id:string}|{kind:'drill';exercise:string;title:string;summary:string}
  |{kind:'manoeuvre';manoeuvre:ManoeuvreKind;title:string;summary:string};
export interface Chapter{id:string;title:string;summary:string;colour:string;items:readonly ChapterItem[]}

const lesson=(id:string):ChapterItem=>{
  if(!LESSONS.some(l=>l.id===id))throw new Error(`No lesson ${id}`);
  return {kind:'lesson',id};
};

export const CHAPTERS:readonly Chapter[]=[
  {id:'moving-off',title:'Moving off',summary:'Checks, moving off and pulling up',colour:'#60a5fa',items:[
    lesson('moving-off-stopping'),
    {kind:'drill',exercise:'moving-off',title:'Moving off safely',summary:'Mirrors, blind spot, signal, go'}]},
  {id:'junctions',title:'Junctions',summary:'Turning, emerging, priority and signals',colour:'#f59e0b',items:[
    lesson('left-turns'),lesson('right-turns'),lesson('emerging'),lesson('crossroads'),lesson('signals')]},
  {id:'roundabouts',title:'Roundabouts',summary:'Give way, lanes and signals',colour:'#a78bfa',items:[
    lesson('mini-roundabouts'),
    {kind:'drill',exercise:'brentwood',title:'Brentwood mini-roundabouts',summary:'Real mini-roundabouts, with traffic'}]},
  {id:'lights-crossings',title:'Lights and crossings',summary:'Traffic lights, zebras and people crossing',colour:'#34d399',items:[
    lesson('traffic-lights'),lesson('crossings'),
    {kind:'drill',exercise:'zebra',title:'Zebra crossing',summary:'Someone hidden by a van'},
    {kind:'drill',exercise:'kings-road',title:'Kings Road zebra',summary:'A real zebra crossing in Brentwood'}]},
  {id:'manoeuvres',title:'Manoeuvres',summary:'The emergency stop, pulling up on the right, parking',colour:'#f472b6',items:[
    {kind:'manoeuvre',manoeuvre:'emergency-stop',title:'Emergency stop',summary:'Stop quickly and safely when told'},
    {kind:'manoeuvre',manoeuvre:'pull-up-right',title:'Pulling up on the right',summary:'Then reverse about two car lengths'},
    {kind:'manoeuvre',manoeuvre:'parallel-park',title:'Parallel parking',summary:'Reverse in behind a parked car'},
    {kind:'manoeuvre',manoeuvre:'forward-bay',title:'Forward bay park',summary:'Into a bay, then reverse out'},
    {kind:'manoeuvre',manoeuvre:'reverse-bay',title:'Reverse bay park',summary:'Reverse into a bay in a car park'},
    lesson('manoeuvres')]},
  {id:'country-roads',title:'Country roads',summary:'Narrow lanes, blind bends and passing places',colour:'#a3e635',items:[
    lesson('country-bends'),lesson('country-meeting'),lesson('country-users')]},
  {id:'test-ready',title:'Test ready',summary:'Everything on one drive',colour:'#22d3ee',items:[
    lesson('mixed')]},
  {id:'motorways',title:'Motorways',summary:'Joining, driving along and leaving',colour:'#3b82f6',items:[
    lesson('motorway-joining'),lesson('motorway-driving'),lesson('motorway-leaving')]}
];

/** The key a manoeuvre on its own is kept under with the drills driven to their end. */
export const manoeuvreDrill=(k:ManoeuvreKind)=>`manoeuvre-${k}`;

/** A chapter's progress: how many done, and the first not done (null when all are). */
export function chapterProgress(c:Chapter,done:(i:ChapterItem)=>boolean):{done:number;total:number;next:ChapterItem|null}{
  const left=c.items.filter(i=>!done(i));
  return {done:c.items.length-left.length,total:c.items.length,next:left[0]??null};
}

/** The next thing to learn: the first not done, chapter by chapter; null when everything is. */
export function nextToLearn(done:(i:ChapterItem)=>boolean):{chapter:Chapter;item:ChapterItem}|null{
  for(const chapter of CHAPTERS){const item=chapter.items.find(i=>!done(i));if(item)return {chapter,item}}
  return null;
}

/** "2 of 5 done", "Done"; nothing before it is started. */
export const progressLabel=(p:{done:number;total:number})=>p.done===0?'':p.done===p.total?'Done':`${p.done} of ${p.total} done`;
