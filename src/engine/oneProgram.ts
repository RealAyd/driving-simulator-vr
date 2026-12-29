import type {AbstractEngine} from '@babylonjs/core/Engines/abstractEngine';

/** Settings Babylon gives every program by how its mesh's list of corners is kept, which only its WebGPU code reads: in WebGL, which this
 * app draws with, two programs that differ by them are the same one. */
const UNREAD=/^#define VERTEX_PULLING_(?:INDEX_BUFFER_32BITS|USE_INDEX_BUFFER)\n?/gm;

/**
 * One program where nothing in it differs. The same material on a big mesh (its corners counted in 32 bits) and on a small one was
 * written, compiled and first drawn twice over, a tenth of a second each time without a graphics card, behind the loading screen.
 * The settings are left out as a program is asked for; how the mesh is drawn is not touched.
 */
export function shareAlike(engine:Pick<AbstractEngine,'createEffect'>):void{
  const create=engine.createEffect.bind(engine) as (...all:unknown[])=>ReturnType<AbstractEngine['createEffect']>;
  engine.createEffect=((name:unknown,options:unknown,engineOr:unknown,samplers:unknown,defines:unknown,...rest:unknown[])=>{
    const given=options as {defines?:string}|null;
    return create(name,given&&!Array.isArray(options)&&given.defines?{...given,defines:given.defines.replace(UNREAD,'')}:options,engineOr,samplers,typeof defines==='string'?defines.replace(UNREAD,''):defines,...rest);
  }) as AbstractEngine['createEffect'];
}
