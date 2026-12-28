import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROSSING_PEDESTRIAN,CYCLIST,ONCOMING_CAR,POTTERS_CAR,STATION_PEDESTRIAN} from './barnetLondonRoute1Paths';

/**
 * Barnet (London), Station Road and Meadway: eight challenges on a loop from the test centre on Raydean Road: right at the
 * Great North Road lights on to Station Road, someone stepping out on Station Road, right out of Warwick Road on to Potters
 * Lane, pulling up and moving off on Meadway, left at the Meadway lights on to Barnet Hill, the signal crossing on Barnet
 * Hill at Underhill, and right off the Great North Road into Raydean Road. Chosen from the map and the published evidence
 * (content/packs/barnet-london/ROUTES.md). Scene barnet-london-route-1 (OpenStreetMap).
 * A practice route, not a confirmed test route.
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
  'station-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(273.7,284.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},state:'Approaching the Station Road lights on the Great North Road. They are red.'}},
  'potters-lane-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(326.2,-360.7)},when:{actor:'potters-car',at:p(332.6,-393.7)},frame:{yaw:-70,pitch:36,shift:-4},state:'At the end of Warwick Road, at the edge of Potters Lane.'}},
  'meadway-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-343.3,-256.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},state:'Approaching the lights at the end of Meadway. They are red.'}},
  'underhill-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(81.3,150.6)},lights:'red',when:{actor:'crossing-pedestrian',at:p(112.9,167.0)},panel:'right',frame:{yaw:0,pitch:48,shift:4},state:'On Barnet Hill, the signal crossing ahead. It is red.'}},
  'raydean-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(378.5,414.5)},when:{actor:'oncoming-car',at:p(400.6,449.7)},frame:{yaw:-20,pitch:40,shift:-4},state:'Waiting on the Great North Road to turn right into Raydean Road.'}}
};

export const BARNET_LONDON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'barnet-london-1',
  title:'Barnet (London): Station Road and Meadway',
  scene:'barnet-london-route-1',
  briefing:'Barnet (London), Station Road and Meadway: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:319.5,z:475.2,headingDeg:48.9},
  through:pts([[330,354],[400,215],[560,124],[550,-24],[400,-250],[330,-392],[200,-495],[0,-425],[-200,-330],[-330,-195],[-100,13],[200,219],[330,354],[340,460]]),
  shifts:[{from:p(1.9,-426.6),to:p(-20.5,-415.5),left:0.5}],
  // (The end of Warwick Road, kept clear from well before: a car ahead turned out of it in the way of the question's blue car, which came late.)
  clear:[{x:318,z:-367,radius:30,from:p(523.1,-63.2),to:p(334.4,-400.3)}],
  actors:[
    {id:'station-pedestrian',name:'pedestrian',colour:'#0f766e',speed:1.3,kind:'pedestrian',path:pts(STATION_PEDESTRIAN)},
    {id:'potters-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(POTTERS_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(CROSSING_PEDESTRIAN)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'station-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Great North Road, right at the lights on to Station Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(307.8,327.9),
      starts:[],
      lights:p(244.6,243.9),lightsAll:true,
      endAt:p(275.2,224.0),
      quiet:[{x:247,z:245,radius:22},{x:285,z:226,radius:14},{x:218,z:228,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(273.7,284.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on the Great North Road.'},
        line:{pause:{kind:'stop',at:p(257.0,264.8)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(257.0,264.8)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Station Road and Barnet Hill traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways along Station Road and Barnet Hill for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Station Road and Barnet Hill, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'station-pedestrian',
      title:'Pedestrian stepping out',
      where:'Station Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(465.0,178.7),
      starts:[{actor:'station-pedestrian',at:p(465.0,178.7),delay:0}],
      endAt:p(544.2,126.4),
      quiet:[{x:512,z:150,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(481.7,167.8)},when:{actor:'station-pedestrian',at:p(510.4,147.8)},frame:{yaw:0,pitch:28},state:'On Station Road.'},
        held:{pause:{kind:'stop',at:p(495.9,158.5)},when:{actor:'station-pedestrian',at:p(514.9,154.7)},frame:{yaw:0,pitch:26},state:'Stopped short of where the pedestrian crossed.'}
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
      id:'potters-lane-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Warwick Road, right on to Potters Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(367.7,-299.7),
      starts:[{actor:'potters-car',at:p(341.7,-340.0),delay:0}],
      endAt:p(334.1,-400.6),
      // (Kept to until the car is past King Edward Road: with traffic, a car turning from Meadway into Potters Lane met the car turning out of it, and one coming out of King Edward Road stood in its way.)
      quietUntil:p(64.2,-458.0),
      quiet:[{x:318,z:-367,radius:14},{x:338,z:-400,radius:18},{x:297,z:-332,radius:16},{x:361,z:-427,radius:16},{x:86,z:-466,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(335.0,-350.0)},frame:{yaw:0,pitch:22},state:'On Warwick Road, Potters Lane ahead.'},
        line:{pause:{kind:'stop',at:p(326.2,-360.7)},when:{actor:'potters-car',at:p(332.6,-393.7)},frame:{yaw:-70,pitch:30},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(326.2,-360.7)},when:{actor:'potters-car',at:p(307.5,-345.8)},frame:{yaw:-10,pitch:30},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Potters Lane knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming along Potters Lane from the right, close, in the near lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Potters Lane from the right was close, in the lane you were crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Potters Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: Potters Lane was clear both ways.'
        }
      ]
    },
    {
      id:'meadway-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Meadway, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(24.3,-437.7),
      starts:[{actor:'cyclist',at:p(24.3,-437.7),delay:0}],
      endAt:p(-20.5,-415.5),
      selfCancel:false,
      quiet:[{x:-20,z:-415,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(1.9,-426.6)},frame:{yaw:-15,pitch:28},state:'On Meadway.'},
        stopped:{pause:{kind:'stop',at:p(-20.5,-415.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'meadway-move-off',
      turn:'right',
      title:'Moving off',
      where:'Meadway, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-20.5,-415.5),
      starts:[{actor:'cyclist',at:p(24.3,-437.7),delay:0}],
      endAt:p(-53.6,-399.1),
      quiet:[{x:-20,z:-415,radius:34}],
      place:{
        check:{pause:{kind:'stop',at:p(-20.5,-415.5)},when:{actor:'cyclist',at:p(-1.8,-425.2)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-20.5,-415.5)},when:{actor:'cyclist',at:p(-55.4,-398.3)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
      id:'meadway-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Meadway, left at the lights on to Barnet Hill',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-307.5,-274.2),
      starts:[],
      lights:p(-380.3,-237.9),lightsAll:true,
      endAt:p(-348.5,-204.6),
      quiet:[{x:-376,z:-234,radius:24},{x:-350,z:-207,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-343.3,-256.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at the end of Meadway.'},
        line:{pause:{kind:'stop',at:p(-369.2,-241.5)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-369.2,-241.5)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
      id:'underhill-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Barnet Hill, the signal crossing past Underhill',
      instruction:'Follow the road ahead, please.',
      instructAt:p(45.5,133.2),
      starts:[{actor:'crossing-pedestrian',at:p(81.3,150.6),delay:0}],
      lights:p(105.7,169.3),
      endAt:p(141.6,185.2),
      quiet:[{x:112,z:166,radius:9},{x:92,z:156,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(81.3,150.6)},lights:'red',frame:{yaw:0,pitch:24},state:'On Barnet Hill, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(105.9,162.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(112.9,167.0)},panel:'right',frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(105.9,162.9)},when:{actor:'crossing-pedestrian',at:p(110.0,173.0)},frame:{yaw:0,pitch:30},state:'Still at the crossing. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'raydean-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Great North Road, right into Raydean Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(339.3,362.6),
      starts:[{actor:'oncoming-car',at:p(339.3,362.6),delay:0}],
      endAt:p(352.1,448.3),
      quiet:[{x:383,z:424,radius:14},{x:405,z:455,radius:18},{x:355,z:445,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(357.5,386.4)},frame:{yaw:0,pitch:20},state:'On the Great North Road.'},
        centre:{pause:{kind:'stop',at:p(378.5,414.5)},when:{actor:'oncoming-car',at:p(400.6,449.7)},frame:{yaw:0,pitch:32},state:'Waiting on the Great North Road to turn right into Raydean Road.'},
        clear:{pause:{kind:'stop',at:p(378.5,414.5)},when:{actor:'oncoming-car',at:p(364.8,402.0)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
              message:'The grey car was coming along the Great North Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along the Great North Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Raydean Road',
              message:'Look into Raydean Road before you turn: someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Raydean Road is clear, then turn: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
