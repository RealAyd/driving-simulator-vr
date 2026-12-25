import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GRANBY_CAR,HENGHAM_CAR,MINI_N_CAR,MINI_S_CAR,RING_CAR,RING_CAR_2} from './garrettsGreenRoute4Paths';

/**
 * Birmingham (Garretts Green) route 4, Hengham Road and Billingsley Road: eight challenges from the test centre on
 * Granby Avenue, left at its end on to Garretts Green Lane, south over the Mickleton Avenue mini-roundabout, right (fourth
 * exit) at the Sheldon Heath Road roundabout into Hengham Road, right into Billingsley Road (pulling up and moving off),
 * right out of Averill Road on to Hengham Road, the Sheldon Heath Road roundabout again (third exit) and north over the
 * Mickleton Avenue mini-roundabout for home. Chosen from the map and the published evidence
 * (content/packs/birmingham-garretts-green/ROUTES.md). Scene birmingham-garretts-green-route-4 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Garretts Green Lane to the right until there.)
  'granby-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(52.9,-966.1)},when:{actor:'granby-car',at:p(45,-995.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Granby Avenue.'}},
  // (At the line: the road users the decisions wait for are set going as the car comes to its stop, so traffic on the
  // way cannot make them early.)
  'mickleton-mini-south':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(50.9,-488.8)},when:{actor:'mini-s-car',at:p(27.1,-474.4)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'sheldon-roundabout-out':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-156.2,-340.6)},when:{actor:'ring-car',at:p(-181.4,-354)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Sheldon Heath Road roundabout.'}},
  // (At the line: the houses on the corner hide Hengham Road to the right until there.)
  'averill-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-661.4,-658.5)},when:{actor:'hengham-car',at:p(-634.2,-646.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Averill Road.'}},
  'sheldon-roundabout-back':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-207.5,-344.4)},when:{actor:'ring-car-2',at:p(-204.4,-332)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Sheldon Heath Road roundabout.'}},
  'mickleton-mini-north':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(30.4,-476.4)},when:{actor:'mini-n-car',at:p(52.1,-463.4)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const GARRETTS_GREEN_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-garretts-green-4',
  title:'Garretts Green: Hengham Road and Billingsley Road',
  scene:'birmingham-garretts-green-route-4',
  briefing:'Garretts Green, Hengham Road and Billingsley Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:625.3,z:-630,headingDeg:219.34},
  // The test centre's way out, Granby Avenue, Garretts Green Lane south over the Mickleton Avenue and Meon Grove
  // mini-roundabouts, the Sheldon Heath Road roundabout, Hengham Road, Billingsley Road, Averill Road, Hengham Road, the
  // roundabout again, Garretts Green Lane north, Granby Avenue and back into the test centre. (The last point is just off
  // the way in, on the side away from the unnamed road beside it, so the plan takes the way in.)
  through:pts([[319.3,-800.1],[48,-900],[46,-486],[-82,-359],[-255,-352],[-366,-341],[-586,-311],[-768,-520],[-708,-600],[-640,-650],[-494,-537],[-330,-379],[-82,-359],[46,-486],[48,-900],[319.3,-800.1],[648.3,-642.1]]),
  // Kept off the inside corner turning out of the Sheldon Heath Road roundabout into Hengham Road (the line cut it, and
  // the car went on the pavement), and off the kerb coming out of it on to Garretts Green Lane on the way back. Pulled
  // in to the kerb on Billingsley Road (no cars parked along this stretch: room for the cyclist to pass). And kept off
  // the inside corner turning from Granby Avenue into the test centre (as routes 2 and 3).
  shifts:[{from:p(-206.2,-335.4),to:p(-213.3,-341.6),left:-.4},{from:p(-166.5,-349),to:p(-158.2,-344),left:-.4},{from:p(-572.8,-293.1),to:p(-588.6,-312.5),left:1.5},
    {from:p(580.1,-587.6),to:p(586.4,-588),left:-.8},
    // (Out from the inside of the bend: the car cuts it, and its middle went over the pavement.)
    {from:p(-205.4,-332.3),to:p(-205.8,-335.4),left:-1}],
  actors:[
    // (Each paced to reach its point as the car reaches the line, as a driver easing up to it would.)
    {id:'granby-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(GRANBY_CAR)},
    // From 90 m up Garretts Green Lane from the Sheldon Heath Road roundabout: set going any nearer, it passed traffic
    // queued at the roundabout's entry (Skip ahead).
    {id:'mini-s-car',name:'green car',colour:'#15803d',speed:8,path:pts(MINI_S_CAR.slice(30))},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    // Behind the car along Billingsley Road, and out round it at the kerb.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'hengham-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(HENGHAM_CAR)},
    // Set going as the car comes to the line, 21 m short of its point: from further back, paced through traffic, it was
    // past its point by the time the moment came (patterns 4 and 14).
    {id:'ring-car-2',name:'red car',colour:'#b91c1c',speed:5,path:pts(RING_CAR_2.slice(56))},
    // From 120 m up Mickleton Avenue: from its far end it met traffic crossing there (Skip ahead).
    {id:'mini-n-car',name:'grey car',colour:'#555b63',speed:8,waits:true,path:pts(MINI_N_CAR.slice(15))}
  ],
  challenges:[
    {
      id:'granby-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Granby Avenue, left on to Garretts Green Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(138.3,-946.3),
      starts:[{actor:'granby-car',at:p(138.3,-946.3),delay:0}],
      endAt:p(48.1,-932),
      // The junction, Garretts Green Lane to the right (north), where the orange car comes from, and the way south.
      quiet:[{x:47,z:-966,radius:18},{x:44,z:-1005,radius:26},{x:48,z:-925,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(91.3,-960.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Granby Avenue at 20 mph.'},
        line:{pause:{kind:'stop',at:p(52.9,-966.1)},when:{actor:'granby-car',at:p(45,-995.1)},frame:{yaw:-80,pitch:26},state:'At the end of Granby Avenue.'},
        clear:{pause:{kind:'stop',at:p(52.9,-966.1)},when:{actor:'granby-car',at:p(47.7,-938.2)},frame:{yaw:-30,pitch:26},state:'Still at the end of Granby Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Garretts Green Lane knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming down Garretts Green Lane from the right was close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming down Garretts Green Lane from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car passed. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of Granby Avenue, or a car overtaking towards you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Garretts Green Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone.'
        }
      ]
    },
    {
      id:'mickleton-mini-south',
      title:'Mini-roundabout, ahead',
      where:'Garretts Green Lane at the Mickleton Avenue mini-roundabout, second exit, ahead on Garretts Green Lane',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(80.4,-540.3),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-s-car',at:p(80.4,-540.3),delay:0}],
      endAt:p(24.6,-470.1),
      quiet:[{x:42,z:-481,radius:16},{x:20,z:-462,radius:22},{x:75,z:-460,radius:20},{x:-10,z:-440,radius:14},{x:-40,z:-400,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(65.7,-508.8)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(50.9,-488.8)},when:{actor:'mini-s-car',at:p(27.1,-474.4)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(50.9,-488.8)},when:{actor:'mini-s-car',at:p(51.8,-468.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking Mickleton Avenue, the first exit: the green car coming up Garretts Green Lane would be misled.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are going ahead on Garretts Green Lane, the second exit: a right signal says you are going round past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car coming up Garretts Green Lane was turning right round it, across your way.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming up Garretts Green Lane, turning right into Mickleton Avenue, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming up Garretts Green Lane, turning right into Mickleton Avenue, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone.'
        }
      ]
    },
    {
      id:'sheldon-roundabout-out',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Garretts Green Lane at the Sheldon Heath Road roundabout, right (fourth exit) into Hengham Road',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(-94.7,-353.1),
      starts:[{actor:'ring-car',at:p(-123.6,-345.1),delay:0}],
      endAt:p(-275.7,-356.5),
      // The entry, the roundabout to the right, where the black car comes round from Sheldon Heath Road, and the way out.
      quiet:[{x:-158,z:-340,radius:12},{x:-175,z:-352,radius:12},{x:-205,z:-372,radius:22},{x:-215,z:-342,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-138,-343)},frame:{yaw:0,pitch:22},state:'Approaching the Sheldon Heath Road roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-156.2,-340.6)},when:{actor:'ring-car',at:p(-181.4,-354)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-156.2,-340.6)},when:{actor:'ring-car',at:p(-164.5,-322.2)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Sheldon Heath Road, Brinsley Road or Garretts Green Lane.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the fourth exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Sheldon Heath Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Sheldon Heath Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off into Sheldon Heath Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off into Sheldon Heath Road.'
        }
      ]
    },
    {
      id:'billingsley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Billingsley Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-544.6,-258.1),
      starts:[{actor:'cyclist',at:p(-544.6,-258.1),delay:0}],
      endAt:p(-588.6,-312.5),
      selfCancel:false,
      // The pull-up, and Billingsley Road behind it.
      quiet:[{x:-589,z:-312,radius:34},{x:-555,z:-265,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-572.8,-293.1)},frame:{yaw:-15,pitch:28},state:'On Billingsley Road at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(-588.6,-312.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: clear of the side roads and the cars parked along Billingsley Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the side road could not see past you.'}},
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
      id:'billingsley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Billingsley Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-588.6,-312.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-544.6,-258.1),delay:0}],
      endAt:p(-641,-379.2),
      quiet:[{x:-589,z:-312,radius:50},{x:-630,z:-365,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-588.6,-312.5)},when:{actor:'cyclist',at:p(-575,-300.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-588.6,-312.5)},when:{actor:'cyclist',at:p(-607.2,-339.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Billingsley Road and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'averill-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Averill Road, right on to Hengham Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-703.2,-604.9),
      // (Set going as the direction is given, so it is there whatever held the car up on the way.)
      starts:[{actor:'hengham-car',at:p(-703.2,-604.9),delay:0}],
      endAt:p(-616.4,-634.1),
      // The junction, Hengham Road to the right (south-east), where the blue car comes from, and to the left.
      // Hengham Road on to the Sheldon Heath Road roundabout too: parked cars down one side leave room for one way at a
      // time, and the car met traffic coming the other way there and stood behind it (pattern 4).
      quietUntil:p(-346,-399),
      quiet:[{x:-652,z:-662,radius:18},{x:-625,z:-640,radius:26},{x:-685,z:-685,radius:22},{x:-589,z:-611,radius:20},{x:-561,z:-589,radius:20},{x:-533,z:-567,radius:20},{x:-505,z:-544,radius:20},{x:-477,z:-521,radius:20},{x:-449,z:-499,radius:20},{x:-420,z:-477,radius:20},{x:-393,z:-453,radius:20},{x:-369,z:-427,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-674.9,-639.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Averill Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-661.4,-658.5)},when:{actor:'hengham-car',at:p(-634.2,-646.5)},frame:{yaw:-80,pitch:26},state:'At the end of Averill Road.'},
        clear:{pause:{kind:'stop',at:p(-661.4,-658.5)},when:{actor:'hengham-car',at:p(-674.1,-678.2)},frame:{yaw:-40,pitch:26},state:'Still at the end of Averill Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Hengham Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right'],['mirror-interior','mirror-right','signal-right','position-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Hengham Road comes from the right, from the Sheldon Heath Road roundabout.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Hengham Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Hengham Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming along Hengham Road from the left before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Hengham Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: Hengham Road was clear both ways.'
        }
      ]
    },
    {
      id:'sheldon-roundabout-back',
      title:'Roundabout, ahead (third exit)',
      where:'Hengham Road at the Sheldon Heath Road roundabout, ahead (third exit) on to Garretts Green Lane',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-280.9,-358.8),
      starts:[{actor:'ring-car-2',at:p(-217.4,-345.8),delay:0}],
      endAt:p(-150,-344.2),
      // The entry, the roundabout to the right, where the red car comes round from Garretts Green Lane, and the way out;
      // and Garretts Green Lane south-west, the way the red car comes.
      quiet:[{x:-207,z:-344,radius:12},{x:-215,z:-322,radius:12},{x:-235,z:-305,radius:20},{x:-155,z:-344,radius:12},
        {x:-275,z:-285,radius:22},{x:-320,z:-262,radius:22},{x:-365,z:-245,radius:20},
        // Hengham Road on the way up, so nothing slower holds the car back while the red car is paced to it (pattern 14).
        {x:-325,z:-370,radius:12},{x:-290,z:-360,radius:12},{x:-255,z:-351,radius:12},{x:-232,z:-347,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-232.3,-347.6)},frame:{yaw:0,pitch:22},state:'Approaching the Sheldon Heath Road roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-207.5,-344.4)},when:{actor:'ring-car-2',at:p(-204.4,-332)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-207.5,-344.4)},when:{actor:'ring-car-2',at:p(-190.7,-353.1)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal on the approach says you are taking the first exit, Sheldon Heath Road. For the third exit, ahead, give none until you pass the second, Hollyfaste Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Garretts Green Lane, ahead: everyone waiting at the other entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: the third exit is straight ahead, so signal left only once you pass the second, Hollyfaste Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Garretts Green Lane, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Garretts Green Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-right','give-way','go'],
          neutral:['look-left','mirror-interior','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on round towards Sheldon Heath Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on round towards Sheldon Heath Road.'
        }
      ]
    },
    {
      id:'mickleton-mini-north',
      turn:'left',
      title:'Mini-roundabout, first exit',
      where:'Garretts Green Lane at the Mickleton Avenue mini-roundabout, first exit, ahead on Garretts Green Lane',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(-18.8,-428.1),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-n-car',at:p(-18.8,-428.1),delay:0}],
      endAt:p(54.9,-497.9),
      quiet:[{x:42,z:-481,radius:16},{x:75,z:-460,radius:22},{x:58,z:-505,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(5.9,-459.4)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(30.4,-476.4)},when:{actor:'mini-n-car',at:p(52.1,-463.4)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(30.4,-476.4)},when:{actor:'mini-n-car',at:p(48.3,-490.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach for the first exit, so the grey car coming out of Mickleton Avenue knows you are leaving there.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the grey car was coming out of Mickleton Avenue, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming out of Mickleton Avenue, on your right, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming out of Mickleton Avenue, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone.'
        }
      ]
    }
  ]
},BEFORE));
