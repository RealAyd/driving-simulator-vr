import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CANNINGTON_CAR,CROSSING_PEDESTRIAN,CYCLIST,NAVIGATION_CAR,PEASLEY_CAR} from './stHelensRoute2Paths';

/**
 * St Helens (Liverpool), Linkway East and Cannington: eight challenges from the test centre off Navigation Road: right
 * out of the test centre on to Navigation Road, pulling up and moving off on Hall Street, ahead at the Phoenix Brow lights,
 * the signal crossing on Linkway East, the third exit at Cannington roundabout, the fourth exit at Peasley Cross roundabout
 * on the way back, and ahead at the Parr Street lights. Standish Street, Shaw Street, Corporation Street, Milverny Way
 * and Park Road are driven between them. Chosen from the map and the published evidence
 * (content/packs/st-helens-liverpool/ROUTES.md). Scene st-helens-liverpool-routes (OpenStreetMap). A practice route, not
 * a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the test centre's fence hides Navigation Road to the left until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(388.8,-388.1)},when:{actor:'navigation-car',at:p(404,-402.3)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Navigation Road.'}},
  'phoenix-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(108.9,-31.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Phoenix Brow lights. They are red.'}},
  'linkway-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(120.6,182.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(108.1,218.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Linkway East, the signal crossing ahead. Its lights are red.'}},
  'cannington-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-164,568.9)},when:{actor:'cannington-car',at:p(-185,557.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of Cannington roundabout.'}},
  'peasley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(112.9,166.6)},when:{actor:'peasley-car',at:p(128,162.3)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of Peasley Cross roundabout.'}},
  'parr-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(366.7,-19.1)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Parr Street lights. They are red.'}}
};

export const ST_HELENS_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'st-helens-liverpool-2',
  title:'St Helens: Linkway East and Cannington',
  scene:'st-helens-liverpool-routes',
  briefing:'St Helens, Linkway East and Cannington: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its aisle, facing the way out.
  start:{x:366.4,z:-408.8,headingDeg:117},
  // The car park aisle and the way out to Navigation Road, Navigation Road to Pocket Nook Street, west through the
  // Standish Street lights, Standish Street, Hall Street and Shaw Street to Corporation Street, Corporation Street east to
  // Phoenix Brow, Peasley Cross roundabout, Linkway East to Cannington roundabout, round by Milverny Way and back, Linkway
  // East, Peasley Cross roundabout to Parr Street, Parr Street east, Park Road north, Pocket Nook Street west, Navigation
  // Road and the way back in.
  through:pts([[394,-384],[341,-341],[60,-310],[-20,-195],[-55,-90],[40,-45],[125,60],[25,389],[-275,650],[25,380],[525,-17],[651,-174],[525,-270],[390,-377],[378,-399]]),
  // Pulled in to the kerb on Hall Street (no side road on the left along this stretch, and room for the cyclist to pass).
  // (And kept off the kerb's corner turning left out of Shaw Street on to Corporation Street.)
  shifts:[{from:p(65.7,-320.4),to:p(52.4,-299.2),left:.5},{from:p(-63.2,-60),to:p(-58,-53.8),left:-2.6}],
  actors:[
    {id:'navigation-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(NAVIGATION_CAR)},
    // Along Hall Street from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'cannington-car',name:'red car',colour:'#dc2626',speed:8,path:pts(CANNINGTON_CAR)},
    {id:'peasley-car',name:'green car',colour:'#16a34a',speed:8,path:pts(PEASLEY_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre, right on to Navigation Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(366.4,-408.8),
      // (Set going as the car moves off, so it comes down Navigation Road as the car reaches the end.)
      starts:[{actor:'navigation-car',at:p(366.4,-408.8),delay:0}],
      endAt:p(389.9,-375.8),
      // The end of the way out, Navigation Road to the left, where the white car comes from, and to the right, where it
      // goes.
      quiet:[{x:392,z:-386,radius:14},{x:404,z:-405,radius:20},{x:380,z:-366,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(385.2,-390.3)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(388.8,-388.1)},when:{actor:'navigation-car',at:p(404,-402.3)},frame:{yaw:-20,pitch:26},state:'At the edge of Navigation Road.'},
        clear:{pause:{kind:'stop',at:p(388.8,-388.1)},when:{actor:'navigation-car',at:p(376.5,-363.6)},frame:{yaw:30,pitch:26},state:'Still at the edge of Navigation Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Navigation Road know where you are going.'}},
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
              message:'Look left as well as right: turning right, you join the far lane of Navigation Road, and its traffic comes from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Navigation Road from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view left was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Navigation Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too: traffic coming up Navigation Road from Pocket Nook Street crosses the end of the way out first.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Navigation Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Navigation Road was clear both ways.'
        }
      ]
    },
    {
      id:'hall-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hall Street, north of Shaw Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(91,-360.7),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(52.4,-299.2),
      selfCancel:false,
      // The pull-up, and the stretch of Hall Street behind it.
      quiet:[{x:52,z:-299,radius:34},{x:66,z:-320,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(75.9,-336.6)},frame:{yaw:-15,pitch:28},state:'On Hall Street, past Standish Street.'},
        stopped:{pause:{kind:'stop',at:p(52.4,-299.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of Standish Street or Shaw Street could not see past you.'}},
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
      id:'hall-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hall Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(52.4,-299.2),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(52.4,-299.2),delay:0}],
      endAt:p(41.5,-282.3),
      quiet:[{x:52,z:-299,radius:40},{x:66,z:-320,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(52.4,-299.2)},when:{actor:'cyclist',at:p(61.4,-314.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(52.4,-299.2)},when:{actor:'cyclist',at:p(40.4,-281.9)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Hall Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'phoenix-lights',
      title:'Traffic lights, ahead',
      where:'Phoenix Brow at the Parr Street lights, ahead towards Peasley Cross',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(60.8,-40.3),
      starts:[],
      lights:p(137.4,-14.9),lightsAll:true,
      endAt:p(158,4.1),
      // The junction, Parr Street to the left and right, and Phoenix Brow ahead and behind.
      quiet:[{x:151,z:-11,radius:22},{x:120,z:-26,radius:16},{x:158,z:4,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(108.9,-31.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Phoenix Brow lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(133.6,-18.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(133.6,-18.8)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Speeding up to get through puts the traffic on Parr Street at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Phoenix Brow: a left signal says you are turning on to Parr Street.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Phoenix Brow: a right signal misleads the drivers round you.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. No signal: you were going ahead.'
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
              message:'Green means go only if the way is clear. Look along Parr Street both ways for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along Parr Street both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'linkway-crossing',
      title:'Pedestrian crossing',
      where:'Linkway East, the signal crossing south of Peasley Cross',
      instruction:'Follow the road ahead, please.',
      instructAt:p(142.9,157),
      // (Set going close in, as the car comes to the crossing.)
      starts:[{actor:'crossing-pedestrian',at:p(118.4,187),delay:0}],
      lights:p(105.8,214.3),
      endAt:p(98.6,230.2),
      quiet:[{x:105,z:216,radius:24},{x:118,z:190,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(120.6,182.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(108.4,208.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(106.3,217.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(108.4,208.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(100.9,215.3)},frame:{yaw:0,pitch:30},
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
      id:'cannington-roundabout',
      title:'Roundabout, second exit',
      where:'Linkway East at Cannington roundabout, second exit, ahead on to Milverny Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-62.3,496.4),
      // (Set going as the car comes down Linkway East, so it comes round as the car reaches the line.)
      starts:[{actor:'cannington-car',at:p(-140.1,547.6),delay:0}],
      endAt:p(-194.2,614.6),
      // The way in, the roundabout's north and east sides, where the red car comes round, and its south side, where it goes.
      quiet:[{x:-168,z:572,radius:14},{x:-188,z:556,radius:18},{x:-175,z:598,radius:16},{x:-202,z:583,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-144.9,550.5)},frame:{yaw:0,pitch:22},state:'On Linkway East, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-164,568.9)},when:{actor:'cannington-car',at:p(-185,557.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-164,568.9)},when:{actor:'cannington-car',at:p(-178.2,601.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'A left signal on the way in says you are leaving at the first exit, James Roby Way: the drivers waiting there would pull out expecting it. Signal left once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Milverny Way, the exit ahead: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Speeding up to make a gap means you cannot stop if a car comes round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: Milverny Way, the second exit, is ahead, so signal left only once you pass James Roby Way.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from your right was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on round and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on round.'
        }
      ]
    },
    {
      id:'peasley-roundabout',
      title:'Roundabout, third exit',
      where:'Linkway East at Peasley Cross roundabout, third exit, ahead on to Parr Street',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(96.2,210.8),
      // (Set going as the car comes up Linkway East, so it comes round as the car reaches the line.)
      starts:[{actor:'peasley-car',at:p(99.2,203.7),delay:0}],
      endAt:p(115.6,108.5),
      // The way in, the roundabout's south side, where the green car comes round from the east, and its west side, where
      // it goes.
      quiet:[{x:113,z:160,radius:14},{x:134,z:162,radius:18},{x:104,z:148,radius:16},{x:133,z:128,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(107.8,183.2)},frame:{yaw:0,pitch:22},state:'On Linkway East, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(112.9,166.6)},when:{actor:'peasley-car',at:p(128,162.3)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(112.9,166.6)},when:{actor:'peasley-car',at:p(103.2,147.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'A left signal on the way in says you are leaving at the first exit: the drivers waiting there would pull out expecting it. Signal left once you pass Phoenix Brow, the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'Parr Street, the third exit, is just short of 12 o\'clock, ahead: a right signal says you are going on round past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Speeding up to make a gap means you cannot stop if a car comes round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: Parr Street, the third exit, is ahead, so signal left only once you pass Phoenix Brow.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from your right was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off west and nothing more was coming round: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off west.'
        }
      ]
    },
    {
      id:'parr-lights',
      title:'Traffic lights, ahead',
      where:'Parr Street at the Higher Parr Street lights, ahead towards Park Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(342.6,-19.7),
      starts:[],
      lights:p(399.7,-14.9),lightsAll:true,
      endAt:p(460.9,-17),
      // The junction, Higher Parr Street to the left, and Parr Street ahead and behind.
      quiet:[{x:424,z:-10,radius:24},{x:380,z:-18,radius:16},{x:452,z:-16,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(366.7,-19.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Parr Street lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(394.5,-18.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(394.5,-18.4)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Higher Parr Street at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Parr Street: a left signal says you are turning into Higher Parr Street.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Parr Street: a right signal misleads the drivers round you.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. No signal: you were going ahead.'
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
              message:'Green means go only if the way is clear. Look into Higher Parr Street on your left, and along Parr Street, for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look left into Higher Parr Street and along Parr Street, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
