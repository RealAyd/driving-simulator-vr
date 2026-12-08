import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './worksopRoute1Paths';

/**
 * Worksop, Claylands Avenue and Sandy Lane: eight challenges from the test centre at The Point, Coach Road, Shireoaks:
 * right out of the test centre's way out on to Coach Road, ahead at the A57 roundabout on Shireoaks Common into
 * Claylands Avenue, pulling up and moving off on Claylands Avenue, the signal crossing at the Gateford Road and Babbage
 * Way lights, right at the Gateford Road mini-roundabout into Sandy Lane, left out of the Sandy Lane arm by Babbage Way,
 * and right from Shireoaks Common into Coach Road on the way back through Rhodesia and Shireoaks. Chosen from the map
 * and the published evidence (content/packs/worksop/ROUTES.md). Scene worksop-route-1 (OpenStreetMap). A practice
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
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the units and the planting at the end of the way out hide Coach Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-830.8,-646.2)},when:{actor:'leave-car',at:p(-819.5,-667.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Coach Road.'}},
  // (At the line: the roundabout's island hides the traffic coming round from the A57 until there.)
  'claylands-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-516.7,-700.2)},when:{actor:'ring-car',at:p(-511.9,-667.2)},frame:{yaw:-80,pitch:40,shift:-4},
    state:'At the give way line of the A57 roundabout.'}},
  'babbage-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(1311.2,523.5)},lights:'red',when:{actor:'babbage-pedestrian',at:p(1330.8,557.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Gateford Road, the crossing at the Babbage Way lights just ahead, at red.'}},
  // (At the line: the corner hides Sandy Lane to the right until there.)
  'gateford-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1530.1,868.4)},when:{actor:'mini-car',at:p(1513.9,881.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the houses on the corner hide Babbage Way to the right until there.)
  'sandy-lane-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1140.9,735)},when:{actor:'emerge-car',at:p(1170.6,711.2)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of the Sandy Lane arm.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'coach-road-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-633,-881.5)},when:{actor:'oncoming-car',at:p(-611.9,-853.7)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Shireoaks Common to turn right into Coach Road.'}}
};

export const WORKSOP_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'worksop-1',
  title:'Worksop: Claylands Avenue and Sandy Lane',
  scene:'worksop-route-1',
  briefing:'Worksop, Claylands Avenue and Sandy Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-780.85,z:-618.71,headingDeg:298.8},
  // The way out and Coach Road, Shireoaks Common and the A57 roundabout, Claylands Avenue, Gateford Road through the
  // Turner Road and Babbage Way lights, the mini-roundabout, Sandy Lane, Babbage Way's end, Sandy Lane west and its
  // roundabout, Shireoaks Road through Rhodesia to Shireoaks, Shireoaks Row, Shireoaks Common, Coach Road and the way in.
  through:pts([[-750,-755],[45.8,-257],[1042.8,125.8],[1446.6,728.7],[1280.9,801.3],[876.5,666.6],[20.5,477.8],[-820.7,-0.2],[-1382.8,-327.7],
    [-1437.2,-668.9],[-902.8,-1027.5],[-750,-755],[-800,-631]]),
  // Pulled in to the kerb on Claylands Avenue, on the long straight before Stadium Close (no cars parked along this
  // stretch: room for the cyclist to pass); and 1.3 m left waiting to turn right into Coach Road (as planned, the line
  // ran over the middle of Shireoaks Common there, and the oncoming car passed 1.2 m from the car's middle); and 1.3 m
  // left through the right turn from Shireoaks Road into Shireoaks Row (as planned, the line cut the corner up to 0.9 m
  // over the middle of both roads, and with traffic a car coming down Shireoaks Row met the car there).
  shifts:[{from:p(-19.8,-530.1),to:p(-16.4,-505.3),left:.5},{from:p(-658.4,-908.7),to:p(-634.1,-880.8),left:1.3},
    {from:p(-1537,-507.9),to:p(-1540.2,-556.1),left:1.3}],
  actors:[
    {id:'leave-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Along Claylands Avenue from behind the car at the kerb, past it, and on towards Stadium Close.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing at the Babbage Way lights, from the pavement on the car's left across to the far one.
    {id:'babbage-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[1334.5,555],[1330.8,557.5],[1324.9,561.4]])},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(EMERGE_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Coach Road',
      instruction:'When you\'re ready, drive along to the end of the road and turn right, please.',
      // (The start of the car's planned line: the route comes back along the way in past it at the end.)
      instructAt:p(-783.5,-620.2),
      // (Set going as the car sets off, so it comes down Coach Road as the car reaches the end of the way out.)
      starts:[{actor:'leave-car',at:p(-783.5,-620.2),delay:0}],
      endAt:p(-818.7,-670.4),
      // The end of the way out, Coach Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:-835,z:-650,radius:16},{x:-812,z:-675,radius:22},{x:-790,z:-700,radius:22},{x:-865,z:-622,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-811.5,-635.6)},frame:{yaw:0,pitch:22},state:'Driving along the test centre\'s way out.'},
        line:{pause:{kind:'stop',at:p(-830.8,-646.2)},when:{actor:'leave-car',at:p(-819.5,-667.7)},frame:{yaw:-70,pitch:26},state:'At the end of the way out.'},
        clear:{pause:{kind:'stop',at:p(-830.8,-646.2)},when:{actor:'leave-car',at:p(-861.6,-633)},frame:{yaw:-20,pitch:26},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Coach Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Coach Road, which you cross, comes down from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Coach Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Coach Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Coach Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Coach Road was clear both ways.'
        }
      ]
    },
    {
      id:'claylands-roundabout',
      title:'Roundabout, ahead',
      where:'Shireoaks Common at the A57 roundabout, second exit, ahead into Claylands Avenue',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-575.9,-774.5),
      // (Set going as the car comes down Shireoaks Common, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-570.7,-755.2),delay:0}],
      endAt:p(-420.2,-689.2),
      // The entry, the roundabout's south and west sides, where the black car comes round from the A57, the A57's way
      // in from the south, the A57 north, where the black car goes, and the car's way out into Claylands Avenue.
      quiet:[{x:-514,z:-700,radius:14},{x:-512,z:-670,radius:16},{x:-490,z:-648,radius:16},{x:-470,z:-615,radius:22},{x:-497,z:-735,radius:20},
        {x:-450,z:-705,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-534.1,-696.4)},frame:{yaw:0,pitch:22},state:'On Shireoaks Common, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-516.7,-700.2)},when:{actor:'ring-car',at:p(-511.9,-667.2)},frame:{yaw:-80,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-516.7,-700.2)},when:{actor:'ring-car',at:p(-493.5,-741.3)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, the A57.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from the A57, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from the A57, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on the A57 and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on the A57.'
        }
      ]
    },
    {
      id:'claylands-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Claylands Avenue, on the long straight before Stadium Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-27.4,-594.6),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Claylands Avenue.)
      starts:[],
      endAt:p(-16.4,-505.3),
      selfCancel:false,
      // The pull-up, and the stretch of Claylands Avenue behind it.
      quiet:[{x:-16,z:-505,radius:34},{x:-23,z:-560,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-21.8,-544.9)},frame:{yaw:-15,pitch:28},state:'On Claylands Avenue, a long straight with no junctions close.'},
        stopped:{pause:{kind:'stop',at:p(-16.4,-505.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the side roads and the driveways\' mouths.'}},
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
      id:'claylands-move-off',
      turn:'right',
      title:'Moving off',
      where:'Claylands Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-16.4,-505.3),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-16.4,-505.3),delay:0}],
      endAt:p(-13,-480.5),
      quiet:[{x:-16,z:-505,radius:40},{x:-23,z:-560,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-16.4,-505.3)},when:{actor:'cyclist',at:p(-20.6,-519.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-16.4,-505.3)},when:{actor:'cyclist',at:p(-15.2,-487.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Claylands Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'babbage-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Gateford Road, the signal crossing at the Babbage Way lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(1293,483.3),
      // (Set going as the car comes down Gateford Road past Turner Road, so they are on it as the car arrives, whatever
      // held it up.)
      starts:[{actor:'babbage-pedestrian',at:p(1293,483.3),delay:0}],
      // (The whole set held green but for the crossing's red: the far side of the junction is mapped as the same set.)
      lights:p(1329.4,554.3),lightsAll:true,
      endAt:p(1354,590),
      // The crossing, the approach to it, and the mouth of Babbage Way past it.
      quiet:[{x:1330,z:557,radius:22},{x:1315,z:530,radius:18},{x:1345,z:575,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(1311.2,523.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(1325.3,547.7)},lights:'red',when:{actor:'babbage-pedestrian',at:p(1330.8,557.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(1325.3,547.7)},lights:'red',when:{actor:'babbage-pedestrian',at:p(1324.9,561.4)},frame:{yaw:0,pitch:30},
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
      id:'gateford-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Gateford Road at the Sandy Lane mini-roundabout, right into Sandy Lane',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(1485,784.9),
      // (Set going as the car comes down Gateford Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(1485,784.9),delay:0}],
      endAt:p(1514.1,884.8),
      // The mini-roundabout, Sandy Lane to the right, where the red car comes from, and Gateford Road on south, where it
      // goes.
      quiet:[{x:1532,z:880,radius:16},{x:1505,z:876,radius:22},{x:1552,z:915,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(1525.4,858.5)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(1530.1,868.4)},when:{actor:'mini-car',at:p(1513.9,881.8)},frame:{yaw:-70,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1530.1,868.4)},when:{actor:'mini-car',at:p(1552.1,910.6)},frame:{yaw:-20,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, on down Gateford Road: the red car would come on expecting you to keep out of its way.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Sandy Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Sandy Lane, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Sandy Lane, on your right, was coming on to the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again, along Sandy Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off down Gateford Road and nothing more was coming along Sandy Lane: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go round: the red car had gone. Your right signal stays on until you turn; no left signal is needed to come off.'
        }
      ]
    },
    {
      id:'sandy-lane-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of the Sandy Lane arm, left on to Sandy Lane by Babbage Way',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(1192.5,775.2),
      // (Set going as the car comes along Sandy Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(1192.5,775.2),delay:0}],
      endAt:p(1095.6,740.5),
      // The junction, Babbage Way to the right, where the blue car comes from, and Sandy Lane to the left, where it goes.
      quiet:[{x:1140,z:730,radius:16},{x:1172,z:708,radius:22},{x:1100,z:740,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(1152.2,758.4)},frame:{yaw:0,pitch:22},state:'Approaching the end of the Sandy Lane arm.'},
        line:{pause:{kind:'stop',at:p(1140.9,735)},when:{actor:'emerge-car',at:p(1170.6,711.2)},frame:{yaw:-75,pitch:28},state:'At the end of the Sandy Lane arm.'},
        clear:{pause:{kind:'stop',at:p(1140.9,735)},when:{actor:'emerge-car',at:p(1097.3,739.4)},frame:{yaw:-30,pitch:28},state:'Still at the end of the Sandy Lane arm.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Sandy Lane and Babbage Way know where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane, and its traffic comes down Babbage Way from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Babbage Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Babbage Way from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of the road, or overtaking towards you on Sandy Lane.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Babbage Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Babbage Way was clear.'
        }
      ]
    },
    {
      id:'coach-road-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Shireoaks Common, right into Coach Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-699.8,-952),
      // (Set going as the car comes along Shireoaks Common, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-699.8,-952),delay:0}],
      endAt:p(-667.2,-825.1),
      // The junction, Shireoaks Common ahead, where the silver car comes from, behind the car, where it goes, and Coach
      // Road.
      quiet:[{x:-628,z:-872,radius:20},{x:-600,z:-835,radius:26},{x:-660,z:-905,radius:22},{x:-650,z:-850,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-665.5,-915.7)},frame:{yaw:0,pitch:20},state:'On Shireoaks Common at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-633,-881.5)},when:{actor:'oncoming-car',at:p(-611.9,-853.7)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Coach Road.'},
        clear:{pause:{kind:'stop',at:p(-633,-881.5)},when:{actor:'oncoming-car',at:p(-666.3,-912.3)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Shireoaks Common towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Shireoaks Common towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Coach Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Coach Road is clear to turn into, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
