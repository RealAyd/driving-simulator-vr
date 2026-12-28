import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BORDERS_PEDESTRIAN,CHURCH_HILL_PEDESTRIAN,CYCLIST,HIGH_ROAD_CAR,MINI_CAR,ONCOMING_CAR,TRAPS_CAR} from './loughtonLondonRoute1Paths';

/**
 * Loughton (London), Church Hill and Border's Lane: eight challenges on a loop from the test centre on High Road: someone stepping out on Church Hill, right at the mini-roundabout into Rectory Lane, pulling up and moving off on Rectory Lane, right at the Chigwell Lane lights into Border's Lane across oncoming traffic, the signal crossing on Border's Lane, ahead at the mini-roundabout on to Traps Hill, and right out of Traps Hill on to High Road. Chosen from the map and the published evidence (content/packs/loughton-london/ROUTES.md). Scene loughton-london-route-1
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'rectory-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-123.0,-485.5)},when:{actor:'mini-car',at:p(-98.0,-488.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'chigwell-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(819.5,458.4)},when:{actor:'oncoming-car',at:p(858.7,533.7)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Chigwell Lane lights on green.'}},
  'borders-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(234.1,362.4)},lights:'red',when:{actor:'borders-pedestrian',at:p(197.2,353.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Border\'s Lane, the signal crossing just ahead, at red.'}},
  'traps-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-86.8,401.1)},when:{actor:'traps-car',at:p(-124.3,387.3)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'high-road-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-781.8,230.6)},when:{actor:'high-road-car',at:p(-775.0,200.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Traps Hill, at the edge of High Road.'}}
};

export const LOUGHTON_LONDON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'loughton-london-1',
  title:'Loughton: Church Hill and Border\'s Lane',
  scene:'loughton-london-route-1',
  briefing:'Loughton, Church Hill and Border\'s Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-713.4,z:117.9,headingDeg:49},
  // High Road by King's Green, Church Hill, the mini-roundabout, Rectory Lane, the Chigwell Lane lights, Border's Lane,
  // the mini-roundabout, Traps Hill and High Road.
  through:pts([[-330.1,-247.1],[26.9,-452],[565.7,-17.8],[823.3,467.5],[446.2,388.5],[60.8,359.6],[-560,273],[-776,198]]),
  // Pulled in to the kerb on Rectory Lane, between Wellfields and Newmans Lane; and waiting to turn right at the
  // Chigwell Lane lights 0.8 m to the left (as planned, the line ran in towards the middle of the road there, and the
  // grey car going straight over passed 2.0 m from the car's middle).
  shifts:[{from:p(454.2,-122.5),to:p(474.8,-108.4),left:.5},{from:p(827.7,475.2),to:p(830.2,480.6),left:.8}],
  // (Barrington Green, beside Rectory Lane: nobody goes into it as the car comes up to the Chigwell Lane lights, until it has turned. One did, turned round
  // in the junction at the far end of it and came across the car's way as "go" was asked. Pattern 4.)
  clear:[{x:812,z:378,radius:5,from:p(713.3,220.2),to:p(792.3,506.8)}],
  actors:[
    {id:'church-hill-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(CHURCH_HILL_PEDESTRIAN)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:8,path:pts(ONCOMING_CAR)},
    {id:'borders-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(BORDERS_PEDESTRIAN)},
    {id:'traps-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(TRAPS_CAR)},
    {id:'high-road-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(HIGH_ROAD_CAR)}
  ],
  challenges:[
    {
      id:'church-hill-pedestrian',
      title:'Pedestrian stepping out',
      where:'Church Hill, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-579.7,-22.7),
      starts:[{actor:'church-hill-pedestrian',at:p(-579.7,-22.7),delay:0}],
      endAt:p(-504.1,-109.3),
      quiet:[{x:-529,z:-81,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-567.4,-38.4)},when:{actor:'church-hill-pedestrian',at:p(-525.4,-77.3)},frame:{yaw:0,pitch:28},
          state:'On Church Hill.'},
        held:{pause:{kind:'stop',at:p(-540.9,-68.4)},when:{actor:'church-hill-pedestrian',at:p(-531.2,-82.5)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'rectory-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Church Hill at the mini-roundabout by Golding\'s Hill, right into Rectory Lane',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-168.9,-420.0),
      starts:[{actor:'mini-car',at:p(-168.9,-420.0),delay:0}],
      endAt:p(-75.4,-484.5),
      // The mini-roundabout, Rectory Lane to the right, where the green car comes from (and the car goes), Golding's Hill,
      // where it goes, and Church Hill behind the car.
      quiet:[{x:-111,z:-498,radius:18},{x:-80,z:-483,radius:22},{x:-103,z:-525,radius:16},{x:-130,z:-475,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-138.3,-465.7)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Church Hill.'},
        line:{pause:{kind:'stop',at:p(-123.0,-485.5)},when:{actor:'mini-car',at:p(-98.0,-488.5)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-123.0,-485.5)},when:{actor:'mini-car',at:p(-101.9,-528.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming along Rectory Lane, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Rectory Lane, on your right, was at the mini-roundabout, going over it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Rectory Lane, on your right, was there first, going over in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went over. Look right again, along Rectory Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on up Golding\'s Hill and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on up Golding\'s Hill.'
        }
      ]
    },
    {
      id:'rectory-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Rectory Lane, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(392.1,-164.6),
      starts:[{actor:'cyclist',at:p(392.1,-164.6),delay:0}],
      endAt:p(474.8,-108.4),
      selfCancel:false,
      quiet:[{x:475,z:-108,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(454.2,-122.5)},frame:{yaw:-15,pitch:28},state:'On Rectory Lane.'},
        stopped:{pause:{kind:'stop',at:p(474.8,-108.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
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
      id:'rectory-move-off',
      turn:'right',
      title:'Moving off',
      where:'Rectory Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(474.8,-108.4),
      starts:[{actor:'cyclist',at:p(392.1,-164.6),delay:0}],
      endAt:p(502.8,-87.4),
      quiet:[{x:475,z:-108,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(474.8,-108.4)},when:{actor:'cyclist',at:p(460.0,-118.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(474.8,-108.4)},when:{actor:'cyclist',at:p(500.5,-89.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'chigwell-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Rectory Lane at the Chigwell Lane lights, right into Border\'s Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(782.9,363.5),
      // (Set going as the car comes up to the lights. Asked about 52 m short of where the two would meet, it is still 15 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'oncoming-car',at:p(787.5,374.4),delay:0}],
      lights:p(823.1,468),lightsAll:true,
      endAt:p(792.3,506.8),
      // The junction, Chigwell Lane beyond it, where the grey car comes from, the way into Border's Lane, where the car
      // goes, and Rectory Lane behind the car, where the grey car goes. Kept off Barrington Green, the road beside Rectory
      // Lane to the east: its traffic waits at its one-way end (839, 475) for the junction to clear, and a wider circle
      // had it standing in the picture (traffic pattern 4).
      quiet:[{x:826,z:486,radius:12},{x:848,z:512,radius:20},{x:835,z:463,radius:9},{x:870,z:555,radius:18},{x:812,z:497,radius:16},{x:812,z:457,radius:12},{x:860,z:536,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(812.3,443.3)},frame:{yaw:0,pitch:20},state:'Approaching the Chigwell Lane lights on green.'},
        centre:{pause:{kind:'stop',at:p(831.1,480.1)},when:{actor:'oncoming-car',at:p(843.1,507.1)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(831.1,480.1)},when:{actor:'oncoming-car',at:p(813.1,454.1)},frame:{yaw:30,pitch:32},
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
              message:'The grey car coming up Chigwell Lane towards you, going straight on on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming up Chigwell Lane towards you was going straight on, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Border\'s Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming up Chigwell Lane and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Border\'s Lane is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'borders-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Border\'s Lane, the signal crossing by Newmans Lane',
      instruction:'Follow the road ahead, please.',
      instructAt:p(402.8,388.5),
      // (Set going from closer in than the instruction: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'borders-pedestrian',at:p(279.9,372.6),delay:0}],
      lights:p(200.7,353.1),
      endAt:p(157.6,348.2),
      // The crossing and the approach to it; and the kink in Border's Lane at The Campus, on the way to it (the
      // instruction comes before it so that it is quiet in time): in traffic pattern 4 a bus coming the other way met the
      // car there with no room to pass, and both stood for 35 seconds.
      quiet:[{x:197,z:352,radius:22},{x:222,z:360,radius:16},{x:372,z:385,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(234.1,362.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(206.8,356.1)},lights:'red',when:{actor:'borders-pedestrian',at:p(197.2,353.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(206.8,356.1)},lights:'red',when:{actor:'borders-pedestrian',at:p(198.6,347.5)},frame:{yaw:0,pitch:30},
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
      id:'traps-mini',
      turn:'right',
      title:'Mini-roundabout, right turn (second exit)',
      where:'Border\'s Lane at the Alderton Hill mini-roundabout, right on to Traps Hill',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-19.3,379.2),
      starts:[{actor:'traps-car',at:p(-19.3,379.2),delay:0}],
      endAt:p(-137.2,378.9),
      // The mini-roundabout, Traps Hill beyond it, where the red car comes from (and the car goes), Alderton Hill to the
      // left, where it goes, and Border's Lane behind the car.
      quiet:[{x:-104,z:406,radius:18},{x:-128,z:385,radius:20},{x:-104,z:435,radius:18},{x:-78,z:398,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-62.0,393.5)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout on Border\'s Lane.'},
        line:{pause:{kind:'stop',at:p(-86.8,401.1)},when:{actor:'traps-car',at:p(-124.3,387.3)},frame:{yaw:-30,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-86.8,401.1)},when:{actor:'traps-car',at:p(-102.3,446.5)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: Traps Hill, the second exit, is to your right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming down Traps Hill to it, signalling right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: Traps Hill, the second exit, is to your right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Traps Hill was at the mini-roundabout, turning right into Alderton Hill across your way: it comes round from your right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Traps Hill was there first, turning right into Alderton Hill in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Alderton Hill and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone.'
        }
      ]
    },
    {
      id:'high-road-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Traps Hill, right on to High Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-689.6,251.4),
      starts:[{actor:'high-road-car',at:p(-689.6,251.4),delay:0}],
      endAt:p(-781.3,205.3),
      quiet:[{x:-788,z:225,radius:20},{x:-770,z:187,radius:22},{x:-800,z:250,radius:14},{x:-760,z:238,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-758.6,239.8)},frame:{yaw:0,pitch:22},state:'On Traps Hill, High Road ahead.'},
        line:{pause:{kind:'stop',at:p(-781.8,230.6)},when:{actor:'high-road-car',at:p(-775.0,200.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-781.8,230.6)},when:{actor:'high-road-car',at:p(-799.0,248.8)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on High Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes down High Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down High Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down High Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and High Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
