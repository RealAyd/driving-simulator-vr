/**
 * The decision buttons: an id for each observation or action, and its label. A challenge shows the ones that
 * matter there, with plausible wrong ones among them.
 */
export const ACTION_LABEL:Record<string,string>={
  'look-right':'Look right',
  'look-left':'Look left',
  'look-both':'Look both ways',
  'mirror-interior':'Interior mirror',
  'mirror-left':'Left mirror',
  'mirror-right':'Right mirror',
  'blind-spot-left':'Left blind spot',
  'blind-spot-right':'Right blind spot',
  'signal-left':'Signal left',
  'signal-right':'Signal right',
  'lane-right':'Move to the right lane',
  'position-right':'Position to the right',
  'creep':'Creep forward',
  'horn':'Sound horn',
  'give-way':'Give way',
  'slow-down':'Slow down',
  'speed-up':'Speed up',
  'flash-lights':'Flash headlights',
  'stop-at-junction':'Stop at the junction',
  'stop-past-junction':'Stop past the junction',
  'stop-at-bus-stop':'Stop at the bus stop',
  'stop-past-bus-stop':'Stop past the bus stop',
  'spot-a':'Stop at A',
  'spot-b':'Stop at B',
  'spot-c':'Stop at C',
  'handbrake':'Handbrake on',
  'park':'Select Park',
  'drive':'Select Drive',
  'neutral':'Neutral',
  'signal-off':'Cancel signal',
  'hazards':'Hazard lights',
  'go':'Go',
  'commit-lane-left':'Left lane',
  'commit-lane-right':'Right lane',
  'commit-signal-left':'Signal left on the way in',
  'commit-signal-right':'Signal right on the way in',
  'commit-signal-none':'No signal on the way in'
};

/** What an observation shows (the camera turns there for a moment while the scene is paused). */
export type Look='right'|'left'|'interior'|'left-door'|'right-door'|'left-shoulder'|'right-shoulder';
export const ACTION_LOOK:Partial<Record<string,Look>>={
  'look-right':'right','look-left':'left','mirror-interior':'interior','mirror-left':'left-door','mirror-right':'right-door','blind-spot-left':'left-shoulder','blind-spot-right':'right-shoulder'
};

/** The indicator an action switches on (or off). */
export const ACTION_SIGNAL:Partial<Record<string,'left'|'right'|'off'>>={'signal-left':'left','signal-right':'right','signal-off':'off'};

export const actionLabel=(id:string)=>ACTION_LABEL[id]??id;
