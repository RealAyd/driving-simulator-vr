import type {Stage} from './assess';

/**
 * "Passing a stopped bus" (a trial, in Cambridge (Brookmount Court) 1). A bus stands at its stop in the car's lane, one lane each way. With
 * someone coming, the car holds back well behind it, and passes once they are by. With nobody coming (passing.ts, half the time), it is
 * passed at once, and to wait is a hesitation: a stopped bus is no reason to stop.
 */
const MIRROR_FIRST=(which:string)=>({level:'minor',heading:'Use of mirrors - signalling',title:`Signalled before the ${which} mirror`,
  message:'Mirrors first, then signal: you need to know who your signal is for.'} as const);
const WRONG_SIGNAL={level:'minor',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are going out round the bus: a left signal tells everyone you are pulling in behind it.'} as const;
const HORN={level:'minor',heading:'Use of horn',title:'Horn at the bus',
  message:'The bus is letting people on and off. The horn only startles them.'} as const;
const BUTTONS=['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','horn','give-way','go'];
const LABELS={'give-way':'Hold back','go':'Pass the bus'};

/** `coming`: who comes the other way, as the learner would say it ("white car"). */
export function passingBus(coming:string):[Stage,Stage]{
  return [{
    id:'coming',safe:'wait',go:'go',wait:'give-way',labels:LABELS,buttons:['speed-up',...BUTTONS],
    neutral:['mirror-left','mirror-right','signal-right'],
    rules:[
      {kind:'before',id:'mirror-before-slowing',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
        message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
      {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Judgement - meeting',title:`Pulled out in front of the ${coming}`,
        message:`The ${coming} was coming the other way, and beside the bus there is no room for two. The bus is on your side of the road, so you wait. The examiner had to stop the car.`}},
      {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Judgement - meeting',title:`Sped up to beat the ${coming}`,
        message:'Speeding up to get past first leaves nobody room to stop. Slow down and hold back.'}},
      {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_SIGNAL},
      {kind:'distractor',id:'horn',action:'horn',fault:HORN}],
    accepted:[['mirror-interior','mirror-right','give-way'],['mirror-interior','give-way']],
    next:{wait:'clear',go:'clear'},
    explain:`Interior and right mirrors, then hold back well behind the bus: the ${coming} was coming, and beside the bus there is no room for two.`
  },{
    id:'clear',safe:'go',go:'go',wait:'give-way',labels:LABELS,buttons:BUTTONS,
    neutral:['mirror-left'],
    rules:[
      {kind:'before',id:'interior-first',action:'mirror-right',needs:['mirror-interior'],fault:{level:'feedback',heading:'Use of mirrors - change direction',title:'Right mirror before the interior',
        message:'Interior mirror first, then the right one: what is behind you, then what is beside you.'}},
      {kind:'before',id:'interior-before-signal',action:'signal-right',needs:['mirror-interior'],fault:MIRROR_FIRST('interior')},
      {kind:'before',id:'right-before-signal',action:'signal-right',needs:['mirror-right'],fault:MIRROR_FIRST('right')},
      {kind:'required',id:'no-interior-mirror',anyOf:['mirror-interior'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No interior mirror before pulling out',
        message:'Check the interior mirror before you move out: you need to know what is behind you.'}},
      {kind:'required',id:'no-right-mirror',anyOf:['mirror-right'],when:'go',fault:{level:'serious',heading:'Use of mirrors - change direction',title:'No right mirror before pulling out',
        message:'Check the right mirror before you move out: someone behind may already be passing you.'}},
      {kind:'required',id:'no-signal',anyOf:['signal-right'],when:'go',fault:{level:'serious',heading:'Signals - necessary',title:'No signal to go round the bus',
        message:'Signal right before you move out, so those behind and those coming know you are going round the bus.'}},
      {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited behind the bus with the way clear',
        message:'The other lane was clear, with a long view ahead: this was the time to pass. A bus at its stop is no reason to wait.'}},
      {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_SIGNAL},
      {kind:'distractor',id:'horn',action:'horn',fault:HORN}],
    accepted:[['mirror-interior','mirror-right','signal-right','go']],
    next:{go:'done'},
    explain:'Interior and right mirrors, signal right, then pass the bus: the other lane was clear.'
  }];
}
