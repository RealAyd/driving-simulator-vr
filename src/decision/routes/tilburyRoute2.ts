import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CHADWELL_CAR,DOCK_VAN,MARSHFOOT_CYCLIST,SOUTH_VIEW_CAR,TPW_CAR} from './tilburyRoute2Paths';

/**
 * Tilbury, Dock Approach Road and St Chad's Road: eight challenges from the test centre at Montana House, Russell Road:
 * moving off from Dock Road across from the centre, the third exit at the Thurrock Park Way Roundabout, pulling up on Marshfoot
 * Road and moving off, the third exit at the Chadwell Hill roundabout, ahead at the South View Avenue mini-roundabout, right at
 * the Calcutta Road lights over a crossing and the Dock Road zebra. Chosen from the map and the published evidence
 * (content/packs/tilbury/ROUTES.md). Scene tilbury-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
const SPEED_UP={kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}};
void PED_HORN;void HORN;void WRONG_LEFT;void WRONG_RIGHT;void SPEED_UP;void MIRRORS_FIRST;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), taken where the junction and
 * what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  'thurrock-park-way-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-560.2,371.1)},when:{actor:'tpw-car',at:p(-553.0,357.2)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Thurrock Park Way Roundabout.'}},
  'chadwell-hill-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(670.5,-587.1)},when:{actor:'chadwell-car',at:p(677.6,-577.1)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Chadwell Hill roundabout.'}},
  'st-chads-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(460.5,745.3)},when:{actor:'south-view-car',at:p(453.3,754.5)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the South View Avenue mini-roundabout.'}},
  'st-chads-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(463.0,1056.2)},lights:'red',when:{actor:'st-chads-pedestrian',at:p(462.6,1087.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On St Chad\'s Road, the Calcutta Road lights just ahead, at red.'}},
  'dock-road-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-166.2,1015.5)},when:{actor:'zebra-pedestrian',at:p(-183.3,1001.0)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Dock Road, someone stepping on to the zebra crossing ahead.'}}
};

export const TILBURY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tilbury-2',
  title:'Tilbury: Dock Approach Road and St Chad\'s Road',
  scene:'tilbury-route-1',
  briefing:'Tilbury, Dock Approach Road and St Chad\'s Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-382.1,z:830.1,headingDeg:311.9},
  // Moving off on Dock Road across from the test centre, north-west through the Russell Road mini-roundabout, the Thurrock Park Way Roundabout, Dock Approach Road (the A1089) north, the Marshfoot Road interchange, Marshfoot Road east, the Chadwell Hill roundabout, St Chad's Road south, right at the Calcutta Road lights, the Calcutta Road mini-roundabout and Dock Road back towards the test centre.
  through:pts([[-505,700],[-533,450],[-615,-300],[-541,-826],[-475,-922],[-264,-1019],[-200,-900],[169,-691],[596,-614],[651,-300],[665,-14],[517,369],[455,700],[452,1000],[100,1075],[-250,925],[-380,832]]),
  shifts:[{from:p(91.5,-689.3),to:p(111.5,-688.9),left:0.6},{from:p(664.1,-440.2),to:p(655.4,-388.9),left:-0.5}],
  actors:[
    {id:'dock-van',name:'white van',colour:'#f1f5f9',speed:8,path:pts(DOCK_VAN)},
    {id:'tpw-car',name:'silver car',colour:'#cbd5e1',speed:9,path:pts(TPW_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(MARSHFOOT_CYCLIST)},
    {id:'chadwell-car',name:'blue car',colour:'#1e3a8a',speed:7,path:pts(CHADWELL_CAR)},
    {id:'south-view-car',name:'orange car',colour:'#ea580c',speed:7,path:pts(SOUTH_VIEW_CAR)},
    {id:'st-chads-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[456.0,1087.2],[458.2,1087.3],[460.4,1087.4],[462.6,1087.5],[464.8,1087.6],[467.0,1087.7]])},
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-186.8,1005.1],[-185.7,1003.7],[-184.5,1002.4],[-183.3,1001.0],[-182.2,999.6],[-181.0,998.2],[-180.3,997.3]])}
  ],
  challenges:[
    {
      id:'dock-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Dock Road, from the kerb across from the test centre',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-381.1,830.5),
      // (Set going as the car stops at the kerb, from well behind it.)
      starts:[{actor:'dock-van',at:p(-381.1,830.5),delay:0}],
      endAt:p(-400.9,812.2),
      quiet:[{x:-382,z:830,radius:40},{x:-344,z:862,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-381.9,829.8)},when:{actor:'dock-van',at:p(-365.7,841.6)},frame:{yaw:-155,pitch:26},state:'At the kerb on Dock Road across from the test centre, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-381.9,829.8)},when:{actor:'dock-van',at:p(-393.8,816.3)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the white van',
              message:'The white van was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the white van behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the white van was coming past.'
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
              message:'The van had gone by, on along Dock Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the white van had gone by.'
        }
      ]
    },
    {
      id:'thurrock-park-way-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Dock Road at the Thurrock Park Way Roundabout, third exit, on to Dock Approach Road north',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(-536.9,519.2),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'tpw-car',at:p(-536.9,519.2),delay:0}],
      endAt:p(-615.1,259.4),
      quiet:[{x:-590,z:323,radius:58},{x:-544,z:341,radius:18},{x:-615,z:259,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-539.2,386.1)},frame:{yaw:0,pitch:22},state:'On Dock Road, the Thurrock Park Way Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-560.2,371.1)},when:{actor:'tpw-car',at:p(-553.0,357.2)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-560.2,371.1)},when:{actor:'tpw-car',at:p(-578.7,370.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the way in: you are taking the third exit, Dock Approach Road north.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is Dock Approach Road north.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the Thurrock Park Way Roundabout from Dock Approach Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The silver car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Dock Approach Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone on round ahead of you and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone on round ahead of you.'
        }
      ]
    },
    {
      id:'marshfoot-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Marshfoot Road, east of the A1089',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-42.6,-702.1),
      // (The road user is set going by the move-off, once the car is stopped.)
      starts:[],
      selfCancel:false,
      endAt:p(111.5,-688.9),
      quiet:[{x:111,z:-689,radius:34},{x:84,z:-689,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(84.5,-689.5)},frame:{yaw:-15,pitch:28},state:'On Marshfoot Road, heading east.'},
        stopped:{pause:{kind:'stop',at:p(111.5,-688.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions and the roundabouts.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
      id:'marshfoot-move-off',
      turn:'right',
      title:'Moving off',
      where:'Marshfoot Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(111.5,-688.9),
      // (Set going as the car stops at the kerb, from well behind it.)
      starts:[{actor:'cyclist',at:p(111.5,-688.9),delay:0}],
      endAt:p(137.5,-689.3),
      quiet:[{x:111,z:-689,radius:40},{x:62,z:-690,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(111.5,-688.9)},when:{actor:'cyclist',at:p(94.6,-687.4)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb on Marshfoot Road, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(111.5,-688.9)},when:{actor:'cyclist',at:p(127.4,-687.1)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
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
              message:'The cyclist had gone by, on along Marshfoot Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'chadwell-hill-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Marshfoot Road at the Chadwell Hill roundabout, third exit, on to St Chad\'s Road',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(513.7,-624.8),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'chadwell-car',at:p(513.7,-624.8),delay:0}],
      endAt:p(698.8,-541.4),
      quiet:[{x:691,z:-582,radius:22},{x:691,z:-559,radius:18},{x:699,z:-541,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(644.7,-585.6)},frame:{yaw:0,pitch:22},state:'On Marshfoot Road, the Chadwell Hill roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(670.5,-587.1)},when:{actor:'chadwell-car',at:p(677.6,-577.1)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(670.5,-587.1)},when:{actor:'chadwell-car',at:p(681.0,-598.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the way in: you are taking the third exit, St Chad\'s Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is St Chad\'s Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the Chadwell Hill roundabout from St Chad\'s Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The blue car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from St Chad\'s Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off up the Chadwell Bypass and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off up the Chadwell Bypass.'
        }
      ]
    },
    {
      id:'st-chads-mini',
      title:'Mini-roundabout, ahead',
      where:'St Chad\'s Road at the South View Avenue mini-roundabout, ahead on St Chad\'s Road south',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(472.8,581.2),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'south-view-car',at:p(472.8,581.2),delay:0}],
      endAt:p(469.2,781.5),
      quiet:[{x:461,z:755,radius:16},{x:430,z:754,radius:18},{x:469,z:782,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(455.9,719.7)},frame:{yaw:0,pitch:22},state:'Approaching the South View Avenue mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(460.5,745.3)},when:{actor:'south-view-car',at:p(453.3,754.5)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(460.5,745.3)},when:{actor:'south-view-car',at:p(474.3,753.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along St Chad\'s Road: a left signal says you are turning into Stephenson Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are turning into South View Avenue.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the orange car was already coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming out of South View Avenue, on your right, was already crossing the mini-roundabout into Stephenson Avenue, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The orange car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car from South View Avenue, on your right, was already crossing the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone off along Stephenson Avenue and nothing more was coming from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had crossed and gone off along Stephenson Avenue.'
        }
      ]
    },
    {
      id:'st-chads-lights',
      turn:'right',
      title:'Pedestrian crossing at the lights, right turn',
      where:'St Chad\'s Road at the Calcutta Road lights, right on to Calcutta Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(470.2,905.1),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'st-chads-pedestrian',at:p(464.2,1032.3),delay:0}],
      lights:p(460.3,1076.1),lightsAll:true,
      endAt:p(430.9,1096.4),
      quiet:[{x:461,z:1087,radius:16},{x:464,z:1044,radius:18},{x:431,z:1096,radius:18},{x:452,z:1095,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(463.5,1044.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Calcutta Road lights on St Chad\'s Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(462.2,1072.2)},lights:'red',when:{actor:'st-chads-pedestrian',at:p(462.6,1087.5)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(462.2,1072.2)},lights:'red',when:{actor:'st-chads-pedestrian',at:p(467.0,1087.7)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-right','signal-left','slow-down','speed-up','horn'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Calcutta Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red, with someone crossing.'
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
          buttons:['look-right','look-left','mirror-interior','mirror-right','give-way','go'],
          neutral:['mirror-interior','mirror-right'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go, giving way to anyone coming towards you: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'dock-road-zebra',
      title:'Zebra crossing',
      where:'Dock Road, the zebra crossing by Broadway',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-92.6,1038.4),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-149.1,1023.7),delay:0}],
      endAt:p(-202.5,985.0),
      quiet:[{x:-184,z:1002,radius:16},{x:-156,z:1021,radius:18},{x:-203,z:985,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-155.7,1021.3)},frame:{yaw:0,pitch:24},state:'On Dock Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-178.8,1005.7)},when:{actor:'zebra-pedestrian',at:p(-183.3,1001.0)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-178.8,1005.7)},when:{actor:'zebra-pedestrian',at:p(-181.0,998.2)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
    }
  ]
},BEFORE));
