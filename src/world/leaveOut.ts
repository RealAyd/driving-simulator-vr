import type {AbstractMesh} from '../engine/babylon';

/**
 * Some of the scenery not drawn for a while: what stands between the camera and the car in the still picture of a question
 * (decision/framing.ts leaveOut). Only the few numbers that place those things are written again, in the buffer the graphics
 * card has: no more to draw, and nothing to pay while driving.
 */
export type LeftOut=ReadonlySet<string>;
export const NONE:LeftOut=new Set();
/** What may be left out, by the list it is in and its place there. */
export const treeId=(i:number)=>`tree-${i}`,lampId=(i:number)=>`lamp-${i}`,itemId=(i:number)=>`item-${i}`,personId=(id:string)=>`person-${id}`,lightId=(id:string)=>`light-${id}`,signId=(id:string)=>`sign-${id}`;

/** Writes numbers over part of a mesh's vertex buffer, from its `at`th number. */
export function rewrite(mesh:AbstractMesh,kind:string,at:number,values:Float32Array):void{
  const buffer=mesh.getVertexBuffer(kind)?.getBuffer();
  if(buffer)mesh.getEngine().updateDynamicVertexBuffer(buffer,values,at*Float32Array.BYTES_PER_ELEMENT);
}
