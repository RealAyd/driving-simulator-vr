import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COTTAGE_CAR,CYCLIST,MILLDALE_CAR,NORTHYCOTE_CAR,RING_CAR,SPRINGFIELD_CAR,STEP_PEDESTRIAN} from './featherstoneRoute1Paths';

/**
 * Featherstone, Cat and Kittens Lane and Legs Lane: eight challenges on a loop from Cat and Kittens Lane: pulling up and moving off with a cyclist coming by, right at the Northycote Lane roundabout, someone stepping out on Legs Lane, right into Farmbrook Avenue and Mill Green across oncoming traffic, right out of Fontwell Road on to Springfield Lane, and left out of Greenfield Lane on to Cat and Kittens Lane. Chosen from the map and the published evidence (content/packs/featherstone/ROUTES.md). Scene featherstone-route-1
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
  'legs-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(238.4,516.3)},when:{actor:'ring-car',at:p(217.7,530.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'farmbrook-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-718.0,647.8)},when:{actor:'cottage-car',at:p(-752.5,650.0)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Cottage Lane to turn right into Farmbrook Avenue.'}},
  'mill-green-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-818.0,408.6)},when:{actor:'milldale-car',at:p(-848.8,391.9)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Milldale Road to turn right into Mill Green.'}},
  'springfield-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-617.1,66.4)},when:{actor:'springfield-car',at:p(-589.6,39.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Fontwell Road, at the edge of Springfield Lane.'}},
  'kittens-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(107.1,-84.3)},when:{actor:'northycote-car',at:p(129.6,-67.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Greenfield Lane, at the edge of Cat and Kittens Lane.'}}
};

export const FEATHERSTONE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'featherstone-1',
  title:'Featherstone: Cat and Kittens Lane and Legs Lane',
  scene:'featherstone-route-1',
  briefing:'Featherstone, Cat and Kittens Lane and Legs Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-161.9,z:-789.6,headingDeg:165},
  through:pts([[-60.0,-400.0],[209.8,265.8],[236.0,520.0],[101.5,504.3],[-150.2,459.6],[-301.0,-77.0],[60.0,-83.6],[34.1,-216.4],[-156.1,-748.5]]),
  shifts:[{from:p(63.4,-176.8),to:p(73.2,-161.8),left:0.5},{from:p(-777.5,417.4),to:p(-783.6,414.3),left:-.35}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RING_CAR)},
    {id:'step-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(STEP_PEDESTRIAN)},
    {id:'cottage-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(COTTAGE_CAR)},
    {id:'milldale-car',name:'black car',colour:'#1f2328',speed:8,path:pts(MILLDALE_CAR),signals:[{from:p(-839.4,395.7),to:p(-787,412),side:'off'}]},
    {id:'springfield-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(SPRINGFIELD_CAR)},
    {id:'northycote-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(NORTHYCOTE_CAR)}
  ],
  challenges:[
    {
      id:'kittens-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Cat and Kittens Lane, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(25.7,-235.8),
      starts:[{actor:'cyclist',at:p(25.7,-235.8),delay:0}],
      endAt:p(73.7,-162),
      selfCancel:false,
      quiet:[{x:73.7,z:-162,radius:34},{x:50.3,z:-197,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(59.2,-183.6)},frame:{yaw:-15,pitch:28},state:'On Cat and Kittens Lane.'},
        stopped:{pause:{kind:'stop',at:p(73.7,-162)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'kittens-move-off',
      turn:'right',
      title:'Moving off',
      where:'Cat and Kittens Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(73.7,-162),
      starts:[{actor:'cyclist',at:p(25.7,-235.8),delay:0}],
      endAt:p(92.1,-132.3),
      quiet:[{x:73.7,z:-162,radius:40},{x:50.3,z:-197,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(73.7,-162)},when:{actor:'cyclist',at:p(62,-176.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(73.7,-162)},when:{actor:'cyclist',at:p(90.5,-134.8)},frame:{yaw:-170,pitch:26},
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
      id:'legs-roundabout',
      turn:'right',
      title:'Roundabout, turn right (second exit)',
      where:'Northycote Lane at the Legs Lane roundabout, right on to Legs Lane',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(234.2,459.8),
      starts:[{actor:'ring-car',at:p(234.2,459.8),delay:0}],
      endAt:p(203.8,536.2),
      quiet:[{x:228,z:535,radius:24},{x:238,z:495,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(238.0,479.4)},frame:{yaw:0,pitch:22},state:'On Northycote Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(238.4,516.3)},when:{actor:'ring-car',at:p(217.7,530.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(238.4,516.3)},when:{actor:'ring-car',at:p(239.3,564.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the second exit.'}},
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
      id:'legs-pedestrian',
      title:'Pedestrian stepping out',
      where:'Legs Lane, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-16.8,474.6),
      starts:[{actor:'step-pedestrian',at:p(-16.8,474.6),delay:0}],
      endAt:p(-126.2,464.1),
      quiet:[{x:-80,z:471,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-36.7,473.3)},when:{actor:'step-pedestrian',at:p(-88.6,476.5)},frame:{yaw:0,pitch:28},
          state:'On Legs Lane.'},
        held:{pause:{kind:'stop',at:p(-66.7,471.4)},when:{actor:'step-pedestrian',at:p(-89.9,464.5)},frame:{yaw:0,pitch:26},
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
      id:'farmbrook-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Cottage Lane, right into Farmbrook Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-648.8,637.2),
      starts:[{actor:'cottage-car',at:p(-648.8,637.2),delay:0}],
      endAt:p(-738.5,596.6),
      quiet:[{x:-727,z:646,radius:22},{x:-700,z:642,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-678.4,642.0)},frame:{yaw:0,pitch:20},state:'On Cottage Lane.'},
        centre:{pause:{kind:'stop',at:p(-718.0,647.8)},when:{actor:'cottage-car',at:p(-752.5,650.0)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Farmbrook Avenue.'},
        clear:{pause:{kind:'stop',at:p(-718.0,647.8)},when:{actor:'cottage-car',at:p(-687.5,640.1)},frame:{yaw:40,pitch:32},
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
              message:'The red car was coming along Cottage Lane towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Cottage Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Farmbrook Avenue',
              message:'Look into Farmbrook Avenue before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Farmbrook Avenue is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'mill-green-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Milldale Road, right into Mill Green',
      instruction:'At the end of the road, turn left, then take the next road on the right, please.',
      instructAt:p(-786.7,414.7),
      // (Not sooner: it came to its place long before the car, and stood there in the road.)
      starts:[{actor:'milldale-car',at:p(-794,415),delay:0}],
      endAt:p(-808.8,362.7),
      quiet:[{x:-825,z:403,radius:22},{x:-800,z:414,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-781.2,413.8)},frame:{yaw:0,pitch:20},state:'On Milldale Road.'},
        centre:{pause:{kind:'stop',at:p(-818.0,408.6)},when:{actor:'milldale-car',at:p(-848.8,391.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Mill Green.'},
        clear:{pause:{kind:'stop',at:p(-818.0,408.6)},when:{actor:'milldale-car',at:p(-794.5,412.6)},frame:{yaw:40,pitch:32},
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
              message:'The black car was coming along Milldale Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Milldale Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Mill Green',
              message:'Look into Mill Green before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Mill Green is clear, then turn: the black car had gone by, and the light blue car ahead is parked.'
        }
      ]
    },
    {
      id:'springfield-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Fontwell Road, right on to Springfield Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-599.6,108.7),
      starts:[{actor:'springfield-car',at:p(-606.5,125.8),delay:0}],
      endAt:p(-570.0,17.5),
      // (The end of Aintree Road too: a car waiting for the junction rolled out of it on to Springfield Lane, in the way of the question's own car.)
      quiet:[{x:-619,z:57,radius:22},{x:-605,z:90,radius:14},{x:-585,z:36,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-602.9,100.6)},frame:{yaw:0,pitch:22},state:'On Fontwell Road, Springfield Lane ahead.'},
        line:{pause:{kind:'stop',at:p(-617.1,66.4)},when:{actor:'springfield-car',at:p(-589.6,39.2)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-617.1,66.4)},when:{actor:'springfield-car',at:p(-652.5,73.8)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Springfield Lane know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Springfield Lane from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Springfield Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Springfield Lane from the right was close.'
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
              message:'The blue car had gone by and Springfield Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'kittens-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Greenfield Lane, left on to Cat and Kittens Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(46.4,-83.1),
      starts:[{actor:'northycote-car',at:p(46.4,-83.1),delay:0}],
      endAt:p(85.3,-137.0),
      quiet:[{x:118,z:-88,radius:22},{x:85,z:-83,radius:14}],
      // (Cars from the right turn in here one after another: the wait for a gap ran out, and "go" was asked with one 11 to 27 m off.)
      laneClear:true,
      place:{
        approach:{pause:{kind:'moving',at:p(76.3,-83.0)},frame:{yaw:0,pitch:22},state:'On Greenfield Lane, Cat and Kittens Lane ahead.'},
        line:{pause:{kind:'stop',at:p(107.1,-84.3)},when:{actor:'northycote-car',at:p(129.6,-67.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(107.1,-84.3)},when:{actor:'northycote-car',at:p(94.5,-122.5)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Cat and Kittens Lane know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Cat and Kittens Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
