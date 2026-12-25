import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MINI_CAR,ONCOMING_CAR,RING_CAR} from './gillinghamRoute4Paths';

/**
 * Gillingham route 4, London Road and Woodside: eight challenges from the test centre on Courteney Road, north to the
 * Bowaters roundabout and right at its lights (fourth exit) on to London Road, over its signal crossing, east to
 * Rainham and right at the lights into Maidstone Road, south over its mini-roundabouts and right at the Woodside
 * mini-roundabout, Woodside and its zebra, north up Hoath Lane (pulling up and moving off), the Hoath Way roundabout
 * (third exit), Hoath Way north and the Bowaters roundabout back to Courteney Road. Chosen from the map and the
 * published evidence (content/packs/gillingham/ROUTES.md). Scene gillingham-route-4 (OpenStreetMap). A practice route,
 * not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  'bowaters-out':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-803.2,-813)},lights:'red',when:{actor:'bowaters-pedestrian',at:p(-802.9,-858)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Courteney Road at 30 mph, the Bowaters roundabout\'s lights ahead. They are red.'}},
  'london-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-511.8,-852.0)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-441.9,-836.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On London Road at 30 mph. The crossing\'s lights are red.'}},
  'rainham-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(753.6,-511.6)},when:{actor:'oncoming-car',at:p(786.6,-499.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right into Maidstone Road. The lights are green.'}},
  'woodside-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-87.4,885.9)},when:{actor:'mini-car',at:p(-109.4,894.6)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'woodside-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-349.0,868.4)},when:{actor:'zebra-pedestrian',at:p(-402.2,864.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Woodside, the zebra crossing just ahead.'}},
  'hoath-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-878.0,161.3)},when:{actor:'ring-car',at:p(-882.9,141.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Hoath Way roundabout.'}}
};

export const GILLINGHAM_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'gillingham-4',
  title:'Gillingham: London Road and Woodside',
  scene:'gillingham-route-4',
  briefing:'Gillingham, London Road and Woodside: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-844,z:-518,headingDeg:275},
  // The test centre's way out, Courteney Road, the roundabout by Tesco, the Bowaters roundabout, London Road to Rainham,
  // Maidstone Road, Woodside, Hoath Lane, the Hoath Way roundabout, Hoath Way, the Bowaters roundabout and Courteney
  // Road, ending short of the roundabout by Tesco as routes 1 to 3 do.
  through:pts([[-864,-604],[-826,-718],[-563,-864],[264,-657],[770,-506],[-97,897],[-401,861],[-806,809],[-857,443],[-820,159],[-904,-351],[-862,-813],[-840,-761]]),
  // Pulled in to the kerb on Hoath Lane.
  shifts:[{from:p(-855.4,619.9),to:p(-861.3,580.4),left:.5}],
  actors:[
    // On the crossing over Courteney Road at the Bowaters roundabout's lights, from the kerb on the car's left, on the red.
    {id:'bowaters-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-803.9,-856.8],[-798.5,-862.8]])},
    // On the London Road signal crossing, from the kerb on the car's left, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-441.3,-838.4],[-444.5,-826.8]])},
    {id:'oncoming-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(ONCOMING_CAR)},
    {id:'mini-car',name:'green car',colour:'#15803d',speed:7,path:pts(MINI_CAR),signals:[{from:p(-160,889),to:p(-94.8,905.6),side:'right'}]},
    // Waiting at the Woodside zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-402.4,865.6],[-401.0,855.6]])},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'bowaters-out',
      turn:'right',
      title:'Roundabout at the traffic lights, pedestrian crossing',
      where:'Courteney Road at the Bowaters roundabout, right (fourth exit) on to London Road',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(-828.8,-737.6),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'bowaters-pedestrian',at:p(-803.2,-813),delay:0}],
      // (The whole set held green once the pedestrian is across: the ring's own lights are on the car's way round.)
      lights:p(-796.4,-855.5),lightsAll:true,
      endAt:p(-792.8,-933.3),
      // Courteney Road at the stop line, the crossing and the ring beyond it.
      quiet:[{x:-798,z:-855,radius:14},{x:-820,z:-859,radius:14},{x:-845,z:-841,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-803.2,-813)},lights:'red',frame:{yaw:0,pitch:24},state:'On Courteney Road at 30 mph, the Bowaters roundabout\'s lights ahead.'},
        line:{pause:{kind:'stop',at:p(-795.7,-852.4)},lights:'red',when:{actor:'bowaters-pedestrian',at:p(-802.9,-858)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-795.7,-852.4)},when:{actor:'bowaters-pedestrian',at:p(-799.2,-862)},frame:{yaw:0,pitch:30},
          state:'Still at the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the drivers behind and round it know you are going on past the first three exits.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across the way in. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down'],['mirror-interior','mirror-right','slow-down','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, and slow down: the lights were red.'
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
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways, and right round the roundabout, before you move off.'}},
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
      id:'london-road-crossing',
      title:'Pedestrian crossing',
      where:'London Road, the signal crossing short of Marshall Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-579.5,-869.9),
      // (Set going as the car comes up to the crossing, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-511.8,-852.0),delay:0}],
      lights:p(-447.1,-833.6),
      endAt:p(-395.3,-823.5),
      // The crossing, London Road before it and beyond.
      quiet:[{x:-443,z:-833,radius:24},{x:-470,z:-840,radius:14},{x:-415,z:-826,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-511.8,-852.0)},lights:'red',frame:{yaw:0,pitch:24},state:'On London Road at 30 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-450.8,-836.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-441.9,-836.1)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-450.8,-836.5)},when:{actor:'crossing-pedestrian',at:p(-444.0,-828.5)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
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
      id:'rainham-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'London Road at the Rainham lights, right into Maidstone Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(605.8,-546.9),
      // (Set going as the car comes to wait, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(703.0,-523.6),delay:0}],
      // (The whole set held green: its other stop lines lie on the car's way across.)
      lights:p(745.8,-511.7),lightsAll:true,
      endAt:p(720.6,-408.7),
      // The junction, High Street opposite, where the oncoming car comes from, and the mouth of Maidstone Road.
      quiet:[{x:752,z:-500,radius:22},{x:790,z:-497,radius:20},{x:760,z:-475,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(703.0,-523.6)},frame:{yaw:0,pitch:20},state:'Approaching the Rainham lights on green.'},
        centre:{pause:{kind:'stop',at:p(753.6,-511.6)},when:{actor:'oncoming-car',at:p(786.6,-499.5)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(753.6,-511.6)},when:{actor:'oncoming-car',at:p(725.5,-514.7)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction.'}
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'Green does not give you priority over oncoming traffic going ahead. The grey car coming along High Street opposite, going ahead, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the grey car coming along High Street opposite was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Maidstone Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Maidstone Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'woodside-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Maidstone Road, right at the mini-roundabout into Woodside',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-69.5,829.3),
      starts:[{actor:'mini-car',at:p(-59.7,816.3),delay:0}],
      endAt:p(-130.6,894.7),
      // The mini-roundabout, Woodside to the right, where the green car comes from, and Maidstone Road south, where it goes.
      quiet:[{x:-96,z:897,radius:14},{x:-125,z:893,radius:20},{x:-80,z:860,radius:16},{x:-100,z:925,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-74.5,846.0)},frame:{yaw:0,pitch:22},state:'On Maidstone Road at 25 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-87.4,885.9)},when:{actor:'mini-car',at:p(-109.4,894.6)},frame:{yaw:-50,pitch:30},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-87.4,885.9)},when:{actor:'mini-car',at:p(-101,929.2)},frame:{yaw:-20,pitch:30},state:'Still at the give way line.'}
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
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Woodside.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right, here out of Woodside.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming out of Woodside, on your right, was signalling right: it was going round the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming out of Woodside, on your right, was signalling right, round the mini-roundabout across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, into Woodside, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Maidstone Road and nothing more was coming out of Woodside: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone round and nothing more was coming out of Woodside.'
        }
      ]
    },
    {
      id:'woodside-zebra',
      title:'Zebra crossing',
      where:'Woodside, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-299.4,874.4),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-349.0,868.4),delay:0}],
      endAt:p(-448.3,856.4),
      // (The zebra and the approach the car comes along: not Woodside beyond it, where traffic coming the other way
      // queues for the pedestrian.)
      quiet:[{x:-392,z:861,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-349.0,868.4)},frame:{yaw:0,pitch:22},state:'On Woodside at 25 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-392.7,863.2)},when:{actor:'zebra-pedestrian',at:p(-402.2,864.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-392.7,863.2)},when:{actor:'zebra-pedestrian',at:p(-401.2,857.1)},frame:{yaw:0,pitch:30},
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
      id:'hoath-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hoath Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-833.6,696.8),
      starts:[{actor:'cyclist',at:p(-833.6,696.8),delay:0}],
      endAt:p(-861.3,580.4),
      selfCancel:false,
      // The pull-up, and Hoath Lane behind it.
      quiet:[{x:-861.3,z:580.4,radius:34},{x:-843.9,z:658.1,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-855.4,619.9)},frame:{yaw:-15,pitch:28},state:'On Hoath Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-861.3,580.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the side road could not see past you.'}},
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
      id:'hoath-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hoath Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-861.3,580.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-833.6,696.8),delay:0}],
      endAt:p(-864.2,481.0),
      quiet:[{x:-861.3,z:580.4,radius:50},{x:-866.6,z:500.9,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-861.3,580.4)},when:{actor:'cyclist',at:p(-856.7,597.0)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-861.3,580.4)},when:{actor:'cyclist',at:p(-862.4,549.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Hoath Lane and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'hoath-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Hoath Lane at the Hoath Way roundabout, right (third exit) on to Hoath Way north',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-836.7,158.9),
      starts:[{actor:'ring-car',at:p(-829.8,160.3),delay:0}],
      endAt:p(-916.7,36.8),
      // The entry, the roundabout to the right, where the black car comes round from Hoath Way (north), and the way round.
      quiet:[{x:-883,z:150,radius:12},{x:-893,z:126,radius:14},{x:-912,z:118,radius:14},{x:-893,z:174,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-854.0,154.5)},frame:{yaw:0,pitch:22},state:'Approaching the Hoath Way roundabout.'},
        line:{pause:{kind:'stop',at:p(-878.0,161.3)},when:{actor:'ring-car',at:p(-882.9,141.5)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-878.0,161.3)},when:{actor:'ring-car',at:p(-895.4,179.3)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving on Hoath Way south or the link to Hempstead Road.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Hoath Way (north), on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Hoath Way (north), on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on Hoath Way south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on Hoath Way south.'
        }
      ]
    }
  ]
},BEFORE));
