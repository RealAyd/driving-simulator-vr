import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CASTLE_CANYKE_CAR,LEAVE_VAN,LOSTWITHIEL_CAR,MOVE_OFF_CAR,ONCOMING_CAR,RESPRYN_CAR,RING_CAR} from './bodminRoute4Paths';

/**
 * Bodmin route 4, Carminow Cross and Respryn Road: eight challenges from the test centre at Walker Lines: right out of
 * the test centre on to Beatrice Road, Normandy Way, Omaha Road, right at its end on to Castle Canyke Road, pulling up and
 * moving off on Castle Canyke Road, round Carminow Cross and back (the third exit), Carminow Road west, right at its end
 * on to Respryn Road, right at its end on to Lostwithiel Road, through the College Lane mini-roundabout, and right into
 * Normandy Way. Chosen from the map and the published evidence (content/packs/bodmin/ROUTES.md). Scene bodmin-route-4
 * (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first close in, where
 * the junction and what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Castle Canyke Road until there.)
  'omaha-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-227.6,118.7)},when:{actor:'castle-canyke-car',at:p(-210.0,131.1)},frame:{yaw:-60,pitch:40,shift:-4},state:'At the end of Omaha Road.'}},
  // (At the line: the island and its banks hide the traffic coming round until there.)
  'carminow-cross':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(778.2,486.1)},when:{actor:'ring-car',at:p(788.5,498.7)},frame:{yaw:-55,pitch:40,shift:-4},state:'At the give way line of Carminow Cross.'}},
  // (At the line: the hedges on the corner hide Respryn Road until there.)
  'respryn-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(88.9,837.1)},when:{actor:'respryn-car',at:p(65.5,831.0)},frame:{yaw:-60,pitch:40,shift:-4},state:'At the end of Carminow Road.'}},
  // (At the line: the houses on the corner hide Lostwithiel Road until there.)
  'lostwithiel-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-291.6,478.3)},when:{actor:'lostwithiel-car',at:p(-322.2,437.0)},frame:{yaw:-60,pitch:40,shift:-4},state:'At the end of Respryn Road.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'normandy-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-442.7,224.5)},when:{actor:'oncoming-car',at:p(-459.7,189.2)},frame:{yaw:0,pitch:40,shift:-4},state:'Waiting on Lostwithiel Road to turn right into Normandy Way.'}}
};

export const BODMIN_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bodmin-4',
  title:'Bodmin: Carminow Cross and Respryn Road',
  scene:'bodmin-route-4',
  briefing:'Bodmin, Carminow Cross and Respryn Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:25.91,z:464.18,headingDeg:138.56},
  // The test centre's way out, Beatrice Road, Normandy Way, Omaha Road, Castle Canyke Road south-east, Carminow Road,
  // round Carminow Cross and back, Carminow Road west, Respryn Road, Lostwithiel Road north through the College Lane
  // mini-roundabout, and Normandy Way.
  through:pts([[-129.8,367.1],[-272,203],[-245,158],[-144,173],[132,368],[604,537],[775,491],[737,545],[361,754],[101,832],[-62,699],[-380,350],[-300,240]]),
  // Pulled in to the kerb on Castle Canyke Road, between Roman Drive and Beatrice Road.
  shifts:[{from:p(49.9,317.2),to:p(75.4,333.0),left:0.5}],
  actors:[
    {id:'leave-van',name:'white van',colour:'#e5e7eb',speed:9,path:pts(LEAVE_VAN)},
    {id:'castle-canyke-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(CASTLE_CANYKE_CAR)},
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)},
    {id:'ring-car',name:'blue car',colour:'#2563eb',speed:10,path:pts(RING_CAR)},
    {id:'respryn-car',name:'green car',colour:'#166534',speed:11,path:pts(RESPRYN_CAR)},
    {id:'lostwithiel-car',name:'black car',colour:'#1f2328',speed:9,path:pts(LOSTWITHIEL_CAR)},
    {id:'oncoming-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Beatrice Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(25.91,464.18),
      // (Set going as the car moves off, so it comes down Beatrice Road as the car reaches the line.)
      starts:[{actor:'leave-van',at:p(25.91,464.18),delay:0}],
      endAt:p(19.8,495.9),
      // The way out, Beatrice Road to the left, where the white van comes from, and to the right, where it goes.
      quiet:[{x:36,z:476,radius:14},{x:60,z:465,radius:22},{x:15,z:498,radius:20}],
      place:{
        line:{pause:{kind:'stop',at:p(31.1,470.3)},when:{actor:'leave-van',at:p(56.5,470.0)},panel:'right',frame:{yaw:60,pitch:32},state:'At the end of the way out, at the edge of Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(31.1,470.3)},when:{actor:'leave-van',at:p(22.5,494.1)},frame:{yaw:-20,pitch:32},state:'Still at the edge of Beatrice Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-right','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Beatrice Road, and its traffic comes down from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Beatrice Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming down Beatrice Road from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white van coming from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right just before you go: you cross the near lane, and its traffic comes up Beatrice Road from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white van went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Beatrice Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white van had gone by and Beatrice Road was clear.'
        }
      ]
    },
    {
      id:'omaha-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Omaha Road, right on to Castle Canyke Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-264.7,189.4),
      // (Set going as the car comes up Omaha Road, so it comes along Castle Canyke Road as the car gets to the line.)
      starts:[{actor:'castle-canyke-car',at:p(-264.7,189.4),delay:0}],
      endAt:p(-200.9,135.5),
      // The junction, Castle Canyke Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:-220,z:111,radius:18},{x:-190,z:150,radius:24},{x:-240,z:85,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-236.5,136.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Omaha Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-227.6,118.7)},when:{actor:'castle-canyke-car',at:p(-210.0,131.1)},frame:{yaw:-60,pitch:26},state:'At the end of Omaha Road.'},
        clear:{pause:{kind:'stop',at:p(-227.6,118.7)},when:{actor:'castle-canyke-car',at:p(-228.0,91.2)},frame:{yaw:-20,pitch:26},state:'Still at the end of Omaha Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Castle Canyke Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the red car coming along Castle Canyke Road from the right is in the lane you cross.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Castle Canyke Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Castle Canyke Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','mirror-interior'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes along Castle Canyke Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Castle Canyke Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Castle Canyke Road was clear.'
        }
      ]
    },
    {
      id:'castle-canyke-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Castle Canyke Road, between Roman Drive and Beatrice Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(26.1,299.0),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(75.4,333.0),
      selfCancel:false,
      // The pull-up, and the mouths of Roman Drive behind and Beatrice Road ahead.
      quiet:[{x:74,z:332,radius:30},{x:-1,z:280,radius:14},{x:167,z:388,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(49.9,317.2)},frame:{yaw:-15,pitch:28},state:'On Castle Canyke Road, past Roman Drive.'},
        stopped:{pause:{kind:'stop',at:p(75.4,333.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Roman Drive behind and Beatrice Road ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Beatrice Road could not see past you.'}},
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
      id:'castle-canyke-move-off',
      turn:'right',
      title:'Moving off',
      where:'Castle Canyke Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(75.4,333.0),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'move-off-car',at:p(75.4,333.0),delay:0}],
      endAt:p(97.0,345.5),
      quiet:[{x:74,z:332,radius:36},{x:-1,z:280,radius:16}],
      place:{
        check:{pause:{kind:'stop',at:p(75.4,333.0)},when:{actor:'move-off-car',at:p(52.5,321.2)},frame:{yaw:-160,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(75.4,333.0)},when:{actor:'move-off-car',at:p(88.1,343.1)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the silver car',
              message:'The silver car coming along Castle Canyke Road from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the silver car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The silver car had gone by, on along Castle Canyke Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'carminow-cross',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Carminow Road at Carminow Cross, third exit, back along Carminow Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(741.6,535.8),
      // (Set going as the car comes along Carminow Road, so it comes round off the A30 as the car gets to the line.)
      starts:[{actor:'ring-car',at:p(741.6,535.8),delay:0}],
      endAt:p(767.4,532.7),
      quietUntil:p(147.5,826.4),
      // The entry, the roundabout, the A30's way in, where the blue car comes from, the A38 north, where it goes, and the side road off Carminow Road on the way back (background traffic queued there).
      quiet:[{x:782,z:482,radius:16},{x:818,z:482,radius:30},{x:845,z:535,radius:22},{x:800,z:430,radius:16},{x:476,z:697,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(775.0,492.4)},frame:{yaw:0,pitch:22},state:'Approaching Carminow Cross on Carminow Road.'},
        line:{pause:{kind:'stop',at:p(778.2,486.1)},when:{actor:'ring-car',at:p(788.5,498.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(778.2,486.1)},when:{actor:'ring-car',at:p(795.1,442.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'The third exit, back along Carminow Road, is past twelve o\'clock: signal right on the approach, and left once you pass the A30.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round off the A30, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round off the A30, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off up the A38 and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off up the A38.'
        }
      ]
    },
    {
      id:'respryn-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Carminow Road, right on to Respryn Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(147.5,826.4),
      // (Set going as the car nears the end of Carminow Road, so it comes along Respryn Road as the car waits at the line.)
      starts:[{actor:'respryn-car',at:p(108.0,831.2),delay:0}],
      endAt:p(44.8,820.7),
      // The junction, Respryn Road to the right, where the green car comes from, and to the left, where it goes.
      quiet:[{x:77,z:840,radius:18},{x:50,z:810,radius:22},{x:100,z:855,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(108.0,831.2)},frame:{yaw:0,pitch:22},state:'Approaching the end of Carminow Road.'},
        line:{pause:{kind:'stop',at:p(88.9,837.1)},when:{actor:'respryn-car',at:p(65.5,831.0)},frame:{yaw:-60,pitch:26},state:'At the end of Carminow Road.'},
        clear:{pause:{kind:'stop',at:p(88.9,837.1)},when:{actor:'respryn-car',at:p(98.4,854.4)},frame:{yaw:-20,pitch:26},state:'Still at the end of Carminow Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Respryn Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the green car coming down Respryn Road from the right is in the lane you cross.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Respryn Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Respryn Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','mirror-interior'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes up Respryn Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Respryn Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Respryn Road was clear.'
        }
      ]
    },
    {
      id:'lostwithiel-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Respryn Road, right on to Lostwithiel Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-255.6,510.7),
      // (Set going as the car comes along Respryn Road, so it comes down Lostwithiel Road as the car gets to the line.)
      starts:[{actor:'lostwithiel-car',at:p(-255.6,510.7),delay:0}],
      endAt:p(-331.8,426.1),
      // The junction, Lostwithiel Road to the right, where the black car comes from, and to the left, where it goes.
      quiet:[{x:-314,z:455,radius:18},{x:-335,z:420,radius:24},{x:-290,z:500,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-276.2,492.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Respryn Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-291.6,478.3)},when:{actor:'lostwithiel-car',at:p(-322.2,437.0)},frame:{yaw:-60,pitch:26},state:'At the end of Respryn Road.'},
        clear:{pause:{kind:'stop',at:p(-291.6,478.3)},when:{actor:'lostwithiel-car',at:p(-300.2,475.7)},frame:{yaw:-20,pitch:26},state:'Still at the end of Respryn Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Lostwithiel Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the black car coming down Lostwithiel Road from the right is in the lane you cross.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming down Lostwithiel Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming down Lostwithiel Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','mirror-interior'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes up Lostwithiel Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Lostwithiel Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by and Lostwithiel Road was clear.'
        }
      ]
    },
    {
      id:'normandy-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Lostwithiel Road, right into Normandy Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-421.9,264.3),
      // (Set going before the direction is given, so it comes down Lostwithiel Road as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(-331.8,426.1),delay:0}],
      endAt:p(-411.9,217.4),
      // The junction, Lostwithiel Road to the north, where the orange car comes from, and Normandy Way.
      quiet:[{x:-452,z:206,radius:18},{x:-475,z:165,radius:24},{x:-420,z:214,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-434.9,237.3)},frame:{yaw:0,pitch:20},state:'On Lostwithiel Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-442.7,224.5)},when:{actor:'oncoming-car',at:p(-459.7,189.2)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Normandy Way.'},
        clear:{pause:{kind:'stop',at:p(-442.7,224.5)},when:{actor:'oncoming-car',at:p(-434.3,232.1)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The orange car coming down Lostwithiel Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming down Lostwithiel Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'No check into Normandy Way',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Normandy Way is clear to turn into, then go: the orange car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
