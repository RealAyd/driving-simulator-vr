import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,KWL_CAR,MEREBANK_CAR,MINI_CAR,RING_CAR,STA_CAR} from './bristolAvonmouthRoute2Paths';

/**
 * Bristol (Avonmouth), Saint Andrews Road and the Avonmouth roundabouts: eight challenges from the test centre at Unit
 * M6, Cabot Park, Merebank Road: left out of the test centre on to Merebank Road, all the way round the Cabot Park
 * roundabout, right on to Kings Weston Lane, pulling up and moving off on Saint Andrews Road, left at the Avonmouth Road
 * mini-roundabout, the signal crossing on Crowley Way at the St Andrews roundabout, and right at the Kings Weston Lane
 * lights on the way back. Chosen from the map and the published evidence (content/packs/bristol-avonmouth/ROUTES.md).
 * Scene bristol-avonmouth-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the planting on the corner hides Merebank Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(535.6,-970.1)},when:{actor:'merebank-car',at:p(519.3,-941.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Merebank Road.'}},
  // (At the line: the island's planting hides the traffic coming round from Poplar Way East until there.)
  'cabot-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(769.2,-1221.4)},when:{actor:'ring-car',at:p(782.4,-1223.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Cabot Park roundabout.'}},
  // (At the line: the trees on the corner hide Kings Weston Lane to the right until there.)
  'merebank-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(233.8,-686.8)},when:{actor:'kwl-car',at:p(204,-689.1)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Merebank Road.'}},
  // (At the line: the buildings on the corner hide Avonmouth Road to the right until there.)
  'avonmouth-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-633.9,924.8)},when:{actor:'mini-car',at:p(-647.5,930.9)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'crowley-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-624.3,530.6)},lights:'red',when:{actor:'crowley-pedestrian',at:p(-677.1,519.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Crowley Way, the crossing before the St Andrews roundabout just ahead, at red.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'kwl-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(-468.1,-805.8)},when:{actor:'sta-car',at:p(-449.8,-878.8)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Kings Weston Lane lights on green.'}}
};

export const BRISTOL_AVONMOUTH_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bristol-avonmouth-2',
  title:'Bristol (Avonmouth): Saint Andrews Road and the Avonmouth roundabouts',
  scene:'bristol-avonmouth-route-2',
  briefing:'Bristol (Avonmouth), Saint Andrews Road and the Avonmouth roundabouts: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:524.4,z:-1006.7,headingDeg:175},
  // The way out of the test centre, Merebank Road north-east, round the Cabot Park roundabout and back, Merebank Road
  // south-west, Kings Weston Lane west, Saint Andrews Road south through the St Andrews roundabout and McLaren Road,
  // the Avonmouth Road mini-roundabout, Avonmouth Road and the Portway Roundabout's left-hand way on to Bristow Broadway,
  // the St Brendans Roundabout, Crowley Way back to the St Andrews roundabout, Saint Andrews Road north, Kings Weston
  // Lane east, Merebank Road north-east, the way in, and the road down to the car park.
  through:pts([[706.7,-1113.2],[471.1,-890.6],[-186.4,-761.4],[-586.2,-231.5],[-726.1,388.5],[-754.5,649],[-486.4,1014.1],[-281,960],
    [-673,519],[-650,50],[-200,-780],[415.7,-857.2],[527.3,-978.5],[481.5,-951.8]]),
  // Pulled in to the kerb on Saint Andrews Road (no side roads along this stretch, and room for the cyclist to pass).
  // Moved 1.2 m out (left) through the right turn out of Merebank Road's arm on to Kings Weston Lane: the planned line
  // cut the corner over the island's kerb. Moved 1 m right where Avonmouth Road narrows to one lane east of Cook Street
  // (the line kept to the left kerb).
  shifts:[{from:p(-601.1,-160.2),to:p(-608.0,-127.9),left:0.64},{from:p(232,-681.3),to:p(224.3,-678.4),left:1.2},{from:p(-324,1090.5),to:p(-317,1090),left:-1}],
  // (The bend of Merebank Road with cars parked at its kerb, room for one: a queue coming the other way met the white car there, going on ahead of
  // the learner's car after the first question, and neither had room to let the other by for a minute and a half. They wait beyond it, from when the
  // learner is out on the road: sooner, a cyclist came by as "go" was asked. And out of the roundabout nobody comes at them where the two ways meet.)
  clear:[{x:686,z:-1099,radius:34,from:p(549.4,-969),to:p(706.7,-1124.6)},{x:754,z:-1176,radius:14,from:p(655.8,-1061),to:p(747,-1176.4)}],
  actors:[
    {id:'merebank-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MEREBANK_CAR),signals:[{from:p(759.5,-1196.8),to:p(759.6,-1267.9),side:'left'}]},
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)},
    {id:'kwl-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(KWL_CAR)},
    // Along Saint Andrews Road from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'yellow car',colour:'#facc15',speed:7,path:pts(MINI_CAR)},
    // On the crossing over Crowley Way, from the pavement on the car's left across to the central reserve.
    {id:'crowley-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-677.7,522.4],[-677.4,521],[-677.1,519.5],[-676.8,517.9],[-676.5,516.3],[-676.2,514.8],[-675.9,513.4]])},
    {id:'sta-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(STA_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Merebank Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(524.4,-1006.7),
      // (Set going as the car moves off, so it comes up Merebank Road as the car reaches the end.)
      starts:[{actor:'merebank-car',at:p(524.4,-1006.7),delay:0}],
      endAt:p(573.6,-989.1),
      // The end of the way out, Merebank Road to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:538,z:-967,radius:14},{x:510,z:-932,radius:28},{x:575,z:-990,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(532.8,-972.9)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(535.6,-970.1)},when:{actor:'merebank-car',at:p(519.3,-941.5)},frame:{yaw:-70,pitch:26},state:'At the edge of Merebank Road.'},
        clear:{pause:{kind:'stop',at:p(535.6,-970.1)},when:{actor:'merebank-car',at:p(578.1,-993.1)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Merebank Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Merebank Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Merebank Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Merebank Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Merebank Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down Merebank Road, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Merebank Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Merebank Road was clear.'
        }
      ]
    },
    {
      id:'cabot-roundabout',
      turn:'right',
      title:'Roundabout, right turn (all the way round)',
      where:'Merebank Road at the Cabot Park roundabout, fourth exit, back along Merebank Road',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(721.5,-1143.4),
      // (Set going as the car comes up Merebank Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(721.5,-1143.4),delay:0}],
      endAt:p(773.9,-1192.6),
      // The entry, the roundabout's south side, where the green car comes round from Poplar Way East, Poplar Way East's
      // way in, the roundabout's west side and Poplar Way West, where it goes.
      quiet:[{x:769,z:-1222,radius:12},{x:790,z:-1222,radius:16},{x:820,z:-1225,radius:18},{x:766,z:-1250,radius:14},{x:745,z:-1285,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(754.4,-1187.2)},frame:{yaw:0,pitch:22},state:'On Merebank Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(769.2,-1221.4)},when:{actor:'ring-car',at:p(782.4,-1223.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(769.2,-1221.4)},when:{actor:'ring-car',at:p(765.7,-1254.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the fourth exit',
              message:'Signal right on the way in: your exit, back along Merebank Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Poplar Way West: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the fourth exit, back along Merebank Road, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Poplar Way East, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Poplar Way East, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off into Poplar Way West and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off into Poplar Way West. Keep the right signal on until you pass Poplar Way East, the exit before yours.'
        }
      ]
    },
    {
      id:'merebank-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Merebank Road, right on to Kings Weston Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(344.3,-778.5),
      // (Set going as the car comes down Merebank Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'kwl-car',at:p(344.3,-778.5),delay:0}],
      endAt:p(169.1,-697.7),
      // The junction, Kings Weston Lane to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:230,z:-683,radius:16},{x:195,z:-694,radius:24},{x:255,z:-660,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(262.7,-720.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Merebank Road.'},
        line:{pause:{kind:'stop',at:p(233.8,-686.8)},when:{actor:'kwl-car',at:p(204,-689.1)},frame:{yaw:-75,pitch:28},state:'At the end of Merebank Road.'},
        clear:{pause:{kind:'stop',at:p(233.8,-686.8)},when:{actor:'kwl-car',at:p(255.4,-658.4)},frame:{yaw:-10,pitch:28},state:'Still at the end of Merebank Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Kings Weston Lane know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Kings Weston Lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Kings Weston Lane from the right at 40 mph was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Kings Weston Lane from the right was close, in the lane you cross.'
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
              message:'The blue car had gone by and Kings Weston Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Kings Weston Lane was clear both ways.'
        }
      ]
    },
    {
      id:'sta-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Saint Andrews Road, south of the Kings Weston Lane lights',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-588.9,-218.9),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-607.4,-130.8),
      selfCancel:false,
      // The pull-up, and the stretch of Saint Andrews Road behind it.
      quiet:[{x:-607,z:-131,radius:34},{x:-598,z:-175,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-601.1,-160.2)},frame:{yaw:-15,pitch:28},state:'On Saint Andrews Road.'},
        stopped:{pause:{kind:'stop',at:p(-607.4,-130.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and the entrances to the yards.'}},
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
      id:'sta-move-off',
      turn:'right',
      title:'Moving off',
      where:'Saint Andrews Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-607.4,-130.8),
      // (Set going as the car stops at the kerb, about 95 m behind it.)
      starts:[{actor:'cyclist',at:p(-607.4,-130.8),delay:0}],
      endAt:p(-619.9,-72.2),
      quiet:[{x:-607,z:-131,radius:40},{x:-598,z:-175,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-607.4,-130.8)},when:{actor:'cyclist',at:p(-606.1,-148.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-607.4,-130.8)},when:{actor:'cyclist',at:p(-615.5,-104.9)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Saint Andrews Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'avonmouth-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Saint Andrews Road at the Avonmouth Road and Green Lane mini-roundabout, left into Avonmouth Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-739.4,714.3),
      // (Set going as the car comes down Saint Andrews Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-739.4,714.3),delay:0}],
      endAt:p(-595.9,955.4),
      // (And the St Andrews roundabout's lights on Crowley Way, kept clear until the next direction: in traffic, the car
      // queued there behind a background car and then waited out a whole red, 55 s.)
      quietUntil:p(-564.9,540.1),
      // The mini-roundabout, Avonmouth Road to the right, where the yellow car comes from, and Avonmouth Road to the left,
      // where it and the car go; then Crowley Way at the St Andrews roundabout's lights.
      quiet:[{x:-634,z:932,radius:16},{x:-660,z:925,radius:22},{x:-605,z:950,radius:22},{x:-718,z:514,radius:18},{x:-740,z:510,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-654.7,872.3)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-633.9,924.8)},when:{actor:'mini-car',at:p(-647.5,930.9)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-633.9,924.8)},when:{actor:'mini-car',at:p(-613.4,947.3)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Avonmouth Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along Avonmouth Road, on your right, was going over the mini-roundabout, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car on Avonmouth Road, on your right, was coming over the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went over. Look right again, along Avonmouth Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone on along Avonmouth Road and nothing more was coming from the right: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone on along Avonmouth Road ahead of you. Mind the zebra crossing just past the mini-roundabout.'
        }
      ]
    },
    {
      id:'crowley-crossing',
      title:'Pedestrian crossing at the traffic lights: St Andrews roundabout',
      where:'Crowley Way, the signal crossing before the St Andrews roundabout, third exit on to Saint Andrews Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-564.9,540.1),
      // (Set going as the car comes along Crowley Way, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crowley-pedestrian',at:p(-564.9,540.1),delay:0}],
      lights:p(-672.5,518.7),lightsAll:true,
      // (Over once the car is through the St Andrews roundabout, on Saint Andrews Road.)
      endAt:p(-762.6,460.3),
      // The crossing, the approach to it, and the roundabout past it.
      quiet:[{x:-675,z:516,radius:16},{x:-640,z:524,radius:18},{x:-740,z:510,radius:24},{x:-770,z:480,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-624.3,530.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-669.5,521.2)},lights:'red',when:{actor:'crowley-pedestrian',at:p(-677.1,519.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-669.5,521.2)},lights:'red',when:{actor:'crowley-pedestrian',at:p(-675.9,513.4)},frame:{yaw:0,pitch:30},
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
              message:'The lights at the crossing were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights at the crossing were red, with someone crossing.'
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across. Third exit: signal right on the way in, then left once you pass King Road Avenue.'
        }
      ]
    },
    {
      id:'kwl-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Saint Andrews Road at the Kings Weston Lane lights, right into Kings Weston Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-502.5,-653.9),
      // (Set going as the car comes up to the lights. Asked about 45 m short of where the two would meet, it is still 6 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'sta-car',at:p(-494.8,-699.2),delay:0}],
      lights:p(-465.9,-815.7),lightsAll:true,
      endAt:p(-378.9,-818.3),
      // (And the right turn from Merebank Road's arm on the way back, kept clear until the car is round it: in traffic,
      // the car and a car waiting in the arm stood face to face there for good.)
      quietUntil:p(230.4,-691.7),
      // The junction, Saint Andrews Road ahead, where the grey car comes from, Saint Andrews Road behind the car, where it
      // goes, and Kings Weston Lane; then the right turn from Merebank Road's arm.
      quiet:[{x:-460,z:-832,radius:22},{x:-452,z:-875,radius:30},{x:-472,z:-790,radius:26},{x:-425,z:-828,radius:20},{x:222,z:-679,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-475.3,-781.1)},frame:{yaw:0,pitch:20},state:'Approaching the Kings Weston Lane lights on green.'},
        centre:{pause:{kind:'stop',at:p(-463.4,-826.5)},when:{actor:'sta-car',at:p(-454.1,-858.9)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-463.4,-826.5)},when:{actor:'sta-car',at:p(-465.5,-800.4)},frame:{yaw:30,pitch:32},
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
              message:'The grey car coming down Saint Andrews Road opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Saint Andrews Road opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Kings Weston Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be on its crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Saint Andrews Road and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Kings Weston Lane is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
  ]
},BEFORE));
