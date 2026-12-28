import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COWLEY_CAR,CYCLIST,MINI_CAR,ONCOMING_CAR} from './uxbridgeRoute2Paths';

/**
 * Uxbridge (London), Saint John's Road and Rockingham Road: eight challenges from the test centre at Trade City, off
 * Cowley Mill Road: left out of the test centre at the Cowley Mill Road lights, pulling up and moving off on Cowley Mill
 * Road, right at the Slough Road mini-roundabout on to Saint John's Road, the zebra crossing on Rockingham Road, over
 * Rockingham Bridge and by How's Road and Wellington Road, right out on to Cowley Road, right at the Cowley Mill Road
 * lights across oncoming traffic, and left back into the test centre at its lights. Chosen from the map and the
 * published evidence (content/packs/uxbridge-london/ROUTES.md). Scene uxbridge-london-route-2 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-30.4,345.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Coming up to the Cowley Mill Road lights from the test centre. They are red.'}},
  // (At the line: the corner hides Saint John's Road until there.)
  'slough-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-411.4,44.7)},when:{actor:'mini-car',at:p(-397.7,29.6)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Slough Road mini-roundabout.'}},
  // (At the zebra: traffic on Rockingham Road holds the car up by uneven amounts on the way, and the pedestrian is
  // shown stepping on as the car stops for them.)
  'rockingham-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'stop',at:p(-56.7,-332.9)},when:{actor:'zebra-pedestrian',at:p(-51.9,-340)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'Stopping at the zebra crossing on Rockingham Road.'}},
  // (In the junction: the oncoming car, not the map, sets when the car gets there.)
  'cowley-mill-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(291.2,309.6)},when:{actor:'oncoming-car',at:p(271.1,376.4)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Cowley Mill Road lights on green.'}},
  'test-centre-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(23.6,310.3)},lights:'red',when:{actor:'centre-pedestrian',at:p(-27.2,316)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the lights at the test centre on Cowley Mill Road. They are red.'}}
};

export const UXBRIDGE_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'uxbridge-london-2',
  title:'Uxbridge (London): Saint John\'s Road and Rockingham Road',
  scene:'uxbridge-london-route-2',
  briefing:'Uxbridge (London), Saint John\'s Road and Rockingham Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:95.08,z:448.39,headingDeg:1.12},
  // The test centre's road, Cowley Mill Road west, the Slough Road mini-roundabout, Saint John's Road, Rockingham Road,
  // Rockingham Bridge, New Windsor Street, How's Road, Wellington Road, Cowley Road, the Cowley Mill Road lights,
  // Cowley Mill Road and back into the test centre.
  // (On Cowley Road past the Cowley Mill Road lights, on the side going away: nobody asked about, nor the car, comes along there.)
  parked:[{x:273.3,z:386.6,headingDeg:193.8,kind:'car'},{x:271.7,z:392.9,headingDeg:193.8,kind:'car'},{x:270.2,z:399.2,headingDeg:193.8,kind:'car'}],
  through:pts([[-25,358],[-130,312],[-330,148],[-160,-222],[20,-388],[226,-362],[290,-285],[320,-42],[302,258],[170,318],[-27,372]]),
  // Pulled in to the kerb on Cowley Mill Road, between Wallingford Road and Ashley Road (room for the cyclist to pass).
  shifts:[{from:p(-166.8,312.2),to:p(-184.5,310.1),left:.5},
    // Into the test centre's little roundabout: kept left of the splitter island's bollard (the route ends before it on the way back).
    
    // The sharp left turn from How's Road into Wellington Road, kept off the inside corner's pavement.
    {from:p(239.3,-291.3),to:p(248.8,-277.1),left:-1}],
  actors:[
    // Behind the car along Cowley Mill Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    // On the zebra on Rockingham Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-53.6,-341.1],[-51.9,-340],[-47.8,-337.2],[-46.5,-336.4]])},
    {id:'cowley-car',name:'grey car',colour:'#555b63',speed:10,path:pts(COWLEY_CAR)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(ONCOMING_CAR)},
    // Across the mouth of the test centre's road at its crossing, on the red for Cowley Mill Road.
    {id:'centre-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[-19.5,316.5],[-21.5,316],[-25.5,316],[-29,316],[-33.5,316]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Traffic lights, emerging left',
      where:'The test centre\'s road, left at the Cowley Mill Road lights',
      instruction:'When you\'re ready, drive on, and at the traffic lights turn left, please.',
      instructAt:p(95.4,448.4),
      starts:[],
      lights:p(-27.4,313.7),lightsAll:true,
      endAt:p(-88.6,308.3),
      // The junction, Cowley Mill Road both ways, whose traffic crosses in front, and Waterloo Road opposite.
      quiet:[{x:-30,z:308,radius:20},{x:-62,z:308,radius:16},{x:2,z:306,radius:16},{x:-24,z:288,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-30.4,345.2)},lights:'red',frame:{yaw:0,pitch:22},state:'Coming up to the Cowley Mill Road lights from the test centre.'},
        line:{pause:{kind:'stop',at:p(-29.2,319)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-29.2,319)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Cowley Mill Road traffic crossing in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Look both ways along Cowley Mill Road for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look both ways along Cowley Mill Road, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'cowley-mill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Cowley Mill Road, between Wallingford Road and Ashley Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-154.7,312.8),
      starts:[{actor:'cyclist',at:p(-154.7,312.8),delay:0}],
      endAt:p(-184.5,310.1),
      selfCancel:false,
      // The pull-up, and Cowley Mill Road behind it.
      quiet:[{x:-184,z:310,radius:34},{x:-136,z:313,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-166.8,312.2)},frame:{yaw:-15,pitch:28},state:'On Cowley Mill Road.'},
        stopped:{pause:{kind:'stop',at:p(-184.5,310.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Wallingford Road.'}},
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
      instructAt:p(-184.5,310.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-158.7,312.7),delay:0}],
      endAt:p(-214.3,300),
      quiet:[{x:-184,z:310,radius:40},{x:-136,z:313,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-184.5,310.1)},when:{actor:'cyclist',at:p(-168.6,310.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-184.5,310.1)},when:{actor:'cyclist',at:p(-219.8,297.4)},frame:{yaw:-170,pitch:26},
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
      id:'slough-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Cowley Mill Road at the Slough Road mini-roundabout, right on to Saint John\'s Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-384.1,87.7),
      // (Set going as the car comes along Cowley Mill Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-384.1,87.7),delay:0}],
      endAt:p(-378.1,27),
      // The mini-roundabout, Saint John's Road, where the red car comes from and the car goes, and Slough Road, where the
      // red car goes.
      quiet:[{x:-410,z:31,radius:14},{x:-382,z:26,radius:18},{x:-440,z:25,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-405.7,57.9)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-411.4,44.7)},when:{actor:'mini-car',at:p(-397.7,29.6)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-411.4,44.7)},when:{actor:'mini-car',at:p(-440.7,24.7)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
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
          explain:'Interior and right mirrors, then signal right for Saint John\'s Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Saint John\'s Road, on your right, was going round the mini-roundabout into Slough Road, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Saint John\'s Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again, up Saint John\'s Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on into Slough Road and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on into Slough Road.'
        }
      ]
    },
    {
      id:'rockingham-zebra',
      title:'Zebra crossing',
      where:'Rockingham Road, the zebra crossing by Waterloo Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-129,-255.2),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-86.5,-288.6),delay:0}],
      endAt:p(-37.7,-358.1),
      // (The zebra and the approach the car comes along.)
      quiet:[{x:-51,z:-339,radius:20},{x:-78,z:-300,radius:24},{x:-108,z:-262,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-69.7,-313.5)},frame:{yaw:0,pitch:22},state:'On Rockingham Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-56.7,-332.9)},when:{actor:'zebra-pedestrian',at:p(-51.9,-340)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-56.7,-332.9)},when:{actor:'zebra-pedestrian',at:p(-47.8,-337.2)},frame:{yaw:0,pitch:30},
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
      id:'wellington-emerge',
      turn:'right',
      title:'Emerging, turn right',
      where:'The end of Wellington Road, right on to Cowley Road',
      // (Given on How's Road: its end, a T, comes first, right on to Wellington Road.)
      instruction:'At the end of the road, turn right, then at the end of the road, turn right again, please.',
      instructAt:p(251.3,-276.7),
      // (Set going as the direction is given, so it comes up Cowley Road as the car reaches the line.)
      starts:[{actor:'cowley-car',at:p(256.4,-278.8),delay:0}],
      // (Instructed before the tight corner from How's Road, so traffic is kept off it.)
      endAt:p(333.2,-260.8),
      // The junction, Cowley Road to the right, where the grey car comes from, and to the left, where it goes.
      quiet:[{x:243,z:-277,radius:18},{x:330,z:-294,radius:16},{x:329,z:-250,radius:24},{x:328,z:-330,radius:20}],
      place:{
        line:{pause:{kind:'stop',at:p(321.6,-293.5)},when:{actor:'cowley-car',at:p(331.8,-244.5)},frame:{yaw:-60,pitch:32},
          state:'At the end of Wellington Road, at the edge of Cowley Road.'},
        clear:{pause:{kind:'stop',at:p(321.6,-293.5)},when:{actor:'cowley-car',at:p(329,-348.9)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Cowley Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, you cross the near lane of Cowley Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Cowley Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming up Cowley Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the grey car coming up Cowley Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Cowley Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and Cowley Road was clear both ways.'
        }
      ]
    },
    {
      id:'cowley-mill-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Cowley Road at the Cowley Mill Road lights, right on to Cowley Mill Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(313.7,177.5),
      // (Set going as the car comes down Cowley Road. Asked about 42 m short of where the two would meet, it is still 8 m short of there as the car
      // stops in the junction to wait: nearer, it had gone by before.)
      starts:[{actor:'oncoming-car',at:p(310.4,217.6),delay:0}],
      // (Instructed before Walford Road and the lane opposite, so traffic is kept out of their mouths.)
      lights:p(287.3,319.1),lightsAll:true,
      endAt:p(242.6,328.4),
      // The junction, Cowley Road south, where the white car comes from, Cowley Road north, where it goes, and Cowley Mill
      // Road, where the car goes.
      quiet:[{x:314,z:207,radius:16},{x:287,z:333,radius:22},{x:270,z:385,radius:26},{x:298,z:270,radius:20},{x:255,z:330,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(299,276)},frame:{yaw:0,pitch:20},state:'Approaching the Cowley Mill Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(286.3,329.6)},when:{actor:'oncoming-car',at:p(272.4,370.3)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(286.3,329.6)},when:{actor:'oncoming-car',at:p(296.6,268.8)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The white car coming up Cowley Road towards you, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming up Cowley Road towards you was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Cowley Mill Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be on its crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming up Cowley Road and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Cowley Mill Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'test-centre-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Cowley Mill Road, left at the lights into the test centre, over its crossing',
      instruction:'At the traffic lights, turn left into the test centre, please.',
      instructAt:p(98,316.5),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'centre-pedestrian',at:p(53.5,312.8),delay:0}],
      lights:p(-2.9,306.2),lightsAll:true,
      endAt:p(-31.8,359.6),
      // Cowley Mill Road on the approach, the junction, the test centre's road and its crossing, and Waterloo Road.
      quiet:[{x:10,z:308,radius:18},{x:-30,z:308,radius:18},{x:-27,z:320,radius:12},{x:-24,z:288,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(23.6,310.3)},lights:'red',when:{actor:'centre-pedestrian',at:p(-19.5,316.5)},frame:{yaw:0,pitch:30},
          state:'On Cowley Mill Road, the lights at the test centre ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(1.9,308.1)},lights:'red',when:{actor:'centre-pedestrian',at:p(-25.5,316)},frame:{yaw:30,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(1.9,308.1)},lights:'red',when:{actor:'centre-pedestrian',at:p(-33.5,316)},frame:{yaw:30,pitch:30},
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
              message:'Signal left on the approach, so the drivers behind know you are turning into the test centre.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone crossing the road you are turning into. Speeding up to get through would put them at risk.'}},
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
              message:'The lights were red and the pedestrian was crossing the road you were turning into. The examiner had to stop the car.'}},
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
              message:'Green means go only if the way is clear. Check the test centre\'s crossing for anyone late across, and Waterloo Road for anyone late through, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the crossing and Waterloo Road, then turn left: the lights were green and the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
