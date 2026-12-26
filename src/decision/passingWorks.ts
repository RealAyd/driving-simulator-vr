import type {Stage} from './assess';

/**
 * Going round roadworks that close the learner's side, one lane left for both ways (world/roadworks). Marked as going round a bus at its
 * stop is: someone is coming, or moves out ahead, and the car holds back until they are by; or the way is clear, and it goes round: interior
 * mirror, right mirror, signal right, go. Not a turn: the challenge has no `turn`, and its buttons are all here.
 */
const MIRROR_FIRST=(which:string)=>({level:'minor',heading:'Use of mirrors - signalling',title:`Signalled before the ${which} mirror`,
  message:'Mirrors first, then signal: you need to know who your signal is for.'} as const);
const WRONG_SIGNAL={level:'minor',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are going out round the roadworks: a left signal tells everyone you are pulling in before them.'} as const;
const HORN={level:'minor',heading:'Use of horn',title:'Horn at the roadworks',message:'People are working there. The horn only startles them.'} as const;
const BUTTONS=['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','horn','give-way','go'];
const LABELS={'give-way':'Hold back','go':'Go round'};

/** Who is given way to, as the learner would say it ("white car", "motorbike"). */
export type InTheWay={
  /** Coming the other way through the works. */
  coming:string}|{
  /** Moving out round them ahead of the learner. */
  ahead:string};

const coming=(who:InTheWay):Stage=>{
  const oncoming='coming' in who,name=oncoming?who.coming:who.ahead;
  return {
    id:'coming',safe:'wait',go:'go',wait:'give-way',labels:LABELS,buttons:['speed-up',...BUTTONS],
    neutral:['mirror-left','mirror-right','signal-right'],
    rules:[
      {kind:'before',id:'mirror-before-slowing',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
        message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
      {kind:'unsafe',id:'pulled-out',action:'go',fault:oncoming?{level:'dangerous',heading:'Judgement - meeting',title:`Pulled out in front of the ${name}`,
        message:`The ${name} was coming the other way, and beside the roadworks there is no room for two. They are on your side of the road, so you wait. The examiner had to stop the car.`}
        :{level:'dangerous',heading:'Judgement - overtaking',title:`Pulled out beside the ${name}`,
        message:`The ${name} was already moving out ahead of you, and beside the roadworks there is no room for two. Let it go first. The examiner had to stop the car.`}},
      {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:oncoming?'Judgement - meeting':'Judgement - overtaking',title:`Sped up to beat the ${name}`,
        message:'Speeding up to get past first leaves nobody room to stop. Slow down and hold back.'}},
      {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_SIGNAL},
      {kind:'distractor',id:'horn',action:'horn',fault:HORN}],
    accepted:[['mirror-interior','mirror-right','give-way'],['mirror-interior','give-way']],
    next:{wait:'clear',go:'clear'},
    explain:oncoming?`Interior and right mirrors, then hold back well before the cones: the ${name} was coming, and beside the roadworks there is no room for two.`
      :`Interior and right mirrors, then hold back: the ${name} was moving out ahead of you, and goes first.`
  };
};
const clear=():Stage=>({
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
    {kind:'required',id:'no-signal',anyOf:['signal-right'],when:'go',fault:{level:'serious',heading:'Signals - necessary',title:'No signal to go round the roadworks',
      message:'Signal right before you move out, so those behind and those coming know you are going round the roadworks.'}},
    {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at the roadworks with the way clear',
      message:'The other side was clear, with a long view ahead: this was the time to go round.'}},
    {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_SIGNAL},
    {kind:'distractor',id:'horn',action:'horn',fault:HORN}],
  accepted:[['mirror-interior','mirror-right','signal-right','go']],
  next:{go:'done'},
  explain:'Interior and right mirrors, signal right, then go round: the other side was clear.'
});

/** The stages of a scenario at roadworks: `coming` then `clear`, or with nobody in the way only `clear`, asked on the move. */
export const goingRoundWorks=(who:InTheWay|null=null):Stage[]=>who?[coming(who),clear()]:[clear()];
