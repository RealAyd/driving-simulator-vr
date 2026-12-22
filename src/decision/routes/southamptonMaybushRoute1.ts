import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CENTRE_RING_CAR,CYCLIST,GREEN_LANE_PEDESTRIAN,LORDS_HILL_RING_CAR,ROMSEY_CAR,ROMSEY_CROSSING_PEDESTRIAN,ROMSEY_SOUTH_CAR} from './southamptonMaybushRoute1Paths';

/**
 * Southampton (Maybush), Upper Brownhill Road and Lord's Hill: eight challenges on a loop from the test centre on Green Lane: someone stepping out on Green Lane, right from Romsey Road into Upper Brownhill Road across oncoming traffic, pulling up and moving off on Upper Brownhill Road, the Lord's Hill Centre roundabout on to Lord's Hill Way, the Lord's Hill Roundabout on to Romsey Road, the Romsey Road signal crossing, and right into Green Lane across oncoming traffic. Chosen from the map and the published evidence (content/packs/southampton-maybush/ROUTES.md). Scene southampton-maybush-route-1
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
  'upper-brownhill-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-31.9,-328.7)},when:{actor:'romsey-car',at:p(-48.4,-363.1)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Romsey Road to turn right into Upper Brownhill Road.'}},
  'lords-hill-centre-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(136.5,-792.8)},when:{actor:'centre-ring-car',at:p(132.3,-808.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Lord\'s Hill Centre roundabout.'}},
  'lords-hill-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-145.1,-615.6)},when:{actor:'lords-hill-ring-car',at:p(-152.6,-627.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Lord\'s Hill Roundabout.'}},
  'romsey-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-55.3,-374.4)},lights:'red',when:{actor:'romsey-crossing-pedestrian',at:p(-16.4,-311.9)},panel:'right',frame:{yaw:0,pitch:48,shift:4},
    state:'On Romsey Road. The crossing\'s lights are red.'}},
  'green-lane-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(99.5,-106.9)},when:{actor:'green-lane-car',at:p(116.8,-72.8)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Romsey Road to turn right into Green Lane.'}}
};

export const SOUTHAMPTON_MAYBUSH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'southampton-maybush-1',
  title:'Southampton (Maybush): Upper Brownhill Road and Lord\'s Hill',
  scene:'southampton-maybush-route-1',
  briefing:'Southampton (Maybush), Upper Brownhill Road and Lord\'s Hill: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-15.31,z:-22.44,headingDeg:55.69},
  through:pts([[70,-77],[50,-190],[-25,-320],[100,-380],[300,-460],[280,-577],[200,-700],[0,-700],[-145,-530],[-60,-400],[30,-221],[90,-112],[40,-62]]),
  shifts:[{from:p(238.2,-434.8),to:p(261.4,-444.1),left:.7}],
  actors:[
    {id:'green-lane-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GREEN_LANE_PEDESTRIAN)},
    {id:'romsey-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(ROMSEY_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'centre-ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(CENTRE_RING_CAR)},
    {id:'lords-hill-ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(LORDS_HILL_RING_CAR)},
    {id:'romsey-crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(ROMSEY_CROSSING_PEDESTRIAN)},
    {id:'green-lane-car',name:'blue car',colour:'#1d4ed8',speed:10,path:pts(ROMSEY_SOUTH_CAR)}
  ],
  challenges:[
    {
      id:'green-lane-pedestrian',
      title:'Pedestrian stepping out',
      where:'Green Lane, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-12.1,-24.4),
      starts:[{actor:'green-lane-pedestrian',at:p(-12.1,-24.4),delay:0}],
      endAt:p(92.4,-93.0),
      quiet:[{x:55,z:-68,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(4.4,-35.9)},when:{actor:'green-lane-pedestrian',at:p(53.4,-70.3)},frame:{yaw:0,pitch:28},
          state:'On Green Lane.'},
        held:{pause:{kind:'stop',at:p(37.5,-58.3)},when:{actor:'green-lane-pedestrian',at:p(56.5,-65.7)},frame:{yaw:0,pitch:26},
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
      id:'upper-brownhill-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Romsey Road, right into Upper Brownhill Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(2.5,-267.8),
      starts:[{actor:'romsey-car',at:p(2.5,-267.8),delay:0}],
      endAt:p(-4.2,-361.3),
      quiet:[{x:-33,z:-335,radius:20},{x:-44,z:-356,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-17.3,-302.5)},frame:{yaw:0,pitch:20},state:'On Romsey Road.'},
        centre:{pause:{kind:'stop',at:p(-31.9,-328.7)},when:{actor:'romsey-car',at:p(-48.4,-363.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Upper Brownhill Road.'},
        clear:{pause:{kind:'stop',at:p(-31.9,-328.7)},when:{actor:'romsey-car',at:p(-15.4,-306.0)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming along Romsey Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Romsey Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Upper Brownhill Road',
              message:'Look into Upper Brownhill Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Upper Brownhill Road is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'upper-brownhill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Upper Brownhill Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(168.4,-407.4),
      starts:[{actor:'cyclist',at:p(168.4,-407.4),delay:0}],
      endAt:p(261.4,-444.1),
      selfCancel:false,
      quiet:[{x:224,z:-429,radius:70}],
      place:{
        approach:{pause:{kind:'moving',at:p(238.2,-434.8)},frame:{yaw:-15,pitch:28},state:'On Upper Brownhill Road.'},
        stopped:{pause:{kind:'stop',at:p(261.4,-444.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'upper-brownhill-move-off',
      turn:'right',
      title:'Moving off',
      where:'Upper Brownhill Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(261.4,-444.1),
      starts:[{actor:'cyclist',at:p(168.4,-407.4),delay:0}],
      endAt:p(293.9,-456.9),
      quiet:[{x:224,z:-429,radius:76}],
      place:{
        check:{pause:{kind:'stop',at:p(261.4,-444.1)},when:{actor:'cyclist',at:p(245.3,-435.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(261.4,-444.1)},when:{actor:'cyclist',at:p(291.7,-454.3)},frame:{yaw:-170,pitch:26},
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
      id:'lords-hill-centre-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Lord\'s Hill Centre West at the Lord\'s Hill Centre roundabout, left on to Lord\'s Hill Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(185.3,-734.3),
      starts:[{actor:'centre-ring-car',at:p(185.3,-734.3),delay:0}],
      endAt:p(50.2,-747.1),
      quietUntil:p(24.5,-731.6),
      quiet:[{x:84,z:-820,radius:32},{x:131,z:-826,radius:16},{x:50,z:-747,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(158.4,-779.1)},frame:{yaw:0,pitch:22},state:'On Lord\'s Hill Centre West, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(136.5,-792.8)},when:{actor:'centre-ring-car',at:p(132.3,-808.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(136.5,-792.8)},when:{actor:'centre-ring-car',at:p(99.5,-776.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'lords-hill-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Lord\'s Hill Way at the Lord\'s Hill Roundabout, left on to Romsey Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-79.6,-669.3),
      starts:[{actor:'lords-hill-ring-car',at:p(-79.6,-669.3),delay:0}],
      endAt:p(-148.3,-539.2),
      quietUntil:p(-109.4,-465.1),
      quiet:[{x:-208,z:-602,radius:32},{x:-162,z:-642,radius:16},{x:-148,z:-539,radius:16},{x:-141,z:-519,radius:25},{x:-120,z:-475,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-126.9,-641.2)},frame:{yaw:0,pitch:22},state:'On Lord\'s Hill Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-145.1,-615.6)},when:{actor:'lords-hill-ring-car',at:p(-152.6,-627.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-145.1,-615.6)},when:{actor:'lords-hill-ring-car',at:p(-154.2,-581.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'romsey-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Romsey Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-83.7,-421.4),
      starts:[{actor:'romsey-crossing-pedestrian',at:p(-55.3,-374.4),delay:0}],
      lights:p(-17.4,-309.7),
      endAt:p(2.2,-274.8),
      quiet:[{x:-20,z:-310,radius:22},{x:-31,z:-333,radius:16},{x:-3,z:-284,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-55.3,-374.4)},lights:'red',frame:{yaw:0,pitch:24},state:'On Romsey Road, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-19.6,-313.6)},lights:'red',when:{actor:'romsey-crossing-pedestrian',at:p(-19.6,-310.1)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-19.6,-313.6)},when:{actor:'romsey-crossing-pedestrian',at:p(-22.9,-308.3)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'green-lane-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Romsey Road, right into Green Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(71.8,-154.4),
      starts:[{actor:'green-lane-car',at:p(71.8,-154.4),delay:0}],
      endAt:p(71.1,-78.4),
      quiet:[{x:102,z:-101,radius:20},{x:113,z:-80,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(84.3,-132.7)},frame:{yaw:0,pitch:20},state:'On Romsey Road.'},
        centre:{pause:{kind:'stop',at:p(99.5,-106.9)},when:{actor:'green-lane-car',at:p(116.8,-72.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Green Lane.'},
        clear:{pause:{kind:'stop',at:p(99.5,-106.9)},when:{actor:'green-lane-car',at:p(82.6,-129.2)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming blue car',
              message:'The blue car was coming along Romsey Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Romsey Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Green Lane',
              message:'Look into Green Lane before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Green Lane is clear, then turn: the blue car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
