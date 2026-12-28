import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EMERGE_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './belvedereRoute1Paths';

/**
 * Belvedere, Knee Hill and Abbey Road: eight challenges from the test centre on the one-way service road beside
 * Woolwich Road, Belvedere: left out of the service road on to Woolwich Road, the zebra crossing by New Road, right at
 * the Knee Hill lights, ahead at the Knee Hill roundabout by Harrow Manorway, pulling up and moving off on Abbey Road,
 * right out of Abbey Crescent on to Picardy Road, and ahead at the Picardy Road mini-roundabout into Nuxley Road; back
 * by Albert Road. Chosen from the map and the published evidence (content/packs/belvedere-london/ROUTES.md). Scene
 * belvedere-london-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: Woolwich Road comes in from behind on the right, in view only over the shoulder at the end.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(432.5,271.6)},when:{actor:'leave-car',at:p(458.7,261.6)},frame:{yaw:-110,pitch:40,shift:-4},
    state:'At the end of the test centre\'s one-way service road, at the edge of Woolwich Road.'}},
  'woolwich-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-557,551.6)},when:{actor:'zebra-pedestrian',at:p(-582.2,555)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Woolwich Road, the zebra crossing just ahead.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'knee-hill-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(-894.3,547.8)},when:{actor:'oncoming-car',at:p(-969.2,543.9)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Knee Hill lights on green.'}},
  // (At the line: the roundabout's island and the Harrow Manorway flyover's piers hide the traffic coming round until there.)
  'knee-hill-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-975,-235.7)},when:{actor:'ring-car',at:p(-960.8,-246.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Knee Hill roundabout.'}},
  // (At the line: the houses on the corner hide Picardy Road to the right until there.)
  'abbey-crescent-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(965.7,-256)},when:{actor:'emerge-car',at:p(968.6,-236.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Abbey Crescent.'}},
  // (At the line: the corner hides the A206 to the right until there.)
  'picardy-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(867.9,217.8)},when:{actor:'mini-car',at:p(846.6,229.9)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const BELVEDERE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'belvedere-london-1',
  title:'Belvedere: Knee Hill and Abbey Road',
  scene:'belvedere-london-route-1',
  briefing:'Belvedere, Knee Hill and Abbey Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:504.95,z:279.39,headingDeg:275.2},
  // The service road and Woolwich Road west, the zebra, the Knee Hill lights, Knee Hill and its roundabout, Abbey Wood
  // Road and Abbey Road, Gilbert Road, St Augustine's Road, Heron Hill, Upper Abbey Road, Abbey Crescent, Picardy Road,
  // the mini-roundabout, Nuxley Road, Albert Road and the service road again.
  through:pts([[-182,514],[-635,555],[-940,200],[-993,-350],[-910,-387],[-435,-434],[319,-479],[580,-440],[515,-310],[711,-296],[969.8,-150],
    [898,80],[822,301],[607,469],[563,351],[480,277]]),
  // Pulled in to the kerb on Abbey Road, between Carrill Way and Elstree Gardens (no cars parked along this stretch:
  // room for the cyclist to pass); the line taken 1.8 m right before the sharp bend off the Knee Hill roundabout (driven, the
  // car's middle ran over the pavement on its left); and up to 2 m left round the tight corner from Knee Hill into
  // Abbey Wood Road (as planned, it cut over the inside corner's pavement and its street name posts).
  shifts:[{from:p(944.2,-255.1),to:p(950.2,-252.8),left:-.6},{from:p(-275.4,-459),to:p(-255.6,-461.7),left:.5},
    {from:p(-996.5,-376),to:p(-984,-391.5),left:2},{from:p(634.4,533.6),to:p(624.6,540.2),left:.4}],
  // (Left out of Heron Hill into Upper Abbey Road: a bus at the line there, just past a bend, stood with its nose where the car turns in. Each
  // waited for the other, 47 s.)
  clear:[{x:530,z:-288,radius:16,from:p(608,-484),to:p(535.3,-289.2)}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    // On the zebra on Woolwich Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-582,557],[-582.75,546.8]])},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:8,path:pts(ONCOMING_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Along Abbey Road from behind the car at the kerb, past it, and on towards Gilbert Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(EMERGE_CAR)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s one-way service road, left on to Woolwich Road',
      instruction:'When you\'re ready, drive along to the end of the road and turn left, please.',
      // (The start of the car's planned line: the route comes back along the service road past it at the end.)
      instructAt:p(504.98,279.09),
      // (Set going as the car sets off, so it comes along Woolwich Road as the car reaches the end of the service road.)
      starts:[{actor:'leave-car',at:p(495,278.3),delay:0}],
      endAt:p(380.5,271.5),
      // The end of the service road, Woolwich Road behind on the right, where the orange car comes from, and ahead, where
      // it goes.
      quiet:[{x:430,z:270,radius:16},{x:470,z:258,radius:22},{x:520,z:250,radius:24},{x:385,z:272,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(450.2,274.1)},frame:{yaw:0,pitch:22},state:'Driving along the test centre\'s one-way service road.'},
        line:{pause:{kind:'stop',at:p(432.5,271.6)},when:{actor:'leave-car',at:p(458.7,261.6)},frame:{yaw:-110,pitch:26},state:'At the end of the service road.'},
        clear:{pause:{kind:'stop',at:p(432.5,271.6)},when:{actor:'leave-car',at:p(394.4,271.3)},frame:{yaw:-40,pitch:26},state:'Still at the end of the service road.'}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Woolwich Road from behind on the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Woolwich Road from behind on the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of the service road, or overtaking towards you on Woolwich Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Woolwich Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Woolwich Road was clear.'
        }
      ]
    },
    {
      id:'woolwich-zebra',
      title:'Zebra crossing',
      where:'Woolwich Road, the zebra crossing by New Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-477.2,545.6),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-532,549.7),delay:0}],
      endAt:p(-616,559.2),
      // (The zebra and the approach the car comes along: not Woolwich Road beyond it, where traffic coming the other way
      // queues for the pedestrian.)
      quiet:[{x:-576,z:552,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-557,551.6)},frame:{yaw:0,pitch:22},state:'On Woolwich Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-573.9,552.9)},when:{actor:'zebra-pedestrian',at:p(-582.2,555)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-573.9,552.9)},when:{actor:'zebra-pedestrian',at:p(-582.65,548.2)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Pedestrian crossings',title:'Did not slow for the crossing',
              message:'Someone was stepping on to the zebra crossing. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was stepping on to the zebra. Speeding up to get over first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'zebra'},
          explain:'Interior mirror, then slow down: the pedestrian was stepping on to the zebra crossing.'
        },
        {
          id:'zebra',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on to the zebra with someone crossing',
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the zebra crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'knee-hill-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Woolwich Road at the Knee Hill lights, right into Knee Hill',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-805.7,552.7),
      // (Set going as the car comes up to the lights. Asked about 44 m short of where the two would meet, it is still 7 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'oncoming-car',at:p(-824.5,551.9),delay:0}],
      lights:p(-904.4,547.8),lightsAll:true,
      endAt:p(-932,508.8),
      // The junction, Bostall Hill opposite, where the grey car comes from, Woolwich Road behind the car, where it goes,
      // Brampton Road and Knee Hill.
      quiet:[{x:-918,z:546,radius:24},{x:-975,z:545,radius:32},{x:-870,z:545,radius:26},{x:-918,z:578,radius:18},{x:-930,z:515,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-875.6,548.9)},frame:{yaw:0,pitch:20},state:'Approaching the Knee Hill lights on green.'},
        centre:{pause:{kind:'stop',at:p(-914.8,547.6)},when:{actor:'oncoming-car',at:p(-948,541.8)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-914.8,547.6)},when:{actor:'oncoming-car',at:p(-888,541.2)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming down Bostall Hill opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Bostall Hill opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Knee Hill',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Bostall Hill and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Knee Hill is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'knee-hill-roundabout',
      title:'Roundabout, ahead',
      where:'Knee Hill at the roundabout by Harrow Manorway, second exit, ahead on Knee Hill',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-984.3,-140.5),
      // (Set going as the car comes up Knee Hill, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-983.4,-160.4),delay:0}],
      endAt:p(-992,-328.2),
      // The entry, the roundabout's east and south sides, where the black car comes round from Harrow Manorway, Harrow
      // Manorway's way in, and McLeod Road, where the black car goes; the car's way out on Knee Hill.
      quiet:[{x:-975,z:-236,radius:14},{x:-958,z:-247,radius:14},{x:-936,z:-268,radius:16},{x:-934,z:-305,radius:22},{x:-1000,z:-273,radius:16},
        {x:-1030,z:-268,radius:18},{x:-988,z:-300,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-976.9,-219.9)},frame:{yaw:0,pitch:22},state:'Coming up Knee Hill, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-975,-235.7)},when:{actor:'ring-car',at:p(-960.8,-246.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-975,-235.7)},when:{actor:'ring-car',at:p(-1012.9,-271.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, McLeod Road.'}},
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
              message:'The black car coming round the roundabout from Harrow Manorway, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Harrow Manorway, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on to McLeod Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on to McLeod Road.'
        }
      ]
    },
    {
      id:'abbey-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Abbey Road, between Carrill Way and Elstree Gardens',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-354.7,-448),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on Abbey Road.)
      starts:[],
      endAt:p(-255.6,-461.7),
      selfCancel:false,
      // The pull-up, and the mouth of Carrill Way behind it.
      quiet:[{x:-256,z:-462,radius:34},{x:-330,z:-452,radius:30},{x:-405,z:-436,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-305.2,-454.9)},frame:{yaw:-15,pitch:28},state:'On Abbey Road, past Carrill Way.'},
        stopped:{pause:{kind:'stop',at:p(-255.6,-461.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Carrill Way, well clear of its mouth and of Elstree Gardens ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Carrill Way; mirrors, then signal left.'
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
      id:'abbey-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Abbey Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-255.6,-461.7),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-255.6,-461.7),delay:0}],
      endAt:p(-230.9,-465.4),
      quiet:[{x:-256,z:-462,radius:40},{x:-320,z:-453,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-255.6,-461.7)},when:{actor:'cyclist',at:p(-270.2,-457.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-255.6,-461.7)},when:{actor:'cyclist',at:p(-238.1,-463.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Abbey Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'abbey-crescent-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Abbey Crescent, right on to Picardy Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(893.8,-263.9),
      // (Set going as the car comes along Abbey Crescent, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(903.6,-262.1),delay:0}],
      endAt:p(969.2,-201.2),
      // The junction, Picardy Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:968,z:-254,radius:18},{x:967,z:-225,radius:22},{x:969,z:-185,radius:26},{x:992,z:-283,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(933.2,-257.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Abbey Crescent.'},
        line:{pause:{kind:'stop',at:p(965.7,-256)},when:{actor:'emerge-car',at:p(968.6,-236.2)},frame:{yaw:-60,pitch:28},state:'At the end of Abbey Crescent.'},
        clear:{pause:{kind:'stop',at:p(965.7,-256)},when:{actor:'emerge-car',at:p(989.9,-280.3)},frame:{yaw:-20,pitch:28},state:'Still at the end of Abbey Crescent.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Picardy Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Picardy Road, which you cross, comes up the hill from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Picardy Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Picardy Road from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Picardy Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Picardy Road was clear both ways.'
        }
      ]
    },
    {
      id:'picardy-mini',
      title:'Mini-roundabout, ahead',
      where:'Picardy Road at the mini-roundabout by Erith Road, second exit, ahead into Nuxley Road',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(893.5,147.4),
      // (Set going as the car comes down Picardy Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(889.2,160.4),delay:0}],
      endAt:p(838.5,272.5),
      // The mini-roundabout, Woolwich Road to the right, where the green car comes from, Erith Road, where it goes (and
      // from where traffic comes round towards the car: further out), Essenden Road and Nuxley Road.
      quiet:[{x:862,z:225,radius:20},{x:820,z:233,radius:28},{x:900,z:230,radius:24},{x:945,z:237,radius:30},{x:848,z:214,radius:12},
        {x:845,z:258,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(877.4,194.7)},frame:{yaw:0,pitch:22},state:'Coming down Picardy Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(867.9,217.8)},when:{actor:'mini-car',at:p(846.6,229.9)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(867.9,217.8)},when:{actor:'mini-car',at:p(887.8,230)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Erith Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: the drivers waiting on the A206 would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming along the A206, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along the A206, on your right, was at the mini-roundabout, going across your way on to Erith Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along the A206, on your right, was there first, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went across. Look right again, along the A206, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on along Erith Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on along Erith Road.'
        }
      ]
    }
  ]
},BEFORE));
