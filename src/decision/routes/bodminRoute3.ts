import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BERRYCOOMBE_CAR,BLOWINGHOUSE_CAR,CYCLIST,LOSTWITHIEL_CAR,MOVE_OFF_CAR,PRIORY_CAR} from './bodminRoute3Paths';

/**
 * Bodmin route 3, Dennison Road and Westheath: eight challenges from the test centre at Walker Lines, on the roads
 * routepov.com's recorded tests use most: right out of the test centre on to Beatrice Road, Normandy Way, right at its end
 * on to Lostwithiel Road, St Nicholas Street, ahead at the Turf Street mini-roundabout, Dennison Road west, ahead at the
 * Berrycoombe Road mini-roundabout, the Bore Streets and St Leonards, the signal crossing on Westheath Avenue, left at the
 * Westheath Road mini-roundabout, pulling up and moving off on St Mary's Road, and back by Barn Lane, Beacon Road,
 * Crinnick's Hill, St Nicholas Street and Lostwithiel Road to Normandy Way. Chosen from the map and the published evidence
 * (content/packs/bodmin/ROUTES.md). Scene bodmin-route-3 (OpenStreetMap). A practice route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first close in, where
 * the junction and what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Lostwithiel Road until there.)
  'lostwithiel-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(807.5,85.8)},when:{actor:'lostwithiel-car',at:p(789.4,70.1)},frame:{yaw:-60,pitch:40,shift:-4},state:'At the end of Normandy Way.'}},
  // (At the line: the buildings on the corner hide Priory Road until there.)
  'turf-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(444.8,-914.3)},when:{actor:'priory-car',at:p(467.0,-913.8)},frame:{yaw:-50,pitch:40,shift:-4},state:'At the give way line of the Turf Street mini-roundabout.'}},
  // (At the line: the walls on the corner hide Berrycoombe Road until there.)
  'berrycoombe-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(182.2,-1046.7)},when:{actor:'berrycoombe-car',at:p(172.5,-1065.0)},frame:{yaw:-50,pitch:40,shift:-4},state:'At the give way line of the Berrycoombe Road mini-roundabout.'}},
  'westheath-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-773.3,-718.1)},lights:'red',when:{actor:'westheath-pedestrian',at:p(-800.4,-691.1)},frame:{yaw:0,pitch:52,shift:-6},state:'On Westheath Avenue, the signal crossing just ahead, at red.'}},
  // (At the line: the hedges on the corner hide Blowinghouse Lane until there.)
  'westheath-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-961.9,68.9)},when:{actor:'blowinghouse-car',at:p(-950.0,94.0)},frame:{yaw:-50,pitch:40,shift:-4},state:'At the give way line of the Westheath Road mini-roundabout.'}}
};

export const BODMIN_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bodmin-3',
  title:'Bodmin: Dennison Road and Westheath',
  scene:'bodmin-route-3',
  briefing:'Bodmin, Dennison Road and Westheath: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1275.1,z:345.07,headingDeg:138.56},
  // The test centre's way out, Beatrice Road, Normandy Way, Lostwithiel Road north, St Nicholas Street, Turf Street and its
  // mini-roundabout, Dennison Road west through the Berrycoombe Road mini-roundabout, Higher Bore Street, St Leonards,
  // Westheath Avenue, Westheath Road, St Mary's Road north, Barn Lane, Beacon Road, Crinnick's Hill, St Nicholas Street
  // south, Lostwithiel Road and Normandy Way towards Beatrice Road.
  through:pts([[1120,248],[774,45],[656,-164],[408,-616],[433,-898],[459,-957],[264,-1028],[-31,-1089],[-348,-928],[-549,-900],[-874,-630],[-1138,-148],[-1020,19],[-823,-266],[-687,-739],[-469,-743],[-251,-562],[117,-593],[408,-616],[656,-164],[774,45],[1120,248]]),
  // Pulled in to the kerb on St Mary's Road, between Trelawney Road and Rock Lane (no cars parked along it).
  shifts:[{from:p(-786.7,-390.1),to:p(-780.0,-416.2),left:0.5}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6,kind:'cyclist',path:pts(CYCLIST)},
    {id:'lostwithiel-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(LOSTWITHIEL_CAR)},
    {id:'priory-car',name:'black car',colour:'#1f2328',speed:8,path:pts(PRIORY_CAR)},
    {id:'berrycoombe-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(BERRYCOOMBE_CAR)},
    // On the signal crossing on Westheath Avenue, from the left kerb across the car's lane.
    {id:'westheath-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-799.4,-689.9],[-800.4,-691.1],[-802.0,-692.9],[-803.0,-694.1],[-804.3,-695.6]])},
    {id:'blowinghouse-car',name:'orange car',colour:'#cc5a14',speed:8,path:pts(BLOWINGHOUSE_CAR)},
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Beatrice Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(1275.1,345.07),
      // (Set going as the car moves off, so they come up Beatrice Road as the car reaches the line.)
      starts:[{actor:'cyclist',at:p(1275.1,345.07),delay:0}],
      endAt:p(1271.8,377.2),
      // The way out, Beatrice Road to the right, where the cyclist comes from, and to the left, where they go.
      quiet:[{x:1287,z:360,radius:16},{x:1262,z:380,radius:20},{x:1312,z:341,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(1280.4,351.1)},when:{actor:'cyclist',at:p(1282.1,366.9)},frame:{yaw:-60,pitch:32},state:'At the end of the way out, at the edge of Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(1280.4,351.1)},when:{actor:'cyclist',at:p(1305.7,346.8)},frame:{yaw:-20,pitch:32},state:'Still at the edge of Beatrice Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the cyclist coming up Beatrice Road from the right is in the lane you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the cyclist and the drivers on Beatrice Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming up Beatrice Road from the right was close, in the lane you were crossing. Wait for them to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the cyclist coming up Beatrice Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes down Beatrice Road from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone by and Beatrice Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the cyclist had gone by and Beatrice Road was clear.'
        }
      ]
    },
    {
      id:'lostwithiel-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Normandy Way, right on to Lostwithiel Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(892.1,125.9),
      // (Set going as the car comes along Normandy Way, so it comes down Lostwithiel Road as the car gets to the line.)
      starts:[{actor:'lostwithiel-car',at:p(892.1,125.9),delay:0}],
      endAt:p(778.5,57.1),
      // The junction, Lostwithiel Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:798,z:87,radius:18},{x:775,z:45,radius:24},{x:830,z:140,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(829.4,95.0)},frame:{yaw:0,pitch:22},state:'Approaching the end of Normandy Way at 30 mph.'},
        line:{pause:{kind:'stop',at:p(807.5,85.8)},when:{actor:'lostwithiel-car',at:p(789.4,70.1)},frame:{yaw:-60,pitch:26},state:'At the end of Normandy Way.'},
        clear:{pause:{kind:'stop',at:p(807.5,85.8)},when:{actor:'lostwithiel-car',at:p(812.4,108.8)},frame:{yaw:-20,pitch:26},state:'Still at the end of Normandy Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Lostwithiel Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the red car coming down Lostwithiel Road from the right is in the lane you cross.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Lostwithiel Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Lostwithiel Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','mirror-interior'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes up Lostwithiel Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Lostwithiel Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Lostwithiel Road was clear.'
        }
      ]
    },
    {
      id:'turf-mini',
      title:'Mini-roundabout, ahead',
      where:'Turf Street at its mini-roundabout with Priory Road, ahead towards Dennison Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(408.0,-847.4),
      // (Set going as the car comes up Turf Street, so it comes along Priory Road as the car gets to the line.)
      starts:[{actor:'priory-car',at:p(408.0,-847.4),delay:0}],
      endAt:p(457.2,-947.5),
      quietUntil:p(259.6,-1027.3),
      // The mini-roundabout, Priory Road to the right, where the black car comes from, Turf Street north and Tower Hill, where it goes, the car's own approach, and Dennison Road on to the next challenge (narrow, with cars parked along it).
      quiet:[{x:455,z:-922,radius:14},{x:480,z:-910,radius:18},{x:457,z:-955,radius:16},{x:436,z:-900,radius:12},{x:420,z:-990,radius:30},{x:330,z:-1015,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(431.0,-897.3)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(444.8,-914.3)},when:{actor:'priory-car',at:p(467.0,-913.8)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(444.8,-914.3)},when:{actor:'priory-car',at:p(459.1,-956.0)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'You are going straight on: a left signal tells the others you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'You are going straight on: a right signal tells the others you are turning.'}},
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror check',
              message:'Check the interior mirror before you slow for the junction: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the junction',
              message:'Slow down for a mini-roundabout: the black car was coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, no signal: you are going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Priory Road, on your right, was at the mini-roundabout, going round it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Priory Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','mirror-interior'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on up Turf Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on up Turf Street.'
        }
      ]
    },
    {
      id:'berrycoombe-mini',
      title:'Mini-roundabout, ahead',
      where:'Dennison Road at the Berrycoombe Road mini-roundabout, ahead',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(259.6,-1027.3),
      // (Set going as the car comes along Dennison Road, so it comes down Berrycoombe Road as the car gets to the line.)
      starts:[{actor:'berrycoombe-car',at:p(259.6,-1027.3),delay:0}],
      endAt:p(151.3,-1057.0),
      // The mini-roundabout, Berrycoombe Road to the right, where the blue car comes from, Dennison Road west, where it goes, and the car's own approach past Chapel Lane.
      quiet:[{x:171,z:-1053,radius:14},{x:150,z:-1095,radius:22},{x:140,z:-1060,radius:16},{x:192,z:-1045,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(201.1,-1040.3)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(182.2,-1046.7)},when:{actor:'berrycoombe-car',at:p(172.5,-1065.0)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(182.2,-1046.7)},when:{actor:'berrycoombe-car',at:p(153.9,-1057.0)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'You are going straight on: a left signal tells the others you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'You are going straight on: a right signal tells the others you are turning.'}},
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror check',
              message:'Check the interior mirror before you slow for the junction: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the junction',
              message:'Slow down for a mini-roundabout: the blue car was coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, no signal: you are going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Berrycoombe Road, on your right, was at the mini-roundabout, going round it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Berrycoombe Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','mirror-interior'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Dennison Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Dennison Road.'
        }
      ]
    },
    {
      id:'westheath-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Westheath Avenue, the signal crossing past St Marys Gardens',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-725.8,-757.9),
      // (Set going as the car comes down Westheath Avenue, so they are on it as the car arrives.)
      starts:[{actor:'westheath-pedestrian',at:p(-725.8,-757.9),delay:0}],
      lights:p(-800.9,-696.0),
      endAt:p(-816.7,-679.6),
      // The crossing, the approach to it, and the way on past it.
      quiet:[{x:-803,z:-694,radius:14},{x:-780,z:-714,radius:16},{x:-825,z:-675,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-773.3,-718.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-795.8,-698.2)},lights:'red',when:{actor:'westheath-pedestrian',at:p(-802.0,-692.9)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-795.8,-698.2)},lights:'red',when:{actor:'westheath-pedestrian',at:p(-804.3,-695.6)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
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
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'westheath-mini',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Westheath Road at its mini-roundabout, left on to St Mary\'s Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-1025.7,11.5),
      // (Set going as the car comes down Westheath Road, so it comes up Blowinghouse Lane as the car gets to the line.)
      starts:[{actor:'blowinghouse-car',at:p(-1025.7,11.5),delay:0}],
      endAt:p(-941.1,40.0),
      // The mini-roundabout, Blowinghouse Lane to the right, where the orange car comes from, St Mary's Road, where both go, and the car's own approach.
      quiet:[{x:-949,z:73,radius:16},{x:-955,z:110,radius:22},{x:-940,z:35,radius:20},{x:-933,z:-5,radius:26},{x:-970,z:62,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-981.7,52.3)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-961.9,68.9)},when:{actor:'blowinghouse-car',at:p(-950.0,94.0)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-961.9,68.9)},when:{actor:'blowinghouse-car',at:p(-941.8,42.8)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Turning left at a mini-roundabout, signal left on the approach, so the drivers at the other entries know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the orange car was coming to it from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Blowinghouse Lane, on your right, was at the mini-roundabout, going over it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming up Blowinghouse Lane, on your right, was there first, crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go','mirror-interior'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone on up St Mary\'s Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone on up St Mary\'s Road.'
        }
      ]
    },
    {
      id:'st-marys-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'St Mary\'s Road, between Trelawney Road and Rock Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-802.1,-339.4),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-780.0,-416.2),
      selfCancel:false,
      // The pull-up, and the mouths of Trelawney Road behind and Rock Lane ahead.
      quiet:[{x:-781,z:-414,radius:30},{x:-794,z:-362,radius:14},{x:-766,z:-464,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-786.7,-390.1)},frame:{yaw:-15,pitch:28},state:'On St Mary\'s Road, just past Trelawney Road.'},
        stopped:{pause:{kind:'stop',at:p(-780.0,-416.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Trelawney Road behind and Rock Lane ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Rock Lane could not see past you.'}},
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
      id:'st-marys-move-off',
      turn:'right',
      title:'Moving off',
      where:'St Mary\'s Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-780.0,-416.2),
      // (Set going as the car stops at the kerb, 60 m behind it.)
      starts:[{actor:'move-off-car',at:p(-780.0,-416.2),delay:0}],
      endAt:p(-773.8,-440.5),
      quiet:[{x:-781,z:-414,radius:36},{x:-794,z:-362,radius:16}],
      place:{
        check:{pause:{kind:'stop',at:p(-780.0,-416.2)},when:{actor:'move-off-car',at:p(-785.0,-392.2)},frame:{yaw:-160,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-780.0,-416.2)},when:{actor:'move-off-car',at:p(-774.0,-429.5)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the silver car',
              message:'The silver car coming up St Mary\'s Road from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the silver car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The silver car had gone by, on up St Mary\'s Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
