import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DERRY_ROAD_ROUNDABOUT_CAR,GORTRUSH_PEDESTRIAN,GORTRUSH_PEDESTRIAN_THREE,GORTRUSH_PEDESTRIAN_TWO,GORTRUSH_TURN_CAR,MULLAGHMENAGH_RIGHT_CAR} from './omaghRoute1Paths';

/**
 * Omagh, Gortrush Industrial Estate and Derry Road Roundabout: eight challenges on a loop from the test centre. Chosen from the map and the published evidence (content/packs/omagh/ROUTES.md). Scene omagh-route-1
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
  'mullaghmenagh-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(33.6,-115.6)},when:{actor:'mullaghmenagh-right-car',at:p(44.8,-81.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Mullaghmenagh Park Road, at the edge of Gortrush Industrial Estate.'}},
  'derry-road-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(145.2,-311.7)},when:{actor:'derry-road-roundabout-car',at:p(164.1,-321.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'gortrush-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(168.3,-184.3)},when:{actor:'gortrush-turn-car',at:p(174.2,-143.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Gortrush Industrial Estate.'}}
};

export const OMAGH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'omagh-1',
  title:'Omagh: Gortrush Industrial Estate and Derry Road Roundabout',
  scene:'omagh-route-1',
  briefing:'Omagh: Gortrush Industrial Estate and Derry Road Roundabout: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVA result.',
  start:{x:-52,z:-89.9,headingDeg:66},
  through:pts([[126,29],[94,256],[234,335],[336,255],[234,335],[94,256],[126,29],[90,-144],[161,-216],[148,-291],[156,-288],[161,-216],[90,-144]]),
  // (The end of Gortrush Industrial Estate: a queue there went out ahead of the learner and was still at the roundabout as that was asked about. From the first time the
  // learner is on the estate's road on: later, the queue is there already.)
  // (And the estate's road beyond where someone steps out: a car turned in there and came by the learner as they stood for the pedestrian.)
  clear:[{x:157,z:-172,radius:12,from:p(111,8.6),to:p(165.5,-178)},{x:92,z:256,radius:32,from:p(62,98),to:p(50.3,194.2)}],
  shifts:[{from:p(229.8,336.5),to:p(249.6,321.2),left:.5}],
  actors:[
    {id:'mullaghmenagh-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MULLAGHMENAGH_RIGHT_CAR),signals:[{from:p(50.3,-73.7),to:p(45.4,-123.1),side:'off'}]},
    {id:'gortrush-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GORTRUSH_PEDESTRIAN)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'gortrush-pedestrian-two',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(GORTRUSH_PEDESTRIAN_TWO)},
    {id:'gortrush-pedestrian-three',name:'pedestrian',colour:'#0e7490',speed:1.3,kind:'pedestrian',path:pts(GORTRUSH_PEDESTRIAN_THREE)},
    {id:'derry-road-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(DERRY_ROAD_ROUNDABOUT_CAR)},
    {id:'gortrush-turn-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(GORTRUSH_TURN_CAR)}
  ],
  challenges:[
    {
      id:'mullaghmenagh-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Mullaghmenagh Park Road, right on to Gortrush Industrial Estate',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-37.1,-95.7),
      starts:[{actor:'mullaghmenagh-right-car',at:p(-7.0,-106.6),delay:0}],
      endAt:p(57.5,-64.6),
      quiet:[{x:34,z:-116,radius:18},{x:45,z:-82,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(16.7,-115.0)},frame:{yaw:0,pitch:22},state:'On Mullaghmenagh Park Road, Gortrush Industrial Estate ahead.'},
        line:{pause:{kind:'stop',at:p(33.6,-115.6)},when:{actor:'mullaghmenagh-right-car',at:p(44.8,-81.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(33.6,-115.6)},when:{actor:'mullaghmenagh-right-car',at:p(53.2,-128.5)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Gortrush Industrial Estate know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Gortrush Industrial Estate from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Gortrush Industrial Estate from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Gortrush Industrial Estate from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Gortrush Industrial Estate was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'gortrush-pedestrian',
      title:'Pedestrian stepping out',
      where:'Gortrush Industrial Estate, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(23.5,157.2),
      starts:[{actor:'gortrush-pedestrian',at:p(23.5,157.2),delay:0}],
      endAt:p(79.6,237.6),
      // (And further on, where traffic comes the other way: two stopped for the pedestrian there, and the second was going through as the question came.)
      quiet:[{x:56,z:209,radius:26},{x:80,z:241,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(30.3,167.1)},when:{actor:'gortrush-pedestrian',at:p(59.0,207.3)},frame:{yaw:0,pitch:28},
          state:'On Gortrush Industrial Estate.'},
        held:{pause:{kind:'stop',at:p(50.3,194.2)},when:{actor:'gortrush-pedestrian',at:p(52.9,210.9)},frame:{yaw:0,pitch:26},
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
      id:'gortrush-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Gortrush Industrial Estate, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(208.1,352.5),
      starts:[{actor:'cyclist',at:p(208.1,352.5),delay:0}],
      endAt:p(249.6,321.2),
      selfCancel:false,
      quiet:[{x:250,z:321,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(229.8,336.5)},frame:{yaw:-15,pitch:28},state:'On Gortrush Industrial Estate.'},
        stopped:{pause:{kind:'stop',at:p(249.6,321.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'gortrush-move-off',
      turn:'right',
      title:'Moving off',
      where:'Gortrush Industrial Estate, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(249.6,321.2),
      starts:[{actor:'cyclist',at:p(208.1,352.5),delay:0}],
      endAt:p(278.0,300.8),
      quietUntil:p(291.6,293.7),
      quiet:[{x:250,z:321,radius:42},{x:325,z:265,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(249.6,321.2)},when:{actor:'cyclist',at:p(233.8,335.0)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(249.6,321.2)},when:{actor:'cyclist',at:p(277.9,300.9)},frame:{yaw:-170,pitch:26},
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
      id:'gortrush-pedestrian-two',
      title:'Pedestrian stepping out',
      where:'Gortrush Industrial Estate, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(99.7,267.5),
      starts:[{actor:'gortrush-pedestrian-two',at:p(99.7,267.5),delay:0}],
      endAt:p(41.6,187.3),
      quiet:[{x:63,z:217,radius:26},{x:319,z:271,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(92.7,257.7)},when:{actor:'gortrush-pedestrian-two',at:p(62.0,218.3)},frame:{yaw:0,pitch:28},
          state:'On Gortrush Industrial Estate.'},
        held:{pause:{kind:'stop',at:p(72.7,230.2)},when:{actor:'gortrush-pedestrian-two',at:p(67.6,214.2)},frame:{yaw:0,pitch:26},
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
      id:'gortrush-pedestrian-three',
      title:'Pedestrian stepping out',
      where:'Gortrush Industrial Estate, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(122.8,49.5),
      starts:[{actor:'gortrush-pedestrian-three',at:p(122.8,49.5),delay:0}],
      endAt:p(79.1,-33.5),
      quiet:[{x:101,z:-4,radius:26},{x:126,z:34,radius:45}],
      place:{
        approach:{pause:{kind:'moving',at:p(126.7,38.4)},when:{actor:'gortrush-pedestrian-three',at:p(100.1,-3.0)},frame:{yaw:0,pitch:28},
          state:'On Gortrush Industrial Estate.'},
        held:{pause:{kind:'stop',at:p(111.1,8.8)},when:{actor:'gortrush-pedestrian-three',at:p(105.7,-7.2)},frame:{yaw:0,pitch:26},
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
      id:'derry-road-roundabout',
      turn:'right',
      title:'Roundabout, all the way round (fourth exit)',
      where:'the A5 at the Derry Road Roundabout, fourth exit, back along the A5',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(162.3,-196.5),
      starts:[{actor:'derry-road-roundabout-car',at:p(162.6,-174.3),delay:0}],
      endAt:p(157.4,-289.6),
      quiet:[{x:153,z:-336,radius:24},{x:149,z:-297,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(150.8,-287.7)},frame:{yaw:0,pitch:22},state:'On the A5, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(145.2,-311.7)},when:{actor:'derry-road-roundabout-car',at:p(164.1,-321.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(145.2,-311.7)},when:{actor:'derry-road-roundabout-car',at:p(125.3,-327.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the fourth exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car in the grey car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'gortrush-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'the A5, right into Gortrush Industrial Estate',
      instruction:'Take the next road on the right, please.',
      instructAt:p(157.1,-256.7),
      starts:[{actor:'gortrush-turn-car',at:p(160.3,-232.9),delay:0}],
      endAt:p(142.3,-163.4),
      quiet:[{x:168,z:-184,radius:14},{x:174,z:-144,radius:22},{x:160,z:-233,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(164.1,-207.9)},frame:{yaw:0,pitch:20},state:'On the A5.'},
        centre:{pause:{kind:'stop',at:p(168.3,-184.3)},when:{actor:'gortrush-turn-car',at:p(174.2,-143.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Gortrush Industrial Estate.'},
        clear:{pause:{kind:'stop',at:p(168.3,-184.3)},when:{actor:'gortrush-turn-car',at:p(161.0,-204.2)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The blue car was coming along the A5 towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along the A5 towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Gortrush Industrial Estate',
              message:'Look into Gortrush Industrial Estate before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Gortrush Industrial Estate is clear, then turn: the blue car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
