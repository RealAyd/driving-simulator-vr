import {CreateGround,type Mesh,type Scene} from '../engine/babylon';
import type {Radians,Vec2} from '../contracts';
import {rotationYFromHeading} from '../engine/babylonAdapter';

/**
 * A flat piece of road for words or a sign drawn on a canvas, read by someone facing `heading`: the top of the drawing is
 * furthest from them. (A ground's picture has its top nearest instead, so painted as it comes the words read mirrored.)
 */
export function roadWords(name:string,size:{width:number;height:number},at:Vec2,heading:Radians,y:number,scene:Scene):Mesh{
  const g=CreateGround(name,{...size,updatable:true},scene),uv=g.getVerticesData('uv')!;
  g.setVerticesData('uv',uv.map((v,i)=>i%2?1-v:v));
  g.position.set(at.x,y,at.z);g.rotation.y=rotationYFromHeading(heading);
  return g;
}
