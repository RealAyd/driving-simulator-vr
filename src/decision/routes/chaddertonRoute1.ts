import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROADGATE_CAR,CYCLIST,LBW_CAR,ONCOMING_CAR,RING_CAR} from './chaddertonRoute1Paths';

/**
 * Chadderton, Lydia Becker Way and Broadway: eight challenges from the test centre at 9 Broadgate, Broadway Business
 * Park: left out of the test centre on to Broadgate, pulling up and moving off on Broadgate, right at the end of
 * Broadgate across traffic coming round the bend from Grimshaw Lane, right out of Cavalier Square on to Lydia Becker Way,
 * the signal crossings at the Lydia Becker Way lights and at the Eaves Lane lights on Broadway (the A663),
 * and ahead at the Broadgate roundabout on the way back. Chosen from the map and the published evidence
 * (content/packs/chadderton/ROUTES.md). Scene chadderton-route-1 (OpenStreetMap). A practice route, not a confirmed
 * test route.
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
  // (At the line: the fence and the units on the corner hide Broadgate to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-538.5,435.6)},when:{actor:'broadgate-car',at:p(-517.5,455)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Broadgate.'}},
  'lbw-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(608.7,-760.4)},lights:'red',when:{actor:'lbw-pedestrian',at:p(645,-757.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Lydia Becker Way, the crossing at the Broadway lights just ahead, at red.'}},
  'eaves-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(487,-13)},lights:'red',when:{actor:'eaves-pedestrian',at:p(485.6,21.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Broadway, the crossing at the Eaves Lane and Foxdenton Lane lights just ahead, at red.'}},
  // (At the line: the houses on the corner hide Lydia Becker Way to the right until there.)
  'cavalier-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-144.1,-696.2)},when:{actor:'lbw-car',at:p(-129.1,-727.5)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Cavalier Square.'}},
  // (At the line: the island's planting hides the traffic coming round from Gateway Crescent until there.)
  'broadgate-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-212.8,712.4)},when:{actor:'ring-car',at:p(-212.7,693.4)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Broadgate roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'broadgate-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-686.2,-608.6)},when:{actor:'oncoming-car',at:p(-712.9,-638.7)},frame:{yaw:-20,pitch:32,shift:-4},
    state:'Waiting at the end of Broadgate to turn right.'}}
};

export const CHADDERTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chadderton-1',
  title:'Chadderton: Lydia Becker Way and Broadway',
  scene:'chadderton-route-1',
  briefing:'Chadderton, Lydia Becker Way and Broadway: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-551.86,z:446.31,headingDeg:30.22},
  // The way out of the test centre, Broadgate north to Grimshaw Lane, Foxdenton Lane, Lydia Becker Way with the loop
  // round Cavalier Square, the Lydia Becker Way roundabout, Lydia Becker Way to the Broadway lights, Broadway (the A663)
  // south through the Canon Dolan Way, Eaves Lane, Whitegate Lane and Gorse Street lights to junction 21, Broadgate west
  // to its roundabout, Broadgate north, the way in, and the aisle round the car park.
  through:pts([[-533,431],[-643,-20],[-629,-306],[-603,-619],[-395,-585],[-226,-647],[-110,-690],[-45,-710],[0,-745],[25,-710],[-10,-660],[-50,-665],
    [-120,-690],[-125,-738],[-46,-829],[60,-855],[259,-818],[562,-770],[667,-725],[607,-499],[572,-341],[522,-159],[457,121],[436,273],[356,425],
    [165,624],[-287,662],[-520,449],[-553,447],[-560,400]]),
  // Pulled in to the kerb on Broadgate north of the business park (no side roads or driveways along this stretch, and
  // room for the cyclist to pass); and 1 m right on the way up to the Lydia Becker Way lights (the lamp column on the
  // left of the narrow one-way approach: as planned, the car touched it).
  shifts:[{from:p(-624.9,-100.9),to:p(-623.2,-126),left:.5},{from:p(618.4,-757.5),to:p(634.2,-756.5),left:-1}],
  actors:[
    {id:'broadgate-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BROADGATE_CAR)},
    // Along Broadgate from behind the car at the kerb, past it, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'lbw-car',name:'blue car',colour:'#2563eb',speed:10,path:pts(LBW_CAR)},
    // On the crossing at the Lydia Becker Way lights, from the pavement on the car's left across to the far one.
    {id:'lbw-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[645.2,-760.5],[645,-757.8],[644.8,-754.6],[644.6,-751.5],[644.5,-749.5]])},
    // On the crossing over Broadway at the Eaves Lane lights, from the pavement on the car's left across to the far one.
    {id:'eaves-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[487.6,21.8],[485.6,21.7],[481.5,21.6],[477.4,21.4],[475.4,21.3]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Broadgate',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line: the route comes back round the loop past it at the end.)
      instructAt:p(-551.9,446.3),
      // (Set going as the car moves off, so it comes up Broadgate as the car reaches the end.)
      starts:[{actor:'broadgate-car',at:p(-551.9,446.3),delay:0}],
      endAt:p(-551.8,397.4),
      // The end of the way out, Broadgate to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:-536,z:432,radius:14},{x:-512,z:465,radius:26},{x:-552,z:398,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-540.5,436.9)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-538.5,435.6)},when:{actor:'broadgate-car',at:p(-517.5,455)},frame:{yaw:-70,pitch:26},state:'At the edge of Broadgate.'},
        clear:{pause:{kind:'stop',at:p(-538.5,435.6)},when:{actor:'broadgate-car',at:p(-552.7,395.6)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Broadgate.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Broadgate know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Broadgate, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Broadgate from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Broadgate from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down Broadgate, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Broadgate was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Broadgate was clear.'
        }
      ]
    },
    {
      id:'broadgate-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Broadgate, north of the business park',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-648.2,3.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-623.7,-125.7),
      selfCancel:false,
      // The pull-up, and the stretch of Broadgate behind it.
      quiet:[{x:-624,z:-126,radius:34},{x:-627,z:-84,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-624.8,-98.8)},frame:{yaw:-15,pitch:28},state:'On Broadgate, past the business park.'},
        stopped:{pause:{kind:'stop',at:p(-623.7,-125.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and the business park\'s entrances.'}},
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
      id:'broadgate-move-off',
      turn:'right',
      title:'Moving off',
      where:'Broadgate, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-623.7,-125.7),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-623.7,-125.7),delay:0}],
      endAt:p(-625.4,-148.6),
      quiet:[{x:-624,z:-126,radius:40},{x:-627,z:-84,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-623.7,-125.7)},when:{actor:'cyclist',at:p(-621.1,-108.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-623.7,-125.7)},when:{actor:'cyclist',at:p(-622.4,-143.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Broadgate, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'broadgate-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'The end of Broadgate, right on to Grimshaw Lane towards Foxdenton Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-637.4,-521.8),
      // (Set going as the car comes up Broadgate, so it comes round the bend as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-637.4,-521.8),delay:0}],
      endAt:p(-641.7,-629.4),
      // The bend, Grimshaw Lane to the west, where the silver car comes from, Broadgate behind the car, where it goes, and
      // Grimshaw Lane to the east, where the car goes.
      quiet:[{x:-692,z:-621,radius:20},{x:-730,z:-643,radius:24},{x:-670,z:-588,radius:20},{x:-650,z:-628,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-663.7,-575.5)},frame:{yaw:0,pitch:20},state:'On Broadgate, the bend at Grimshaw Lane ahead.'},
        centre:{pause:{kind:'stop',at:p(-686.2,-608.6)},when:{actor:'oncoming-car',at:p(-712.9,-638.7)},frame:{yaw:-20,pitch:32},
          state:'Waiting to turn right.'},
        clear:{pause:{kind:'stop',at:p(-686.2,-608.6)},when:{actor:'oncoming-car',at:p(-664.8,-582.4)},frame:{yaw:-40,pitch:32},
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
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
              message:'The silver car coming round the bend from Grimshaw Lane towards you was a few seconds away: Broadgate and Grimshaw Lane are the main road, and turning right off it you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming round the bend from Grimshaw Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Grimshaw Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Grimshaw Lane on the right and back along it on the left, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'cavalier-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Cavalier Square, right on to Lydia Becker Way',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-75.4,-673),
      // (Set going as the car comes back along Cavalier Square, so it is there whatever held the car up on the way.)
      starts:[{actor:'lbw-car',at:p(-75.4,-673),delay:0}],
      endAt:p(-128.4,-734),
      // The junction, Lydia Becker Way to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-147,z:-702,radius:16},{x:-125,z:-735,radius:24},{x:-178,z:-670,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-124.2,-681.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Cavalier Square.'},
        line:{pause:{kind:'stop',at:p(-144.1,-696.2)},when:{actor:'lbw-car',at:p(-129.1,-727.5)},frame:{yaw:-75,pitch:28},state:'At the end of Cavalier Square.'},
        clear:{pause:{kind:'stop',at:p(-144.1,-696.2)},when:{actor:'lbw-car',at:p(-174.2,-671.9)},frame:{yaw:-10,pitch:28},state:'Still at the end of Cavalier Square.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Lydia Becker Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Lydia Becker Way, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Lydia Becker Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Lydia Becker Way from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Lydia Becker Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Lydia Becker Way was clear both ways.'
        }
      ]
    },
    {
      id:'lbw-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Lydia Becker Way, the signal crossing at the Broadway lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(540.3,-774.7),
      // (Set going as the car comes along Lydia Becker Way, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'lbw-pedestrian',at:p(540.3,-774.7),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the junction's set.)
      lights:p(639.1,-755.8),lightsAll:true,
      endAt:p(662.4,-750.5),
      // The crossing, the approach to it, and the junction with Broadway past it.
      quiet:[{x:642,z:-755,radius:20},{x:612,z:-760,radius:18},{x:668,z:-735,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(608.7,-760.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(633.9,-755.4)},lights:'red',when:{actor:'lbw-pedestrian',at:p(644.8,-754.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(633.9,-755.4)},lights:'red',when:{actor:'lbw-pedestrian',at:p(644.5,-749.5)},frame:{yaw:0,pitch:30},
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
      id:'eaves-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Broadway, the signal crossing at the Eaves Lane and Foxdenton Lane lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(503.5,-75.9),
      // (Set going as the car comes down Broadway, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'eaves-pedestrian',at:p(503.5,-75.9),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the junction's set.)
      lights:p(482.6,17.2),lightsAll:true,
      endAt:p(463.3,97.3),
      // (Kept to until the car is on Broadgate past junction 21: with traffic, cars crossing Broadway's last stretch and
      // the junction jammed and held the car up for 80 s on its way to the roundabout.)
      quietUntil:p(-138.9,741.6),
      // The crossing, the approach to it, and the crossroads past it; Broadway's last stretch and junction 21.
      quiet:[{x:476,z:40,radius:30},{x:487,z:-13,radius:18},{x:440,z:5,radius:22},{x:505,z:72,radius:20},{x:125,z:675,radius:30},{x:80,z:722,radius:32},{x:30,z:790,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(487,-13)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 40 mph.'},
        line:{pause:{kind:'stop',at:p(485.2,13.4)},lights:'red',when:{actor:'eaves-pedestrian',at:p(481.5,21.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(485.2,13.4)},lights:'red',when:{actor:'eaves-pedestrian',at:p(475.4,21.3)},frame:{yaw:0,pitch:30},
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
              message:'Green means go only if the way is clear. Check the crossing, and the crossroads past it, both ways before you move off: drivers here do go through on amber and red.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and the crossroads both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'broadgate-roundabout',
      title:'Roundabout, ahead',
      where:'Broadgate at its roundabout by the M60, ahead on Broadgate',
      instruction:'At the roundabout, go straight ahead, please.',
      instructAt:p(-138.9,741.6),
      // (Set going as the car comes along Broadgate from junction 21, so it comes round whatever held the car up.)
      starts:[{actor:'ring-car',at:p(-138.9,741.6),delay:0}],
      endAt:p(-297,654.2),
      // The entry, the roundabout's east side, where the black car comes round from Gateway Crescent, Gateway Crescent's
      // way in, the roundabout's south and west sides and Broadgate north, where the black car and the car go.
      quiet:[{x:-216,z:712,radius:14},{x:-212,z:690,radius:16},{x:-205,z:660,radius:18},{x:-250,z:713,radius:16},{x:-280,z:685,radius:16},{x:-300,z:650,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-193.4,716.8)},frame:{yaw:0,pitch:22},state:'On Broadgate, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-212.8,712.4)},when:{actor:'ring-car',at:p(-212.7,693.4)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-212.8,712.4)},when:{actor:'ring-car',at:p(-263,708.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'Going ahead, give no signal on the approach: signal left only as you come up to your exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Gateway Crescent, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Gateway Crescent, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone round ahead of you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone round ahead of you. Signal left as you come up to your exit.'
        }
      ]
    }
  ]
},BEFORE));
