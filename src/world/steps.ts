/** Long work with places to pause: each yield is one, a few milliseconds from the last. The app lets the page draw at them while a
 * place is built (`inStretches`); tests and tools run it in one go. */
export type Steps<T=void>=Generator<void,T,void>;
/** Runs it to the end without a pause. */
export function all<T>(steps:Steps<T>):T{for(;;){const s=steps.next();if(s.done)return s.value}}

/** The longest the app works at a stretch (ms). */
export const STRETCH=16;
/** Lets whatever waits (a frame, a tap) have its turn. */
export const breath=():Promise<void>=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
/** Runs it a stretch at a time, so the page goes on answering and drawing. A yield with something in it is a stage (how far, what
 * next): `stage` shows it. */
export async function inStretches<S extends unknown[],T>(steps:Generator<void|S,T,void>,stage?:(...of:S)=>Promise<void>):Promise<T>{
  for(let from=performance.now();;){
    const s=steps.next();
    if(s.done)return s.value;
    if(s.value&&stage)await stage(...s.value);
    else if(performance.now()-from<STRETCH)continue;
    else await breath();
    from=performance.now();
  }
}
