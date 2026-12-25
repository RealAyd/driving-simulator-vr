import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CORPORATION_CAR,CROSSING_PEDESTRIAN,CYCLIST,MINI_CAR,POCKET_CAR,RING_CAR} from './stHelensRoute1Paths';

/**
 * St Helens (Liverpool), the town centre and Peasley Cross: eight challenges from the test centre off Navigation Road:
 * right out of Navigation Road on to Pocket Nook Street, the second exit at the College Street mini-roundabout, pulling up
 * and moving off on Brynn Street, left out of Hall Street on to Corporation Street, the first exit at Peasley Cross
 * roundabout, the signal crossing on Higher Parr Street, and right into Navigation Road on the way back. Standish Street,
 * College Street, The Landings, Parr Street and Park Road are driven between them. Chosen from the map and the published
 * evidence (content/packs/st-helens-liverpool/ROUTES.md). Scene st-helens-liverpool-routes (OpenStreetMap). A practice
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the buildings on the corner hide Pocket Nook Street to the right until there.)
  'navigation-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(363.5,-341.9)},when:{actor:'pocket-car',at:p(345.3,-341.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Navigation Road, at the edge of Pocket Nook Street.'}},
  'college-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-588.5,-269)},when:{actor:'mini-car',at:p(-568.2,-258.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the College Street mini-roundabout.'}},
  // (At the line: the buildings on the corner hide Corporation Street to the right until there.)
  'hall-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-134.7,-65.4)},when:{actor:'corporation-car',at:p(-148.4,-58.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Hall Street, at the edge of Corporation Street.'}},
  'peasley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(127,91)},when:{actor:'ring-car',at:p(114.0,108.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of Peasley Cross roundabout.'}},
  'higher-parr-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(472.5,-64.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(511.8,-87.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Higher Parr Street, the signal crossing ahead. Its lights are red.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'navigation-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(369.3,-333)},when:{actor:'oncoming-car',at:p(342.4,-342)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Pocket Nook Street to turn right into Navigation Road.'}}
};

export const ST_HELENS_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'st-helens-liverpool-1',
  title:'St Helens: the town centre and Peasley Cross',
  scene:'st-helens-liverpool-routes',
  briefing:'St Helens, the town centre and Peasley Cross: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its aisle, facing the way out.
  start:{x:365,z:-406,headingDeg:68},
  // The car park aisle and the way out to Navigation Road, Navigation Road to Pocket Nook Street, west through the
  // Standish Street lights, Standish Street, Central Street, Garswood Street and College Street to The Landings, round
  // The Landings and back along College Street to its mini-roundabout, Corporation Street, Birchley, Cansfield, Brynn and
  // Parade Streets, Hall Street, Corporation Street east to Phoenix Brow, Peasley Cross roundabout, Parr Street east,
  // Higher Parr Street, Park Road north, Pocket Nook Street west, Navigation Road and the way back in.
  through:pts([[394,-384],[341,-341],[-75,-458],[-525,-405],[-620,-262],[-520,-210],[40,-45],[651,-174],[525,-270],[390,-377],[378,-399]]),
  // Pulled in to the kerb on Brynn Street (no side road on the left along this stretch, and room for the cyclist to pass).
  // (And out from the chevron boards' posts going round The Landings in the right-hand lane: they stand in it.)
  shifts:[{from:p(-361.6,-249.8),to:p(-371,-223.4),left:.5},{from:p(-649.0,-232.4),to:p(-649.6,-241.7),left:.6}],
  actors:[
    {id:'pocket-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(POCKET_CAR)},
    {id:'mini-car',name:'red car',colour:'#dc2626',speed:7,path:pts(MINI_CAR)},
    // Along Brynn Street from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'corporation-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(CORPORATION_CAR)},
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(POCKET_CAR)}
  ],
  challenges:[
    {
      id:'navigation-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Navigation Road, right on to Pocket Nook Street',
      instruction:'When you\'re ready, drive out of the test centre and turn right, then at the end of the road, turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(366.4,-408.8),
      // (Set going as the car comes down Navigation Road, so it comes along Pocket Nook Street as the car reaches the end.)
      starts:[{actor:'pocket-car',at:p(380.9,-368.1),delay:0}],
      endAt:p(346.3,-337.9),
      // (Kept to until the car is in Central Street: with traffic, pattern 14, a car waiting to come out of Central Street
      // was 0.2 m from the car turning in past it.)
      quietUntil:p(-426.3,-560.4),
      // The end of Navigation Road, Pocket Nook Street to the right, where the white car comes from, and to the left, where
      // it goes; and the mouth of Central Street off Standish Street.
      quiet:[{x:362,z:-338,radius:14},{x:330,z:-342,radius:22},{x:395,z:-330,radius:18},{x:-418,z:-590,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(374.7,-361.7)},frame:{yaw:0,pitch:22},state:'On Navigation Road, Pocket Nook Street ahead.'},
        line:{pause:{kind:'stop',at:p(363.5,-341.9)},when:{actor:'pocket-car',at:p(345.3,-341.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Pocket Nook Street.'},
        clear:{pause:{kind:'stop',at:p(363.5,-341.9)},when:{actor:'pocket-car',at:p(380.5,-333.9)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Pocket Nook Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Pocket Nook Street know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Pocket Nook Street, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Pocket Nook Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Pocket Nook Street from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, from Park Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Pocket Nook Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Pocket Nook Street was clear both ways.'
        }
      ]
    },
    {
      id:'college-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'College Street at its mini-roundabout, coming back from The Landings, second exit, on to Corporation Street',
      instruction:'At the roundabout, take the fifth exit, that\'s to the right. At the mini-roundabout, take the second exit, please.',
      instructAt:p(-592,-261),
      // (Set going as the car comes off The Landings, so it comes round as the car reaches the line.)
      starts:[{actor:'mini-car',at:p(-623.6,-280.4),delay:0}],
      endAt:p(-568.2,-260.8),
      // The mini-roundabout, Corporation Street, where the red car comes from, and College Street towards the lights,
      // where it goes.
      quiet:[{x:-577,z:-268,radius:12},{x:-555,z:-248,radius:16},{x:-567,z:-292,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-605.4,-269.6)},frame:{yaw:0,pitch:20},state:'Back along College Street, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-588.5,-269)},when:{actor:'mini-car',at:p(-568.2,-258.3)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-588.5,-269)},when:{actor:'mini-car',at:p(-570.9,-286.4)},frame:{yaw:-5,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the second exit',
              message:'Signal right on the way in: your exit, on to Corporation Street, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are leaving at the first exit, towards the College Street lights: the drivers waiting there would pull out expecting it.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming in from Corporation Street, on your right, was going round the mini-roundabout ahead of you, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Corporation Street, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again, along Corporation Street, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off towards the College Street lights and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off towards the College Street lights.'
        }
      ]
    },
    {
      id:'brynn-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brynn Street, past Tolver Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-335.2,-329.5),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-371,-223.4),
      selfCancel:false,
      // The pull-up, and the stretch of Brynn Street behind it.
      quiet:[{x:-371,z:-223,radius:34},{x:-360,z:-256,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-356.8,-264)},frame:{yaw:-15,pitch:28},state:'On Brynn Street, past Cansfield Street.'},
        stopped:{pause:{kind:'stop',at:p(-371,-223.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of the side streets off Brynn Street could not see past you.'}},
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
      id:'brynn-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brynn Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-371,-223.4),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-371,-223.4),delay:0}],
      endAt:p(-377.7,-203.5),
      quiet:[{x:-371,z:-223,radius:40},{x:-360,z:-256,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-371,-223.4)},when:{actor:'cyclist',at:p(-367.8,-238.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-371,-223.4)},when:{actor:'cyclist',at:p(-378.7,-203.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Brynn Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'hall-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Hall Street, left on to Corporation Street',
      instruction:'At the end of the road, turn right, then at the end of the road, turn left, please.',
      instructAt:p(-158.1,-110.8),
      // (Set going as the car turns into Hall Street, so it comes along Corporation Street as the car reaches the end.)
      starts:[{actor:'corporation-car',at:p(-114,-92.9),delay:0}],
      endAt:p(-123.7,-57.9),
      // The end of Hall Street, Corporation Street to the right, where the blue car comes from, and to the left, where it
      // goes.
      quiet:[{x:-136,z:-58,radius:12},{x:-165,z:-61,radius:20},{x:-110,z:-57,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-122.8,-81.3)},frame:{yaw:0,pitch:22},state:'On Hall Street, Corporation Street ahead.'},
        line:{pause:{kind:'stop',at:p(-134.7,-65.4)},when:{actor:'corporation-car',at:p(-148.4,-58.6)},frame:{yaw:-70,pitch:26},state:'At the edge of Corporation Street.'},
        clear:{pause:{kind:'stop',at:p(-134.7,-65.4)},when:{actor:'corporation-car',at:p(-109.4,-56.8)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Corporation Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Corporation Street know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Corporation Street, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Corporation Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Corporation Street from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Corporation Street, and anyone crossing the end of Hall Street.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Corporation Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Corporation Street was clear.'
        }
      ]
    },
    {
      id:'peasley-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Phoenix Brow at Peasley Cross roundabout, first exit, on to Parr Street',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(158,4.1),
      // (Set going as the car comes down Phoenix Brow, so it comes round as the car reaches the line.)
      starts:[{actor:'ring-car',at:p(122.2,65.4),delay:0}],
      endAt:p(147.3,79.7),
      // The way in, the roundabout's north side, where the green car comes round from the west, and Parr Street, where
      // the car goes.
      quiet:[{x:126,z:96,radius:14},{x:106,z:118,radius:18},{x:150,z:90,radius:16},{x:133,z:128,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(130.7,57.9)},frame:{yaw:0,pitch:22},state:'On Phoenix Brow, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(127,91)},when:{actor:'ring-car',at:p(114.0,108.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(127,91)},when:{actor:'ring-car',at:p(147.6,97.5)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on to Parr Street.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from your right was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on round and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on round.'
        }
      ]
    },
    {
      id:'higher-parr-crossing',
      title:'Pedestrian crossing',
      where:'Higher Parr Street, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(434,-40.2),
      // (Set going close in, as the car comes to the crossing.)
      starts:[{actor:'crossing-pedestrian',at:p(480.1,-68.7),delay:0}],
      lights:p(510.2,-82.4),
      endAt:p(525.8,-90),
      // (Kept to until the car is on Park Road: with traffic, pattern 4, the car waiting at the end of Higher Parr Street
      // and a cyclist coming into it from Park Road each waited for the other for good.)
      quietUntil:p(647.8,-127.9),
      // The crossing and the stretch before it; and the end of Higher Parr Street on Park Road.
      quiet:[{x:512,z:-84,radius:24},{x:490,z:-74,radius:18},{x:654,z:-94,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(472.5,-64.3)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 20 mph.'},
        line:{pause:{kind:'stop',at:p(503.7,-81.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(511.8,-87.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(503.7,-81.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(514.8,-80)},frame:{yaw:0,pitch:30},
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
              message:'The lights were red with someone waiting to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone waiting to cross.'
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
      id:'navigation-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Pocket Nook Street, right into Navigation Road',
      instruction:'Take the second road on the right, please.',
      instructAt:p(456.4,-314.2),
      // (Set going close in: the silver car comes along Pocket Nook Street from the Standish Street lights.)
      starts:[{actor:'oncoming-car',at:p(419.1,-322.6),delay:0}],
      endAt:p(364.7,-350.8),
      // (Kept to until the car is in the test centre: Navigation Road is short and the way in is just along it.)
      quietUntil:p(388.3,-377.5),
      // The mouth of Navigation Road, Pocket Nook Street ahead, where the silver car comes from, and behind the car, where
      // it goes; and Navigation Road to the way in.
      quiet:[{x:362,z:-338,radius:12},{x:330,z:-342,radius:24},{x:392,z:-330,radius:16},{x:375,z:-362,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(392.7,-328.1)},frame:{yaw:0,pitch:20},state:'On Pocket Nook Street, Navigation Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(369.3,-333)},when:{actor:'oncoming-car',at:p(342.4,-342)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Navigation Road.'},
        clear:{pause:{kind:'stop',at:p(369.3,-333)},when:{actor:'oncoming-car',at:p(392.3,-331.3)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Pocket Nook Street towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Pocket Nook Street towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Navigation Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Navigation Road, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
