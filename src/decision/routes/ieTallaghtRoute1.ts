import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AIRTON_CAR,PASS_CAR,RING_CAR,SQUARE_CAR} from './ieTallaghtRoute1Paths';

/**
 * Tallaght, Belgard Road and Cookstown Road: the first route in Ireland. Eight challenges on a loop from the test centre
 * on Broomhill Road: right out of Broomhill Road on to Airton Road at its yield line, pulling up and moving off on
 * Airton Road, right at the Belgard Road roundabout (two lanes in: the right lane, by the clock) into Belgard Square
 * North, right at the Cookstown Road lights across oncoming traffic, right at the Fourth Avenue and Monarch Avenue
 * lights from red, the signal crossing on Monarch Avenue, and left from Airton Road back into Broomhill Road. Chosen
 * from the map and the published evidence (content/packs/ie-tallaght/ROUTES.md). Scene ie-tallaght-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route. Marked by the RSA scheme (src/decision/marking.ts).
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others that you are there when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',rsa:'courtesy',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the units on the corner hide Airton Road until there.)
  'broomhill-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(376.6,-26.5)},when:{actor:'airton-car',at:p(348.6,-15.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the yield line at the end of Broomhill Road.'}},
  'belgard-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-32.4,306.6)},when:{actor:'ring-car',at:p(-42.1,318.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the yield line of the roundabout, in the right lane.'}},
  'cookstown-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-375.9,455.1)},when:{actor:'square-car',at:p(-405.0,461.8)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right into Cookstown Road. The lights are green.'}},
  'monarch-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-418.0,187.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights at the end of Cookstown Road. They are red.'}},
  'monarch-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-176.4,88.6)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-146.6,74.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Monarch Avenue, the signal crossing just ahead. Its lights are red.'}},
  'broomhill-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(364.9,-18.5)},when:{actor:'mouth-pedestrian',at:p(376.3,-27.1)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'On Airton Road, waiting to turn left into Broomhill Road.'}}
};

export const IE_TALLAGHT_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'ie-tallaght-1',
  title:'Tallaght: Belgard Road and Cookstown Road',
  country:'ie',
  scene:'ie-tallaght-route-1',
  briefing:'Tallaght, Belgard Road and Cookstown Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not an RSA result.',
  start:{x:392,z:-340.5,headingDeg:262},
  // Broomhill Road, Airton Road, Belgard Road, Belgard Square North, Cookstown Road, Monarch Avenue, Airton Road and
  // back into Broomhill Road.
  through:pts([[352,-165],[149,20],[-60,160],[-95,340],[-235,390],[-410,332],[-248,116],[149,20],[352,-165]]),
  // Pulled in to the kerb on Airton Road, past Airton Close (no cars parked along it). Out of the Belgard Road
  // roundabout into Belgard Square North a metre wide of the kerb at the corner (the car cut it, over the footway).
  // Out of the next roundabout the same, then over towards the kerb, clear of the bollard on Belgard Square North's
  // island.
  shifts:[{from:p(119.9,26.4),to:p(99.2,29.9),left:.4},{from:p(-42.2,342.7),to:p(-49.0,335.6),left:-1},
    {from:p(-175.3,377.9),to:p(-183.5,375.2),left:-1.3},{from:p(-191.8,372.1),to:p(-200.0,375.9),left:.9}],
  actors:[
    {id:'airton-car',name:'blue car',colour:'#2563eb',speed:10,path:pts(AIRTON_CAR)},
    // Behind the car along Airton Road, out round it at the kerb, and ahead at the Belgard Road lights.
    {id:'pass-car',name:'grey car',colour:'#555b63',speed:10,yields:true,path:pts(PASS_CAR)},
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RING_CAR)},
    {id:'square-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(SQUARE_CAR)},
    // Waiting at the Monarch Avenue signal crossing on the left, then across in front of the car.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-147.3,72.4],[-146.6,74.1],[-146.0,75.7],[-145.3,77.4],[-144.6,79.1],[-143.9,80.7],[-143.3,82.4]])},
    // Across the end of Broomhill Road, from the far footway towards the car's side.
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[379.5,-27.6],[377.9,-27.3],[376.3,-27.1],[374.8,-26.8],[373.2,-26.5],[371.6,-26.2],[370.0,-26.0],[368.4,-25.7]])}
  ],
  challenges:[
    {
      id:'broomhill-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Broomhill Road, right on to Airton Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(353.4,-158.1),
      starts:[{actor:'airton-car',at:p(365.3,-91.3),delay:0}],
      endAt:p(338.8,-10.8),
      // The junction, Airton Road to the right (west), where the blue car comes from, and to the left, where it goes.
      quiet:[{x:376,z:-20,radius:28},{x:320,z:-8,radius:36},{x:430,z:-28,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(369.6,-56.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Broomhill Road.'},
        line:{pause:{kind:'stop',at:p(376.6,-26.5)},when:{actor:'airton-car',at:p(348.6,-15.7)},frame:{yaw:-75,pitch:26},state:'At the yield line.'},
        clear:{pause:{kind:'stop',at:p(376.6,-26.5)},when:{actor:'airton-car',at:p(415.7,-26.8)},frame:{yaw:-40,pitch:26},state:'Still at the yield line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Airton Road and anyone behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Airton Road comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Airton Road from the right was close, in the lane you were crossing. At a yield line the traffic on the main road goes first. The tester had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Yield: the blue car coming along Airton Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming along it before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Airton Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: Airton Road was clear both ways.'
        }
      ]
    },
    {
      id:'airton-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Airton Road, past Airton Close',
      instruction:'Pull in and stop on the left where it is safe, please.',
      instructAt:p(204.7,12.0),
      starts:[{actor:'pass-car',at:p(204.7,12.0),delay:0}],
      endAt:p(99.2,29.9),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:99,z:30,radius:34},{x:150,z:21,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(141.6,22.7)},frame:{yaw:-15,pitch:28},state:'On Airton Road, a clear kerb ahead on the left.'},
        stopped:{pause:{kind:'stop',at:p(99.2,29.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the driver behind knows you are stopping.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'stopped'},
          explain:'Interior and left mirrors, then signal left and pull in: the kerb was clear, away from any junction or entrance.'
        },
        {
          id:'stopped',safe:'approach',
          buttons:['handbrake','neutral','signal-off','hazards','horn'],
          rules:[
            {kind:'required',id:'handbrake',anyOf:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Handbrake not on',
              message:'Put the handbrake on when you stop: the car must not roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',rsa:'signals',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral: in that order the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',rsa:'signals',title:'Hazard lights not needed',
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
      id:'airton-move-off',
      turn:'right',
      title:'Moving off',
      where:'Airton Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(99.2,29.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'pass-car',at:p(204.7,12.0),delay:0}],
      endAt:p(52.9,37.7),
      quiet:[{x:99,z:30,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(99.2,29.9)},when:{actor:'pass-car',at:p(113.6,24.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(99.2,29.9)},when:{actor:'pass-car',at:p(69.4,34.8)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the right mirror and over your shoulder first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the grey car',
              message:'The grey car was just behind you, coming past. Let it go by before you move off. The tester had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','blind-spot-right','give-way'],['mirror-right','blind-spot-right','give-way'],['blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors and your right blind spot, then wait: the grey car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-before-blind-spot',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The grey car had gone by, on towards the Belgard Road lights, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'belgard-roundabout',
      turn:'right',
      title:'Roundabout, turn right (second exit)',
      where:'Belgard Road at the Belgard Square North roundabout, right into Belgard Square North',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-53.7,185.3),
      starts:[{actor:'ring-car',at:p(-53.7,185.3),delay:0}],
      endAt:p(-74.5,336.9),
      // The roundabout, the way in from Belgard Road, and Belgard Square North, where the white car comes from.
      quiet:[{x:-35,z:329,radius:32},{x:-37,z:290,radius:16},{x:-90,z:340,radius:28}],
      place:{
        approach:{pause:{kind:'moving',at:p(-40.4,278.3)},frame:{yaw:0,pitch:22},state:'On Belgard Road, two lanes, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-32.4,306.6)},when:{actor:'ring-car',at:p(-42.1,318.6)},frame:{yaw:-60,pitch:28},state:'At the yield line.'},
        clear:{pause:{kind:'stop',at:p(-32.4,306.6)},when:{actor:'ring-car',at:p(-19.1,325.8)},frame:{yaw:-10,pitch:28},state:'Still at the yield line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: your exit, Belgard Square North, is at 3 o\'clock, past 12. Signal left once you have passed the exit before it.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, in the right lane: by the clock your exit is at 3 o\'clock, past 12.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round the roundabout from your right, close. The yield sign means traffic already on the roundabout goes first. The tester had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Yield: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by, on its way to Belgard Road, and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'cookstown-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Belgard Square North at the Cookstown Road lights, right into Cookstown Road',
      instruction:'Turn right at the traffic lights, please.',
      instructAt:p(-238.3,393.1),
      // (Set going as the car comes to wait, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'square-car',at:p(-310.4,427.7),delay:0}],
      lights:p(-370.6,453.2),lightsAll:true,
      endAt:p(-393.6,410.8),
      // The junction, Belgard Square North ahead, where the oncoming red car comes from, and Cookstown Road to the right.
      quiet:[{x:-381,z:455,radius:24},{x:-420,z:465,radius:30},{x:-388,z:430,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-339.7,440.6)},frame:{yaw:0,pitch:20},state:'Approaching the Cookstown Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-375.9,455.1)},when:{actor:'square-car',at:p(-405.0,461.8)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-375.9,455.1)},when:{actor:'square-car',at:p(-352.5,442.6)},frame:{yaw:-30,pitch:32},
          state:'Still waiting in the junction.'}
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
          buttons:['look-right','look-left','give-way','go','flash-lights'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'A green light does not give you priority over oncoming traffic going straight ahead. The red car coming along Belgard Square North the other way was a few seconds away. The tester had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the red car coming the other way was going straight ahead, and it goes before you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Cookstown Road',
              message:'Before you turn, look into Cookstown Road (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing more was coming the other way: this was the gap to turn in. Waiting on here can cost you the green light.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Cookstown Road is clear to turn into, then go: the red car had gone by and the gap was safe.'
        }
      ]
    },
    {
      id:'monarch-lights',
      turn:'right',
      title:'Traffic lights at a crossroads, right turn',
      where:'Cookstown Road at the Fourth Avenue and Monarch Avenue lights, right into Monarch Avenue',
      instruction:'Turn right at the traffic lights, please.',
      instructAt:p(-415.7,311.2),
      starts:[],
      lights:p(-418.1,156.2),lightsAll:true,
      endAt:p(-379.1,138.0),
      // The crossroads, Cookstown Road beyond it (traffic coming the other way), and Monarch Avenue, where the car goes.
      quiet:[{x:-417,z:146,radius:24},{x:-417,z:118,radius:20},{x:-395,z:141,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-418.0,187.4)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights at the end of Cookstown Road.'},
        line:{pause:{kind:'stop',at:p(-418.1,160.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-418.1,160.4)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have changed from red to green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind and across the junction knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red, with Fourth Avenue and Monarch Avenue traffic crossing in front. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','give-way','go'],
          neutral:['look-left','look-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',rsa:'traffic-controls',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The tester had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Stop at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','give-way','go'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look across the junction for anyone late through, and into Monarch Avenue for anyone crossing it, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green, nothing was coming the other way and the junction was clear: this was the time to go. In Ireland green follows red directly, so be ready for it.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look across the junction and into Monarch Avenue, then turn right: the lights were green and the way was clear. Green follows red directly here, so be ready at the line.'
        }
      ]
    },
    {
      id:'monarch-crossing',
      title:'Pedestrian crossing',
      where:'Monarch Avenue, the signal crossing before Belgard Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-259.0,116.2),
      // (Set going from close in: on foot, someone set going early walks on past the moment depicted.)
      starts:[{actor:'crossing-pedestrian',at:p(-190.7,95.7),delay:0}],
      lights:p(-148.7,76.4),
      endAt:p(-130.8,70.8),
      quiet:[{x:-146,z:77,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-176.4,88.6)},lights:'red',frame:{yaw:0,pitch:24},state:'On Monarch Avenue, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-152.6,78.0)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-146.0,75.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-152.6,78.0)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-143.9,80.7)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have changed to green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'line',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',rsa:'traffic-controls',title:'Drove on with someone crossing',
              message:'The lights were red and the pedestrian was stepping on to the crossing in front of you. The tester had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Stop: the lights were red and the pedestrian was stepping on to the crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The lights were green, the pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'broomhill-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Airton Road, left into Broomhill Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(186.5,12.0),
      starts:[{actor:'mouth-pedestrian',at:p(322.6,-11.0),delay:0}],
      endAt:p(367.7,-61.8),
      // The end of Broomhill Road, and Airton Road past it.
      quiet:[{x:375,z:-21,radius:20},{x:372,z:-40,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(340.3,-14.2)},frame:{yaw:0,pitch:22},state:'On Airton Road, Broomhill Road ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(364.9,-18.5)},when:{actor:'mouth-pedestrian',at:p(376.3,-27.1)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Broomhill Road.'},
        clear:{pause:{kind:'stop',at:p(364.9,-18.5)},when:{actor:'mouth-pedestrian',at:p(370.0,-26.0)},frame:{yaw:10,pitch:30},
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
              message:'Signal left in good time for Broomhill Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be on your left), then signal left for Broomhill Road.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Broomhill Road. Someone already crossing the road you are turning into goes first: wait for them. The tester had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Broomhill Road, and they go first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Broomhill Road',
              message:'Before you turn, look into Broomhill Road again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Broomhill Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Broomhill Road again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
