import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ADDICOTT_CAR,CYCLIST,HILDESHEIM_CROSSING_PEDESTRIAN,RING_CAR,SUNNYSIDE_CAR,SUNNYSIDE_PEDESTRIAN} from './westonSuperMareRoute1Paths';

/**
 * Weston-super-Mare, Drove Road and Locking Road: eight challenges on a loop from the test centre on Sunnyside Road North: someone stepping out on Sunnyside Road North, pulling up and moving off on Drove Road, the signal crossing on Hildesheim Bridge, right at the Locking Road lights on to Drove Road, ahead at the Drove Road roundabout, right into Addicott Road across oncoming traffic, and right out of Addicott Road on to Sunnyside Road North. Chosen from the map and the published evidence (content/packs/weston-super-mare/ROUTES.md). Scene weston-super-mare-route-1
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
  'hildesheim-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(111.6,-475.8)},lights:'red',when:{actor:'hildesheim-crossing-pedestrian',at:p(72.3,-475.0)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Hildesheim Bridge, the crossing just ahead.'}},
  'locking-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(401.6,-544.0)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Locking Road. They are red.'}},
  'drove-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(353.2,-266.5)},when:{actor:'ring-car',at:p(328.5,-253.5)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'addicott-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(261.3,94.7)},when:{actor:'addicott-car',at:p(242.9,144.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Drove Road to turn right into Addicott Road.'}},
  'sunnyside-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(45.8,79.0)},when:{actor:'sunnyside-car',at:p(23.7,38.6)},frame:{yaw:-65,pitch:26,shift:0},
    state:'At the end of Addicott Road, at the edge of Sunnyside Road North.'}}
};

export const WESTON_SUPER_MARE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'weston-super-mare-1',
  title:'Weston-super-Mare: Drove Road and Locking Road',
  scene:'weston-super-mare-route-1',
  briefing:'Weston-super-Mare, Drove Road and Locking Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:25.07,z:6.66,headingDeg:187.98},
  through:pts([[134.0,163.0],[291.0,-19.0],[202.0,-390.0],[46.0,-535.0],[200.0,-564.0],[383.0,-383.0],[291.0,-19.0],[150.0,95.0],[23.0,30.0]]),
  shifts:[{from:p(272.5,44.8),to:p(279.0,20.7),left:.5}],
  actors:[
    {id:'sunnyside-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(SUNNYSIDE_PEDESTRIAN)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'hildesheim-crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(HILDESHEIM_CROSSING_PEDESTRIAN)},
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RING_CAR)},
    {id:'addicott-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(ADDICOTT_CAR)},
    {id:'sunnyside-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(SUNNYSIDE_CAR)}
  ],
  challenges:[
    {
      id:'sunnyside-pedestrian',
      title:'Pedestrian stepping out',
      where:'Sunnyside Road North, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(22.8,26.5),
      starts:[{actor:'sunnyside-pedestrian',at:p(22.8,26.5),delay:0}],
      endAt:p(60.7,145.0),
      quiet:[{x:47,z:102,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(25.5,46.2)},when:{actor:'sunnyside-pedestrian',at:p(51.8,100.2)},frame:{yaw:0,pitch:28},
          state:'On Sunnyside Road North.'},
        held:{pause:{kind:'stop',at:p(39.5,83.7)},when:{actor:'sunnyside-pedestrian',at:p(42.5,104.1)},frame:{yaw:0,pitch:26},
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
      id:'drove-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Drove Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(251.2,116.7),
      starts:[{actor:'cyclist',at:p(251.2,116.7),delay:0}],
      endAt:p(279.0,20.7),
      selfCancel:false,
      quiet:[{x:274,z:38,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(272.5,44.8)},frame:{yaw:-15,pitch:28},state:'On Drove Road.'},
        stopped:{pause:{kind:'stop',at:p(279.0,20.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'drove-move-off',
      turn:'right',
      title:'Moving off',
      where:'Drove Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(279.0,20.7),
      starts:[{actor:'cyclist',at:p(251.2,116.7),delay:0}],
      endAt:p(288.2,-13.1),
      quiet:[{x:274,z:38,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(279.0,20.7)},when:{actor:'cyclist',at:p(275.5,38.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(279.0,20.7)},when:{actor:'cyclist',at:p(287.6,-10.0)},frame:{yaw:-170,pitch:26},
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
      id:'hildesheim-crossing',
      title:'Pedestrian crossing',
      where:'Hildesheim Bridge, the signal crossing',
      instruction:'Follow the road ahead, please. Then at the roundabout, take the third exit, that\'s to the right.',
      instructAt:p(138.5,-462.6),
      starts:[{actor:'hildesheim-crossing-pedestrian',at:p(138.5,-462.6),delay:0}],
      lights:p(72.7,-480.5),
      endAt:p(36.2,-478.0),
      quiet:[{x:73,z:-480,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(111.6,-475.8)},lights:'red',frame:{yaw:0,pitch:24},state:'On Hildesheim Bridge, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(76.6,-481.5)},lights:'red',when:{actor:'hildesheim-crossing-pedestrian',at:p(70.4,-478.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(76.6,-481.5)},lights:'red',when:{actor:'hildesheim-crossing-pedestrian',at:p(66.4,-485.9)},frame:{yaw:0,pitch:30},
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
      id:'locking-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Locking Road, right at the lights on to Drove Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(317.1,-552.7),
      starts:[],
      lights:p(440.2,-538.4),lightsAll:true,
      endAt:p(427.0,-485.2),
      quiet:[{x:440,z:-538,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(401.6,-544.0)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Locking Road.'},
        line:{pause:{kind:'stop',at:p(426.5,-541.5)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(426.5,-541.5)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
      id:'drove-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Drove Road at the Drove Road roundabout, ahead on to Drove Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(373.6,-338.4),
      starts:[{actor:'ring-car',at:p(373.6,-338.4),delay:0}],
      endAt:p(338.9,-176.9),
      quiet:[{x:345,z:-233,radius:19},{x:353,z:-270,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(357.7,-297.4)},frame:{yaw:0,pitch:22},state:'On Drove Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(353.2,-266.5)},when:{actor:'ring-car',at:p(328.5,-253.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(353.2,-266.5)},when:{actor:'ring-car',at:p(367.4,-221.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are leaving by the first exit. Going ahead, signal left only once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the second exit. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round from your right was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the white car had gone by.'
        }
      ]
    },
    {
      id:'addicott-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Drove Road, right into Addicott Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(302.8,-52.5),
      starts:[{actor:'addicott-car',at:p(302.8,-52.5),delay:0}],
      endAt:p(206.2,100.3),
      quiet:[{x:255,z:108,radius:20},{x:269,z:70,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(270.4,64.1)},frame:{yaw:0,pitch:20},state:'On Drove Road.'},
        centre:{pause:{kind:'stop',at:p(261.3,94.7)},when:{actor:'addicott-car',at:p(242.9,144.6)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Addicott Road.'},
        clear:{pause:{kind:'stop',at:p(261.3,94.7)},when:{actor:'addicott-car',at:p(266.5,65.0)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming along Drove Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Drove Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Addicott Road',
              message:'Look into Addicott Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Addicott Road is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'sunnyside-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Addicott Road, right on to Sunnyside Road North',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(115.3,86.5),
      starts:[{actor:'sunnyside-car',at:p(115.3,86.5),delay:0}],
      endAt:p(21.2,25.6),
      quiet:[{x:35,z:77,radius:20},{x:29,z:62,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(77.7,81.4)},frame:{yaw:0,pitch:22},state:'On Addicott Road, Sunnyside Road North ahead.'},
        line:{pause:{kind:'stop',at:p(45.8,79.0)},when:{actor:'sunnyside-car',at:p(23.7,38.6)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(45.8,79.0)},when:{actor:'sunnyside-car',at:p(46.9,101.6)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Sunnyside Road North know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Sunnyside Road North from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Sunnyside Road North from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Sunnyside Road North from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Sunnyside Road North was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
