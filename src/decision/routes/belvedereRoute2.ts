import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROOK_CAR,CYCLIST,EMERGE_CAR,ERITH_CAR,LEAVE_CYCLIST,MINI_CAR} from './belvedereRoute2Paths';

/**
 * Belvedere, Bedonwell Road and Brook Street: eight challenges from the test centre on the one-way service road off
 * Woolwich Road, Belvedere: along the service road and left on to Woolwich Road, left out of Westergate Road on to
 * Bedonwell Road, pulling up and moving off on Bedonwell Road past Osborne Road, left out of Parsonage Manorway on to
 * Brook Street, left out of Brook Street on to Erith Road, left at the Picardy Road mini-roundabout into Nuxley Road,
 * and left from Albert Road into the test centre's road. Chosen from the map and the published evidence
 * (content/packs/belvedere-london/ROUTES.md). Scene belvedere-london-route-2 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
  // (At the line: Woolwich Road comes in from behind on the right, in view only over the shoulder at the end.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-82.5,-153.4)},when:{actor:'leave-cyclist',at:p(-56.2,-162.6)},frame:{yaw:-110,pitch:40,shift:-4},
    state:'At the end of the test centre\'s one-way service road, at the edge of Woolwich Road.'}},
  // (At the line: the houses on the corner hide the road to the right until there.)
  'westergate-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-596.4,264.9)},when:{actor:'emerge-car',at:p(-621,262.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Westergate Road.'}},
  'brook-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(797.3,409.7)},when:{actor:'brook-car',at:p(827.8,428.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Parsonage Manorway.'}},
  'erith-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(639.8,-203.4)},when:{actor:'erith-car',at:p(663.7,-219.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Brook Street.'}},
  // (At the line: the corner hides Picardy Road until there.)
  'picardy-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(356.6,-193.6)},when:{actor:'mini-car',at:p(359,-220.9)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'centre-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(27.6,-128.8)},when:{actor:'home-pedestrian',at:p(17.3,-142.9)},panel:'right',frame:{yaw:30,pitch:40,shift:4},
    state:'At the corner of the test centre\'s road.'}}
};

export const BELVEDERE_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'belvedere-london-2',
  title:'Belvedere: Bedonwell Road and Brook Street',
  scene:'belvedere-london-route-2',
  briefing:'Belvedere, Bedonwell Road and Brook Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-10.02,z:-145.91,headingDeg:275.2},
  // The service road and Woolwich Road west, Westergate Road, Bedonwell Road, Orchard Avenue, Bedonwell Road, Parsonage
  // Manorway, Brook Street, Erith Road, the Picardy Road mini-roundabout, Nuxley Road, Albert Road and the service road.
  through:pts([[-250,-151],[-650,85],[-640,175],[-550,305],[-250,395],[110,475],[450,500],[735,300],[690,0],[500,-185],[246,-38],
    [105,115],[48,-74],[-35,-148]]),
  // Pulled in to the kerb on Bedonwell Road past Osborne Road (no cars parked along it: room for the cyclist to pass).
  shifts:[{from:p(-187,395.6),to:p(-172.1,394.4),left:.5},{from:p(119.3,108.6),to:p(109.5,115.3),left:.4}],
  actors:[
    {id:'leave-cyclist',name:'cyclist',colour:'#0e7490',speed:6,kind:'cyclist',path:pts(LEAVE_CYCLIST)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(EMERGE_CAR)},
    // Along Bedonwell Road from behind the car at the kerb, past it.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'brook-car',name:'grey car',colour:'#555b63',speed:9,path:pts(BROOK_CAR)},
    {id:'erith-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ERITH_CAR)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    // Along the footway of Albert Road, across the mouth of the test centre's road in front of the car.
    {id:'home-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[18.8,-132],[17.6,-139],[16.8,-150]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s one-way service road, left on to Woolwich Road',
      instruction:'When you\'re ready, drive along to the end of the road and turn left, please.',
      // (The start of the car's planned line: the route comes back along the service road past it at the end.)
      instructAt:p(-10.018,-145.928),
      // (Set going as the car sets off, so they come along Woolwich Road as the car reaches the end of the service road.)
      starts:[{actor:'leave-cyclist',at:p(-20.0,-146.7),delay:0}],
      endAt:p(-134.5,-153.5),
      // The end of the service road, Woolwich Road behind on the right, where the cyclist comes from, and ahead, where
      // it goes.
      quiet:[{x:430,z:270,radius:16},{x:470,z:258,radius:22},{x:520,z:250,radius:24},{x:385,z:272,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-64.8,-150.9)},frame:{yaw:0,pitch:22},state:'Driving along the test centre\'s one-way service road.'},
        line:{pause:{kind:'stop',at:p(-82.5,-153.4)},when:{actor:'leave-cyclist',at:p(-56.2,-162.6)},frame:{yaw:-110,pitch:26},state:'At the end of the service road.'},
        clear:{pause:{kind:'stop',at:p(-82.5,-153.4)},when:{actor:'leave-cyclist',at:p(-120.5,-152.9)},frame:{yaw:-40,pitch:26},state:'Still at the end of the service road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Woolwich Road know you are joining their way.'}},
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
              message:'Look right first, well round over your shoulder: the traffic you join comes along Woolwich Road from behind on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming along Woolwich Road from behind on the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the cyclist\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the cyclist\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the cyclist coming along Woolwich Road from behind on the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of the service road, or overtaking towards you on Woolwich Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone by and Woolwich Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the cyclist had gone by and Woolwich Road was clear.'
        }
      ]
    },
    {
      id:'westergate-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Westergate Road, left on to Bedonwell Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-611.8,223.1),
      // (Set going as the car comes down Westergate Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-611.8,223.1),delay:0}],
      endAt:p(-571.9,287.1),
      // The junction, Bedonwell Road to the right, where the blue car comes from, and on, where it goes.
      quiet:[{x:-596,z:270,radius:16},{x:-621,z:260,radius:24},{x:-660,z:225,radius:26},{x:-565,z:300,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-603.4,245.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Westergate Road.'},
        line:{pause:{kind:'stop',at:p(-596.4,264.9)},when:{actor:'emerge-car',at:p(-621,262.9)},frame:{yaw:-70,pitch:26},state:'At the end of Westergate Road.'},
        clear:{pause:{kind:'stop',at:p(-596.4,264.9)},when:{actor:'emerge-car',at:p(-565.4,300.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Westergate Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers on Bedonwell Road know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Bedonwell Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Bedonwell Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Bedonwell Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Bedonwell Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Bedonwell Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Bedonwell Road was clear.'
        }
      ]
    },
    {
      id:'bedonwell-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Bedonwell Road, past Osborne Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-254.9,407.7),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-172.1,394.4),
      selfCancel:false,
      // The pull-up, and the mouth of Osborne Road behind it.
      quiet:[{x:-175,z:395,radius:34},{x:-212,z:400,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-228.7,401.4)},frame:{yaw:-15,pitch:28},state:'On Bedonwell Road, Osborne Road just ahead on the left.'},
        stopped:{pause:{kind:'stop',at:p(-172.1,394.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Osborne Road, clear of its mouth.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop opposite or within 10 metres of a junction: drivers turning in or out of Osborne Road would have to swing round you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Osborne Road; mirrors, then signal left.'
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
      id:'bedonwell-move-off',
      turn:'right',
      title:'Moving off',
      where:'Bedonwell Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-172.1,394.4),
      // (Set going as the car stops at the kerb, 100 m behind it.)
      starts:[{actor:'cyclist',at:p(-172.1,394.4),delay:0}],
      endAt:p(-148,393.9),
      quiet:[{x:-175,z:395,radius:40},{x:-240,z:404,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-172.1,394.4)},when:{actor:'cyclist',at:p(-188.4,397.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-172.1,394.4)},when:{actor:'cyclist',at:p(-154.1,395.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Bedonwell Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'brook-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Parsonage Manorway, left on to Brook Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(725.6,431.2),
      // (Set going as the car comes along Parsonage Manorway, so it is there whatever held the car up on the way.)
      starts:[{actor:'brook-car',at:p(765.8,419.1),delay:0}],
      endAt:p(793,380.5),
      laneClear:true,
      quiet:[{x:807,z:405,radius:16},{x:828,z:428,radius:24},{x:860,z:470,radius:26},{x:785,z:367,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(783,414.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Parsonage Manorway.'},
        line:{pause:{kind:'stop',at:p(797.3,409.7)},when:{actor:'brook-car',at:p(827.8,428.1)},frame:{yaw:-70,pitch:26},state:'At the end of Parsonage Manorway.'},
        clear:{pause:{kind:'stop',at:p(797.3,409.7)},when:{actor:'brook-car',at:p(784.8,367)},frame:{yaw:-20,pitch:26},state:'Still at the end of Parsonage Manorway.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers on Brook Street know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Brook Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Brook Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Brook Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Brook Street.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Brook Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and Brook Street was clear.'
        }
      ]
    },
    {
      id:'erith-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Brook Street, left on to Erith Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(651.0,-129.4),
      // (Set going as the car comes along Brook Street, so it is there whatever held the car up on the way.)
      starts:[{actor:'erith-car',at:p(645.2,-171),delay:0}],
      endAt:p(607.7,-206.8),
      quiet:[{x:637,z:-213,radius:16},{x:664,z:-220,radius:24},{x:710,z:-232,radius:26},{x:612,z:-208,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(642.7,-185.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Brook Street.'},
        line:{pause:{kind:'stop',at:p(639.8,-203.4)},when:{actor:'erith-car',at:p(663.7,-219.4)},frame:{yaw:-70,pitch:26},state:'At the end of Brook Street.'},
        clear:{pause:{kind:'stop',at:p(639.8,-203.4)},when:{actor:'erith-car',at:p(612.8,-208.1)},frame:{yaw:-20,pitch:26},state:'Still at the end of Brook Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers on Erith Road know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes along Erith Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Erith Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Erith Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Erith Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Erith Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Erith Road was clear.'
        }
      ]
    },
    {
      id:'picardy-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Erith Road at the Picardy Road mini-roundabout, left into Nuxley Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(430.5,-182.7),
      // (Set going as the car comes along Erith Road, so it is there whatever held the car up at the zebra.)
      starts:[{actor:'mini-car',at:p(380.1,-190.3),delay:0}],
      endAt:p(329.7,-163),
      // The mini-roundabout, Picardy Road to the right, where the green car comes from, and Nuxley Road, where it goes.
      quiet:[{x:345,z:-195,radius:16},{x:360,z:-222,radius:22},{x:375,z:-262,radius:24},{x:335,z:-172,radius:16},{x:325,z:-193,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(371.3,-191.8)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Erith Road.'},
        line:{pause:{kind:'stop',at:p(356.6,-193.6)},when:{actor:'mini-car',at:p(359,-220.9)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(356.6,-193.6)},when:{actor:'mini-car',at:p(337.1,-176.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming down Picardy Road, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Picardy Road, on your right, was at the mini-roundabout, going round in front of you into Nuxley Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Picardy Road, on your right, was there first, going round in front of you into Nuxley Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, up Picardy Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Nuxley Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on down Nuxley Road.'
        }
      ]
    },
    {
      id:'centre-left',
      turn:'left',
      title:'Turning left into the test centre',
      where:'Albert Road, left into the test centre\'s service road',
      instruction:'Turn left into the test centre, please.',
      instructAt:p(47.8,-76.1),
      // (Set going as the car comes up Albert Road, so they are crossing as it gets there.)
      starts:[{actor:'home-pedestrian',at:p(36.1,-106.6),delay:0}],
      endAt:p(1.5,-144.6),
      quiet:[{x:22,z:-140,radius:16},{x:28,z:-128,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(36.1,-106.6)},frame:{yaw:0,pitch:22},state:'Coming up Albert Road, the test centre\'s road ahead on the left.'},
        line:{pause:{kind:'stop',at:p(27.6,-128.8)},when:{actor:'home-pedestrian',at:p(17.3,-142.9)},panel:'right',frame:{yaw:30,pitch:30},state:'At the corner of the test centre\'s road.'},
        clear:{pause:{kind:'stop',at:p(27.6,-128.8)},when:{actor:'home-pedestrian',at:p(16.8,-150)},panel:'right',frame:{yaw:20,pitch:30},state:'Still at the corner.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so anyone behind and anyone about to cross knows you are turning in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in with someone crossing',
              message:'The pedestrian was crossing the mouth of the test centre\'s road, and they have priority over you turning in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the pedestrian was crossing the mouth of the road you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Look into the test centre\'s road again just before you turn: someone else may be about to cross.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and no one else was crossing: this was the time to turn in.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into the road again, then turn in: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
