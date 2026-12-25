import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {A320_CAR,CROSSING_PEDESTRIAN,CYCLIST,HOME_CAR,MOORFIELD_CAR,ONCOMING_CAR,RING_CAR} from './guildfordRoute1Paths';

/**
 * Guildford, Moorfield Road and Woking Road: eight challenges from the test centre off Moorfield Road, Slyfield: out on
 * to Moorfield Road, left at the Woking Road lights over the toucan crossing, round the roundabout into Woodlands Road,
 * right across oncoming traffic into Old Farm Road, pulling up and moving off there, right out of the Woking Road
 * service road on to the A320, ahead at the Woodlands Road roundabout, and right across oncoming traffic back into the
 * test centre. Chosen from the map and the published evidence (content/packs/guildford/ROUTES.md). Scene
 * guildford-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'moorfield-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-206.7,-347.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-242.2,-355.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the Woking Road lights on Moorfield Road. They are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'old-farm-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(63.1,-20.7)},when:{actor:'oncoming-car',at:p(87.4,-5.3)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Woodlands Road to turn right into Old Farm Road.'}},
  // (At the line: the hedges on the corner hide the traffic coming round from Woodlands Road until there.)
  'woking-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-286.3,-237.3)},when:{actor:'ring-car',at:p(-269.3,-252.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Woodlands Road roundabout.'}},
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(263.6,-199.7)},when:{actor:'home-car',at:p(298.2,-187.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Moorfield Road to turn right into the test centre.'}}
};

export const GUILDFORD_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'guildford-1',
  title:'Guildford: Moorfield Road and Woking Road',
  scene:'guildford-route-1',
  briefing:'Guildford, Moorfield Road and Woking Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:238.05,z:-75.65,headingDeg:18.41},
  // The test centre's way out, Moorfield Road, the Woking Road lights, the roundabout, Woodlands Road, Old Farm Road,
  // the Woking Road service road, Woking Road (A320), the roundabout and the lights again, Moorfield Road, and back in.
  through:pts([[-200,-350],[-278,-310],[-210,-231],[45,28],[-106,113],[-272,100],[-293,-185],[-278,-320],[0,-270],[255,-150],[240,-80]]),
  // The Woodlands Road roundabout, small, with bollards on its splitters: kept 0.5 m left past the bollard on the tip of
  // Woking Road's splitter on the way in. The first exit, a tight corner off the ring: kept 0.6 m right on the way off (the car's
  // body crossed the pavement's edge on the inside of the exit; more, and it touches the bollard on Woodlands Road's
  // splitter; begun sooner, the bollard on Woking Road's).
  shifts:[{from:p(-279.2,-280.2),to:p(-280.3,-274.3),left:.5},{from:p(-268.2,-258.5),to:p(-263.2,-255.9),left:-.6},
    // Pulled in to the kerb on Old Farm Road (no cars parked on that side there: room for the cyclist to pass).
    {from:p(-23.6,62.5),to:p(-46,73.5),left:.5},
    // Waiting to turn right into the test centre: kept 0.5 m left (Moorfield Road is 6 m wide; the black car coming the
    // other way keeps 0.6 m nearer its own kerb to pass).
    {from:p(242.4,-206.6),to:p(256.6,-201.8),left:.5}],
  actors:[
    {id:'moorfield-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(MOORFIELD_CAR)},
    // On the toucan crossing at the Woking Road lights, from the left kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    // Behind the car along Old Farm Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'a320-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(A320_CAR)},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(RING_CAR)},
    {id:'home-car',name:'black car',colour:'#1f2328',speed:9,path:pts(HOME_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, left on to Moorfield Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(238.4,-75.6),
      // (Set going as the car moves off, so it comes along Moorfield Road as the car reaches the line.)
      starts:[{actor:'moorfield-car',at:p(238.4,-75.6),delay:0}],
      endAt:p(245.8,-204.2),
      // The end of the way out, Moorfield Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:272,z:-195,radius:14},{x:300,z:-186,radius:18},{x:250,z:-202,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(269.5,-189.5)},when:{actor:'moorfield-car',at:p(293.4,-189)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Moorfield Road.'},
        clear:{pause:{kind:'stop',at:p(269.5,-189.5)},when:{actor:'moorfield-car',at:p(255.2,-200.7)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Moorfield Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Moorfield Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Moorfield Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Moorfield Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the white car coming along Moorfield Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be walking across the end of the road, or coming along Moorfield Road on your side.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Moorfield Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Moorfield Road was clear.'
        }
      ]
    },
    {
      id:'moorfield-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, left turn',
      where:'Moorfield Road at the Woking Road lights, over the toucan crossing and left on to Woking Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(7.5,-279.1),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-173.1,-337.6),delay:0}],
      lights:p(-230.5,-355.4),lightsAll:true,
      endAt:p(-274.6,-309.8),
      // The crossing, the junction, Woking Road south, where the car goes, and Woking Road north. (And Moorfield Road
      // on the way, narrowed by the cars parked at its kerb: a car coming the other way met the car there, each waiting
      // for the other.)
      // (And the Old Farm Road crossroads, the next challenge, cleared in good time.)
      quietUntil:p(-69.1,-141.5),
      quiet:[{x:66,z:-18,radius:16},{x:-30,z:-292,radius:28},{x:-72,z:-305,radius:22},{x:-242,z:-358,radius:12},{x:-262,z:-357,radius:18},{x:-276,z:-320,radius:14},{x:-279,z:-378,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-206.7,-347.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-242.2,-355.5)},frame:{yaw:0,pitch:30},
          state:'On Moorfield Road, the Woking Road lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(-226.5,-354.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-242.2,-356.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-226.5,-354.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-242.2,-361.5)},frame:{yaw:-10,pitch:30},
          state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to Woking Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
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
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing for anyone late across, and Woking Road for anyone late through the lights, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and Woking Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'old-farm-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Woodlands Road at the Old Farm Road crossroads, right into Old Farm Road',
      instruction:'At the crossroads, turn right, please.',
      instructAt:p(-69.1,-141.5),
      // (Set going as the direction is given, so it comes along Slyfield Green as the car comes up to wait, whatever
      // held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-69.1,-141.5),delay:0}],
      endAt:p(59.9,3.8),
      // The crossroads, Slyfield Green, where the grey car comes from, Jacobs Green, Old Farm Road, and the lane beside
      // the car, where the grey car goes.
      quiet:[{x:72,z:-15,radius:16},{x:105,z:2,radius:22},{x:80,z:-30,radius:12},{x:55,z:12,radius:14},{x:40,z:-36,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(30.4,-43.4)},frame:{yaw:0,pitch:20},state:'On Woodlands Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(63.1,-20.7)},when:{actor:'oncoming-car',at:p(87.4,-5.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Old Farm Road.'},
        clear:{pause:{kind:'stop',at:p(63.1,-20.7)},when:{actor:'oncoming-car',at:p(36.8,-37.1)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Slyfield Green towards you, going straight on over the crossroads, was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Slyfield Green towards you, going straight on, has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Old Farm Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Old Farm Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'old-farm-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Old Farm Road, past Lock Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-12.5,57.9),
      starts:[{actor:'cyclist',at:p(-12.5,57.9),delay:0}],
      endAt:p(-46,73.5),
      selfCancel:false,
      // The pull-up, and Old Farm Road behind it.
      quiet:[{x:-46,z:73,radius:34},{x:-5,z:55,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-31,65.6)},frame:{yaw:-15,pitch:28},state:'On Old Farm Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-46,73.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Lock Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'old-farm-move-off',
      turn:'right',
      title:'Moving off',
      where:'Old Farm Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-46,73.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-12.5,57.9),delay:0}],
      endAt:p(-65.5,85.6),
      quiet:[{x:-46,z:73,radius:40},{x:-5,z:55,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-46,73.5)},when:{actor:'cyclist',at:p(-36.3,65.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-46,73.5)},when:{actor:'cyclist',at:p(-66.5,86)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Old Farm Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'a320-emerge',
      turn:'right',
      title:'Emerging, turn right',
      where:'The end of the Woking Road service road, right on to Woking Road (A320)',
      instruction:'Take the next road on the left. Then at the end of the road, turn right.',
      instructAt:p(-271.6,0.3),
      // (Set going as the direction is given, so it comes down Woking Road from the roundabout as the car reaches the line.)
      starts:[{actor:'a320-car',at:p(-275,75.2),delay:0}],
      endAt:p(-304.8,-120),
      // The junction, Woking Road north, where the red car comes from, Woking Road south, where it goes, and the
      // service road behind the car.
      quiet:[{x:-305,z:-94,radius:16},{x:-299,z:-140,radius:22},{x:-303,z:-55,radius:18},{x:-283,z:-91,radius:10}],
      place:{
        line:{pause:{kind:'stop',at:p(-293.7,-92.9)},when:{actor:'a320-car',at:p(-301.3,-120.5)},frame:{yaw:-60,pitch:32},
          state:'At the end of the service road, at the edge of Woking Road.'},
        clear:{pause:{kind:'stop',at:p(-293.7,-92.9)},when:{actor:'a320-car',at:p(-304.4,-70.6)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Woking Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, you cross the near lane of Woking Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Woking Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Woking Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the red car coming down Woking Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Woking Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Woking Road was clear both ways.'
        }
      ]
    },
    {
      id:'woking-roundabout',
      title:'Roundabout, ahead',
      where:'Woking Road at the Woodlands Road roundabout, second exit, ahead on Woking Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-291.7,-201),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-291.7,-201),delay:0}],
      endAt:p(-286.2,-272.1),
      // The entry, the roundabout, Woodlands Road, where the blue car comes from, Hazel Avenue, where it goes, and
      // Woking Road north, the car's way out.
      quiet:[{x:-285,z:-240,radius:14},{x:-283,z:-258,radius:18},{x:-255,z:-250,radius:18},{x:-310,z:-262,radius:16},{x:-280,z:-285,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-288.7,-213.6)},frame:{yaw:0,pitch:22},state:'Coming up Woking Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-286.3,-237.3)},when:{actor:'ring-car',at:p(-269.3,-252.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-286.3,-237.3)},when:{actor:'ring-car',at:p(-300.5,-259.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Hazel Avenue.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Woodlands Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Woodlands Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off into Hazel Avenue and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off into Hazel Avenue.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Moorfield Road, right into the test centre\'s way in',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(173.1,-228.7),
      // (Set going as the direction is given, so it comes along Moorfield Road as the car comes up to wait.)
      starts:[{actor:'home-car',at:p(13.1,-279.8),delay:0}],
      endAt:p(262.6,-158.9),
      // The junction, Moorfield Road to the east, where the black car comes from, the way in, and the lane beside the
      // car, where the black car goes.
      quiet:[{x:272,z:-195,radius:16},{x:305,z:-184,radius:28},{x:268,z:-175,radius:14},{x:238,z:-208,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(223.3,-212.5)},frame:{yaw:0,pitch:20},state:'On Moorfield Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(263.6,-199.7)},when:{actor:'home-car',at:p(298.2,-187.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(263.6,-199.7)},when:{actor:'home-car',at:p(231.6,-208.8)},frame:{yaw:40,pitch:32},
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
              message:'The black car coming along Moorfield Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Moorfield Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the way in is clear to turn into, then go: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
