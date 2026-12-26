import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Scene} from '../../src/engine/babylon';
import {configureScene} from '../../src/engine/babylonAdapter';
import {AnimatedPeople} from '../../src/world/animatedPeople';
import {PeopleWith,type WithFigure} from '../../src/world/peopleWith/peopleWith';

/** The people as the app draws them, from the shipped models, with no screen: for how they hold, step and roll. */
export async function peopleScene(named:readonly string[]):Promise<{scene:Scene;things:PeopleWith;at:(list:readonly WithFigure[],t:number)=>void}>{
  const scene=new Scene(new NullEngine());configureScene(scene);
  const people=await AnimatedPeople.load(scene,()=>.5,named),things=await PeopleWith.load(scene,people!);
  return {scene,things,at:(list,t)=>{things.update(list,t,{x:0,z:0},{x:0,z:0})}};
}
