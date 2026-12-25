import {expect,it} from 'vitest';
import {handPad} from '../../src/xr/handControllers';
import {ControllerInput,STANDARD_BINDINGS} from '../../src/xr/controllerInput';

const hand=(handedness:string,on:Record<number,number>={},across=0)=>({handedness,gamepad:{buttons:Array.from({length:7},(_,i)=>({pressed:(on[i]??0)>.5,value:on[i]??0})),axes:[0,0,across,0]}});
const read=(...sources:Parameters<typeof handPad>[0] extends Iterable<infer T>?T[]:never)=>
  new ControllerInput({getGamepads:()=>[handPad(sources)],addEventListener(){}},{...STANDARD_BINDINGS}).poll();

it('a headset\'s two controllers drive as a game controller does',()=>{
  expect(read(hand('left'),hand('right',{0:.8})).values).toMatchObject({accelerate:.8,brake:0});
  expect(read(hand('left',{0:1}),hand('right')).values).toMatchObject({accelerate:0,brake:1});
  expect(read(hand('left',{},-1),hand('right')).stick).toBe(-1);
  expect(read(hand('left',{4:1}),hand('right')).pressed).toEqual(['signal-left']);
  expect(read(hand('left'),hand('right',{4:1})).pressed).toEqual(['signal-right']);
  for(const both of [[hand('left',{5:1}),hand('right')],[hand('left'),hand('right',{5:1})]])expect(read(...both).pressed).toEqual(['pause']);
});
it('one hand alone still works; bare hands leave a game controller to drive',()=>{
  expect(read(hand('right',{0:1})).values.accelerate).toBe(1);
  expect(handPad([{handedness:'left'},{handedness:'right',gamepad:null}])).toBeNull();
  expect(handPad([])).toBeNull();
});
