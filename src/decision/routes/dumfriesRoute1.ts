import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ANNAN_CAR,BALMORAL_CAR,BROOMS_PEDESTRIAN,CYCLIST,LOCKERBIE_PEDESTRIAN,MINI_CAR,ST_MARYS_RING_CAR} from './dumfriesRoute1Paths';

/**
 * Dumfries: Annan Road and Lockerbie Road: eight challenges on a loop from the test centre on Brooms Road: left at the mini-roundabout on to Annan Road, pulling up and moving off on Annan Road, right at the St Mary's Street roundabout, someone stepping out on Lockerbie Road, right into Balmoral Avenue across oncoming traffic, left out of Balmoral Road on to Annan Road, and someone stepping out on Brooms Road. Chosen from the map and the published evidence (content/packs/dumfries/ROUTES.md). Scene dumfries-route-1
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
  'annan-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(201.8,-107.7)},when:{actor:'mini-car',at:p(222.9,-116.3)},frame:{yaw:-45,pitch:20},
    state:'At the give way line of the mini-roundabout.'}},
  'st-marys-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-376.4,-281.8)},when:{actor:'st-marys-ring-car',at:p(-373.8,-305.4)},frame:{yaw:-50,pitch:16},
    state:'At the give way line of the roundabout.'}},
  'balmoral-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(129.2,-433.9)},when:{actor:'balmoral-car',at:p(166.6,-434.8)},frame:{yaw:-10,pitch:30,shift:-4},
    state:'Waiting on Lockerbie Road to turn right into Balmoral Avenue.'}},
  'annan-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(113.5,-135.7)},when:{actor:'annan-car',at:p(88.7,-128.7)},frame:{yaw:-45,pitch:20},
    state:'At the end of Balmoral Road, at the edge of Annan Road.'}}
};

export const DUMFRIES_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'dumfries-1',
  title:'Dumfries: Annan Road and Lockerbie Road',
  scene:'dumfries-route-1',
  briefing:'Dumfries, Annan Road and Lockerbie Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:21.4,z:24.4,headingDeg:52},
  through:pts([[190,-103],[0,-122],[-240,-120],[-330,-260],[-300,-340],[-100,-396],[60,-430],[150,-339],[163,-254],[140,-190],[112.8,-140],[190,-125],[150,-75],[40,12],[-40.5,65.2]]),
  shifts:[{from:p(-68.5,-122.2),to:p(-93.5,-121.6),left:0.5}],
  actors:[
    {id:'mini-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(MINI_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'st-marys-ring-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(ST_MARYS_RING_CAR)},
    {id:'lockerbie-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(LOCKERBIE_PEDESTRIAN)},
    {id:'balmoral-car',name:'black car',colour:'#1f2328',speed:10,path:pts(BALMORAL_CAR)},
    {id:'annan-car',name:'orange car',colour:'#ea580c',speed:9,path:pts(ANNAN_CAR)},
    {id:'brooms-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(BROOMS_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'annan-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Brooms Road at the Annan Road mini-roundabout, left',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(126.6,-51.3),
      starts:[{actor:'mini-car',at:p(126.6,-51.3),delay:0}],
      endAt:p(162.8,-125.0),
      quiet:[{x:208,z:-115,radius:16},{x:188,z:-97,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(177.9,-89.6)},frame:{yaw:0,pitch:22},state:'On Brooms Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(201.8,-107.7)},when:{actor:'mini-car',at:p(222.9,-116.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(201.8,-107.7)},when:{actor:'mini-car',at:p(185.2,-123.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: you are turning left at the mini-roundabout.'}},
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
              message:'The white car was coming round the mini-roundabout from your right, close. Give way to traffic on the mini-roundabout. The examiner had to stop the car.'}},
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
      id:'annan-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Annan Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(6.5,-124.1),
      starts:[{actor:'cyclist',at:p(6.5,-124.1),delay:0}],
      endAt:p(-93.5,-121.6),
      selfCancel:false,
      quiet:[{x:-75,z:-122,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-68.5,-122.2)},frame:{yaw:-15,pitch:28},state:'On Annan Road.'},
        stopped:{pause:{kind:'stop',at:p(-93.5,-121.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'annan-move-off',
      turn:'right',
      title:'Moving off',
      where:'Annan Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-93.5,-121.6),
      starts:[{actor:'cyclist',at:p(6.5,-124.1),delay:0}],
      endAt:p(-128.4,-120.8),
      quiet:[{x:-75,z:-122,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-93.5,-121.6)},when:{actor:'cyclist',at:p(-75.5,-122.9)},frame:{yaw:-155,pitch:21},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-93.5,-121.6)},when:{actor:'cyclist',at:p(-125.5,-121.1)},frame:{yaw:-170,pitch:26},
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
      id:'st-marys-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Cornwall Mount at the St Mary\'s Street roundabout, right, on to St Mary\'s Street',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(-314.7,-235.1),
      starts:[{actor:'st-marys-ring-car',at:p(-314.7,-235.1),delay:0}],
      endAt:p(-372.6,-312.1),
      quiet:[{x:-390,z:-286,radius:18},{x:-386,z:-306,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-348.3,-271.7)},frame:{yaw:0,pitch:22},state:'On Cornwall Mount, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-376.4,-281.8)},when:{actor:'st-marys-ring-car',at:p(-373.8,-305.4)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-376.4,-281.8)},when:{actor:'st-marys-ring-car',at:p(-406.8,-277.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are turning right.'}},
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
      id:'lockerbie-pedestrian',
      title:'Pedestrian stepping out',
      where:'Lockerbie Road, someone stepping out',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-289.8,-347.4),
      starts:[{actor:'lockerbie-pedestrian',at:p(-222.8,-370.4),delay:0}],
      endAt:p(-104.2,-393.8),
      quiet:[{x:-148,z:-383,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-206.6,-370.9)},when:{actor:'lockerbie-pedestrian',at:p(-149.4,-389.2)},panel:'right',frame:{yaw:0,pitch:28},
          state:'On Lockerbie Road.'},
        held:{pause:{kind:'stop',at:p(-167.4,-378.7)},when:{actor:'lockerbie-pedestrian',at:p(-146.5,-377.5)},frame:{yaw:0,pitch:26},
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
      id:'balmoral-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Lockerbie Road, right into Balmoral Avenue',
      instruction:'Take the second road on the right, please.',
      instructAt:p(69.8,-425.8),
      starts:[{actor:'balmoral-car',at:p(69.8,-425.8),delay:0}],
      endAt:p(150.6,-398.3),
      quiet:[{x:131,z:-434,radius:20},{x:101,z:-430,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(96.5,-429.5)},frame:{yaw:0,pitch:20},state:'On Lockerbie Road.'},
        centre:{pause:{kind:'stop',at:p(129.2,-433.9)},when:{actor:'balmoral-car',at:p(166.6,-434.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Balmoral Avenue.'},
        clear:{pause:{kind:'stop',at:p(129.2,-433.9)},when:{actor:'balmoral-car',at:p(109.0,-427.6)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming black car',
              message:'The black car was coming along Lockerbie Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Lockerbie Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Balmoral Avenue',
              message:'Look into Balmoral Avenue before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Balmoral Avenue is clear, then turn: the black car had gone by.'
        }
      ]
    },
    {
      id:'annan-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Balmoral Road, left on to Annan Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(110.1,-181.5),
      starts:[{actor:'annan-car',at:p(126.4,-188.1),delay:0}],
      endAt:p(167.9,-128.3),
      quiet:[{x:114,z:-127,radius:20},{x:80,z:-129,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(110.9,-169.5)},frame:{yaw:0,pitch:22},state:'On Balmoral Road, Annan Road ahead.'},
        line:{pause:{kind:'stop',at:p(113.5,-135.7)},when:{actor:'annan-car',at:p(88.7,-128.7)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(113.5,-135.7)},when:{actor:'annan-car',at:p(137.1,-129.0)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Annan Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Annan Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Annan Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Annan Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Annan Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by.'
        }
      ]
    },
    {
      id:'brooms-pedestrian',
      title:'Pedestrian stepping out',
      where:'Brooms Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(102.0,-28.7),
      starts:[{actor:'brooms-pedestrian',at:p(106.0,-31.7),delay:0}],
      endAt:p(3.4,39.4),
      quiet:[{x:42,z:16,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(90.0,-19.7)},when:{actor:'brooms-pedestrian',at:p(45.2,20.6)},panel:'right',frame:{yaw:0,pitch:28},
          state:'On Brooms Road.'},
        held:{pause:{kind:'stop',at:p(57.8,4.0)},when:{actor:'brooms-pedestrian',at:p(38.1,10.9)},frame:{yaw:0,pitch:26},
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
