import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ASDA_CAR,CYCLIST,DYSART_CAR,ONCOMING_CAR,RING_CAR} from './granthamRoute3Paths';

/**
 * Grantham (Somerby) route 3, Trent Road and Barrowby Road: eight challenges from the test centre on Somerby Hill, down
 * Somerby Hill and Bridge End Road, ahead at the London Road lights into Springfield Road, ahead at the Harlaxton Road
 * lights ("KFC") into Trent Road, right out of Trent Road and left up Barrowby Gate (pulling up and moving off), the
 * Barrowby Road roundabout (third exit), Barrowby Road's signal crossing, the Asda roundabout (second exit), the
 * one-way streets to Brook Street and Manthorpe Road, right at the Belton Lane lights, and home by Hill Avenue, Sandon
 * Road, St Catherine's Road, London Road, Bridge End Road and Somerby Hill. Chosen from the map and the published evidence (content/packs/grantham-somerby/ROUTES.md). Scene
 * grantham-somerby-route-3 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'kfc-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-712.3,507.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Springfield Road at 30 mph, the Harlaxton Road lights ahead. They are red.'}},
  // (At the line: the houses on the corners hide the road to the right until there.)
  'dysart-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1900.2,-410.1)},when:{actor:'dysart-car',at:p(-1872.9,-415.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Trent Road.'}},
  'barrowby-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1541.9,-1229.6)},when:{actor:'ring-car',at:p(-1529.2,-1239.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Barrowby Road roundabout.'}},
  'barrowby-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-1256.4,-1210.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-1166.4,-1205.9)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Barrowby Road at 30 mph. The crossing\'s lights are red.'}},
  'asda-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-470.3,-1053.1)},when:{actor:'asda-car',at:p(-463.2,-1033.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Asda roundabout.'}},
  'belton-lane-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(26.9,-1404.4)},when:{actor:'oncoming-car',at:p(31.9,-1433.1)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right into Belton Lane. The lights are green.'}}
};

export const GRANTHAM_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'grantham-somerby-3',
  title:'Grantham (Somerby): Trent Road and Barrowby Road',
  scene:'grantham-somerby-route-3',
  briefing:'Grantham (Somerby), Trent Road and Barrowby Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1925.6,z:642,headingDeg:178},
  // The airfield's road and the old main gate, Somerby Hill, Bridge End Road, the London Road lights, Springfield Road,
  // the Harlaxton Road lights, Trent Road and its two mini-roundabouts, the Barrowby Gate junction, Barrowby Gate, the
  // Barrowby Road roundabout, Barrowby Road, the Asda roundabout, Barrowby Road, North Street, Broad Street, Brownlow
  // Street and Brook Street (the one-way streets), Manthorpe Road, the Belton Lane lights, Belton Lane, Hill Avenue,
  // Sandon Road, St Catherine's Road, London Road, Bridge End Road, Somerby Hill and left in towards the gate, ending
  // on the way in 55 m short of it: past there the way in and the way out meet on one point, where in traffic a car
  // going out met the car as the route ended (no challenge is in hand there to keep it clear).
  through:pts([[1937.7,787],[985.8,404],[355.3,209],[-286.3,427],[-535.3,448],[-878.3,447],[-1644,277],[-1883,-86],[-1869,-512],[-1785,-853],[-1169.3,-1201],[-802,-1167],[-560,-1072],[-370,-1068],[142,-1413],[245,-1380],[205,0],[355.3,209],[985.8,404],[1928.9,790]]),
  // Pulled in to the kerb on Barrowby Gate.
  // Kept off the splitter island leaving the Asda roundabout, and clear of the chevrons and bollards the scene puts
  // round the one-way streets by North Street, Brownlow Street and Brook Street (mapped as one large roundabout): the
  // line ran over them.
  shifts:[{from:p(-1830.2,-797.5),to:p(-1804.6,-828.3),left:.5},{from:p(-433.9,-1058.3),to:p(-410.6,-1056.3),left:1},
    {from:p(-326.9,-1079.6),to:p(-305.3,-1089.6),left:1.5},{from:p(-198.1,-1081.5),to:p(-196.8,-1080),left:-.9},{from:p(-187.2,-1080.1),to:p(-185.7,-1081.5),left:1.2}],
  actors:[
    {id:'dysart-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(DYSART_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:7,path:pts(RING_CAR)},
    // On the crossing over Barrowby Road, from the kerb on the car's left, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1166.2,-1207.9],[-1167.4,-1193.9]])},
    {id:'asda-car',name:'red car',colour:'#b91c1c',speed:6,path:pts(ASDA_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'kfc-lights',
      title:'Traffic lights, ahead',
      where:'Springfield Road at the Harlaxton Road lights ("KFC"), ahead into Trent Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-627.1,478.3),
      starts:[],
      // (The whole set held green: its other stop lines lie on the car's way across.)
      lights:p(-771.4,518.7),lightsAll:true,
      endAt:p(-834.8,473.9),
      // The junction, Harlaxton Road to the right and left, and Trent Road ahead.
      quiet:[{x:-790,z:505,radius:22},{x:-835,z:474,radius:16},{x:-770,z:470,radius:16},{x:-812,z:540,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-712.3,507.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Harlaxton Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-767,520.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-767,520.1)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Harlaxton Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead into Trent Road: a left signal says you are turning into Harlaxton Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead into Trent Road: a right signal says you are turning into Harlaxton Road.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. No signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look right and left along Harlaxton Road for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left along Harlaxton Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'dysart-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Trent Road, right towards Barrowby Gate',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-1894.1,-261.3),
      // (Set going as the direction is given, so it is there whatever held the car up on the way.)
      starts:[{actor:'dysart-car',at:p(-1894.1,-261.3),delay:0}],
      endAt:p(-1851.1,-419.8),
      // The junction, the road to the right (east), where the blue car comes from, to the left, and the mouth of Barrowby
      // Gate just along it.
      quiet:[{x:-1900,z:-418,radius:14},{x:-1870,z:-418,radius:16},{x:-1932,z:-418,radius:14},{x:-1852,z:-440,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1898.9,-381.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Trent Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-1900.2,-410.1)},when:{actor:'dysart-car',at:p(-1872.9,-415.9)},frame:{yaw:-80,pitch:26},state:'At the end of Trent Road.'},
        clear:{pause:{kind:'stop',at:p(-1900.2,-410.1)},when:{actor:'dysart-car',at:p(-1935.9,-415.9)},frame:{yaw:-40,pitch:26},state:'Still at the end of Trent Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic along the road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right'],['mirror-interior','mirror-right','signal-right','position-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane comes from the right, from Dysart Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming from the left, from Heathfield Road, before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the road was clear both ways.'
        }
      ]
    },
    {
      id:'barrowby-gate-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Barrowby Gate',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-1884.7,-739.1),
      starts:[{actor:'cyclist',at:p(-1884.7,-739.1),delay:0}],
      endAt:p(-1804.6,-828.3),
      selfCancel:false,
      // The pull-up, and Barrowby Gate behind it.
      quiet:[{x:-1805,z:-828,radius:34},{x:-1855,z:-772,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1830.2,-797.5)},frame:{yaw:-15,pitch:28},state:'On Barrowby Gate at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-1804.6,-828.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'barrowby-gate-move-off',
      turn:'right',
      title:'Moving off',
      where:'Barrowby Gate, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-1804.6,-828.3),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-1884.7,-739.1),delay:0}],
      endAt:p(-1758.9,-893.9),
      quiet:[{x:-1805,z:-828,radius:50},{x:-1765,z:-885,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-1804.6,-828.3)},when:{actor:'cyclist',at:p(-1814.3,-813.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-1804.6,-828.3)},when:{actor:'cyclist',at:p(-1787.4,-851.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by up Barrowby Gate and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'barrowby-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Barrowby Gate at the Barrowby Road roundabout, right (third exit) on to Barrowby Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-1609.1,-1104.1),
      starts:[{actor:'ring-car',at:p(-1609.1,-1104.1),delay:0}],
      endAt:p(-1464.1,-1238.6),
      // The entry, the roundabout to the right, where the black car comes round from Barrowby Road (east), and the way out.
      quiet:[{x:-1542,z:-1230,radius:12},{x:-1524,z:-1242,radius:14},{x:-1505,z:-1247,radius:14},{x:-1560,z:-1247,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1541.3,-1197.9)},frame:{yaw:0,pitch:22},state:'Approaching the Barrowby Road roundabout.'},
        line:{pause:{kind:'stop',at:p(-1541.9,-1229.6)},when:{actor:'ring-car',at:p(-1529.2,-1239.1)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1541.9,-1229.6)},when:{actor:'ring-car',at:p(-1559.6,-1246.9)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving on Barrowby Road west or Pennine Way.'}},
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
              message:'The black car coming round the roundabout from Barrowby Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Barrowby Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on Barrowby Road west and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on Barrowby Road west.'
        }
      ]
    },
    {
      id:'barrowby-crossing',
      title:'Pedestrian crossing',
      where:'Barrowby Road, the signal crossing by Winchester Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-1326.1,-1215.9),
      // (Set going as the car comes up to the crossing, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-1256.4,-1210.3),delay:0}],
      lights:p(-1171,-1201.2),
      endAt:p(-1107,-1197.4),
      // The crossing, Barrowby Road before it and beyond.
      quiet:[{x:-1167,z:-1201,radius:24},{x:-1195,z:-1205,radius:14},{x:-1140,z:-1199,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1256.4,-1210.3)},lights:'red',frame:{yaw:0,pitch:24},state:'On Barrowby Road at 30 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-1175.6,-1203.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-1166.4,-1205.9)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-1175.6,-1203.4)},when:{actor:'crossing-pedestrian',at:p(-1167.2,-1196)},frame:{yaw:0,pitch:30},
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
      id:'asda-roundabout',
      title:'Roundabout, ahead',
      where:'Barrowby Road at the Asda roundabout, second exit, ahead on Barrowby Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-605.6,-1122.5),
      // (Set going 4 s after the direction is given: traffic leading the car down Barrowby Road is let into the roundabout,
      // and set going at once the red car held it on the slip lane until it came round in front of the car at the line.)
      starts:[{actor:'asda-car',at:p(-605.6,-1122.5),delay:4}],
      endAt:p(-402.7,-1056.4),
      // The entry, the roundabout to the right, where the red car comes round from Sankt Augustin Way, Mount Street and the way out.
      quiet:[{x:-466,z:-1051,radius:12},{x:-459,z:-1031,radius:14},{x:-452,z:-1018,radius:12},{x:-452,z:-1063,radius:10},{x:-425,z:-1057,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-498.7,-1062.2)},frame:{yaw:0,pitch:22},state:'Approaching the Asda roundabout.'},
        line:{pause:{kind:'stop',at:p(-470.3,-1053.1)},when:{actor:'asda-car',at:p(-463.2,-1033.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-470.3,-1053.1)},when:{actor:'asda-car',at:p(-455.7,-1071.1)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking Mount Street, the first exit: the red car coming round would be misled.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are going ahead on Barrowby Road, the second exit: a right signal says you are going round past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: the red car was coming round from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from Sankt Augustin Way, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Sankt Augustin Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off into Mount Street and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off into Mount Street.'
        }
      ]
    },
    {
      id:'belton-lane-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Manthorpe Road at the Belton Lane lights, right into Belton Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(2,-1261.7),
      // (Set going as the car comes to wait, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(21.3,-1359.8),delay:0}],
      // (The whole set held green: its other stop lines lie on the car's way across.)
      lights:p(27.4,-1395.1),lightsAll:true,
      endAt:p(90.5,-1428.2),
      // (And on to the Hill Avenue crossroads, where traffic crossing stood in the box in front of the car.)
      quietUntil:p(526,-1270),
      // The junction, Manthorpe Road opposite, where the oncoming car comes from, the mouth of Belton Lane, and the Hill Avenue crossroads on the way home.
      quiet:[{x:30,z:-1412,radius:22},{x:38,z:-1450,radius:20},{x:60,z:-1426,radius:14},{x:534,z:-1283,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(21.3,-1359.8)},frame:{yaw:0,pitch:20},state:'Approaching the Belton Lane lights on green.'},
        centre:{pause:{kind:'stop',at:p(26.9,-1404.4)},when:{actor:'oncoming-car',at:p(31.9,-1433.1)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(26.9,-1404.4)},when:{actor:'oncoming-car',at:p(27.2,-1379.4)},frame:{yaw:30,pitch:32},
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
              message:'Green does not give you priority over oncoming traffic going ahead. The grey car coming down Manthorpe Road opposite, going ahead, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the grey car coming down Manthorpe Road opposite was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Belton Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Belton Lane is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
