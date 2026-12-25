import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ABERYSTWYTH_RIGHT_CAR,CYCLIST,GER_Y_MEINI_PEDESTRIAN,NORTH_CROSSING_2_PEDESTRIAN,NORTH_CROSSING_PEDESTRIAN,PONT_Y_CLEIFION_ROUNDABOUT_CAR} from './cardiganRoute1Paths';

/**
 * Cardigan: Aberystwyth Road and North Road: eight challenges on a loop from the test centre: turning right on to Aberystwyth Road, the lights on Aberystwyth Road, a roundabout on the A487, pulling up and moving off on Pont-y-Cleifion, a signal crossing on North Road, left into Ger-y-Meini with someone crossing and a signal crossing on North Road. Chosen from the map and the published evidence (content/packs/cardigan/ROUTES.md). Scene cardigan-route-1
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
  'aberystwyth-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(623.3,-372.5)},when:{actor:'aberystwyth-right-car',at:p(648.7,-393.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Feidr Henffordd, at the edge of Aberystwyth Road.'}},
  'a487-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(887.3,-486.7)},lights:'red',frame:{yaw:0,pitch:44,shift:4},
    state:'Approaching the lights on Aberystwyth Road. They are red.'}},
  'pont-y-cleifion-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(336.3,243.9)},when:{actor:'pont-y-cleifion-roundabout-car',at:p(311.5,252.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'north-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(98.9,-91.8)},lights:'red',when:{actor:'north-crossing-pedestrian',at:p(136.7,-114.0)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On North Road, the crossing just ahead.'}},
  'ger-y-meini-right':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(687.7,-417.8)},when:{actor:'ger-y-meini-pedestrian',at:p(695.8,-428.0)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into Ger-y-Meini.'}},
  'north-crossing-2':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(179.8,-123.8)},lights:'red',when:{actor:'north-crossing-2-pedestrian',at:p(141.4,-103.0)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On North Road, the crossing just ahead.'}}
};

export const CARDIGAN_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'cardigan-1',
  title:'Cardigan: Aberystwyth Road and North Road',
  scene:'cardigan-route-1',
  briefing:'Cardigan: Aberystwyth Road and North Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:13.4,z:-6.8,headingDeg:148},
  through:pts([[31,20],[140,0],[270,-62],[318,-88],[355,-109],[434,-154],[583,-241],[645,-344],[633,-387],[665,-403],[718,-432],[788,-469],[859,-488],[889,-485],[917,-479],[877,-370],[757,-221],[620,-58],[432,133],[188,257],[5,252],[-91,217],[-157,169],[-123,96],[-78,27],[-29,-13],[134,-106],[338,-215],[509,-318],[633,-387],[665,-403],[684,-427],[665,-403],[633,-387],[509,-318],[338,-215],[134,-106],[10,-12]]),
  shifts:[{from:p(905.0,-482.4),to:p(911.0,-481.9),left:-2.9},{from:p(43.0,38.9),to:p(48.9,45.4),left:-0.7},{from:p(666.5,-306.8),to:p(667.1,-310.1),left:-0.5},{from:p(-162.2,192.3),to:p(-163.3,190.1),left:0.5},{from:p(-146.8,143.0),to:p(-139.9,126.4),left:0.5},{from:p(-1.3,-29.9),to:p(-0.9,-27.5),left:0},{from:p(167.7,259.8),to:p(142.8,262.2),left:0.5}],
  actors:[
    {id:'aberystwyth-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ABERYSTWYTH_RIGHT_CAR)},
    {id:'pont-y-cleifion-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(PONT_Y_CLEIFION_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'north-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(NORTH_CROSSING_PEDESTRIAN)},
    {id:'ger-y-meini-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GER_Y_MEINI_PEDESTRIAN)},
    {id:'north-crossing-2-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(NORTH_CROSSING_2_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'aberystwyth-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Feidr Henffordd, right on to Aberystwyth Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(662.9,-316.3),
      starts:[{actor:'aberystwyth-right-car',at:p(662.9,-316.3),delay:0}],
      endAt:p(663.4,-404.8),
      quiet:[{x:623,z:-372,radius:18},{x:649,z:-393,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(633.1,-357.4)},frame:{yaw:0,pitch:22},state:'On Feidr Henffordd, Aberystwyth Road ahead.'},
        line:{pause:{kind:'stop',at:p(623.3,-372.5)},when:{actor:'aberystwyth-right-car',at:p(648.7,-393.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(623.3,-372.5)},when:{actor:'aberystwyth-right-car',at:p(600.6,-367.4)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Aberystwyth Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Aberystwyth Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Aberystwyth Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Aberystwyth Road from the right was close.'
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
              message:'The white car had gone by and Aberystwyth Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'a487-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Aberystwyth Road, right at the lights on to the A487',
      instruction:'At the lights, turn right, please.',
      instructAt:p(817.7,-485.4),
      starts:[],
      lights:p(913.9,-480.5),
      endAt:p(935.0,-453.5),
      quiet:[{x:923,z:-466,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(887.3,-486.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Aberystwyth Road.'},
        line:{pause:{kind:'stop',at:p(907.5,-479.3)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(907.5,-479.3)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time: you are turning right at the lights.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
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
      id:'pont-y-cleifion-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'A487 at the roundabout, right on to Pont-y-Cleifion',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(433.1,134.8),
      starts:[{actor:'pont-y-cleifion-roundabout-car',at:p(400.1,168.0),delay:0}],
      endAt:p(282.1,257.7),
      quiet:[{x:324,z:262,radius:20},{x:342,z:227,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(348.6,219.4)},frame:{yaw:0,pitch:22},state:'On the A487, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(336.3,243.9)},when:{actor:'pont-y-cleifion-roundabout-car',at:p(311.5,252.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(336.3,243.9)},when:{actor:'pont-y-cleifion-roundabout-car',at:p(344.2,264.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the third exit.'}},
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
      id:'stryd-y-priordy-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Pont-y-Cleifion, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(217.7,258.4),
      starts:[{actor:'cyclist',at:p(217.7,258.4),delay:0}],
      endAt:p(142.8,262.2),
      selfCancel:false,
      quiet:[{x:143,z:262,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(167.7,259.8)},frame:{yaw:-15,pitch:28},state:'On Pont-y-Cleifion.'},
        stopped:{pause:{kind:'stop',at:p(142.8,262.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'stryd-y-priordy-move-off',
      turn:'right',
      title:'Moving off',
      where:'Pont-y-Cleifion, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(142.8,262.2),
      starts:[{actor:'cyclist',at:p(217.7,258.4),delay:0}],
      endAt:p(107.9,264.8),
      quietUntil:p(68.0,267.6),
      quiet:[{x:143,z:262,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(142.8,262.2)},when:{actor:'cyclist',at:p(163.5,258.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(142.8,262.2)},when:{actor:'cyclist',at:p(108.0,264.8)},frame:{yaw:-170,pitch:26},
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
      id:'north-crossing',
      title:'Pedestrian crossing',
      where:'North Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(65.9,-74.4),
      starts:[{actor:'north-crossing-pedestrian',at:p(65.9,-74.4),delay:0}],
      lights:p(139.09,-108.50),
      endAt:p(161.5,-119.7),
      quietUntil:p(679.4,-423.8),
      quiet:[{x:139,z:-108,radius:18},{x:272,z:-175,radius:32},{x:695,z:-422,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(98.9,-91.8)},lights:'red',frame:{yaw:0,pitch:24},state:'On North Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(131.6,-107.0)},lights:'red',when:{actor:'north-crossing-pedestrian',at:p(138.7,-109.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(131.6,-107.0)},lights:'red',when:{actor:'north-crossing-pedestrian',at:p(141.6,-102.6)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'line',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on with someone crossing',
              message:'The pedestrian was on the crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'ger-y-meini-right',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Aberystwyth Road, left into Ger-y-Meini',
      instruction:'Take the second road on the left, please.',
      instructAt:p(651.1,-398.3),
      starts:[{actor:'ger-y-meini-pedestrian',at:p(651.1,-398.3),delay:0}],
      endAt:p(676.9,-422.0),
      quietUntil:p(245.9,-157.0),
      quiet:[{x:696,z:-428,radius:20},{x:688,z:-417,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(670.2,-408.3)},frame:{yaw:0,pitch:22},state:'On Aberystwyth Road, Ger-y-Meini ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(687.7,-417.8)},when:{actor:'ger-y-meini-pedestrian',at:p(695.8,-428.0)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Ger-y-Meini.'},
        clear:{pause:{kind:'stop',at:p(687.7,-417.8)},when:{actor:'ger-y-meini-pedestrian',at:p(689.4,-424.7)},frame:{yaw:10,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for Ger-y-Meini.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Ger-y-Meini. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Ger-y-Meini, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Ger-y-Meini',
              message:'Before you turn, look into Ger-y-Meini again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Ger-y-Meini was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Ger-y-Meini again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'north-crossing-2',
      title:'Pedestrian crossing',
      where:'North Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(212.4,-139.0),
      starts:[{actor:'north-crossing-2-pedestrian',at:p(212.4,-139.0),delay:0}],
      lights:p(139.09,-108.50),
      endAt:p(117.0,-96.7),
      quietUntil:p(12.2,-9.2),
      quiet:[{x:139,z:-108,radius:18},{x:-1,z:-30,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(179.8,-123.8)},lights:'red',frame:{yaw:0,pitch:24},state:'On North Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(146.6,-110.0)},lights:'red',when:{actor:'north-crossing-2-pedestrian',at:p(139.5,-107.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(146.6,-110.0)},lights:'red',when:{actor:'north-crossing-2-pedestrian',at:p(136.6,-114.4)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'line',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on with someone crossing',
              message:'The pedestrian was on the crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
