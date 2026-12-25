import {Mesh,VertexData,type Scene,type StandardMaterial,type TransformNode} from '../engine/babylon';

/** A lamp stands this far in front of the middle of its head (metres): 3.5 cm clear of the box, which is 12 cm deep to its front. Any
 * nearer, the two are drawn through each other from a distance. */
export const LAMP_OUT=.155;
/** Half across a hood, and how far it reaches out over its lamp at the top and at its foot (metres). */
const RADIUS=.135,TOP=.2,FOOT=.07,STEPS=8;

/** Hoods for the lamps of a set of heads: one shape, drawn once for all of them. `add` puts one round the lamp at a height on
 * `parent`, whose lamps face its local −Z; `z` is the middle of the head. `copy` gives one as a mesh of its own, to be made one with others. */
export function signalHoods(scene:Scene,material:StandardMaterial,root:TransformNode):{add(name:string,parent:TransformNode,y:number,z:number):void;copy(name:string,parent:TransformNode,y:number,z:number):Mesh}{
  const shape=new Mesh('signal-hood',scene),positions:number[]=[],indices:number[]=[],normals:number[]=[];
  for(let i=0;i<=STEPS;i++){
    // (From one side, a little below the middle of the lamp, over the top to the other.)
    const a=-.35+(Math.PI+.7)*i/STEPS,x=Math.cos(a)*RADIUS,y=Math.sin(a)*RADIUS,out=FOOT+(TOP-FOOT)*Math.max(0,Math.sin(a));
    positions.push(x,y,-.11,x,y,-.12-out);
    normals.push(Math.cos(a),Math.sin(a),0,Math.cos(a),Math.sin(a),0);
    // (Both faces: its inside is seen from below.)
    if(i<STEPS){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2,k,k+2,k+1,k+1,k+2,k+3)}
  }
  const data=new VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=positions.flatMap((_,i)=>i%3?[]:[0,0]);data.applyToMesh(shape);
  shape.material=material;shape.parent=root;shape.isVisible=false;shape.isPickable=false;
  return {add(name,parent,y,z){const h=shape.createInstance(name);h.position.set(0,y,z);h.parent=parent;h.isPickable=false},
    copy(name,parent,y,z){const h=shape.clone(name);h.isVisible=true;h.position.set(0,y,z);h.parent=parent;return h}};
}
