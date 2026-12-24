import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,RING_CAR} from './uxbridgeRoute1Paths';

/**
 * Uxbridge (London), Cowley Mill Road and Hillingdon Road: eight challenges from the test centre at Trade City, off
 * Cowley Mill Road: right out of the test centre at the Cowley Mill Road lights, pulling up and moving off on Cowley
 * Mill Road, right on to Cowley Road and left into The Greenway, the zebra crossing by Whitehall Road, left out of The
 * Greenway at the Hillingdon Road lights over the pedestrian crossing, first exit at the Hillingdon Road roundabout,
 * back by Hillingdon Road and Cowley Road, right at the Cowley Mill Road lights, and left back into the test centre at
 * its lights. Chosen from the map and the published evidence (content/packs/uxbridge-london/ROUTES.md). Scene
 * uxbridge-london-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-525.1,313.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Coming up to the Cowley Mill Road lights from the test centre. They are red.'}},
  'greenway-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(172.6,395.3)},when:{actor:'zebra-pedestrian',at:p(201.4,393.7)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On The Greenway, the zebra crossing just ahead.'}},
  'hillingdon-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(507.9,379.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(537.2,375.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the Hillingdon Road lights at the end of The Greenway. They are red.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'hillingdon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(418.5,-289.9)},when:{actor:'ring-car',at:p(420.2,-313.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Hillingdon Road roundabout.'}},
  'cowley-mill-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-197.7,252.1)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Cowley Mill Road lights on Cowley Road. They are red.'}},
  'test-centre-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-470.1,277.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights at the test centre on Cowley Mill Road. They are red.'}}
};

export const UXBRIDGE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'uxbridge-london-1',
  title:'Uxbridge (London): Cowley Mill Road and Hillingdon Road',
  scene:'uxbridge-london-route-1',
  briefing:'Uxbridge (London), Cowley Mill Road and Hillingdon Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-399.61,z:415.88,headingDeg:1.12},
  // The test centre's road, Cowley Mill Road, Cowley Road, The Greenway, Hillingdon Road and its roundabout, Hillingdon
  // Road west, Cowley Road, the Cowley Mill Road lights, Cowley Mill Road and back into the test centre.
  through:pts([[-519.8,325],[-424.8,275],[-219.8,365],[-124.8,413],[215.2,394],[428.2,154],[484.2,-113],[255.2,-238],[78.2,-251],[-174.8,-75],[-192.8,225],[-324.8,285],[-519.8,325]]),
  // Pulled in to the kerb on Cowley Mill Road, between Mill Avenue and Bridge Road (room for the cyclist to pass).
  shifts:[{from:p(-360.8,283.9),to:p(-338,285.8),left:.5},
    // Into the test centre's little roundabout: kept left of the splitter island's bollard (the route ends before it on the way back).
    {from:p(-493.6,345),to:p(-512.8,362.9),left:1.6}],
  actors:[
    // Behind the car along Cowley Mill Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra on The Greenway, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[201.3,390],[201.4,393.7],[201.6,399],[201.7,400.8]])},
    // On the crossing at the end of The Greenway, from the left kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[536.6,371.4],[537.2,375.5],[537.8,379.5],[538.3,382.6],[539.5,383.5]])},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Traffic lights, emerging right',
      where:'The test centre\'s road, right at the Cowley Mill Road lights',
      instruction:'When you\'re ready, drive on, and at the traffic lights turn right, please.',
      instructAt:p(-399.3,415.9),
      starts:[],
      lights:p(-522.1,281.2),lightsAll:true,
      endAt:p(-465.8,275.1),
      // The junction, Cowley Mill Road both ways, whose traffic crosses in front, and Waterloo Road opposite.
      quiet:[{x:-516,z:276,radius:20},{x:-550,z:275,radius:16},{x:-480,z:275,radius:16},{x:-508,z:252,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-525.1,313.7)},lights:'red',frame:{yaw:0,pitch:22},state:'Coming up to the Cowley Mill Road lights from the test centre.'},
        line:{pause:{kind:'stop',at:p(-523.9,286.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-523.9,286.5)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Cowley Mill Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways along Cowley Mill Road for anyone late through the lights, and at Waterloo Road opposite, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Cowley Mill Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'cowley-mill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Cowley Mill Road, between Mill Avenue and Bridge Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-376.6,282.6),
      starts:[{actor:'cyclist',at:p(-376.6,282.6),delay:0}],
      endAt:p(-338,285.8),
      selfCancel:false,
      // The pull-up, and Cowley Mill Road behind it.
      quiet:[{x:-338,z:286,radius:34},{x:-395,z:281,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-355.8,284.3)},frame:{yaw:-15,pitch:28},state:'On Cowley Mill Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-338,285.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Mill Avenue.'}},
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
      id:'cowley-mill-move-off',
      turn:'right',
      title:'Moving off',
      where:'Cowley Mill Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-338,285.8),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-376.6,282.6),delay:0}],
      endAt:p(-310.2,288),
      quiet:[{x:-338,z:286,radius:40},{x:-395,z:281,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-338,285.8)},when:{actor:'cyclist',at:p(-357.9,285.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-338,285.8)},when:{actor:'cyclist',at:p(-301.3,288.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Cowley Mill Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'greenway-zebra',
      title:'Zebra crossing',
      where:'The Greenway, the zebra crossing by Whitehall Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(98,399.7),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(152.7,396.5),delay:0}],
      endAt:p(233.2,391.8),
      // (The zebra and the approach the car comes along.)
      quiet:[{x:201,z:395,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(172.6,395.3)},frame:{yaw:0,pitch:22},state:'On The Greenway, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(195,394)},when:{actor:'zebra-pedestrian',at:p(201.4,393.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(195,394)},when:{actor:'zebra-pedestrian',at:p(201.6,399)},frame:{yaw:0,pitch:30},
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
      id:'hillingdon-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, emerging left',
      where:'The end of The Greenway, at the Hillingdon Road lights, over the pedestrian crossing and left on to Hillingdon Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(427.5,383.7),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(487.4,381.8),delay:0}],
      lights:p(534.7,376.8),lightsAll:true,
      endAt:p(520.7,335.1),
      // The Greenway on the approach, the crossing, the junction, Hillingdon Road north, where the car goes, and south.
      quiet:[{x:522,z:379,radius:18},{x:538,z:376,radius:12},{x:550,z:370,radius:16},{x:526,z:345,radius:16},{x:556,z:395,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(507.9,379.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(536.6,371.4)},frame:{yaw:0,pitch:30},
          state:'On The Greenway, the Hillingdon Road lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(528.2,377.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(537.2,375.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(528.2,377.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(538.3,382.6)},frame:{yaw:-10,pitch:30},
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
              message:'Signal left on the approach, so the drivers behind know you are turning on to Hillingdon Road.'}},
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
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing for anyone late across, and Hillingdon Road for anyone late through its lights, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the crossing and Hillingdon Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'hillingdon-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Hillingdon Road at the roundabout with High Street and Park Road, first exit, on along Hillingdon Road west',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(472.3,-153.7),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(472.3,-153.7),delay:0}],
      endAt:p(371,-280),
      // The entry, the roundabout, Park Road, where the blue car comes from, and Hillingdon Road west, where it and the
      // car go.
      quiet:[{x:428,z:-283,radius:14},{x:405,z:-315,radius:28},{x:430,z:-370,radius:18},{x:378,z:-283,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(442.1,-249)},frame:{yaw:0,pitch:22},state:'On Hillingdon Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(418.5,-289.9)},when:{actor:'ring-car',at:p(420.2,-313.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(418.5,-289.9)},when:{actor:'ring-car',at:p(374.8,-281.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on along Hillingdon Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you were taking the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Park Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Park Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Hillingdon Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Hillingdon Road.'
        }
      ]
    },
    {
      id:'cowley-mill-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Cowley Road, right at the Cowley Mill Road lights',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-182.2,169.1),
      starts:[],
      lights:p(-207.4,286.6),lightsAll:true,
      endAt:p(-256,295.5),
      // The junction, Cowley Road south, whose traffic comes the other way, and Cowley Mill Road, where the car goes.
      quiet:[{x:-208,z:300,radius:24},{x:-214,z:335,radius:20},{x:-245,z:297,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-197.7,252.1)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Cowley Mill Road lights on Cowley Road.'},
        line:{pause:{kind:'stop',at:p(-205.1,282.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-205.1,282.5)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with people crossing Cowley Mill Road ahead. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look at Cowley Road coming the other way and the crossing on Cowley Mill Road before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and nothing was coming the other way: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look along Cowley Road and at the crossing, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'test-centre-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Cowley Mill Road, left at the lights into the test centre',
      instruction:'At the traffic lights, turn left into the test centre, please.',
      instructAt:p(-380.9,285.4),
      starts:[],
      lights:p(-497.6,273.7),lightsAll:true,
      endAt:p(-524.5,310.9),
      // The junction, Waterloo Road opposite, and the test centre's road, where the car goes.
      quiet:[{x:-516,z:276,radius:20},{x:-508,z:252,radius:14},{x:-523,z:300,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-470.1,277.9)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights at the test centre on Cowley Mill Road.'},
        line:{pause:{kind:'stop',at:p(-492.8,275.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-492.8,275.6)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Waterloo Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Check the test centre\'s road for anyone crossing its mouth, and Waterloo Road for anyone late through, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the test centre\'s road and Waterloo Road, then turn left: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
