import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CRANLEY_PEDESTRIAN,CYCLIST,MAPLE_NORTH_PEDESTRIAN,MAPLE_PEDESTRIAN,PEACHMAN_NORTH_PEDESTRIAN,PEACHMAN_PEDESTRIAN,POPPY_PEDESTRIAN} from './norwichPeachmanWayRoute1Paths';

/**
 * Norwich (Peachman Way), Cranley Road, Broadland Way and Peachman Way: eight challenges on a loop from the test centre by Brook Road: someone stepping out on Cranley Road, pulling up and moving off on Broadland Way, people stepping out on Maple Way (twice), Poppy Way and Peachman Way (twice). Chosen from the map and the published evidence (content/packs/norwich-peachman-way/ROUTES.md). Scene norwich-peachman-way-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={

};

export const NORWICH_PEACHMAN_WAY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'norwich-peachman-way-1',
  title:'Norwich (Peachman Way): Cranley Road, Broadland Way and Peachman Way',
  scene:'norwich-peachman-way-route-1',
  briefing:'Norwich (Peachman Way): Cranley Road, Broadland Way and Peachman Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-345,z:70,headingDeg:178},
  through:pts([[-186.0,106.4],[-48.4,372.8],[24.0,745.0],[148.4,917.5],[375.4,750.0],[306.0,673.6],[226.4,620.0],[77.5,582.5],[-211.7,645.6],[-404.6,395.6],[-368.6,227.8],[-351.6,40.0]]),
  // (The mouth of the way out of the Broadland Way roundabout: a car waited beside it to come in, the learner stood for it, and it for the learner.)
  clear:[{x:229,z:651,radius:11,from:p(272,674.1),to:p(228,636)}],
  // (In its lane up to where the road parts into two halves ahead: it went over to the middle line before it.)
  shifts:[{from:p(-361.8,202.3),to:p(-360.5,197.5),left:.6},{from:p(-58.4,310.9),to:p(-54.7,335.6),left:.5}],
  actors:[
    {id:'cranley-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(CRANLEY_PEDESTRIAN)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'maple-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(MAPLE_PEDESTRIAN)},
    {id:'maple-north-pedestrian',name:'pedestrian',colour:'#be123c',speed:1.3,kind:'pedestrian',path:pts(MAPLE_NORTH_PEDESTRIAN)},
    {id:'poppy-pedestrian',name:'pedestrian',colour:'#0f766e',speed:1.3,kind:'pedestrian',path:pts(POPPY_PEDESTRIAN)},
    {id:'peachman-pedestrian',name:'pedestrian',colour:'#a16207',speed:1.3,kind:'pedestrian',path:pts(PEACHMAN_PEDESTRIAN)},
    {id:'peachman-north-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',path:pts(PEACHMAN_NORTH_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'cranley-pedestrian',
      title:'Pedestrian stepping out',
      where:'Cranley Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-253.4,106.7),
      starts:[{actor:'cranley-pedestrian',at:p(-253.4,106.7),delay:0}],
      endAt:p(-143.8,111.3),
      quiet:[{x:-183,z:107,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-221.5,106.2)},when:{actor:'cranley-pedestrian',at:p(-183.4,105.1)},frame:{yaw:0,pitch:28},
          state:'On Cranley Road.'},
        held:{pause:{kind:'stop',at:p(-199.5,106.5)},when:{actor:'cranley-pedestrian',at:p(-183.8,112.1)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'broadland-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Broadland Way, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-65.5,266.5),
      starts:[{actor:'cyclist',at:p(-65.5,266.5),delay:0}],
      endAt:p(-54.7,335.6),
      selfCancel:false,
      quiet:[{x:-55,z:336,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-58.4,310.9)},frame:{yaw:-15,pitch:28},state:'On Broadland Way.'},
        stopped:{pause:{kind:'stop',at:p(-54.7,335.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors, then signal left.'
        },
        {
          id:'stopped',safe:'approach',
          buttons:['handbrake','neutral','signal-off','hazards','horn'],
          rules:[
            {kind:'required',id:'handbrake',anyOf:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Handbrake not on',
              message:'Put the handbrake on when you stop: the car must not roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral: in that order the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'broadland-move-off',
      turn:'right',
      title:'Moving off',
      where:'Broadland Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-54.7,335.6),
      starts:[{actor:'cyclist',at:p(-65.5,266.5),delay:0}],
      endAt:p(-49.3,370.2),
      quietUntil:p(-43.0,409.6),
      quiet:[{x:-55,z:336,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-54.7,335.6)},when:{actor:'cyclist',at:p(-58.5,313.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-54.7,335.6)},when:{actor:'cyclist',at:p(-49.4,369.9)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the cyclist behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the cyclist was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: another cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'maple-pedestrian',
      title:'Pedestrian stepping out',
      where:'Maple Way, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(108.4,946.5),
      starts:[{actor:'maple-pedestrian',at:p(108.4,946.5),delay:0}],
      endAt:p(199.6,885.3),
      quiet:[{x:166,z:907,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(134.2,927.9)},when:{actor:'maple-pedestrian',at:p(165.3,906.1)},frame:{yaw:0,pitch:28},
          state:'On Maple Way.'},
        held:{pause:{kind:'stop',at:p(152.1,915.1)},when:{actor:'maple-pedestrian',at:p(169.5,911.7)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'maple-north-pedestrian',
      title:'Pedestrian stepping out',
      where:'Maple Way, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(377.1,840.7),
      starts:[{actor:'maple-north-pedestrian',at:p(377.1,840.7),delay:0}],
      endAt:p(374.8,730.9),
      quiet:[{x:375,z:771,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(377.6,808.9)},when:{actor:'maple-north-pedestrian',at:p(374.0,771.0)},frame:{yaw:0,pitch:28},
          state:'On Maple Way.'},
        held:{pause:{kind:'stop',at:p(376.2,786.9)},when:{actor:'maple-north-pedestrian',at:p(380.9,770.6)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'poppy-pedestrian',
      title:'Pedestrian stepping out',
      where:'Poppy Way, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(171.1,547.3),
      starts:[{actor:'poppy-pedestrian',at:p(171.1,547.3),delay:0}],
      endAt:p(67.6,584.4),
      quiet:[{x:106,z:572,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(141.9,560.5)},when:{actor:'poppy-pedestrian',at:p(106.1,573.5)},frame:{yaw:0,pitch:28},
          state:'On Poppy Way.'},
        held:{pause:{kind:'stop',at:p(121.2,568.2)},when:{actor:'poppy-pedestrian',at:p(103.8,566.9)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'peachman-pedestrian',
      title:'Pedestrian stepping out',
      where:'Peachman Way, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-311.5,641.4),
      starts:[{actor:'peachman-pedestrian',at:p(-311.5,641.4),delay:0}],
      endAt:p(-391.2,568.8),
      quiet:[{x:-368,z:601,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-339.5,626.2)},when:{actor:'peachman-pedestrian',at:p(-369.4,602.4)},frame:{yaw:0,pitch:28},
          state:'On Peachman Way.'},
        held:{pause:{kind:'stop',at:p(-357.3,613.2)},when:{actor:'peachman-pedestrian',at:p(-364.1,597.8)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'peachman-north-pedestrian',
      title:'Pedestrian stepping out',
      where:'Peachman Way, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-371.6,251),
      starts:[{actor:'peachman-north-pedestrian',at:p(-371.6,251),delay:0}],
      endAt:p(-359.1,144.8),
      quiet:[{x:-356.5,z:183.2,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-366.3,219.5)},when:{actor:'peachman-north-pedestrian',at:p(-358.2,182.5)},frame:{yaw:0,pitch:28},
          state:'On Peachman Way.'},
        held:{pause:{kind:'stop',at:p(-360.5,198.3)},when:{actor:'peachman-north-pedestrian',at:p(-351.3,183.7)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
