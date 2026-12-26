import type {AbstractMesh} from './babylon';
import {STRETCH,breath} from '../world/steps';

/** No longer than this is waited for a place's materials (ms): what is not ready by then comes in as it is. */
const PATIENCE=6000;
/**
 * Gets what a new place is drawn with ready (its materials' programs, written and compiled) before its first picture, a few meshes at a
 * time. The first picture did all of it at once: over a second with the page held. Programs are compiled beside the page where the
 * browser can; this waits for them. `done`: how many of them it has come to (a share of 1).
 */
export async function warmUp(meshes:readonly Pick<AbstractMesh,'isEnabled'|'getTotalVertices'|'material'|'isReady'>[],patience=PATIENCE,done:(share:number)=>void=()=>{}):Promise<void>{
  const end=performance.now()+patience;
  let waiting=meshes.filter(m=>m.material&&m.isEnabled()&&m.getTotalVertices()>0),from=performance.now(),looked=0;
  const all=waiting.length;
  while(waiting.length){
    const left:typeof waiting=[];
    for(const m of waiting){
      if(!m.isReady(true))left.push(m);
      looked++;
      if(performance.now()-from>STRETCH){done(Math.min(looked,all)/all);await breath();from=performance.now()}
      if(from>end)return;
    }
    if(left.length)await new Promise(r=>setTimeout(r,16));
    waiting=left;
  }
}
