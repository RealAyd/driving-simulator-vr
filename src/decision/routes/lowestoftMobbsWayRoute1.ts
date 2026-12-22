import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GLOUCESTER_CAR,GLOUCESTER_PEDESTRIAN,GORLESTON_CAR,MILLENNIUM_RING_CAR,MOBBS_CAR} from './lowestoftMobbsWayRoute1Paths';

/**
 * Lowestoft (Mobbs Way): Gorleston Road and Millennium Way: eight challenges on a loop from the test centre on Mobbs Way: left out of Mobbs Way on to Gorleston Road, someone stepping out on Gloucester Avenue, pulling up and moving off on Gloucester Avenue, the first exit at the Millennium Way roundabout, left at the Somerleyton Road lights, right out of Pound Farm Drive, and right into Mobbs Way across oncoming traffic. Chosen from the map and the published evidence (content/packs/lowestoft-mobbs-way/ROUTES.md). Scene lowestoft-mobbs-way-route-1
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
  'gorleston-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(223.3,-71.0)},when:{actor:'gorleston-car',at:p(235.3,-48.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Mobbs Way, at the edge of Gorleston Road.'}},
  'millennium-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(843.1,-148.8)},when:{actor:'millennium-ring-car',at:p(848.0,-125.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'somerleyton-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(810.2,-664.1)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Millennium Way. They are red.'}},
  'gloucester-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(371.1,-288.3)},when:{actor:'gloucester-car',at:p(309.3,-274.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Pound Farm Drive, at the edge of Gloucester Avenue.'}},
  'mobbs-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(232.9,-78.8)},when:{actor:'mobbs-car',at:p(236.6,-41.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Gorleston Road to turn right into Mobbs Way.'}}
};

export const LOWESTOFT_MOBBS_WAY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'lowestoft-mobbs-way-1',
  title:'Lowestoft (Mobbs Way): Gorleston Road and Millennium Way',
  scene:'lowestoft-mobbs-way-route-1',
  briefing:'Lowestoft (Mobbs Way), Gorleston Road and Millennium Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-3,z:-14,headingDeg:76},
  through:pts([[220.6,-180.8],[593.8,-298.9],[773.3,-274.4],[872.8,-271.6],[574,-680],[371,-500],[296.9,-272.7],[220.6,-180.8],[127.5,-51],[33,55]]),
  shifts:[{from:p(671.9,-316.3),to:p(695.8,-323.6),left:.5}],
  actors:[
    {id:'gorleston-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(GORLESTON_CAR)},
    {id:'gloucester-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GLOUCESTER_PEDESTRIAN)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'millennium-ring-car',name:'blue car',colour:'#1d4ed8',speed:8,path:pts(MILLENNIUM_RING_CAR)},
    {id:'gloucester-car',name:'black car',colour:'#1f2328',speed:9,path:pts(GLOUCESTER_CAR)},
    {id:'mobbs-car',name:'orange car',colour:'#ea580c',speed:10,path:pts(MOBBS_CAR)}
  ],
  challenges:[
    {
      id:'gorleston-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Mobbs Way, left on to Gorleston Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(157.7,-57.5),
      starts:[{actor:'gorleston-car',at:p(157.7,-57.5),delay:0}],
      endAt:p(224.7,-126.1),
      quiet:[{x:232,z:-72,radius:20},{x:237,z:-40,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(190.2,-63.4)},frame:{yaw:0,pitch:22},state:'On Mobbs Way, Gorleston Road ahead.'},
        line:{pause:{kind:'stop',at:p(223.3,-71.0)},when:{actor:'gorleston-car',at:p(235.3,-48.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(223.3,-71.0)},when:{actor:'gorleston-car',at:p(227.8,-95.8)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Gorleston Road know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the lane of the traffic coming along Gorleston Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Gorleston Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Gorleston Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Gorleston Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'gloucester-pedestrian',
      title:'Pedestrian stepping out',
      where:'Gloucester Avenue, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(265.4,-270.4),
      starts:[{actor:'gloucester-pedestrian',at:p(265.4,-270.4),delay:0}],
      endAt:p(389.9,-280.8),
      quiet:[{x:345,z:-277,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(285.4,-271.7)},when:{actor:'gloucester-pedestrian',at:p(344.5,-283.1)},panel:'right',frame:{yaw:0,pitch:28},
          state:'On Gloucester Avenue.'},
        held:{pause:{kind:'stop',at:p(325.2,-275.2)},when:{actor:'gloucester-pedestrian',at:p(345.7,-271.2)},frame:{yaw:0,pitch:26},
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
      id:'gloucester-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Gloucester Avenue, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(598.8,-299.7),
      starts:[{actor:'cyclist',at:p(598.8,-299.7),delay:0}],
      endAt:p(695.8,-323.6),
      selfCancel:false,
      quiet:[{x:679,z:-318,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(671.9,-316.3)},frame:{yaw:-15,pitch:28},state:'On Gloucester Avenue.'},
        stopped:{pause:{kind:'stop',at:p(695.8,-323.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'gloucester-move-off',
      turn:'right',
      title:'Moving off',
      where:'Gloucester Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(695.8,-323.6),
      starts:[{actor:'cyclist',at:p(598.8,-299.7),delay:0}],
      endAt:p(712.1,-352.4),
      quiet:[{x:679,z:-318,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(695.8,-323.6)},when:{actor:'cyclist',at:p(678.9,-317.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(695.8,-323.6)},when:{actor:'cyclist',at:p(711.8,-349.3)},frame:{yaw:-170,pitch:26},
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
      id:'millennium-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Oulton Road at the Millennium Way roundabout, first exit, on to Millennium Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(791.4,-200.5),
      starts:[{actor:'millennium-ring-car',at:p(791.4,-200.5),delay:0}],
      endAt:p(865.0,-171.6),
      quiet:[{x:857,z:-146,radius:18},{x:861,z:-157,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(819.0,-165.2)},frame:{yaw:0,pitch:22},state:'On Oulton Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(843.1,-148.8)},when:{actor:'millennium-ring-car',at:p(848.0,-125.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(843.1,-148.8)},when:{actor:'millennium-ring-car',at:p(862.7,-164.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car in the blue car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'somerleyton-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Millennium Way, left at the lights on to Somerleyton Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(813.9,-639.4),
      starts:[],
      lights:p(806,-702.79),lightsAll:true,
      endAt:p(746.6,-692.5),
      quiet:[{x:806,z:-703,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(810.2,-664.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Millennium Way.'},
        line:{pause:{kind:'stop',at:p(806.4,-688.8)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(806.4,-688.8)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time: you are turning left at the lights.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the junction for anyone late through before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'gloucester-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Pound Farm Drive, right on to Gloucester Avenue',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(372.8,-355.3),
      starts:[{actor:'gloucester-car',at:p(372.8,-355.3),delay:0}],
      endAt:p(318.3,-273.6),
      quiet:[{x:372,z:-280,radius:20},{x:304,z:-273,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(372.0,-322.3)},frame:{yaw:0,pitch:22},state:'On Pound Farm Drive, Gloucester Avenue ahead.'},
        line:{pause:{kind:'stop',at:p(371.1,-288.3)},when:{actor:'gloucester-car',at:p(309.3,-274.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(371.1,-288.3)},when:{actor:'gloucester-car',at:p(360.7,-280.4)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Gloucester Avenue know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Gloucester Avenue from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Gloucester Avenue from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Gloucester Avenue from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Gloucester Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'mobbs-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Gorleston Road, right into Mobbs Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(226.4,-141.4),
      starts:[{actor:'mobbs-car',at:p(226.4,-141.4),delay:0}],
      endAt:p(195.4,-62.8),
      quiet:[{x:233,z:-78,radius:20},{x:230,z:-107,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(229.5,-111.6)},frame:{yaw:0,pitch:20},state:'On Gorleston Road.'},
        centre:{pause:{kind:'stop',at:p(232.9,-78.8)},when:{actor:'mobbs-car',at:p(236.6,-41.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Mobbs Way.'},
        clear:{pause:{kind:'stop',at:p(232.9,-78.8)},when:{actor:'mobbs-car',at:p(227.5,-98.8)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming orange car',
              message:'The orange car was coming along Gorleston Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming along Gorleston Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Mobbs Way',
              message:'Look into Mobbs Way before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Mobbs Way is clear, then turn: the orange car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
