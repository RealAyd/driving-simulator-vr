import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {FAIRLANDS_CAR,LYTTON_CAR,MONKSWOOD_CAR,RETURN_CAR,SIX_HILLS_CAR,ST_GEORGES_CAR,TRINITY_CAR} from './stevenageRoute4Paths';

/**
 * Stevenage, Fairlands Way and Six Hills Way: eight challenges from the test centre on Primett Road: left at the end of
 * Primett Road on to Lytton Way, through the Trinity Road roundabout, left at the Fairlands Way roundabout, right at the
 * St George's Way roundabout, St George's Way south, right at the Monkswood Way roundabout on to Six Hills Way, right at
 * the Six Hills roundabout, Lytton Way north over its signal crossings, ahead at the Fairlands Way roundabout, right at
 * the Trinity Road roundabout, and Trinity Road, the High Street, Drapers Way and Primett Road back. Chosen from the map
 * and the published evidence (content/packs/stevenage/ROUTES.md). Scene stevenage-route-4 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
  // (At the line: the bank on the corner hides Lytton Way to the right until there.)
  'primett-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-362,-406.7)},when:{actor:'lytton-car',at:p(-377.7,-426.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Primett Road.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'fairlands-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-243.4,-8)},when:{actor:'fairlands-car',at:p(-247.3,7.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Fairlands Way roundabout.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'st-georges-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(164.9,-45.6)},when:{actor:'st-georges-car',at:p(172.8,-34)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the St George\'s Way roundabout.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'monkswood-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(331.6,591.3)},when:{actor:'monkswood-car',at:p(322.3,603.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Monkswood Way roundabout.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'six-hills-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(94.9,688.5)},when:{actor:'six-hills-car',at:p(83.7,679.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Six Hills roundabout.'}},
  'lytton-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-165.1,434)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-175.4,389.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Lytton Way. The lights are red.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'fairlands-return':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-242.3,90.3)},when:{actor:'return-car',at:p(-236.9,77.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Fairlands Way roundabout.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'trinity-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-329.2,-240.6)},when:{actor:'trinity-car',at:p(-325.1,-253.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Trinity Road roundabout.'}}
};

export const STEVENAGE_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stevenage-4',
  title:'Stevenage: Fairlands Way and Six Hills Way',
  scene:'stevenage-route-4',
  briefing:'Stevenage, Fairlands Way and Six Hills Way: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-382.1,z:-614.3,headingDeg:178},
  // Primett Road, Lytton Way, Fairlands Way, St George's Way, Six Hills Way, Lytton Way north, Trinity Road, the High
  // Street, Drapers Way and Primett Road.
  through:pts([[-356,-560],[-334,-471],[-374,-405],[-349,-337],[-303,-280],[-294,-183],[-258,-56],[-237,6],[-201,21],[-33,-11],[124,-45],[230,-9],[244,107],
    [300,333],[330,577],[339,605],[200,673],[78,699],[-27,607],[-101,541],[-157,452],[-190,352],[-216,243],[-234,140],[-258,77],[-263,-27],[-288,-128],
    [-321,-226],[-343,-251],[-310,-307],[-279,-298],[-223,-309],[-213,-363],[-224,-434],[-266,-551],[-308,-668],[-377,-646],[-380,-600]]),
  shifts:[
],
  actors:[
    {id:'lytton-car',name:'white van',colour:'#e5e7eb',speed:10,path:pts(LYTTON_CAR)},
    {id:'fairlands-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(FAIRLANDS_CAR)},
    {id:'st-georges-car',name:'red car',colour:'#dc2626',speed:8,path:pts(ST_GEORGES_CAR)},
    {id:'monkswood-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(MONKSWOOD_CAR)},
    {id:'six-hills-car',name:'green car',colour:'#16a34a',speed:7,path:pts(SIX_HILLS_CAR)},
    // On the signal crossing on Lytton Way, from the far kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-173.5,388.5],[-175.4,389.1],[-177.3,389.8],[-178.7,390.3],[-180.1,390.8],[-181.5,391.2],[-182.9,391.7]])},
    {id:'return-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RETURN_CAR)},
    {id:'trinity-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(TRINITY_CAR)}
  ],
  challenges:[
    {
      id:'primett-emerge',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Primett Road, left on to Lytton Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, then at the end of the road turn left, please.',
      instructAt:p(-382.1,-614.3),
      // (Set going as the car comes down Primett Road, so it comes down Lytton Way as the car reaches the end.)
      starts:[{actor:'lytton-car',at:p(-335.9,-484.4),delay:0}],
      endAt:p(-363.9,-379),
      // Primett Road behind the car only (nothing held on Lytton Way, where traffic would wait for the car and the car for it).
      quiet:[{x:-335,z:-475,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-321.4,-436.6)},frame:{yaw:0,pitch:22},state:'On Primett Road, Lytton Way ahead.'},
        line:{pause:{kind:'stop',at:p(-362,-406.7)},when:{actor:'lytton-car',at:p(-377.7,-426.9)},frame:{yaw:-60,pitch:30},state:'At the end of Primett Road.'},
        clear:{pause:{kind:'stop',at:p(-362,-406.7)},when:{actor:'lytton-car',at:p(-366.2,-388.6)},frame:{yaw:-20,pitch:30},state:'Still at the end of Primett Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Lytton Way knows where you are going.'}},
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
              message:'Look right first: the white van coming down Lytton Way from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming down Lytton Way from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming down Lytton Way from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Lytton Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white van had gone by and Lytton Way was clear.'
        }
      ]
    },
    {
      id:'fairlands-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Lytton Way at the Fairlands Way roundabout, first exit, on to Fairlands Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-277.5,-144),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'fairlands-car',at:p(-277.5,-144),delay:0}],
      endAt:p(-188.4,19.3),
      // Lytton Way from the last side road to the roundabout (not the roundabout, where the blue car comes round): with
      // traffic (pattern 14), a car just ahead of the learner's went on to the roundabout and gave way there to the blue car.
      quiet:[{x:-266,z:-103,radius:16},{x:-257,z:-62,radius:16},{x:-250,z:-25,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-251.5,-41.9)},frame:{yaw:0,pitch:22},state:'On Lytton Way, the Fairlands Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-243.4,-8)},when:{actor:'fairlands-car',at:p(-247.3,7.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-243.4,-8)},when:{actor:'fairlands-car',at:p(-185.1,19.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach, so everyone at the roundabout knows you are leaving on to Fairlands Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Fairlands Way on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Fairlands Way on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Fairlands Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Fairlands Way.'
        }
      ]
    },
    {
      id:'st-georges-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Fairlands Way at the St George\'s Way roundabout, right on to St George\'s Way',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(85.6,-38),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'st-georges-car',at:p(85.6,-38),delay:0}],
      endAt:p(224.4,18),
      // The entry from Fairlands Way (not the roundabout, where the red car comes round).
      quiet:[{x:140,z:-44,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(125.2,-43.3)},frame:{yaw:0,pitch:22},state:'On Fairlands Way, the St George\'s Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(164.9,-45.6)},when:{actor:'st-georges-car',at:p(172.8,-34)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(164.9,-45.6)},when:{actor:'st-georges-car',at:p(268.5,-60.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from St George\'s Way on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from St George\'s Way on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Fairlands Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Fairlands Way.'
        }
      ]
    },
    {
      id:'monkswood-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'St George\'s Way at the Monkswood Way roundabout, right on to Six Hills Way',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(320.3,507.2),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'monkswood-car',at:p(320.3,507.2),delay:0}],
      endAt:p(279.1,650.9),
      // The entry from St George's Way (not the roundabout, where the grey car comes round).
      quiet:[{x:328,z:570,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(325.9,556.9)},frame:{yaw:0,pitch:22},state:'On St George\'s Way, the Monkswood Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(331.6,591.3)},when:{actor:'monkswood-car',at:p(322.3,603.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(331.6,591.3)},when:{actor:'monkswood-car',at:p(353.9,619)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round from Six Hills Way on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Six Hills Way on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off along Six Hills Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off along Six Hills Way.'
        }
      ]
    },
    {
      id:'six-hills-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Six Hills Way at the Six Hills roundabout, right on to Lytton Way',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(161.5,674.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'six-hills-car',at:p(161.5,674.5),delay:0}],
      endAt:p(-3.8,632.1),
      // The entry from Six Hills Way (not the roundabout, where the green car comes round).
      quiet:[{x:120,z:683,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(112.4,684.4)},frame:{yaw:0,pitch:22},state:'On Six Hills Way, the Six Hills roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(94.9,688.5)},when:{actor:'six-hills-car',at:p(83.7,679.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(94.9,688.5)},when:{actor:'six-hills-car',at:p(69.8,712.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Danestrete on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Danestrete on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off down London Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off down London Road.'
        }
      ]
    },
    {
      id:'lytton-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Lytton Way, the signal crossing south of the town centre',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-151,471.3),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-151,471.3),delay:0}],
      lights:p(-177,394.4),
      endAt:p(-190,358),
      // The crossing, the approach to it, and Lytton Way beyond it.
      quiet:[{x:-178,z:392,radius:20},{x:-165,z:434,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-165.1,434)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Lytton Way.'},
        line:{pause:{kind:'stop',at:p(-174.3,407.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-180.1,390.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-174.3,407.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-182.9,391.7)},frame:{yaw:0,pitch:30},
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
      id:'fairlands-return',
      title:'Roundabout, ahead',
      where:'Lytton Way at the Fairlands Way roundabout, ahead on Lytton Way',
      instruction:'At the roundabout, follow the road ahead, please.',
      instructAt:p(-228.9,153.6),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'return-car',at:p(-228.9,153.6),delay:0}],
      endAt:p(-264.5,-9.7),
      // The entry from Lytton Way (not the roundabout, where the black car comes round).
      quiet:[{x:-235,z:115,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-233.4,124)},frame:{yaw:0,pitch:22},state:'On Lytton Way, the Fairlands Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-242.3,90.3)},when:{actor:'return-car',at:p(-236.9,77.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-242.3,90.3)},when:{actor:'return-car',at:p(-318,70.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are taking the first exit, on to Fairlands Way. Going ahead, signal left only once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from Fairlands Way on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Fairlands Way on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Fairlands Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Fairlands Way.'
        }
      ]
    },
    {
      id:'trinity-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Lytton Way at the Trinity Road roundabout, right on to Trinity Road',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(-306.7,-183.7),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'trinity-car',at:p(-306.7,-183.7),delay:0}],
      endAt:p(-286.6,-302),
      // The entry from Lytton Way (not the roundabout, where the silver car comes round).
      quiet:[{x:-320,z:-228,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-317.7,-222.2)},frame:{yaw:0,pitch:22},state:'On Lytton Way, the Trinity Road roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-329.2,-240.6)},when:{actor:'trinity-car',at:p(-325.1,-253.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-329.2,-240.6)},when:{actor:'trinity-car',at:p(-395.9,-272.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round from Trinity Road on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Trinity Road on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone off along Trinity Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone off along Trinity Road.'
        }
      ]
    }
  ]
},BEFORE));
