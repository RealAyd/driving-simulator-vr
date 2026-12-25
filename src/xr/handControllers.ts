import type {PadLike} from './controllerInput';

/** What is used of a headset's input (WebXR's XRInputSource). */
export interface HandSource{handedness:string;gamepad?:{buttons:ReadonlyArray<{pressed:boolean;value:number}>;axes:ReadonlyArray<number>}|null|undefined}

/** Where WebXR's standard layout has them on each hand: trigger, thumbstick across, and the lower (X, A) and upper (Y, B) buttons. */
const TRIGGER=0,STICK_ACROSS=2,LOWER=4,UPPER=5;
const UP={pressed:false,value:0};

/**
 * A headset's own two controllers as one game controller of the standard layout (controllerInput.ts), so they drive as one
 * does: right trigger the accelerator, left trigger the brake, left stick steering, X and A signal left and right, Y or B
 * pause. Null where there are none (hands, or a game controller, instead).
 */
export function handPad(sources:Iterable<HandSource>):PadLike|null{
  const hand:Record<string,NonNullable<HandSource['gamepad']>>={};
  for(const s of sources)if(s.gamepad)hand[s.handedness]=s.gamepad;
  const {left,right}=hand;
  if(!left&&!right)return null;
  const buttons=Array.from({length:17},()=>UP);
  buttons[7]=right?.buttons[TRIGGER]??UP;buttons[6]=left?.buttons[TRIGGER]??UP;
  buttons[4]=left?.buttons[LOWER]??UP;buttons[5]=right?.buttons[LOWER]??UP;
  buttons[9]=[left,right].map(h=>h?.buttons[UPPER]).find(b=>b?.pressed)??UP;
  return {id:'Headset controllers',connected:true,mapping:'standard',buttons,axes:[left?.axes[STICK_ACROSS]??0,0,0,0]};
}
