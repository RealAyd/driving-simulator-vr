import {it} from 'vitest';
import {drive} from './zz-dd2';
import {DECISION_ROUTES} from '../../src/decision/routes';
const node=(m:string)=>import(/* @vite-ignore */ m);
/** At every question of the routes named, driven with the app's own everyday traffic: the everyday vehicles on the car's way between it and what the question is about, or in the line of sight to them. */
it('ahead',async()=>{
  const {appendFileSync}=await node('node:fs'),env=(globalThis as unknown as {process:{env:Record<string,string>}}).process.env;
  for(const id of env.IDS!.split(/[ ,]+/).filter(Boolean)){
    const route=DECISION_ROUTES.find(r=>r.id===id);
    if(!route){appendFileSync(env.OUT!,`= ${id}: no such route\n`);continue}
    const got:string[]=[];
    const r=await drive({},null,30,Number(env.SEED??20261021),route);
    for(const p of r.pauses as any[]){
      const a=p.ahead,reach=Math.max(a.toWho??0,a.toLight??0)||30;
      const list=a.list.filter((q:any)=>q.hides||q.on<reach+3).sort((x:any,y:any)=>x.on-y.on);
      got.push(`${id} ${p.at.challenge.id}/${p.at.stage.id} ${p.at.stage.safe} ${p.at.place.pause.kind} lights=${p.at.challenge.lights?p.at.place.lights??'-':'none'} t=${p.t.toFixed(0)} v=${p.car.speed.toFixed(1)} who=${a.who??'-'} ${a.toWho===null?'':a.toWho.toFixed(0)+' m'} line=${a.toLight===null?'-':a.toLight.toFixed(0)}: ${list.map((q:any)=>`${q.hides?'HIDES ':''}${q.kind} ${q.id} ${q.on===Infinity?'off the way':q.on.toFixed(0)+' m on'} ${q.same>.5?'same':q.same<-.5?'coming':'across'} ${q.speed.toFixed(1)} m/s (${q.why})`).join(' | ')||'-'}`);
    }
    appendFileSync(env.OUT!,got.join('\n')+`\n= ${id}: ${r.result?'finished':'NOT finished'} after ${r.driven.toFixed(0)} s, ${r.pauses.length} questions\n`);
  }
},36000000);
