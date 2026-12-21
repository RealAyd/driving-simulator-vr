import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BUCK_CAR,CYCLIST,MINI_CAR,SHENLEY_CAR,WILTON_VAN} from './bletchleyRoute3Paths';

/**
 * Bletchley, Church Green Road and Shelley Drive: eight challenges from the test centre on Wilton Avenue: left on to
 * Wilton Avenue, right on to Church Green Road, left at the Rickley Lane mini-roundabout, Church Green Road west, left on
 * to Shenley Road, the mini-roundabouts at Buckingham Road and Newton Road, left into Shelley Drive, Milton Grove, right
 * on to Buckingham Road (pulling up and moving off), left into Church Green Road, and Wilton Avenue back to the centre.
 * Chosen from the map and the published evidence (content/packs/bletchley/ROUTES.md). Scene bletchley-route-3
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the building on the corner hides Wilton Avenue to the right until there; the mirror on the corner shows it.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(411.8,-272.7)},when:{actor:'wilton-van',at:p(412.3,-300.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out.'}},
  // (At the line: the hedges on the corner hide Rickley Lane to the right until there.)
  'rickley-mini-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(208.3,-336.5)},when:{actor:'mini-car',at:p(189.5,-348.9)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the fences on the corner hide Shenley Road to the right until there.)
  'shenley-road-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-322.1,-184.9)},when:{actor:'shenley-car',at:p(-323.5,-215.0)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Church Green Road.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'shelley-drive-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-376.8,153.1)},when:{actor:'shelley-walker',at:p(-366.9,159.8)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Newton Road, turning left into Shelley Drive.'}},
  // (At the line: the houses on the corner hide Buckingham Road to the right until there.)
  'buckingham-road-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-97.7,29.4)},when:{actor:'buck-car',at:p(-68.1,17.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Milton Grove.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'church-green-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(508.8,-115.2)},when:{actor:'green-walker',at:p(517.5,-124.3)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Buckingham Road, turning left into Church Green Road.'}}
};

export const BLETCHLEY_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bletchley-3',
  title:'Bletchley: Church Green Road and Shelley Drive',
  scene:'bletchley-route-3',
  briefing:'Bletchley, Church Green Road and Shelley Drive: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:436.8,z:-245.5,headingDeg:196},
  // Wilton Avenue, Church Green Road, the Rickley Lane mini-roundabout, Church Green Road west, Shenley Road, Newton Road,
  // Shelley Drive, Milton Grove, Buckingham Road, Church Green Road and Wilton Avenue back.
  through:pts([[394,-236],[200,-340],[-15,-224],[-337,-184],[-391,110],[-345,167],[-291,261],[-150,226],[-70,160],[-90,60],[-13,2],[300,-80],[522,-117],[394,-236],[406,-289]]),
  // Pulled in to the kerb on Bedonwell Road (room for the cyclist to pass).
  shifts:[{from:p(149.4,-44.9),to:p(172.8,-54.0),left:.5}],
  actors:[
    {id:'wilton-van',name:'white van',colour:'#f3f4f6',speed:8,path:pts(WILTON_VAN)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    {id:'shenley-car',name:'blue car',colour:'#1d4ed8',speed:9,path:pts(SHENLEY_CAR)},
    // Along the footway on the car's side of Newton Road, across the mouth of Shelley Drive.
    {id:'shelley-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-365.2,165.5],[-365.8,163.6],[-366.3,161.7],[-366.9,159.8],[-367.4,157.8],[-367.9,155.9],[-368.5,154.0],[-369.0,152.1]])},
    {id:'buck-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(BUCK_CAR)},
    // Behind the car along Buckingham Road, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along the footway on the car's side of Buckingham Road, across the mouth of Church Green Road.
    {id:'green-walker',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[523.3,-126.0],[521.4,-125.4],[519.4,-124.9],[517.5,-124.3],[515.6,-123.8],[513.7,-123.2],[511.7,-122.7],[509.8,-122.1]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Wilton Avenue',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(437.0,-245.5),
      starts:[{actor:'wilton-van',at:p(437.0,-245.5),delay:0}],
      endAt:p(399.1,-246.7),
      // The way out's mouth, and Wilton Avenue to the right, where the van comes from, and to the left, where it and the car go.
      quiet:[{x:405,z:-273,radius:14},{x:412.3,z:-300.9,radius:16},{x:399.1,z:-246.7,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(433.6,-267.4)},frame:{yaw:0,pitch:22},state:'Driving out round the test centre building.'},
        line:{pause:{kind:'stop',at:p(411.8,-272.7)},when:{actor:'wilton-van',at:p(412.3,-300.9)},frame:{yaw:-70,pitch:30},state:'At the end of the way out.'},
        clear:{pause:{kind:'stop',at:p(411.8,-272.7)},when:{actor:'wilton-van',at:p(397.5,-243.0)},frame:{yaw:-30,pitch:30},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Wilton Avenue knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van was coming down Wilton Avenue from the right, close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van was coming down Wilton Avenue from the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: a car overtaking parked cars, or a cyclist, can be in your lane coming the other way.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Wilton Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the white van had gone by and Wilton Avenue was clear.'
        }
      ]
    },
    {
      id:'rickley-mini-left',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Church Green Road at the Rickley Lane mini-roundabout, left on to Church Green Road west',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(243.3,-326.6),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(243.3,-326.6),delay:0}],
      endAt:p(185.5,-317.6),
      // The mini-roundabout, Rickley Lane to the right, where the red car comes from, and Church Green Road west, where the car goes.
      quiet:[{x:200.5,z:-340.0,radius:14},{x:180.7,z:-355.4,radius:14},{x:185.5,z:-317.6,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(231.0,-330.4)},frame:{yaw:0,pitch:22},state:'On Church Green Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(208.3,-336.5)},when:{actor:'mini-car',at:p(189.5,-348.9)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(208.3,-336.5)},when:{actor:'mini-car',at:p(190.1,-322.7)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the mini-roundabout: you are turning left, on to Church Green Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming from Rickley Lane, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming from Rickley Lane, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Church Green Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Church Green Road.'
        }
      ]
    },
    {
      id:'shenley-road-left',
      turn:'left',
      title:'Emerging left',
      where:'Church Green Road, left on to Shenley Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-257.9,-190.4),
      starts:[{actor:'shenley-car',at:p(-257.9,-190.4),delay:0}],
      endAt:p(-329.6,-155.9),
      // The junction, Shenley Road to the right (north), where the blue car comes from, and to the south, where it and the car go.
      quiet:[{x:-330,z:-185,radius:14},{x:-323.5,z:-215.0,radius:16},{x:-329.6,z:-155.9,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-298.7,-186.8)},frame:{yaw:0,pitch:22},state:'On Church Green Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-322.1,-184.9)},when:{actor:'shenley-car',at:p(-323.5,-215.0)},frame:{yaw:-70,pitch:30},state:'At the end of Church Green Road.'},
        clear:{pause:{kind:'stop',at:p(-322.1,-184.9)},when:{actor:'shenley-car',at:p(-329.7,-155.4)},frame:{yaw:-30,pitch:30},state:'Still at the end of Church Green Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Shenley Road knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming down Shenley Road from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car was coming down Shenley Road from the right was close, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: a car overtaking parked cars, or a cyclist, can be in your lane coming the other way.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Shenley Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the blue car had gone by and Shenley Road was clear both ways.'
        }
      ]
    },
    {
      id:'shelley-drive-left',
      turn:'left',
      title:'Turning left into Shelley Drive',
      where:'Newton Road, left into Shelley Drive',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-393.5,94.9),
      // (Set going as the direction is given: paced to come to the mouth of Shelley Drive as the car gets there.)
      starts:[{actor:'shelley-walker',at:p(-381.8,131.0),delay:0}],
      endAt:p(-354.4,164.3),
      // Newton Road up to Shelley Drive, its mouth, the footway across it, and Newton Road on past it.
      quiet:[{x:-381.8,z:131.0,radius:16},{x:-372.9,z:160.4,radius:14},{x:-356.4,z:163.8,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-381.8,131.0)},frame:{yaw:0,pitch:20},state:'On Newton Road at 30 mph.'},
        give:{pause:{kind:'stop',at:p(-376.8,153.1)},when:{actor:'shelley-walker',at:p(-366.9,159.8)},frame:{yaw:-30,pitch:32},state:'Turning left into Shelley Drive.'},
        clear:{pause:{kind:'stop',at:p(-376.8,153.1)},when:{actor:'shelley-walker',at:p(-369.0,152.1)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Shelley Drive. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Shelley Drive, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Shelley Drive and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Shelley Drive and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Shelley Drive and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'buckingham-road-right',
      turn:'right',
      title:'Emerging right',
      where:'Milton Grove, right on to Buckingham Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-80.6,103.4),
      starts:[{actor:'buck-car',at:p(-80.6,103.4),delay:0}],
      endAt:p(-70.9,15.3),
      // The junction, Buckingham Road both ways, and Milton Grove behind it (narrow, kept clear of traffic coming down it).
      quiet:[{x:-97,z:30,radius:14},{x:-68.1,z:17.9,radius:16},{x:-70.9,z:15.3,radius:14},{x:-82,z:95,radius:18},{x:-72,z:150,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-92.9,50.3)},frame:{yaw:0,pitch:22},state:'On Milton Grove, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-97.7,29.4)},when:{actor:'buck-car',at:p(-68.1,17.9)},frame:{yaw:-70,pitch:30},state:'At the end of Milton Grove.'},
        clear:{pause:{kind:'stop',at:p(-97.7,29.4)},when:{actor:'buck-car',at:p(-126.1,33.2)},frame:{yaw:-10,pitch:30},state:'Still at the end of Milton Grove.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Buckingham Road knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming along Buckingham Road from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car was coming along Buckingham Road from the right was close, close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Buckingham Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the grey car had gone by and Buckingham Road was clear both ways.'
        }
      ]
    },
    {
      id:'buckingham-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Buckingham Road, west of Church Green Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(116.1,-34.3),
      starts:[{actor:'cyclist',at:p(116.1,-34.3),delay:0}],
      selfCancel:false,
      endAt:p(172.8,-54.0),
      // The pull-up, and Buckingham Road behind it.
      quiet:[{x:172.8,z:-54.0,radius:34},{x:101.5,z:-30.8,radius:18},{x:58.2,z:-19.1,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(149.4,-44.9)},frame:{yaw:-15,pitch:28},state:'On Buckingham Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(172.8,-54.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows what you are doing.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop at or opposite a junction: you block the view and the way of anyone turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are pulling in on the left: a right signal tells everyone you are turning right.'}}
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
              message:'Put the handbrake on when you stop: the car can roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, it misleads everyone.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral, so the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of an obstruction, not for an ordinary stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'buckingham-move-off',
      turn:'right',
      title:'Moving off',
      where:'Buckingham Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(172.8,-54.0),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(116.1,-34.3),delay:0}],
      endAt:p(198.8,-64.3),
      quiet:[{x:172.8,z:-54.0,radius:40},{x:101.5,z:-30.8,radius:18},{x:58.2,z:-19.1,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(172.8,-54.0)},when:{actor:'cyclist',at:p(154.4,-45.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(172.8,-54.0)},when:{actor:'cyclist',at:p(204.2,-66.3)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the right mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was coming up Buckingham Road beside you, in your blind spot. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal says the opposite.'}}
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
              message:'Look over your right shoulder just before you move off: the mirrors do not show everything beside you.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and Buckingham Road was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'church-green-left',
      turn:'left',
      title:'Turning left into Church Green Road',
      where:'Buckingham Road, left into Church Green Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(469.2,-105.1),
      // (Set going as the direction is given: paced to come to the mouth of Church Green Road as the car gets there.)
      starts:[{actor:'green-walker',at:p(486.7,-108.9),delay:0}],
      endAt:p(509.4,-134.7),
      // Buckingham Road up to Church Green Road, its mouth, the footway across it, and Buckingham Road on past it.
      quiet:[{x:486.7,z:-108.9,radius:16},{x:518.2,z:-118.3,radius:14},{x:510.6,z:-133.1,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(486.7,-108.9)},frame:{yaw:0,pitch:20},state:'On Buckingham Road at 30 mph.'},
        give:{pause:{kind:'stop',at:p(508.8,-115.2)},when:{actor:'green-walker',at:p(517.5,-124.3)},frame:{yaw:-30,pitch:32},state:'Turning left into Church Green Road.'},
        clear:{pause:{kind:'stop',at:p(508.8,-115.2)},when:{actor:'green-walker',at:p(509.8,-122.1)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Church Green Road. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Church Green Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Church Green Road and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Church Green Road and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Church Green Road and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
