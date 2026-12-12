import type {Vec2} from '../../contracts';
import type {Fault,Stage} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROOK_CAR,CYCLIST,EDWARDS_CAR,GREEN_LANE_CAR,ONCOMING_CAR,POPPY_CAR,RING_CAR} from './norwichPeachmanWayRoute2Paths';

/**
 * Norwich (Peachman Way), Peachman Way and Edwards Road: eight challenges from the test centre at 16a Peachman Way,
 * Broadland Business Park: the third exit at the Peachman Way roundabout out of the test centre, pulling up and moving
 * off on Peachman Way, the second exit at the Poppy Way roundabout, right at the Edwards Road crossroads into Palgrave
 * Road, right out of Drewry Drive on to Edwards Road, the second exit at the Broadland Way roundabout from Smee Lane, and
 * the second exit at the Peachman Way roundabout back into the test centre. Chosen from the map and the published
 * evidence (content/packs/norwich-peachman-way/ROUTES.md). Scene norwich-peachman-way-route-2 (OpenStreetMap). A
 * practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const SPEED_UP:Fault={level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the units and planting on the corner hide Peachman Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-295.3,-226.4)},when:{actor:'ring-car',at:p(-282.3,-199.2)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Peachman Way roundabout, out of the test centre.'}},
  // (At the line: the island's planting hides the traffic coming round from Broadland Way until there.)
  'poppy-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(33.1,253.3)},when:{actor:'poppy-car',at:p(54.1,278.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Poppy Way roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'palgrave-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(268.5,95)},when:{actor:'oncoming-car',at:p(261.6,62.5)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Edwards Road to turn right into Palgrave Road.'}},
  // (At the line: the houses and the parked cars on the corner hide Edwards Road to the right until there.)
  'drewry-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(267.7,-17.1)},when:{actor:'edwards-car',at:p(262.1,-44.1)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Drewry Drive.'}},
  // (At the line: the island's planting hides the traffic coming round from Green Lane until there.)
  'broadland-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(0.2,-248.2)},when:{actor:'green-lane-car',at:p(-27.7,-260)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Broadland Way roundabout, from Smee Lane.'}},
  // (At the line: the planting on the corner hides Brook Road to the right until there.)
  'return-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-240.9,-226.3)},when:{actor:'brook-car',at:p(-259.6,-236.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Peachman Way roundabout, from Cranley Road.'}}
};

/** A roundabout taken ahead (the second exit): its three stages, for the road user and the exit before the car's. */
function aheadStages(who:string,from:string,gone:string,before:string):Stage[]{
  return [
    {
      id:'approach',safe:'approach',
      buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
      neutral:['mirror-left','mirror-right'],
      rules:[
        {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
          message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
        {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
          message:`For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, ${before}.`}},
        {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
          message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
        {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPEED_UP}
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
          message:`Look right first: at a roundabout you give way to traffic coming round from the right, here from ${from}.`}},
        {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:`Pulled out in front of the ${who}`,
          message:`The ${who} coming round the roundabout from ${from}, on your right, was close, crossing your way in. The examiner had to stop the car.`}},
        {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:`Crept out into the ${who}'s way`,
          message:`The view right was already clear: creeping forward only puts the front of the car into the ${who}'s way.`}}
      ],
      accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:`Give way: the ${who} coming round from ${from}, on your right, was close.`
    },
    {
      id:'clear',safe:'go',go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
      neutral:['look-left','mirror-left','mirror-interior'],
      rules:[
        {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
          message:`Your last look right was before the ${who} went by. Look right again just before you go.`}},
        {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
          message:`The ${who} had gone off ${gone} and nothing more was coming round: this was the time to go.`}}
      ],
      accepted:[['look-right','go'],['look-left','look-right','go']],
      next:{go:'done'},
      explain:`Look right again, then go: the ${who} had gone off ${gone}. Signal left once you pass ${before}.`
    }
  ];
}

export const NORWICH_PEACHMAN_WAY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'norwich-peachman-way-2',
  title:'Norwich (Peachman Way): Peachman Way and Edwards Road',
  scene:'norwich-peachman-way-route-2',
  briefing:'Norwich (Peachman Way), Peachman Way and Edwards Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-421.5,z:-214,headingDeg:339},
  // The car park's front aisle, the test centre's road east to the Peachman Way roundabout, Peachman Way south and round
  // to the Poppy Way roundabout, Poppy Way east, the Poppy Way and Maple Way roundabout, Edwards Road north to the
  // Palgrave Road crossroads, Palgrave Road east and north, Balderstone Way, Drewry Drive back to Edwards Road, Edwards
  // Road north to Smee Lane, Smee Lane west to the Broadland Way roundabout, Cranley Road, the Peachman Way roundabout,
  // the test centre's road, and the car park's west aisle.
  through:pts([[-350,-240],[-322,14],[-255,283],[175,217],[273,105],[420,71],[505,-30],[434,-20],[326,-1],[245,-233],[100,-287],
    [-155,-237],[-300,-220],[-450.8,-228.8]]),
  // Pulled in to the kerb on Peachman Way, south of the roundabout (no side roads or entrances along this stretch, and
  // room for the cyclist to pass).
  shifts:[{from:p(-294.6,-120),to:p(-298.8,-93.4),left:.5}],
  actors:[
    {id:'ring-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(RING_CAR)},
    // Down Peachman Way from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'poppy-car',name:'red car',colour:'#dc2626',speed:8,path:pts(POPPY_CAR)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ONCOMING_CAR)},
    {id:'edwards-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(EDWARDS_CAR)},
    {id:'green-lane-car',name:'green car',colour:'#16a34a',speed:8,path:pts(GREEN_LANE_CAR)},
    {id:'brook-car',name:'black car',colour:'#1f2328',speed:8,path:pts(BROOK_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: roundabout, right turn',
      where:'The test centre\'s road at the Peachman Way roundabout, third exit, on to Peachman Way',
      instruction:'At the roundabout, take the third exit, please.',
      // (The start of the car's planned line: the route comes back along the test centre's road past it at the end.)
      instructAt:p(-422.9,-213.4),
      // (Set going as the car moves off, so it comes round as the car reaches the line.)
      starts:[{actor:'ring-car',at:p(-422.9,-213.4),delay:0}],
      endAt:p(-285.6,-164.1),
      // The entry, the roundabout, Peachman Way, where the silver car comes from and the car goes, and Cranley Road, where
      // the silver car goes.
      quiet:[{x:-296,z:-226,radius:12},{x:-269,z:-219,radius:26},{x:-285,z:-175,radius:22},{x:-240,z:-236,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-323.7,-231.8)},frame:{yaw:0,pitch:22},state:'On the test centre\'s road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-295.3,-226.4)},when:{actor:'ring-car',at:p(-282.3,-199.2)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-295.3,-226.4)},when:{actor:'ring-car',at:p(-253.6,-234)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Peachman Way, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Brook Road: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPEED_UP}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right, here from Peachman Way.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the roundabout from Peachman Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Peachman Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone off along Cranley Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone off along Cranley Road. Keep the right signal on until you pass Cranley Road, the exit before yours.'
        }
      ]
    },
    {
      id:'peachman-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Peachman Way, south of the Peachman Way roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-288,-149.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-298.8,-93.4),
      selfCancel:false,
      // The pull-up, and the stretch of Peachman Way behind it.
      quiet:[{x:-299,z:-93,radius:34},{x:-292,z:-135,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-294.6,-120)},frame:{yaw:-15,pitch:28},state:'On Peachman Way, south of the roundabout.'},
        stopped:{pause:{kind:'stop',at:p(-298.8,-93.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and the business park\'s entrances.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
      id:'peachman-move-off',
      turn:'right',
      title:'Moving off',
      where:'Peachman Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-298.8,-93.4),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-298.8,-93.4),delay:0}],
      endAt:p(-303,-70),
      quiet:[{x:-299,z:-93,radius:40},{x:-292,z:-135,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-298.8,-93.4)},when:{actor:'cyclist',at:p(-300.5,-102.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-298.8,-93.4)},when:{actor:'cyclist',at:p(-303.9,-81)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Peachman Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'poppy-roundabout',
      title:'Roundabout, ahead',
      where:'Peachman Way at the Poppy Way roundabout, second exit, on to Poppy Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-42.6,272.5),
      // (Set going as the car comes along Peachman Way, so it comes round whatever held the car up on the way.)
      starts:[{actor:'poppy-car',at:p(-42.6,272.5),delay:0}],
      endAt:p(65.7,233.7),
      // The entry, the roundabout, Broadland Way south, where the red car comes from, Broadland Way north, where it goes,
      // and Poppy Way, where the car goes.
      quiet:[{x:33,z:253,radius:12},{x:61,z:256,radius:28},{x:70,z:312,radius:20},{x:47,z:215,radius:18},{x:88,z:240,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(6.8,265.1)},frame:{yaw:0,pitch:22},state:'On Peachman Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(33.1,253.3)},when:{actor:'poppy-car',at:p(54.1,278.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(33.1,253.3)},when:{actor:'poppy-car',at:p(48.1,218.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:aheadStages('red car','Broadland Way','up Broadland Way','Broadland Way')
    },
    {
      id:'palgrave-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Edwards Road at the crossroads, right into Palgrave Road',
      instruction:'At the crossroads, turn right, please.',
      instructAt:p(281.4,139.1),
      // (Set going as the car leaves the Poppy Way and Maple Way roundabout, so it is there whatever held the car up.)
      starts:[{actor:'oncoming-car',at:p(281.4,139.1),delay:0}],
      endAt:p(291.3,77.8),
      // (Kept to until the car is back on Edwards Road: Palgrave Road is narrow, with no room to meet traffic.)
      quietUntil:p(295.7,-15.6),
      // The crossroads, Edwards Road ahead, where the white car comes from, behind the car, where it goes, Palgrave Road and
      // Tillet Way; and the narrow loop of Palgrave Road, Balderstone Way and Drewry Drive.
      quiet:[{x:268,z:86,radius:16},{x:260,z:50,radius:26},{x:278,z:125,radius:18},{x:245,z:92,radius:14},
        {x:330,z:72,radius:40},{x:400,z:72,radius:40},{x:470,z:64,radius:40},{x:515,z:10,radius:40},{x:480,z:-62,radius:40},{x:436,z:-30,radius:40},{x:380,z:10,radius:40},{x:320,z:-5,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(275.6,120)},frame:{yaw:0,pitch:20},state:'On Edwards Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(268.5,95)},when:{actor:'oncoming-car',at:p(261.6,62.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Palgrave Road.'},
        clear:{pause:{kind:'stop',at:p(268.5,95)},when:{actor:'oncoming-car',at:p(278.6,120.4)},frame:{yaw:-40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
              message:'The white car coming down Edwards Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming down Edwards Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Palgrave Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming down Edwards Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Palgrave Road, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'drewry-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Drewry Drive, right on to Edwards Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(382.7,11.6),
      // (Set going as the car comes along Drewry Drive, so it is there whatever held the car up on the way.)
      starts:[{actor:'edwards-car',at:p(382.7,11.6),delay:0}],
      endAt:p(266.4,-59.6),
      // (Kept to until the car is out on Smee Lane: with traffic, cars coming down the narrow north end of Edwards Road,
      // past the cars parked along it, met the car there, and the car stood for good at the end of it, waiting to turn
      // left on to Smee Lane.)
      quietUntil:p(162.7,-299.5),
      // The junction, Edwards Road to the right, where the blue car comes from, and to the left, where it goes; then Edwards
      // Road north to Smee Lane, and Smee Lane either side of its end.
      quiet:[{x:260,z:-17,radius:16},{x:262,z:-50,radius:26},{x:258,z:15,radius:22},
        {x:263,z:-97,radius:30},{x:259,z:-136,radius:30},{x:255,z:-175,radius:30},{x:249,z:-215,radius:30},{x:227,z:-245,radius:30},
        {x:191,z:-262,radius:30},{x:183,z:-300,radius:26},{x:215,z:-308,radius:30},{x:150,z:-297,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(295.7,-15.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Drewry Drive.'},
        line:{pause:{kind:'stop',at:p(267.7,-17.1)},when:{actor:'edwards-car',at:p(262.1,-44.1)},frame:{yaw:-75,pitch:28},state:'At the end of Drewry Drive.'},
        clear:{pause:{kind:'stop',at:p(267.7,-17.1)},when:{actor:'edwards-car',at:p(258.5,8.9)},frame:{yaw:-10,pitch:28},state:'Still at the end of Drewry Drive.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Edwards Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Edwards Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Edwards Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Edwards Road from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Edwards Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Edwards Road was clear both ways.'
        }
      ]
    },
    {
      id:'broadland-roundabout',
      title:'Roundabout, ahead',
      where:'Smee Lane at the Broadland Way roundabout, second exit, on to Cranley Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(152.9,-297.9),
      // (Set going as the car comes along Smee Lane, so it comes round whatever held the car up on the way.)
      starts:[{actor:'green-lane-car',at:p(152.9,-297.9),delay:0}],
      endAt:p(-52.3,-233.2),
      // The entry, the roundabout, Green Lane, where the green car comes from, Broadland Way, where it goes, and Cranley
      // Road, where the car goes.
      quiet:[{x:0,z:-248,radius:12},{x:-22,z:-231,radius:26},{x:-45,z:-320,radius:22},{x:-8,z:-185,radius:18},{x:-55,z:-234,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(25.6,-272.5)},frame:{yaw:0,pitch:22},state:'On Smee Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(0.2,-248.2)},when:{actor:'green-lane-car',at:p(-27.7,-260)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(0.2,-248.2)},when:{actor:'green-lane-car',at:p(-11.7,-193.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:aheadStages('green car','Green Lane','down Broadland Way','Broadland Way')
    },
    {
      id:'return-roundabout',
      title:'Roundabout, ahead: back into the test centre',
      where:'Cranley Road at the Peachman Way roundabout, second exit, back into the test centre',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-116.2,-242.3),
      // (Set going as the car comes along Cranley Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'brook-car',at:p(-116.2,-242.3),delay:0}],
      endAt:p(-304.6,-221.9),
      // The entry, the roundabout, Brook Road, where the black car comes from, Peachman Way, where it goes, and the test
      // centre's road, where the car goes.
      quiet:[{x:-244,z:-222,radius:12},{x:-269,z:-219,radius:26},{x:-276,z:-290,radius:20},{x:-284,z:-175,radius:18},{x:-305,z:-222,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-201.2,-241.1)},frame:{yaw:0,pitch:22},state:'On Cranley Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-240.9,-226.3)},when:{actor:'brook-car',at:p(-259.6,-236.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-240.9,-226.3)},when:{actor:'brook-car',at:p(-280.5,-177.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:aheadStages('black car','Brook Road','down Peachman Way','Peachman Way')
    }
  ]
},BEFORE));
