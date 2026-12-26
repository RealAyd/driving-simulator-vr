import type {Fault,Stage,StageRule} from './assess';

/**
 * Questions at lights that test a decision (a trial, in Cambridge (Brookmount Court) 1): each one decision, made of the checks, the
 * signal, who must be waited for and what is done. The lights alone are never asked about: what a red light means, and what a green
 * one does with nobody there, the car does by itself (runner.ts goOn).
 */

const LIGHTS='Response to signals - traffic lights';
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** The lights change with room to stop gently: the checks, the signal for a turn, then stop at the line. */
export function amberInTime(turn?:'left'|'right'):Stage{
  const side=turn&&`mirror-${turn}`,signal=turn&&`signal-${turn}`,wrong=turn==='left'?'signal-right':'signal-left';
  const turning:StageRule[]=turn&&side&&signal?[
    {kind:'before',id:'mirrors-before-signal',action:signal,needs:['mirror-interior',side],fault:{level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
      message:'Mirrors first, then signal: you need to know who your signal is for.'}},
    {kind:'required',id:'no-signal',anyOf:[signal],fault:{level:'minor',heading:'Signals - necessary',title:`No signal for the ${turn} turn`,
      message:`Signal ${turn} in good time: you are turning ${turn} at the lights.`}},
    {kind:'distractor',id:wrong,action:wrong,fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
      message:`You are turning ${turn}: a ${wrong.slice(7)} signal tells everyone you are going the other way.`}}
  ]:[];
  const checks=['mirror-interior',...side&&signal?[side,signal]:[]];
  return {id:'amber',safe:'wait',go:'go',wait:'give-way',
    buttons:['mirror-interior','mirror-left','mirror-right',...turn?['signal-left','signal-right']:[],'slow-down','speed-up','give-way','go'],
    neutral:['mirror-left','mirror-right'].filter(m=>m!==side),
    rules:[...turning,
      {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'feedback',heading:'Use of mirrors - change speed',title:'Braked before the mirror',
        message:'Check the interior mirror first, then brake: you need to know how close the traffic behind is.'}},
      {kind:'required',id:'no-mirror',anyOf:['mirror-interior'],when:'wait',fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped without the mirror',
        message:'Check the interior mirror before you stop: you need to know how close the traffic behind is.'}},
      {kind:'unsafe',id:'went-on-at-amber',action:'go',fault:{level:'serious',heading:LIGHTS,title:'Went on at amber with room to stop',
        message:'The lights changed with room to stop gently. Amber means stop at the line. The examiner had to stop the car.'}},
      {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:LIGHTS,title:'Sped up to beat the lights',
        message:'Amber means stop. Speeding up takes you into the junction as others are about to get their green.'}}],
    accepted:[[...checks,'give-way'],...side&&signal?[[side,'mirror-interior',signal,'give-way']]:[['mirror-interior','mirror-left','give-way']]],
    next:{wait:'done',go:'done'},
    explain:`${turn?`Interior and ${turn} mirrors, signal ${turn}`:'Interior mirror'}, then stop: the lights changed to amber with room to stop gently at the line.`};
}

/** The lights change with the car almost at the line: on through, a turn signalled already. */
export function amberTooLate():Stage{
  return {id:'amber',safe:'go',go:'go',wait:'give-way',
    buttons:['mirror-interior','mirror-left','mirror-right','horn','speed-up','give-way','go'],
    neutral:['mirror-left','mirror-right'],
    rules:[
      {kind:'required',id:'no-mirror',anyOf:['mirror-interior'],when:'go',fault:{level:'feedback',heading:'Use of mirrors - change speed',title:'No mirror',
        message:'The interior mirror tells you how close the traffic behind is: that is what decides whether you can stop.'}},
      {kind:'distractor',id:'braked-hard',action:'give-way',fault:{level:'serious',heading:LIGHTS,title:'Braked hard at a late amber',
        message:'The lights changed when you were almost at the line: only hard braking would have stopped you, and the driver behind could run into you. Amber means stop, unless you are so close that pulling up might cause a collision.'}},
      {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:LIGHTS,title:'Sped up at amber',
        message:'Going on was right, but at the speed you were doing: speeding up into a junction leaves no time for anyone else in it.'}},
      {kind:'distractor',id:'horn',action:'horn',fault:{level:'feedback',heading:'Use of horn',title:'Horn not needed',
        message:'Use the horn only to warn others of your presence when they may not have seen you.'}}],
    accepted:[['mirror-interior','go']],
    next:{wait:'done',go:'done'},
    explain:'Interior mirror, then go on: the lights changed when you were too close to the line to stop safely.'};
}

/** The lights have turned green with someone still on the crossing: wait for them. */
export function greenStillCrossing():Stage{
  return {id:'green',safe:'wait',go:'go',wait:'give-way',
    buttons:['mirror-interior','look-right','look-left','signal-left','signal-right','horn','give-way','go'],
    neutral:['look-right','look-left'],
    rules:[
      {kind:'unsafe',id:'went-at-green',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Went at green with someone still crossing',
        message:'The lights had turned green, but the pedestrian was still on the crossing in front of you. Green means go only if the way is clear. The examiner had to stop the car.'}},
      {kind:'required',id:'no-mirror',anyOf:['mirror-interior'],when:'wait',fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror',
        message:'Check the interior mirror while you wait: you need to know who is behind you.'}},
      ...(['left','right'] as const).map((s):StageRule=>({kind:'distractor',id:`signal-${s}`,action:`signal-${s}`,fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
        message:'You are going straight on: a signal tells the person crossing, and everyone else, that you are turning.'}})),
      {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}],
    accepted:[['mirror-interior','give-way'],['mirror-interior','look-right','look-left','give-way']],
    next:{wait:'done',go:'done'},
    explain:'Interior mirror, then wait: the lights were green, but the pedestrian was still on the crossing in front of you.'};
}
