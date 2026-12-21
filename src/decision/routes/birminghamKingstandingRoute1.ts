import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,ONCOMING_CAR,RED_CAR,RING_CAR,WAITING_CAR} from './birminghamKingstandingRoute1Paths';

/**
 * Birmingham (Kingstanding), Dyas Road and Warren Farm Road: eight challenges from the test centre on Birdbrook Road:
 * out by Rodlington Avenue and left on to Birdbrook Road, ahead at the Dyas Road lights over the signal crossing, right
 * at the Warren Farm Road mini-roundabout into Dulwich Road, right at the Plumstead Road crossroads across oncoming
 * traffic, pulling up and moving off on Chingford Road, right at the lights out of Warren Farm Road on to Hawthorn
 * Road, and right (third exit) at the Dyas Road roundabout on to Birdbrook Road, back to Rodlington Avenue. Chosen from
 * the map and the published evidence (content/packs/birmingham-kingstanding/ROUTES.md). Scene
 * birmingham-kingstanding-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'dyas-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-161.6,-31.2)},lights:'red',when:{actor:'dyas-pedestrian',at:p(-135.2,-27)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the lights on Dyas Road. They are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'plumstead-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(434.8,100.7)},when:{actor:'oncoming-car',at:p(455.7,100.3)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Dulwich Road to turn right into Plumstead Road.'}},
  // (At the line: the island and the houses on the corner hide the traffic coming round from Birdbrook Road until there.)
  'birdbrook-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-476.4,-229.4)},when:{actor:'ring-car',at:p(-490.8,-246.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Dyas Road roundabout.'}}
};

export const BIRMINGHAM_KINGSTANDING_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-kingstanding-1',
  title:'Birmingham (Kingstanding): Dyas Road and Warren Farm Road',
  scene:'birmingham-kingstanding-route-1',
  briefing:'Birmingham (Kingstanding), Dyas Road and Warren Farm Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-444,z:-300,headingDeg:354},
  // The test centre's way out, Rodlington Avenue, Birdbrook Road, the Dyas Road roundabout, Dyas Road, the lights at
  // Kingstanding Road, Hawthorn Road, Warren Farm Road, the mini-roundabout, Dulwich Road, Plumstead Road, Chingford
  // Road, Warren Farm Road, the lights again, Dyas Road, the roundabout, Birdbrook Road and Rodlington Avenue.
  through:pts([[-485,-270],[-305,-95],[45,-45],[235,72],[395,102],[485,180],[425,330],[145,120],[-25,-20],[-80,18],[-355,-140],[-480,-300],[-425,-329]]),
  // The first exit at the Dyas Road roundabout, a small one with bollards on its splitters: the car's line kept 0.45 m
  // left between the entry's bollards, then 1 m right on the way off (the car's body crossed the pavement's edge on
  // the inside of the exit). Then pulled in to the kerb on Chingford Road (no cars parked either side there: room for
  // the cyclist to pass).
  shifts:[{from:p(-488.1,-255.9),to:p(-490.2,-251.5),left:.45},{from:p(-483.4,-241.5),to:p(-482.4,-239.6),left:-1},{from:p(292.7,260.8),to:p(274.6,243.5),left:.5},
    // The sharp right out of Warren Farm Road at the lights, a one-lane way: kept 0.6 m left round it (the car's body
    // crossed the pavement's edge on the inside of the turn).
    {from:p(-63.7,18),to:p(-67.8,27.6),left:.6},
    // Back into the Dyas Road roundabout: kept 1.5 m left past the bollard on the tip of Dyas Road's splitter, on to the ring.
    {from:p(-465.6,-224.3),to:p(-488.2,-229.2),left:1.5}],
  actors:[
    {id:'leave-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LEAVE_CAR)},
    // On the crossing at the Dyas Road stop line, from the left kerb across the car's lane, on the red.
    {id:'dyas-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-135.4,-28.6],[-134.6,-21.2],[-132.2,-20.6]])},
    {id:'waiting-car',name:'red car',colour:'#b91c1c',speed:7,waits:true,path:pts(WAITING_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    // Behind the car along Chingford Road, past it at the kerb, and on towards Charlton Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'red-car',name:'black car',colour:'#1f2328',speed:8,waits:true,yields:true,path:pts(RED_CAR)},
    {id:'ring-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The end of Rodlington Avenue, left on to Birdbrook Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(-444,-299.9),
      // (Set going as the car moves off, so it comes down Birdbrook Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(-444,-299.9),delay:0}],
      endAt:p(-480,-289),
      // The end of Rodlington Avenue, Birdbrook Road to the right, where the white car comes from, and to the left down
      // to the roundabout, where it goes.
      quiet:[{x:-478,z:-326,radius:14},{x:-482,z:-355,radius:18},{x:-480,z:-295,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(-472.3,-324.5)},when:{actor:'leave-car',at:p(-480.1,-343.9)},frame:{yaw:-60,pitch:32},
          state:'At the end of Rodlington Avenue, at the edge of Birdbrook Road.'},
        clear:{pause:{kind:'stop',at:p(-472.3,-324.5)},when:{actor:'leave-car',at:p(-478,-296.6)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Birdbrook Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Birdbrook Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Birdbrook Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Birdbrook Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the white car coming down Birdbrook Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be walking across the end of the road, or coming up Birdbrook Road on your side.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Birdbrook Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Birdbrook Road was clear.'
        }
      ]
    },
    {
      id:'dyas-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Dyas Road at the Kingstanding Road lights, ahead over the signal crossing into Hawthorn Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-337.7,-127.9),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'dyas-pedestrian',at:p(-178.1,-38.3),delay:0}],
      lights:p(-135,-24.8),
      endAt:p(-61.3,6.2),
      // (And the short one-way pair where Warren Farm Road leaves Hawthorn Road, kept quiet until the car is through
      // it: a car turning into it met the car at its corner, each waiting for the other.)
      quietUntil:p(-41.5,-13.8),
      // The crossing at the stop line, the approach along Dyas Road, the way over Kingstanding Road, and the corner of
      // Warren Farm Road.
      quiet:[{x:-135,z:-25,radius:22},{x:-162,z:-31,radius:16},{x:-100,z:-4,radius:18},{x:-62,z:9,radius:18},{x:-40,z:-14,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-161.6,-31.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-140.5,-25.9)},lights:'red',when:{actor:'dyas-pedestrian',at:p(-135.2,-27)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-140.5,-25.9)},lights:'red',when:{actor:'dyas-pedestrian',at:p(-134.6,-21.2)},frame:{yaw:0,pitch:30},
          state:'Still at the lights.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing.'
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
      id:'warren-farm-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Warren Farm Road at the Cranbourne Road mini-roundabout, right into Dulwich Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(52.9,-45.6),
      // (Seen waiting at Cranbourne Road's line from the approach; set going once the car is round.)
      starts:[{actor:'waiting-car',at:p(130.6,-35),delay:1}],
      endAt:p(135,-26),
      // The mini-roundabout, Cranbourne Road, where the red car waits, Warren Farm Road east, where it goes, and Dulwich
      // Road, the way off.
      quiet:[{x:117,z:-64,radius:16},{x:113,z:-85,radius:14},{x:140,z:-70,radius:14},{x:128,z:-40,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(93.3,-57.8)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'On Warren Farm Road at the mini-roundabout. Nothing is coming from the right; a car waits at Cranbourne Road, ahead on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','look-right','look-left','give-way','go'],
          neutral:['mirror-left','look-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the red car waiting at Cranbourne Road knows you are going round in front of it into Dulwich Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the mini-roundabout: traffic coming from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming from the right. The red car waiting at Cranbourne Road, on your left, gives way to you: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','look-right','go'],['mirror-interior','mirror-right','signal-right','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and right mirrors, signal right, look right, then carry on without stopping: nothing was coming from the right, and the red car waiting on your left gives way to you.'
        }
      ]
    },
    {
      id:'plumstead-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Dulwich Road at the Plumstead Road crossroads, right into Plumstead Road',
      instruction:'At the crossroads, turn right, please.',
      instructAt:p(368.6,101.8),
      // (Set going before the direction is given, so it comes along Dulwich Road as the car comes up to wait, whatever
      // held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(289.7,90),delay:0}],
      endAt:p(461.5,122.6),
      // (And Plumstead Road and the bend into Chingford Road kept quiet until the car is round it: narrow with cars
      // parked, a car coming the other way met the car face to face on the bend.)
      quietUntil:p(464.4,285.3),
      // The crossroads, Dulwich Road to the east, where the grey car comes from, Plumstead Road both ways, and the lane
      // beside the car, where the grey car goes.
      quiet:[{x:454,z:100,radius:20},{x:530,z:76,radius:30},{x:470,z:130,radius:16},{x:440,z:75,radius:14},{x:410,z:104,radius:16},
        {x:483,z:180,radius:25},{x:505,z:215,radius:22},{x:488,z:248,radius:22},{x:470,z:275,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(403.3,103)},frame:{yaw:0,pitch:20},state:'On Dulwich Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(434.8,100.7)},when:{actor:'oncoming-car',at:p(455.7,100.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Plumstead Road.'},
        clear:{pause:{kind:'stop',at:p(434.8,100.7)},when:{actor:'oncoming-car',at:p(418.5,104.9)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Dulwich Road towards you, going straight on over the crossroads, was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Dulwich Road towards you, going straight on, has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Plumstead Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Plumstead Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'chingford-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Chingford Road, north-west of Plumstead Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(302.1,269.7),
      starts:[{actor:'cyclist',at:p(302.1,269.7),delay:0}],
      endAt:p(274.6,243.5),
      selfCancel:false,
      // The pull-up, and Chingford Road behind it.
      quiet:[{x:275,z:244,radius:34},{x:315,z:282,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(286.9,255.2)},frame:{yaw:-15,pitch:28},state:'On Chingford Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(274.6,243.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions on Chingford Road.'}},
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
      id:'chingford-move-off',
      turn:'right',
      title:'Moving off',
      where:'Chingford Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(274.6,243.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(302.1,269.7),delay:0}],
      endAt:p(251.5,221.4),
      quiet:[{x:275,z:244,radius:40},{x:315,z:282,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(274.6,243.5)},when:{actor:'cyclist',at:p(285.1,250.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(274.6,243.5)},when:{actor:'cyclist',at:p(254.8,224.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Chingford Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'warren-farm-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Warren Farm Road at the Hawthorn Road lights, right on to Hawthorn Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-6.7,-24.6),
      // (Seen held at its red light from the approach; set going once the car is round and away.)
      starts:[{actor:'red-car',at:p(-78.8,25.1),delay:3}],
      lights:p(-63.4,14.5),
      endAt:p(-78.8,25.1),
      // (And Hawthorn Road on through the Dyas Road lights, kept quiet until the car is past them: with traffic, a cyclist
      // drew up 0.19 m beside the car held there.)
      quietUntil:p(-164.95,-30.69),
      // The lights, Hawthorn Road to the left, where the black car waits at red, Hawthorn Road ahead, the way on, and the
      // Dyas Road lights beyond.
      quiet:[{x:-63,z:15,radius:16},{x:-48,z:52,radius:18},{x:-80,z:25,radius:14},{x:-118,z:-8,radius:16},{x:-140,z:-19,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-48.6,-8.5)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'On Warren Farm Road, coming to the lights. They are green; a car waits at red on Hawthorn Road, ahead on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','look-right','look-left','slow-down','give-way','go'],
          neutral:['mirror-left','look-right','slow-down'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the lights knows you are turning on to Hawthorn Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left as you turn: Hawthorn Road\'s traffic comes from your left, and you need to know it has stopped for its red light.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green for you and the black car on Hawthorn Road was stopped at its red: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','look-left','go'],['mirror-right','mirror-interior','signal-right','look-left','go'],['mirror-interior','mirror-right','signal-right','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and right mirrors, signal right, look left, then turn without stopping: the lights were green for you and the black car on Hawthorn Road was held at red.'
        }
      ]
    },
    {
      id:'birdbrook-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Dyas Road at the Birdbrook Road roundabout, right (third exit) on to Birdbrook Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-393.6,-177.5),
      // (Set going as the direction is given, from 110 m back up Birdbrook Road: paced to come round as the car stops at
      // the line.)
      starts:[{actor:'ring-car',at:p(-393.6,-177.5),delay:0}],
      endAt:p(-482.3,-277.4),
      // The entry, the roundabout, Birdbrook Road to the north, where the blue car comes from, Birdbrook Road south,
      // where it goes, and Dyas Road west.
      quiet:[{x:-488,z:-237,radius:20},{x:-481,z:-285,radius:20},{x:-503,z:-205,radius:14},{x:-510,z:-245,radius:12},{x:-468,z:-225,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-442.8,-212.1)},frame:{yaw:0,pitch:22},state:'Approaching the Dyas Road roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-476.4,-229.4)},when:{actor:'ring-car',at:p(-490.8,-246.1)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-476.4,-229.4)},when:{actor:'ring-car',at:p(-491,-223.8)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Birdbrook Road south or Dyas Road west.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Birdbrook Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Birdbrook Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off down Birdbrook Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off down Birdbrook Road.'
        }
      ]
    }
  ]
},BEFORE));
