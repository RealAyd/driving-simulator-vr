import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BOULEVARD_CYCLIST,CYCLIST,EMERGE_CAR,KEA_CAR,MEET_CAR,RECULVER_CAR,RING_CAR} from './herneBayRoute2Paths';

/**
 * Herne Bay, Mickleburgh Hill and Reculver Road: eight challenges from the test centre at Altira Business Park,
 * Margate Road: right out of the test centre on to The Boulevard, down the link and over the roundabout north of the
 * Margate Road flyover, pulling up and moving off on Margate Road past Talmead Road, right off Mickleburgh Hill into
 * King Edward Avenue, meeting traffic among the cars parked along it, right out of Grange Road on to Reculver Road,
 * left out of Reculver Road on to Margate Road, and the first exit at the roundabout north of the flyover back up the
 * link. Chosen from the map and the published evidence (content/packs/herne-bay/ROUTES.md). Scene herne-bay-route-2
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedge on the corner hides The Boulevard to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(252.3,215.9)},when:{actor:'cyclist-boulevard',at:p(232.2,218.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of The Boulevard.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'kea-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-253.1,-294.8)},when:{actor:'kea-car',at:p(-291.5,-325)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Mickleburgh Hill to turn right into King Edward Avenue.'}},
  // (At the line: the houses on the corner hide Reculver Road until there.)
  'grange-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(334,-288.9)},when:{actor:'reculver-car',at:p(318.7,-257.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Grange Road.'}},
  'reculver-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-3.6,106.2)},when:{actor:'emerge-car',at:p(-26.7,70.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Reculver Road.'}},
  // (At the line: the roundabout's island hides the traffic coming off the slip road until there.)
  'flyover-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(109.9,331.2)},when:{actor:'ring-car',at:p(122,348.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout north of the flyover.'}}
};

export const HERNE_BAY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'herne-bay-2',
  title:'Herne Bay: Mickleburgh Hill and Reculver Road',
  scene:'herne-bay-route-2',
  briefing:'Herne Bay, Mickleburgh Hill and Reculver Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:251.9,z:204.9,headingDeg:178},
  // The test centre's way out, The Boulevard, its roundabout, the link, the roundabout north of the flyover, Margate
  // Road, Mickleburgh Hill, King Edward Avenue, Grange Road, Reculver Road, Margate Road, the roundabout again, the link
  // and The Boulevard back towards the test centre.
  through:pts([[189.8,224],[125.8,290],[40,330],[-60,250],[-10,150],[-100,-100],[-200,-260],[-150,-308],[50,-298],[200,-322],[270,-206],
    [72,-14],[-40,220],[40,330],[125.8,290],[189.8,224],[219.8,221]]),
  // Pulled in to the kerb on Margate Road past Talmead Road (no cars parked along it: room for the cyclist to pass);
  // kept in its own lane on King Edward Avenue where the car waits between the parked cars, clear of the oncoming car.
  shifts:[{from:p(-22.3,301.5),to:p(-33.3,296.8),left:.5},{from:p(-6.1,-300.6),to:p(2.8,-299.8),left:1}],
  actors:[
    {id:'cyclist-boulevard',name:'cyclist',colour:'#0e7490',speed:5,kind:'cyclist',path:pts(BOULEVARD_CYCLIST)},
    // Along Margate Road from behind the car at the kerb, past it, and on towards Mickleburgh Hill.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'kea-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(KEA_CAR)},
    {id:'meet-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(MEET_CAR)},
    {id:'reculver-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(RECULVER_CAR)},
    {id:'emerge-car',name:'green car',colour:'#166534',speed:9,path:pts(EMERGE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:7,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to The Boulevard',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(251.9,204.9),
      // (Set going as the car moves off, so it comes along as the car reaches the line.)
      starts:[{actor:'cyclist-boulevard',at:p(251.9,204.9),delay:0}],
      endAt:p(230.1,222.4),
      // (And, as route 1, the way to the roundabout north of the flyover kept quiet until the car is past it: The
      // Boulevard's roundabout, the link and the roundabout. With traffic, a bus coming off the flyover there and the
      // car going on to it each waited for the other.)
      quietUntil:p(60,327),
      // The way out, The Boulevard to the right, where the cyclist comes from, and to the left; the way to the flyover.
      quiet:[{x:252,z:218,radius:14},{x:225,z:220,radius:24},{x:192,z:220,radius:24},{x:285,z:221,radius:20},
        {x:118,z:235,radius:22},{x:127,z:285,radius:30},{x:130,z:338,radius:26},{x:180,z:326,radius:26},{x:90,z:336,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(252.1,209)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(252.3,215.9)},when:{actor:'cyclist-boulevard',at:p(232.2,218.5)},frame:{yaw:-70,pitch:26},state:'At the edge of The Boulevard.'},
        clear:{pause:{kind:'stop',at:p(252.3,215.9)},when:{actor:'cyclist-boulevard',at:p(271.7,222.4)},frame:{yaw:-20,pitch:26},state:'Still at the edge of The Boulevard.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come out, so the drivers on The Boulevard know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of The Boulevard, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming along The Boulevard from the right was close, in the lane you were crossing: pulling out makes them brake or swerve. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the cyclist\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the cyclist\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the cyclist coming along The Boulevard from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone by and The Boulevard was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the cyclist had gone by and The Boulevard was clear both ways.'
        }
      ]
    },
    {
      id:'margate-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Margate Road, past Talmead Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(29.7,320.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-33.3,296.8),
      selfCancel:false,
      // The pull-up, and the mouth of Talmead Road behind it.
      quiet:[{x:-30,z:298,radius:34},{x:15,z:316,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(24,319)},frame:{yaw:-15,pitch:28},state:'On Margate Road, Talmead Road just ahead on the right.'},
        stopped:{pause:{kind:'stop',at:p(-33.3,296.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Talmead Road, clear of its mouth.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop opposite or within 10 metres of a junction: drivers turning in or out of Talmead Road would have to swing round you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Talmead Road; mirrors, then signal left.'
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
      id:'margate-move-off',
      turn:'right',
      title:'Moving off',
      where:'Margate Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-33.3,296.8),
      // (Set going as the car stops at the kerb, 100 m behind it.)
      starts:[{actor:'cyclist',at:p(-33.3,296.8),delay:0}],
      endAt:p(-52,281),
      quiet:[{x:-30,z:298,radius:40},{x:30,z:320,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-33.3,296.8)},when:{actor:'cyclist',at:p(-17.8,301.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-33.3,296.8)},when:{actor:'cyclist',at:p(-48.5,282.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Margate Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'kea-turn',
      turn:'right',
      title:'Turning right',
      where:'Mickleburgh Hill, right into King Edward Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-209.3,-245.4),
      // (Set going as the car comes up Mickleburgh Hill, so it comes down the hill as the car waits to turn.)
      starts:[{actor:'kea-car',at:p(-209.3,-245.4),delay:0}],
      endAt:p(-241.2,-317.1),
      // The junction, Mickleburgh Hill ahead, where the oncoming red car comes from, and King Edward Avenue.
      quiet:[{x:-256,z:-300,radius:20},{x:-290,z:-325,radius:26},{x:-330,z:-338,radius:24},{x:-240,z:-315,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-237.6,-276.7)},frame:{yaw:0,pitch:20},state:'On Mickleburgh Hill at 30 mph, King Edward Avenue ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-253.1,-294.8)},when:{actor:'kea-car',at:p(-291.5,-325)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into King Edward Avenue.'},
        clear:{pause:{kind:'stop',at:p(-253.1,-294.8)},when:{actor:'kea-car',at:p(-226.3,-268.4)},frame:{yaw:-30,pitch:32},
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
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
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
              message:'The red car coming down Mickleburgh Hill was going ahead, and it has priority over you turning right. It was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming down the hill was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into King Edward Avenue',
              message:'Before you turn, look into King Edward Avenue (on your right) for anyone crossing its mouth or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Mickleburgh Hill: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check King Edward Avenue is clear, then turn: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'kea-meeting',
      turn:'right',
      title:'Meeting traffic',
      where:'King Edward Avenue, cars parked on your side',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-38.8,-302.5),
      // (Set going as the car comes along King Edward Avenue, 80 m before the parked cars.)
      starts:[{actor:'meet-car',at:p(-104.9,-307.4),delay:0}],
      endAt:p(56.3,-295.2),
      // (And Grange Road kept quiet until the car is near its end: narrow, with cars parked along it. In traffic a car
      // coming the other way met the car face to face there and crept past it within a hand's width.)
      quietUntil:p(308.3,-306.5),
      quiet:[{x:20,z:-298,radius:40},{x:-20,z:-301,radius:30},
        {x:83,z:-292,radius:40},{x:135,z:-298,radius:40},{x:190,z:-314,radius:40},{x:242,z:-325,radius:40},{x:294,z:-313,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-18,-300.7)},when:{actor:'meet-car',at:p(41.5,-294.5)},frame:{yaw:0,pitch:30},
          state:'On King Edward Avenue, cars parked on your side ahead.'},
        held:{pause:{kind:'stop',at:p(0,-300.1)},when:{actor:'meet-car',at:p(-8.3,-298.8)},frame:{yaw:0,pitch:26},
          state:'Waiting short of the parked cars.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','signal-right','flash-lights','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down to wait.'}},
            {kind:'unsafe',id:'squeezed-past',action:'go',fault:{level:'dangerous',heading:'Judgement - meeting',title:'Tried to pass the parked cars into the white car',
              message:'The parked cars are on your side, so the white car coming towards you has priority. There was not room for both of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'A right signal behind parked cars can look like you are turning right. It is not needed to wait or to pass.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the oncoming car',
              message:'Flashing your headlights means only "I am here". The white car\'s driver could take it as an invitation and come on while you pull out round the parked cars.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-right','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then hold back short of the parked cars: they are on your side, so the white car coming towards you goes first.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'mirror-before-passing',anyOf:['mirror-right'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No right mirror before pulling out',
              message:'Check the right mirror before you move out round the parked cars: a cyclist or motorcyclist may be coming past.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to pass',
              message:'The white car had gone by and the road ahead was clear: this was the time to pass the parked cars.'}}
          ],
          accepted:[['mirror-right','go'],['mirror-interior','mirror-right','go']],
          next:{go:'done'},
          explain:'Right mirror, then pass the parked cars, giving them plenty of room: the white car had gone by.'
        }
      ]
    },
    {
      id:'grange-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Grange Road, right on to Reculver Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(308.3,-306.5),
      // (Set going as the car comes along Grange Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'reculver-car',at:p(308.3,-306.5),delay:0}],
      endAt:p(326.8,-262.1),
      // The junction, Reculver Road to the right (south-west), where the blue car comes from, and on, where it goes.
      quiet:[{x:338,z:-284,radius:16},{x:318,z:-258,radius:26},{x:295,z:-232,radius:24},{x:362,z:-302,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(326.4,-295.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Grange Road.'},
        line:{pause:{kind:'stop',at:p(334,-288.9)},when:{actor:'reculver-car',at:p(318.7,-257.9)},frame:{yaw:-70,pitch:26},state:'At the end of Grange Road.'},
        clear:{pause:{kind:'stop',at:p(334,-288.9)},when:{actor:'reculver-car',at:p(360.4,-300.5)},frame:{yaw:-20,pitch:26},state:'Still at the end of Grange Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the drivers on Reculver Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Reculver Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Reculver Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Reculver Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Reculver Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Reculver Road was clear both ways.'
        }
      ]
    },
    {
      id:'reculver-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Reculver Road, left on to Mickleburgh Hill and Margate Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(21.1,80.8),
      // (Set going as the car comes down Reculver Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(21.1,80.8),delay:0}],
      endAt:p(-19.4,134.8),
      // The junction, Mickleburgh Hill to the right, where the green car comes from, and Margate Road, where it goes.
      quiet:[{x:-12,z:106,radius:16},{x:-25,z:70,radius:26},{x:-45,z:35,radius:24},{x:-22,z:145,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(14,94)},frame:{yaw:0,pitch:22},state:'Approaching the end of Reculver Road.'},
        line:{pause:{kind:'stop',at:p(-3.6,106.2)},when:{actor:'emerge-car',at:p(-26.7,70.1)},frame:{yaw:-70,pitch:26},state:'At the end of Reculver Road.'},
        clear:{pause:{kind:'stop',at:p(-3.6,106.2)},when:{actor:'emerge-car',at:p(-22.7,146.7)},frame:{yaw:-20,pitch:26},state:'Still at the end of Reculver Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers on Mickleburgh Hill know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Mickleburgh Hill from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Mickleburgh Hill from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Mickleburgh Hill from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you up the hill.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Mickleburgh Hill was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Mickleburgh Hill was clear.'
        }
      ]
    },
    {
      id:'flyover-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Margate Road at the roundabout north of the Margate Road flyover, first exit up the link to The Boulevard',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(18.2,314.2),
      // (Set going as the car comes along Margate Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(62,326.4),delay:0}],
      endAt:p(126.6,304.8),
      // The entry, the roundabout's south side and the A299 slip road, where the black car comes from, and the link,
      // where it goes.
      quiet:[{x:112,z:333,radius:14},{x:122,z:355,radius:16},{x:121,z:372,radius:16},{x:126,z:310,radius:16},{x:140,z:338,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(81.2,331.5)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout north of the flyover on Margate Road.'},
        line:{pause:{kind:'stop',at:p(109.9,331.2)},when:{actor:'ring-car',at:p(122,348.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(109.9,331.2)},when:{actor:'ring-car',at:p(126.1,313.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving up the link to The Boulevard.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout off the A299, on your right, was close, crossing your way out. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round off the A299, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round the roundabout and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round the roundabout.'
        }
      ]
    }
  ]
},BEFORE));
