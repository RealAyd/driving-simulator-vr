import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BALMORAL_ROUNDABOUT_CAR,CYCLIST,FURZEHILL_ROUNDABOUT_CAR,STIRLING_CORNER_CAR,STIRLING_COURT_LEFT_PEDESTRIAN,STIRLING_LEFT_CAR} from './borehamwoodLondonRoute1Paths';

/**
 * Borehamwood, Barnet Lane and Stirling Way: seven challenges (the loop fits no more: ROUTES.md) from the test centre in Stirling Court: left on to Stirling Way, the first exit at the Balmoral Drive roundabout, pulling up and moving off on Ashley Drive, the second exit at the Furzehill Road roundabout, the first exit at Stirling Corner, and left into Stirling Court with someone crossing its end. Chosen from the map and the published evidence (content/packs/borehamwood-london/ROUTES.md). Scene borehamwood-london-route-1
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
  'stirling-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(234.0,-19.3)},when:{actor:'stirling-left-car',at:p(232.9,9.7)},frame:{yaw:-65,pitch:40,shift:4},
    state:'At the end of Stirling Court, at the edge of Stirling Way.'}},
  'balmoral-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(30.5,-182.2)},when:{actor:'balmoral-roundabout-car',at:p(19.4,-205.7)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the give way line of the roundabout.'}},
  'furzehill-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-344.4,209.6)},when:{actor:'furzehill-roundabout-car',at:p(-360.9,228.1)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the give way line of the roundabout.'}},
  'stirling-corner':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(45.5,406.2)},when:{actor:'stirling-corner-car',at:p(45.1,426.3)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the give way line of the roundabout.'}},
  'stirling-court-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(237.5,-8.5)},when:{actor:'stirling-court-left-pedestrian',at:p(226.5,-20.6)},panel:'right',frame:{yaw:35,pitch:28,shift:2},
    state:'Waiting to turn left into Stirling Court.'}}
};

export const BOREHAMWOOD_LONDON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'borehamwood-london-1',
  title:'Borehamwood: Barnet Lane and Stirling Way',
  scene:'borehamwood-london-route-1',
  briefing:'Borehamwood: Barnet Lane and Stirling Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:192.6,z:-33.4,headingDeg:108},
  through:pts([[251,-45],[200,-139],[-20,-107],[-210,2],[-385,155],[-270,300],[-60,360],[63,392],[100,290],[170,150],[236,2],[193,-32.5]]),
  shifts:[{from:p(-165.1,-19.3),to:p(-187.1,-7.4),left:.5}],
  actors:[
    {id:'stirling-left-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(STIRLING_LEFT_CAR)},
    {id:'balmoral-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(BALMORAL_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'furzehill-roundabout-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(FURZEHILL_ROUNDABOUT_CAR)},
    {id:'stirling-corner-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(STIRLING_CORNER_CAR)},
    {id:'stirling-court-left-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(STIRLING_COURT_LEFT_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'stirling-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'Leaving the test centre: the end of Stirling Court, left on to Stirling Way',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(194.5,-32.8),
      starts:[{actor:'stirling-left-car',at:p(194.5,-32.8),delay:0}],
      endAt:p(257.9,-64.8),
      quiet:[{x:234,z:-19,radius:18},{x:233,z:10,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(217.1,-25.3)},frame:{yaw:0,pitch:22},state:'On Stirling Court, Stirling Way ahead.'},
        line:{pause:{kind:'stop',at:p(234.0,-19.3)},when:{actor:'stirling-left-car',at:p(232.9,9.7)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(234.0,-19.3)},when:{actor:'stirling-left-car',at:p(252.1,-44.0)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Stirling Way know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Stirling Way from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Stirling Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Stirling Way from the right was close.'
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
              message:'The white car had gone by and Stirling Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'balmoral-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Ripon Way at the Balmoral Drive roundabout, left on to Ashley Drive',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(101.6,-162.2),
      starts:[{actor:'balmoral-roundabout-car',at:p(101.6,-162.2),delay:0}],
      endAt:p(2.9,-151.0),
      quiet:[{x:13,z:-189,radius:17},{x:48,z:-178,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(57.5,-174.9)},frame:{yaw:0,pitch:22},state:'On Ripon Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(30.5,-182.2)},when:{actor:'balmoral-roundabout-car',at:p(19.4,-205.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(30.5,-182.2)},when:{actor:'balmoral-roundabout-car',at:p(-0.1,-188.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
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
      id:'ashley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Ashley Drive, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-133.0,-35.7),
      starts:[{actor:'cyclist',at:p(-133.0,-35.7),delay:0}],
      endAt:p(-187.1,-7.4),
      selfCancel:false,
      quiet:[{x:-187,z:-7,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-165.1,-19.3)},frame:{yaw:-15,pitch:28},state:'On Ashley Drive.'},
        stopped:{pause:{kind:'stop',at:p(-187.1,-7.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'ashley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Ashley Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-187.1,-7.4),
      starts:[{actor:'cyclist',at:p(-133.0,-35.7),delay:0}],
      endAt:p(-218.4,8.2),
      quietUntil:p(-387.7,128.6),
      quiet:[{x:-187,z:-7,radius:42},{x:-402,z:110,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-187.1,-7.4)},when:{actor:'cyclist',at:p(-169.2,-18.5)},frame:{yaw:-155,pitch:28},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-187.1,-7.4)},when:{actor:'cyclist',at:p(-218.3,8.1)},frame:{yaw:-170,pitch:26},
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
      id:'furzehill-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Furzehill Road at the Furzehill Road roundabout, ahead on to Barnet Lane',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-373.7,153.9),
      starts:[{actor:'furzehill-roundabout-car',at:p(-373.7,153.9),delay:0}],
      endAt:p(-316.7,261.7),
      quiet:[{x:-345,z:231,radius:20},{x:-355,z:195,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-361.8,187.7)},frame:{yaw:0,pitch:22},state:'On Furzehill Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-344.4,209.6)},when:{actor:'furzehill-roundabout-car',at:p(-360.9,228.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-344.4,209.6)},when:{actor:'furzehill-roundabout-car',at:p(-324.2,212.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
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
      id:'stirling-corner',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Barnet Lane at Stirling Corner, left on to Stirling Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-24.8,370.0),
      starts:[{actor:'stirling-corner-car',at:p(-24.8,370.0),delay:0}],
      endAt:p(65.7,366.1),
      quiet:[{x:85,z:425,radius:51},{x:28,z:405,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(20.1,398.5)},frame:{yaw:0,pitch:22},state:'On Barnet Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(45.5,406.2)},when:{actor:'stirling-corner-car',at:p(45.1,426.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(45.5,406.2)},when:{actor:'stirling-corner-car',at:p(68.0,389.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'stirling-court-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Stirling Way, left into Stirling Court',
      instruction:'Take the next road on the left, please.',
      instructAt:p(202.0,80.4),
      starts:[{actor:'stirling-court-left-pedestrian',at:p(202.0,80.4),delay:0}],
      endAt:p(214.8,-23.6),
      quiet:[{x:226,z:-19,radius:20},{x:236,z:-16,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(231.0,14.6)},frame:{yaw:0,pitch:22},state:'On Stirling Way, Stirling Court ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(237.5,-8.5)},when:{actor:'stirling-court-left-pedestrian',at:p(226.5,-20.6)},frame:{yaw:35,pitch:25},
          state:'Waiting to turn left into Stirling Court.'},
        clear:{pause:{kind:'stop',at:p(237.5,-8.5)},when:{actor:'stirling-court-left-pedestrian',at:p(224.9,-16.2)},frame:{yaw:35,pitch:25},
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
              message:'Signal left in good time for Stirling Court.'}},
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
              message:'The pedestrian was crossing the end of Stirling Court. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Stirling Court, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Stirling Court',
              message:'Before you turn, look into Stirling Court again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Stirling Court was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Stirling Court again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
