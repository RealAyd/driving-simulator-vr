import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROADGATE_CAR,CYCLIST,GREENGATE_CAR,MAINWAY_CAR,RING_CAR} from './chaddertonRoute1Paths';

/**
 * Chadderton, Greengate and Hollinwood Avenue: eight challenges from the test centre at 9 Broadgate, Broadway Business
 * Park: left out of the test centre on to Broadgate, pulling up and moving off on Broadgate, right off Greengate into
 * Mainway East, the third exit at the Mainway roundabout, right out of Mainway East on to Greengate, the signal crossing
 * at the Greengate Roundabout's lights, and the first exit at the Broadgate roundabout on the way back. Chosen from the
 * map and the published evidence (content/packs/chadderton/ROUTES.md). Scene chadderton-route-1 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the fence and the units on the corner hide Broadgate to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(86.2,135.6)},when:{actor:'broadgate-car',at:p(107.5,155)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Broadgate.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'mainway-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-403.4,-803.5)},when:{actor:'oncoming-car',at:p(-412.7,-766.5)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Greengate to turn right into Mainway East.'}},
  // (At the line: the island's planting hides the traffic coming round from Kingsway until there.)
  'mainway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-810.6,-611.7)},when:{actor:'mainway-car',at:p(-826.3,-637.8)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Mainway roundabout.'}},
  // (At the line: the houses on the corner hide Greengate to the right until there.)
  'mainway-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-413.8,-798.2)},when:{actor:'emerge-car',at:p(-412.4,-769.4)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Mainway East.'}},
  'greengate-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-464,631.1)},lights:'red',when:{actor:'greengate-pedestrian',at:p(-461.6,673.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Greengate, the crossing at the roundabout\'s lights just ahead, at red.'}},
  // (At the line: the island's planting hides the traffic coming round from Gateway Crescent until there.)
  'broadgate-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(412.4,412.5)},when:{actor:'ring-car',at:p(412.3,393.4)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Broadgate roundabout.'}}
};

export const CHADDERTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chadderton-1',
  title:'Chadderton: Greengate and Hollinwood Avenue',
  scene:'chadderton-route-1',
  briefing:'Chadderton, Greengate and Hollinwood Avenue: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:72.85,z:146.31,headingDeg:30.22},
  // The way out of the test centre, Broadgate north and on into Grimshaw Lane, left on to Greengate, right into Mainway
  // East, round the Mainway roundabout and back, right on to Greengate, south through the Moston Road lights and under
  // the M60 to the Greengate Roundabout, Hollinwood Avenue east to Hollinwood, Semple Way to junction 21, Broadgate to
  // its roundabout, Broadgate north, the way in, and the aisle round the car park.
  through:pts([[92,131],[-18,-320],[-4,-606],[-68,-921],[-120,-945],[-381,-874],[-775,-622],[-470,-766],[-387,-121],[-374,-25],[-253,816],
    [301,1077.7],[601,1101.7],[530,465],[338,361],[105,149],[72,147],[65,100]]),
  // Pulled in to the kerb on Broadgate north of the business park (no side roads or driveways along this stretch, and
  // room for the cyclist to pass).
  shifts:[{from:p(0.1,-400.9),to:p(1.8,-426),left:.5}],
  actors:[
    {id:'broadgate-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BROADGATE_CAR)},
    // Along Broadgate from behind the car at the kerb, past it, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(GREENGATE_CAR)},
    {id:'mainway-car',name:'green car',colour:'#16a34a',speed:8,path:pts(MAINWAY_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#2563eb',speed:10,path:pts(GREENGATE_CAR)},
    // On the crossing at the Greengate Roundabout's lights, from the pavement on the car's left across to the far one.
    {id:'greengate-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-459.8,673.4],[-461.6,673.2],[-465.6,673],[-469.6,672.8],[-471.4,672.7]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Broadgate',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line: the route comes back round the loop past it at the end.)
      instructAt:p(72.9,146.3),
      // (Set going as the car moves off, so it comes up Broadgate as the car reaches the end.)
      starts:[{actor:'broadgate-car',at:p(72.9,146.3),delay:0}],
      endAt:p(73.2,97.4),
      // The end of the way out, Broadgate to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:89,z:132,radius:14},{x:113,z:165,radius:26},{x:73,z:98,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(84.5,136.9)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(86.2,135.6)},when:{actor:'broadgate-car',at:p(107.5,155.0)},frame:{yaw:-70,pitch:26},state:'At the edge of Broadgate.'},
        clear:{pause:{kind:'stop',at:p(86.2,135.6)},when:{actor:'broadgate-car',at:p(72.3,95.6)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Broadgate.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Broadgate know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Broadgate, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Broadgate from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Broadgate from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down Broadgate, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Broadgate was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Broadgate was clear.'
        }
      ]
    },
    {
      id:'broadgate-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Broadgate, north of the business park',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-23.2,-296.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(1.0,-425.7),
      selfCancel:false,
      // The pull-up, and the stretch of Broadgate behind it.
      quiet:[{x:1,z:-426,radius:34},{x:-2,z:-384,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(0.2,-398.8)},frame:{yaw:-15,pitch:28},state:'On Broadgate, past the business park.'},
        stopped:{pause:{kind:'stop',at:p(1.0,-425.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'broadgate-move-off',
      turn:'right',
      title:'Moving off',
      where:'Broadgate, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(1.0,-425.7),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(1.0,-425.7),delay:0}],
      endAt:p(-0.4,-448.6),
      quiet:[{x:1,z:-426,radius:40},{x:-2,z:-384,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(1.0,-425.7)},when:{actor:'cyclist',at:p(3.6,-408.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(1.0,-425.7)},when:{actor:'cyclist',at:p(2.3,-443.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Broadgate, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'mainway-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Greengate, right into Mainway East',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-366.1,-901.4),
      // (Set going as the car comes down Greengate, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-366.1,-901.4),delay:0}],
      endAt:p(-441.1,-786.6),
      // The junction, Greengate ahead, where the silver car comes from, behind the car, where it goes, and Mainway East.
      quiet:[{x:-407,z:-796,radius:18},{x:-412,z:-760,radius:24},{x:-398,z:-830,radius:20},{x:-440,z:-787,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-393.5,-837.2)},frame:{yaw:0,pitch:20},state:'On Greengate at 40 mph.'},
        centre:{pause:{kind:'stop',at:p(-403.4,-803.5)},when:{actor:'oncoming-car',at:p(-412.7,-766.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Mainway East.'},
        clear:{pause:{kind:'stop',at:p(-403.4,-803.5)},when:{actor:'oncoming-car',at:p(-399.6,-828.4)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming up Greengate towards you at 40 mph was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming up Greengate towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Mainway East',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming up Greengate: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Mainway East, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'mainway-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Mainway East at the Mainway roundabout, third exit, back along Mainway East',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-752.9,-627.9),
      // (Set going as the car comes along Mainway East, so it comes round whatever held the car up on the way.)
      starts:[{actor:'mainway-car',at:p(-752.9,-627.9),delay:0}],
      endAt:p(-786.1,-619.1),
      // The entry, the roundabout's north and east sides, where the green car comes round from Kingsway, Kingsway's way in,
      // and Andover Avenue, where it goes.
      quiet:[{x:-814,z:-611,radius:12},{x:-822,z:-630,radius:14},{x:-846,z:-660,radius:18},{x:-850,z:-600,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-781.3,-618.4)},frame:{yaw:0,pitch:22},state:'On Mainway East, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-810.6,-611.7)},when:{actor:'mainway-car',at:p(-826.3,-637.8)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-810.6,-611.7)},when:{actor:'mainway-car',at:p(-842.6,-603.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, back along Mainway East, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Andover Avenue: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Kingsway, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Kingsway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off into Andover Avenue and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off into Andover Avenue. Keep the right signal on until you pass Kingsway, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'mainway-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Mainway East, right on to Greengate',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-478.6,-770),
      // (Set going as the car comes back along Mainway East, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-478.6,-770),delay:0}],
      endAt:p(-411.5,-748.7),
      // The junction, Greengate to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-410,z:-796,radius:16},{x:-412,z:-765,radius:24},{x:-400,z:-825,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-446,-787.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Mainway East.'},
        line:{pause:{kind:'stop',at:p(-413.8,-798.2)},when:{actor:'emerge-car',at:p(-412.4,-769.4)},frame:{yaw:-75,pitch:28},state:'At the end of Mainway East.'},
        clear:{pause:{kind:'stop',at:p(-413.8,-798.2)},when:{actor:'emerge-car',at:p(-401.3,-822.6)},frame:{yaw:-10,pitch:28},state:'Still at the end of Mainway East.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Greengate know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Greengate, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Greengate from the right at 40 mph was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Greengate from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Greengate was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Greengate was clear both ways.'
        }
      ]
    },
    {
      id:'greengate-crossing',
      title:'Pedestrian crossing at the traffic lights: Greengate Roundabout',
      where:'Greengate at the Greengate Roundabout, the signal crossing at its lights, second exit on to Hollinwood Avenue',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-461.7,591.2),
      // (Set going as the car comes down Greengate, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'greengate-pedestrian',at:p(-461.7,591.2),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the roundabout's set.)
      lights:p(-466,668.7),lightsAll:true,
      endAt:p(-460.1,690.5),
      // The crossing, the approach to it, and the roundabout past it.
      quiet:[{x:-465,z:673,radius:16},{x:-464,z:640,radius:18},{x:-455,z:700,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-464,631.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the roundabout\'s lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-465,663.2)},lights:'red',when:{actor:'greengate-pedestrian',at:p(-465.6,673)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-465,663.2)},lights:'red',when:{actor:'greengate-pedestrian',at:p(-471.4,672.7)},frame:{yaw:0,pitch:30},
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
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at the roundabout\'s entry were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights at the roundabout were red, with someone crossing.'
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across. Second exit: no signal on the way in, then left once you pass Greengate East.'
        }
      ]
    },
    {
      id:'broadgate-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Broadgate at its roundabout by the M60, first exit, on to Broadgate north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(486.1,441.6),
      // (Set going as the car comes along Broadgate from junction 21, so it comes round whatever held the car up.)
      starts:[{actor:'ring-car',at:p(486.1,441.6),delay:0}],
      endAt:p(328.0,354.2),
      // The entry, the roundabout's east side, where the black car comes round from Gateway Crescent, Gateway Crescent's
      // way in, the roundabout's south and west sides and Broadgate north, where the black car and the car go.
      quiet:[{x:409,z:412,radius:14},{x:413,z:390,radius:16},{x:420,z:360,radius:18},{x:375,z:413,radius:16},{x:345,z:385,radius:16},{x:325,z:350,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(431.6,416.8)},frame:{yaw:0,pitch:22},state:'On Broadgate, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(412.4,412.5)},when:{actor:'ring-car',at:p(412.3,393.4)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(412.4,412.5)},when:{actor:'ring-car',at:p(362.0,408.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Broadgate. The M60 slip road joins before it, but it is a way in only, so it does not count as an exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Broadgate.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Gateway Crescent, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Gateway Crescent, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone round ahead of you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone round ahead of you, off up Broadgate.'
        }
      ]
    }
  ]
},BEFORE));
