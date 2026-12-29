import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EWELL_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR} from './tolworthRoute1Paths';

/**
 * Tolworth, Raeburn Avenue and Alexandra Drive: eight challenges from the test centre at Douglas House, Douglas Road,
 * Tolworth: right out of Douglas Road on to Ewell Road, the signal crossing by Red Lion Road, the roundabout at
 * the end of Ewell Road (left into Raeburn Avenue), pulling up and moving off on Raeburn Avenue, left into Alexandra
 * Drive with someone crossing its end, Hollyfield Road out on to Ewell Road, and right into the test centre from
 * Douglas Road. Chosen from the map and the published evidence (content/packs/tolworth-london/ROUTES.md). Scene
 * tolworth-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the houses on the corner hide Ewell Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-238,214.3)},when:{actor:'leave-car',at:p(-217.2,217.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Douglas Road, at the edge of Ewell Road.'}},
  'ewell-toucan':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-17.8,307.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-0.9,312.9)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Ewell Road. The lights are red.'}},
  // (At the line: the fences on the corner hide Ewell Road coming up from the Tolworth Junction until there.)
  'raeburn-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(505,447)},when:{actor:'mini-car',at:p(517.3,462.6)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'alexandra-turn':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(511.1,-407.6)},when:{actor:'mouth-pedestrian',at:p(504.6,-420.6)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into Alexandra Drive.'}},
  // (At the line: the houses on the corner hide Ewell Road to the right until there.)
  'hollyfield-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-443.5,74.3)},when:{actor:'ewell-car',at:p(-459.8,60.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Hollyfield Road.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-246.4,251.5)},when:{actor:'oncoming-car',at:p(-257.7,280)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Douglas Road to turn right into the test centre.'}}
};

export const TOLWORTH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tolworth-london-1',
  title:'Tolworth: Raeburn Avenue and Alexandra Drive',
  scene:'tolworth-route-1',
  briefing:'Tolworth, Raeburn Avenue and Alexandra Drive: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-279.48,z:244.25,headingDeg:114.79},
  // Sage Yard and Douglas Road, Ewell Road past Red Lion Road and the Elgar Avenue lights, Tolworth Broadway, Ewell
  // Road to the roundabout, Raeburn Avenue, Alexandra Drive, Hollyfield Road, Ewell Road through the Ditton Road
  // lights, Douglas Road and Sage Yard.
  through:pts([[-242,230],[-100,275],[385,455],[560.8,229.6],[564.8,-193.4],[478.5,-435],[223.1,-208.8],[-313,-16.4],[-320,175],[-243,235],[-275,247]]),
  // Kept wide of the kerb turning left at the roundabout into Raeburn Avenue (the lane path cut the corner over the
  // pavement); pulled in to the kerb on Raeburn Avenue, short of the Elgar Avenue crossroads (room for the cyclist to pass).
  // (A little wider round the hairpin left out of Hollyfield Road: the car's middle touched the pavement.)
  shifts:[{from:p(-446.4,75.4),to:p(-446.7,78.9),left:-.3,ease:6},{from:p(511.2,433.2),to:p(512.4,423.8),left:-.6},{from:p(581.1,177.2),to:p(587.1,136.2),left:.5}],
  // Where the learner crosses King Charles' Road from Alexandra Drive to Hollyfield Road: cars met in the middle and held it a minute and a half.
  clear:[{x:-153,z:-74,radius:24,from:p(16.7,-107.4),to:p(-171.9,-71.4)}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    // On the signal crossing by Red Lion Road, from the pavement on the left across to the far one.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-0.1,311.3],[-2.6,316.6],[-4.9,321.6]])},
    {id:'mini-car',name:'black car',colour:'#1f2328',speed:7,path:pts(MINI_CAR)},
    // Up Raeburn Avenue from behind the car at the kerb, past it, and on towards Elgar Avenue.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along Raeburn Avenue's pavement, across the end of Alexandra Drive towards the car.
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[502.9,-426.3],[504.6,-420.6],[502.3,-413.6],[502.8,-406.5]])},
    {id:'ewell-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(EWELL_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:7,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'Douglas Road, right on to Ewell Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn right, please.',
      instructAt:p(-279.48,244.25),
      // (Set going as the car comes out of Sage Yard, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(-262,252.3),delay:0}],
      endAt:p(-206.8,218.7),
      // The end of Douglas Road, Ewell Road to the right, where the orange car comes from, and to the left, where it goes,
      // and the end of Broomfield Road opposite.
      quiet:[{x:-236,z:210,radius:16},{x:-205,z:222,radius:22},{x:-165,z:241,radius:26},{x:-272,z:193,radius:24},{x:-238,z:197,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-246,239.7)},frame:{yaw:0,pitch:22},state:'Driving up Douglas Road from the test centre.'},
        line:{pause:{kind:'stop',at:p(-238,214.3)},when:{actor:'leave-car',at:p(-217.2,217.7)},frame:{yaw:-60,pitch:28},state:'At the end of Douglas Road.'},
        clear:{pause:{kind:'stop',at:p(-238,214.3)},when:{actor:'leave-car',at:p(-271.3,191.7)},frame:{yaw:-20,pitch:28},state:'Still at the end of Douglas Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come up to Ewell Road, so the traffic on it knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Ewell Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Ewell Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Ewell Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, out of Broomfield Road opposite as well.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Ewell Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, into Broomfield Road opposite too, then go: the orange car had gone by and Ewell Road was clear both ways.'
        }
      ]
    },
    {
      id:'ewell-toucan',
      title:'Pedestrian crossing at the traffic lights',
      where:'Ewell Road, the signal crossing by Red Lion Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-36.7,298.3),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-36.7,298.3),delay:0}],
      lights:p(-7.4,313.7),
      endAt:p(15,323.8),
      // The crossing, the approach to it, and the ends of King Charles' Road and Red Lion Road either side.
      quiet:[{x:-3,z:316,radius:20},{x:-22,z:305,radius:16},{x:-44,z:328,radius:12},{x:26,z:334,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-17.8,307.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-10.4,310.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-2.6,316.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-10.4,310.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-4.9,321.6)},frame:{yaw:0,pitch:30},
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
      id:'raeburn-mini',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Ewell Road at the roundabout by Warren Drive North, left into Raeburn Avenue',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(454.9,450.4),
      // (Set going as the car comes along Ewell Road, so it comes up to the roundabout as the car does.)
      starts:[{actor:'mini-car',at:p(425.7,451.7),delay:0}],
      endAt:p(513.9,408.8),
      // The roundabout, Ewell Road up from the Tolworth Junction, where the black car comes from, Raeburn Avenue,
      // where it goes, and Warren Drive North.
      quiet:[{x:515,z:445,radius:14},{x:530,z:490,radius:24},{x:514,z:418,radius:14},{x:540,z:440,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(475.4,451.2)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout on Ewell Road.'},
        line:{pause:{kind:'stop',at:p(505,447)},when:{actor:'mini-car',at:p(517.3,462.6)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(505,447)},when:{actor:'mini-car',at:p(514.4,404.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the roundabout knows you are turning into Raeburn Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the roundabout',
              message:'Slow down for a roundabout: the black car was coming up Ewell Road from the Tolworth Junction, on your right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming up Ewell Road, on your right, was at the roundabout, going ahead across your way into Raeburn Avenue. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming up Ewell Road, on your right, was there first, going ahead in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went across. Look right again, down Ewell Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on up Raeburn Avenue and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on up Raeburn Avenue.'
        }
      ]
    },
    {
      id:'raeburn-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Raeburn Avenue, short of Elgar Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(573.2,196.5),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Raeburn Avenue.)
      starts:[],
      endAt:p(584.9,157),
      selfCancel:false,
      // The pull-up, and the Elgar Avenue crossroads ahead of it.
      quiet:[{x:585,z:157,radius:34},{x:594,z:89,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(580.1,180)},frame:{yaw:-15,pitch:28},state:'On Raeburn Avenue, the Elgar Avenue crossroads ahead.'},
        stopped:{pause:{kind:'stop',at:p(584.9,157)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well short of the Elgar Avenue crossroads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Elgar Avenue could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, short of Elgar Avenue; mirrors, then signal left.'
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
      id:'raeburn-move-off',
      turn:'right',
      title:'Moving off',
      where:'Raeburn Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(584.9,157),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'cyclist',at:p(584.9,157),delay:0}],
      endAt:p(588.3,127.2),
      quiet:[{x:585,z:157,radius:40},{x:572,z:205,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(584.9,157)},when:{actor:'cyclist',at:p(581.1,177.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(584.9,157)},when:{actor:'cyclist',at:p(588.3,135)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Raeburn Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'alexandra-turn',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Raeburn Avenue, left into Alexandra Drive',
      instruction:'Take the next road on the left, please.',
      // (Given past Edith Gardens, the road on the left before Alexandra Drive.)
      instructAt:p(522.3,-361.2),
      starts:[{actor:'mouth-pedestrian',at:p(522.3,-361.2),delay:0}],
      endAt:p(482.4,-431.1),
      // The end of Alexandra Drive, and Raeburn Avenue past it.
      quiet:[{x:505,z:-418,radius:20},{x:515,z:-430,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(516.5,-387.4)},frame:{yaw:0,pitch:22},state:'On Raeburn Avenue, Alexandra Drive ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(511.1,-407.6)},when:{actor:'mouth-pedestrian',at:p(504.6,-420.6)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Alexandra Drive.'},
        clear:{pause:{kind:'stop',at:p(511.1,-407.6)},when:{actor:'mouth-pedestrian',at:p(502.8,-406.5)},frame:{yaw:10,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for Alexandra Drive.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be on your left), then signal left for Alexandra Drive.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Alexandra Drive. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Alexandra Drive, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Alexandra Drive',
              message:'Before you turn, look into Alexandra Drive again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Alexandra Drive was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Alexandra Drive again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'hollyfield-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Hollyfield Road, left on to Ewell Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-364.6,19.7),
      // (Set going as the car comes down Hollyfield Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ewell-car',at:p(-406.1,49),delay:0}],
      // (The Ditton Road lights just past the end, held green while the car turns: the blue car goes on through them.)
      lights:p(-439.6,87.3),lightsAll:true,
      endAt:p(-428.7,98.2),
      // (And Ewell Road on through the Ditton Road lights to Douglas Road, kept quiet until the car is there: in traffic, a
      // car queued the other way at the lights stood within a hand's width of the car going by.)
      quietUntil:p(-282.1,182.7),
      // The end of Hollyfield Road and Hollyfield Road behind the line, Ewell Road to the right, where the blue car comes
      // from, and ahead through the lights; then Ewell Road to Douglas Road.
      quiet:[{x:-450,z:76,radius:16},{x:-432,z:64,radius:14},{x:-465,z:45,radius:24},{x:-475,z:10,radius:24},{x:-432,z:94,radius:16},
        {x:-405,z:122,radius:20},{x:-375,z:140,radius:20},{x:-345,z:154,radius:20},{x:-315,z:168,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-423.8,60.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Hollyfield Road.'},
        line:{pause:{kind:'stop',at:p(-443.5,74.3)},when:{actor:'ewell-car',at:p(-459.8,60.3)},frame:{yaw:-60,pitch:28},state:'At the end of Hollyfield Road.'},
        clear:{pause:{kind:'stop',at:p(-443.5,74.3)},when:{actor:'ewell-car',at:p(-428.3,98.6)},frame:{yaw:-20,pitch:28},state:'Still at the end of Hollyfield Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come up to Ewell Road, so the drivers on it know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes down Ewell Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Ewell Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Ewell Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing at the lights, or a car coming out of the junction.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Ewell Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Ewell Road was clear.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn into the test centre',
      where:'Douglas Road, right into the test centre',
      instruction:'Take the next road on the right, then turn right into the test centre, please.',
      instructAt:p(-235.4,213.5),
      // (Set going as the car comes along Ewell Road, so it comes up Douglas Road as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-263.2,191.7),delay:0}],
      endAt:p(-266.7,253.2),
      // Sage Yard, Douglas Road ahead, where the oncoming grey car comes from, and the end of Douglas Road.
      quiet:[{x:-252,z:257,radius:14},{x:-258,z:290,radius:26},{x:-270,z:330,radius:26},{x:-238,z:222,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-242.5,231.8)},frame:{yaw:0,pitch:20},state:'On Douglas Road, the test centre ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-246.4,251.5)},when:{actor:'oncoming-car',at:p(-257.7,280)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-246.4,251.5)},when:{actor:'oncoming-car',at:p(-240.9,222.4)},frame:{yaw:-30,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car coming up Douglas Road was going ahead, and it has priority over you turning right. It was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre',
              message:'Before you turn, look into the test centre\'s yard (on your right) for anyone walking across it or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming up Douglas Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the yard is clear, then turn: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
