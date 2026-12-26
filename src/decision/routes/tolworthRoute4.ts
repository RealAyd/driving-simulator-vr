import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,PRINCES_CAR,RED_CAR,THORN_CAR} from './tolworthRoute4Paths';

/**
 * Tolworth (London) route 4, Red Lion Road and Tolworth Broadway: eight challenges from the test centre at Sage Yard:
 * right out of Sage Yard on to Douglas Road, right at its end on to Thornhill Road, Fullers Avenue and left at its end on
 * to Red Lion Road, Ravenswood Avenue (pulling up and moving off), Cranborne Avenue and right at its end on to Princes
 * Avenue, through Tolworth Junction, the signal crossing on Tolworth Broadway, and ahead at the Ewell Road lights back to
 * Douglas Road. Chosen from the map and the published evidence (content/packs/tolworth-london/ROUTES.md). Scene
 * tolworth-route-4 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them, and they have every right to be there.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'thornhill-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-128,623.6)},when:{actor:'thorn-car',at:p(-148.1,624.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Douglas Road.'}},
  'red-lion-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-31.3,761.7)},when:{actor:'red-car',at:p(-42.6,777.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Fullers Avenue.'}},
  'princes-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(616.7,756.6)},when:{actor:'princes-car',at:p(608.1,736)},frame:{yaw:60,pitch:40,shift:-4},
    state:'At the end of Cranborne Avenue.'}},
  'broadway-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(824,477)},lights:'red',when:{actor:'broadway-pedestrian',at:p(800.4,435.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Tolworth Broadway. The lights are red.'}},
  'ewell-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(584,203)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Ewell Road. They are red.'}}
};

export const TOLWORTH_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tolworth-london-4',
  title:'Tolworth (London): Red Lion Road and Tolworth Broadway',
  scene:'tolworth-route-4',
  briefing:'Tolworth (London), Red Lion Road and Tolworth Broadway: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1.3,z:-2.9,headingDeg:115},
  // Sage Yard, Douglas Road south, Thornhill Road, Fullers Avenue, Red Lion Road, Ravenswood Avenue, Cranborne Avenue,
  // Princes Avenue, Tolworth Junction, Tolworth Broadway, Ewell Road and Douglas Road.
  through:pts([[-29,246],[-130,630],[-28,767],[44,703],[87,744],[289,941],[501,927],[622,749],[850,519],[801,437],[647,231],[316,87],[54,-37],[30,60]]),
  // Pulled in to the kerb on Ravenswood Avenue, between the cars parked there.
  shifts:[{from:p(362.2,1014.7),to:p(364.6,1016.5),left:-.5},{from:p(254.5,908.7),to:p(274.7,925.2),left:.35}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:8,path:pts(LEAVE_CAR)},
    {id:'thorn-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(THORN_CAR)},
    {id:'red-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(RED_CAR)},
    // Behind the car along Ravenswood Avenue, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'princes-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(PRINCES_CAR)},
    // Across Tolworth Broadway on the crossing, from the far side into the car's lane.
    {id:'broadway-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[803.5,433.6],[798.7,436.6],[795.2,438.8]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'Sage Yard, right on to Douglas Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(4,-1.7),
      // (Set going as the car moves off, so it comes up Douglas Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(4,-1.7),delay:0}],
      endAt:p(26.8,52.4),
      // The way out, Douglas Road to the right, where the orange car comes from, and to the left, where it goes.
      // (And Douglas Road, narrow between its parked cars, until the direction at its end is given: traffic met on it was pushed back all
      // the way, and stood in the junction as the car came to its line.)
      quiet:[{x:38,z:12,radius:16},{x:28,z:45,radius:20},{x:48,z:-20,radius:20},
        {x:-62,z:358,radius:20},{x:-72,z:390,radius:20},{x:-83,z:422,radius:20},{x:-90,z:453,radius:20},{x:-98,z:483,radius:20},{x:-105,z:512,radius:20},
        {x:-111,z:541,radius:20},{x:-117,z:571,radius:20},{x:-122,z:600,radius:20},{x:-130,z:630,radius:20}],
      quietUntil:p(-115.3,562.9),
      place:{
        line:{pause:{kind:'stop',at:p(33.3,11.4)},when:{actor:'leave-car',at:p(31,33.6)},frame:{yaw:-60,pitch:32},
          state:'At the end of Sage Yard, at the edge of Douglas Road.'},
        clear:{pause:{kind:'stop',at:p(33.3,11.4)},when:{actor:'leave-car',at:p(47.6,-23.2)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Douglas Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic coming up Douglas Road from the right is in the lane you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Douglas Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Douglas Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming up Douglas Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes down Douglas Road from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Douglas Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Douglas Road was clear.'
        }
      ]
    },
    {
      id:'thornhill-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Douglas Road, right at its end on to Thornhill Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-115.3,562.9),
      // (Set going as the car comes along Douglas Road, so it comes along Thornhill Road as the car gets to the line.)
      starts:[{actor:'thorn-car',at:p(-115.3,562.9),delay:0}],
      endAt:p(-191.9,618.7),
      // The junction, Thornhill Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:-130,z:630,radius:20},{x:-150,z:625,radius:22},{x:-110,z:633,radius:22},{x:-122,z:600,radius:20},{x:-117,z:571,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-122.7,592)},frame:{yaw:0,pitch:22},state:'Approaching the end of Douglas Road.'},
        line:{pause:{kind:'stop',at:p(-128,623.6)},when:{actor:'thorn-car',at:p(-148.1,624.7)},frame:{yaw:-70,pitch:26},state:'At the end of Douglas Road.'},
        clear:{pause:{kind:'stop',at:p(-128,623.6)},when:{actor:'thorn-car',at:p(-111.7,632.5)},frame:{yaw:-20,pitch:26},state:'Still at the end of Douglas Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Thornhill Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Thornhill Road, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Thornhill Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Thornhill Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes along Thornhill Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Thornhill Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Thornhill Road was clear both ways.'
        }
      ]
    },
    {
      id:'red-lion-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Fullers Avenue, left at its end on to Red Lion Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-79.8,730.2),
      // (Set going as the car comes along Fullers Avenue, so it comes up Red Lion Road as the car gets to the line.)
      starts:[{actor:'red-car',at:p(-79.8,730.2),delay:0}],
      endAt:p(5.8,735),
      // The junction, Red Lion Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-28,z:767,radius:20},{x:-50,z:785,radius:22},{x:0,z:740,radius:22},
        // (And back along Fullers Avenue: nobody turns off Red Lion Road into it, to stand in front of the car at the line as "go" is asked.)
        {x:-62,z:732,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-51.1,739.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Fullers Avenue.'},
        line:{pause:{kind:'stop',at:p(-31.3,761.7)},when:{actor:'red-car',at:p(-42.6,777.7)},frame:{yaw:-70,pitch:26},state:'At the end of Fullers Avenue.'},
        clear:{pause:{kind:'stop',at:p(-31.3,761.7)},when:{actor:'red-car',at:p(-4.9,744.3)},frame:{yaw:-30,pitch:26},state:'Still at the end of Fullers Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Red Lion Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, up Red Lion Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Red Lion Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Red Lion Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you down Red Lion Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Red Lion Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Red Lion Road was clear.'
        }
      ]
    },
    {
      id:'ravenswood-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Ravenswood Avenue, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(225.1,881.5),
      starts:[{actor:'cyclist',at:p(225.1,881.5),delay:0}],
      endAt:p(274.7,925.2),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:275,z:925,radius:34},{x:245,z:900,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(245.8,899.1)},frame:{yaw:-15,pitch:28},state:'On Ravenswood Avenue.'},
        stopped:{pause:{kind:'stop',at:p(274.7,925.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in from the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction; mirrors, then signal left.'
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
      id:'ravenswood-move-off',
      turn:'right',
      title:'Moving off',
      where:'Ravenswood Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(274.7,925.2),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(225.1,881.5),delay:0}],
      endAt:p(310.1,963.1),
      quiet:[{x:275,z:925,radius:50},{x:310,z:963,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(274.7,925.2)},when:{actor:'cyclist',at:p(261.5,917.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(274.7,925.2)},when:{actor:'cyclist',at:p(292.1,941.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Ravenswood Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'princes-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Cranborne Avenue, right at its end on to Princes Avenue',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(584.9,803.2),
      // (Set going as the car comes along Cranborne Avenue, so it comes down Princes Avenue as the car gets to the line.)
      starts:[{actor:'princes-car',at:p(584.9,803.2),delay:0}],
      endAt:p(660.3,777.9),
      // The junction, and one-way Princes Avenue to the left, where the white car comes from, and to the right, where it goes.
      // (And on to the junction past it, where traffic coming out met the car a hand's width off.)
      quiet:[{x:622,z:749,radius:20},{x:636,z:762,radius:22},{x:605,z:735,radius:22},{x:662,z:779,radius:20},{x:690,z:798,radius:20},{x:714,z:808,radius:22}],
      quietUntil:p(727.7,787.3),
      place:{
        approach:{pause:{kind:'moving',at:p(608.1,768.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of Cranborne Avenue.'},
        line:{pause:{kind:'stop',at:p(616.7,756.6)},when:{actor:'princes-car',at:p(608.1,736)},frame:{yaw:70,pitch:26},state:'At the end of Cranborne Avenue.'},
        clear:{pause:{kind:'stop',at:p(616.7,756.6)},when:{actor:'princes-car',at:p(641.7,763.6)},frame:{yaw:20,pitch:26},state:'Still at the end of Cranborne Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Princes Avenue knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left first: Princes Avenue is one-way, and all its traffic comes from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Princes Avenue from the left was close, in the one lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view left was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down one-way Princes Avenue from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: Princes Avenue is one-way, but a cyclist or someone crossing can still come from the right.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Princes Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look left and right again, then go: the white car had gone by and Princes Avenue was clear.'
        }
      ]
    },
    {
      id:'broadway-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Tolworth Broadway, the signal crossing north of Tolworth Junction',
      instruction:'Follow the road ahead, please.',
      instructAt:p(846.2,514.5),
      // (Set going as the car comes up Tolworth Broadway, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'broadway-pedestrian',at:p(851.2,529.5),delay:0}],
      lights:p(804.5,434.3),
      endAt:p(775.3,400.1),
      // The crossing, and the approach to it.
      quiet:[{x:804,z:436,radius:20},{x:820,z:470,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(824,477)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(805.6,448.3)},lights:'red',when:{actor:'broadway-pedestrian',at:p(800.4,435.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(805.6,448.3)},lights:'red',when:{actor:'broadway-pedestrian',at:p(795.2,438.8)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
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
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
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
      id:'ewell-lights',
      title:'Traffic lights, ahead',
      where:'Ewell Road at the Princes Avenue and Elgar Avenue lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(626.7,226.5),
      starts:[],
      // (A crossroads: its stop lines and crossings are one set, held together.)
      lights:p(548.9,191),lightsAll:true,
      endAt:p(498.9,171.3),
      // The junction, and Ewell Road past it.
      // (And the road up to them: a queue standing there kept the car from coming up to them on the move.)
      quiet:[{x:527,z:179,radius:30},{x:500,z:170,radius:18},{x:568,z:197,radius:20},{x:600,z:209,radius:20},{x:630,z:227,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(584,203)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Ewell Road lights.'},
        line:{pause:{kind:'stop',at:p(553.7,192.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(553.7,192.5)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Princes Avenue and Elgar Avenue at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead on Ewell Road: a left signal says you are turning into Princes Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead on Ewell Road: a right signal says you are turning into Elgar Avenue.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down, no signal: the lights were red and you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways across the junction for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way on along Ewell Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways across the junction, then go: the lights were green and the way was clear.'
        }
      ]
    },
  ]
},BEFORE));
