import {Vector3,type TransformNode} from '../engine/babylon';
import type {AbstractMesh} from '@babylonjs/core/Meshes/abstractMesh';
import type {Plane} from '@babylonjs/core/Maths/math.plane';

/**
 * A moving figure's pieces are in view together or not at all: by a ball round the whole of it, standing on `node`, as wide as
 * `reach` (metres). Each piece's own box does not follow its bones (a leg swung out of it was cut off), so they were drawn every
 * time, behind the camera and in every mirror too.
 */
export function inViewTogether(meshes:readonly AbstractMesh[],node:TransformNode,reach:number):void{
  const middle=new Vector3();
  const seen=(planes:Plane[])=>{
    middle.copyFrom(node.getAbsolutePosition());middle.y+=reach*.55;
    return planes.every(p=>p.dotCoordinate(middle)>=-reach);
  };
  for(const m of meshes){m.alwaysSelectAsActiveMesh=false;m.isInFrustum=seen;m.isCompletelyInFrustum=()=>false}
}
