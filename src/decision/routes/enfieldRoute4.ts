import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CARTERHATCH_CAR,EMERGE_CAR,LEAVE_CAR,MINI_CAR,MOVE_OFF_CAR} from './enfieldRoute4Paths';

/**
 * Enfield (Innova Business Park) route 4, Green Street, Carterhatch Road and Ordnance Road: eight challenges from the test
 * centre on Solar Way: right out of the test centre on to Solar Way, the second exit at the Solar Way roundabout,
 * Mollison Avenue south, right at the Green Street lights, ahead at the Goldsdown Road mini-roundabout, right at the
 * Hertford Road lights, Hertford Road north, ahead at the Carterhatch Lane mini-roundabout, right into Carterhatch Road
 * (pulling up and moving off), left on to Brimsdown Avenue, Bell Lane, Eastfield Road, Hertford Road north, right into
 * Ordnance Road, left at the Mollison Avenue lights, and back by Innova Way and Solar Way. Chosen from the map and the
 * published evidence (content/packs/enfield-innova/ROUTES.md). Scene enfield-innova-route-4 (OpenStreetMap). A practice
 * route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'green-street-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(651.2,624.3)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Green Street lights. They are red.'}},
  // (At the line: the red car is set by where the car waits at the give way line.)
  'goldsdown-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(330.1,829.8)},when:{actor:'mini-car',at:p(324.6,810.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the grey car is set by where the car waits at the give way line.)
  'carterhatch-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-536.9,278.4)},when:{actor:'carterhatch-car',at:p(-524.9,241.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the blue car is set by where the car waits at the end of Carterhatch Road.)
  'brimsdown-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(533.8,494.6)},when:{actor:'emerge-car',at:p(537.2,535)},frame:{yaw:60,pitch:40,shift:4},
    state:'At the end of Carterhatch Road.'}},
  'ordnance-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(1287.3,-943.6)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Mollison Avenue lights. They are red.'}}
};

export const ENFIELD_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'enfield-innova-4',
  title:'Enfield (Innova): Green Street, Carterhatch Road and Ordnance Road',
  scene:'enfield-innova-route-4',
  briefing:'Enfield (Innova Business Park), Green Street, Carterhatch Road and Ordnance Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:1368.6,z:-1729.9,headingDeg:277},
  // The test centre's way out, Solar Way north, the Solar Way roundabout, Mollison Avenue south past the Ordnance Road
  // lights, the Green Street lights, Green Street, the Goldsdown Road mini-roundabout, the Hertford Road lights, Hertford
  // Road north, the Carterhatch Lane mini-roundabout, Carterhatch Road, Brimsdown Avenue, Bell Lane, Eastfield Road,
  // Hertford Road north, Ordnance Road, the Mollison Avenue lights, Mollison Avenue north, Innova Way and its roundabout,
  // and Solar Way to the test centre.
  through:pts([[1270.7,-1820.9],[1446.6,-1652.3],[1433,-1401],[1378,-1090],[1343.2,-868.9],[649.3,291.7],[605.5,693.1],[503.5,762],
    [71.5,744],[-385.5,600],[-555,355],[-316,270],[132,268],[549,324],[576,-79],[601,-331],[378,-347],[-150,-458],[-160,-752],
    [377,-1018],[1185,-953],[1416,-1346],[1300,-1398],[1246,-1563],[1298,-1739]]),
  // Pulled in to the kerb on Carterhatch Road, between The Hatch and The Sunny Road (no cars parked along this stretch).
  shifts:[{from:p(-5.2,264.6),to:p(19.8,264.3),left:.6},
    // Out of the test centre: kept to the left of its slanting way out as far as the give way line, not cutting the corner.
    {from:p(1268.5,-1731.9),to:p(1264.7,-1730.7),left:1.2},
    // Mollison Avenue southbound, where the slip lane forks right: on the slip lane (the scene joins its far end to
    // the main carriageway as a side road, and the plan would cut across the island between them).
    {from:p(657.1,650.9),to:p(657.1,650.9),left:-4.6},
    // Innova Way westbound, before the left turn: out round the car parked at the left-hand kerb.
    {from:p(1280.1,-1401),to:p(1259.5,-1402.9),left:-.7},
    // Innova Way at Solar Way: clear of the splitter island's bollard on Innova Way.
    {from:p(1248,-1403),to:p(1240,-1404),left:.4},
    // Off the roundabout into Solar Way, between the corner's kerb and the bollard on Solar Way's splitter island, then kept to the
    // left of its lane past the bollard.
    {from:p(1216.7,-1416),to:p(1221.6,-1418),left:-1.1},
    {from:p(1225.6,-1421.1),to:p(1225.7,-1432),left:.8}],
  actors:[
    {id:'leave-car',name:'white van',colour:'#e5e7eb',speed:9,path:pts(LEAVE_CAR)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(MINI_CAR)},
    {id:'carterhatch-car',name:'grey car',colour:'#555b63',speed:8,path:pts(CARTERHATCH_CAR)},
    // Behind the car along Carterhatch Road, past it at the kerb, and off up The Sunny Road.
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(EMERGE_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Solar Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(1368.6,-1729.9),
      // (Set going as the car moves off, so it comes up Solar Way as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(1368.6,-1729.9),delay:0}],
      endAt:p(1260.4,-1759.6),
      // The end of the way out, Solar Way to the left, where the van comes from, and to the right, where it goes.
      quiet:[{x:1259,z:-1731,radius:16},{x:1252,z:-1690,radius:24},{x:1262,z:-1770,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(1265.7,-1730)},when:{actor:'leave-car',at:p(1256.1,-1693.5)},frame:{yaw:60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Solar Way.'},
        clear:{pause:{kind:'stop',at:p(1265.7,-1730)},when:{actor:'leave-car',at:p(1260.6,-1764.7)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Solar Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look both ways first: turning right, you cross the near lane of Solar Way and join the far one, whose traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Solar Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the van',
              message:'The white van coming up Solar Way from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white van coming up Solar Way from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: the near lane you cross may have filled while you watched the van.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the van went by. Look left again just before you go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The van had gone by and Solar Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the van had gone by and Solar Way was clear.'
        }
      ]
    },
    {
      id:'green-street-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Mollison Avenue at the Green Street lights, right into Green Street',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(643.8,524.8),
      starts:[],
      // (A junction of dual carriageways: its stop lines and crossings are one set, held together.)
      lights:p(658.8,657),lightsAll:true,
      endAt:p(609.7,692.8),
      // The car's way across the junction, and Green Street west of it (not Mollison Avenue northbound beyond the car's
      // way across, where its traffic waits at a light with no stop line, already past the car's way).
      quiet:[{x:651,z:682,radius:13},{x:628,z:688,radius:10},{x:612,z:692,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(651.2,624.3)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Green Street lights.'},
        line:{pause:{kind:'stop',at:p(656.6,653.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(656.6,653.6)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with traffic crossing the junction in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Look both ways across the junction, along Mollison Avenue\'s other carriageway, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways across the junction, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'goldsdown-mini',
      title:'Mini-roundabout, ahead',
      where:'Green Street at the Goldsdown Road mini-roundabout, ahead',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(428.4,847.2),
      // (Set going as the car comes along Green Street, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(428.4,847.2),delay:0}],
      endAt:p(288,813.8),
      // The mini-roundabout, Goldsdown Road to the right, where the red car comes from, Green Street on west, where it
      // goes, and the car's own approach.
      quiet:[{x:321,z:825,radius:14},{x:323,z:805,radius:16},{x:292,z:815,radius:16},{x:342,z:834,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(378.9,847.3)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(330.1,829.8)},when:{actor:'mini-car',at:p(324.6,810.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(330.1,829.8)},when:{actor:'mini-car',at:p(292.6,815.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Green Street: a left signal says you are turning into Alma Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Green Street: a right signal says you are turning into Goldsdown Road.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming down Goldsdown Road to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Goldsdown Road, on your right, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Goldsdown Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Green Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the red car had gone.'
        }
      ]
    },
    {
      id:'carterhatch-mini',
      title:'Mini-roundabout, ahead',
      where:'Hertford Road at the Carterhatch Lane mini-roundabout, ahead from the south',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-565.1,411.1),
      // (Set going as the car comes up Hertford Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'carterhatch-car',at:p(-565.1,411.1),delay:0}],
      endAt:p(-527.8,238.6),
      // The mini-roundabout, Hertford Road north, where the grey car comes from, Carterhatch Lane, where it goes, and the
      // car's own approach.
      quiet:[{x:-534,z:269,radius:14},{x:-525,z:240,radius:16},{x:-550,z:268,radius:14},{x:-538,z:290,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-544.7,313.4)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-536.9,278.4)},when:{actor:'carterhatch-car',at:p(-524.9,241.6)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-536.9,278.4)},when:{actor:'carterhatch-car',at:p(-548.7,268.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Hertford Road: a left signal says you are turning into Carterhatch Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Hertford Road: a right signal says you are going all the way round.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the grey car was coming down Hertford Road to it, about to turn across your way.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right and ahead first: at a mini-roundabout you give way to traffic coming round from the right, and the grey car turning right out of Hertford Road comes round in front of you.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming down Hertford Road was at the mini-roundabout, going round in front of you into Carterhatch Lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Creeping forward only puts the front of the car into the grey car\'s way round the mini-roundabout.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming down Hertford Road was there first, going round in front of you into Carterhatch Lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off along Carterhatch Lane and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the grey car had gone.'
        }
      ]
    },
    {
      id:'carterhatch-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Carterhatch Road, between The Hatch and The Sunny Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-30.2,264.7),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(19.8,264.3),
      selfCancel:false,
      // The pull-up, The Hatch behind and The Sunny Road ahead.
      quiet:[{x:20,z:264,radius:30},{x:-76,z:265,radius:10},{x:134,z:268,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-5.2,264.6)},frame:{yaw:-15,pitch:28},state:'On Carterhatch Road, past The Hatch.'},
        stopped:{pause:{kind:'stop',at:p(19.8,264.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of The Hatch behind and The Sunny Road ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of The Sunny Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'carterhatch-move-off',
      turn:'right',
      title:'Moving off',
      where:'Carterhatch Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(19.8,264.3),
      // (Set going as the car stops at the kerb, 100 m behind it.)
      starts:[{actor:'move-off-car',at:p(19.8,264.3),delay:0}],
      endAt:p(44.8,263.8),
      quiet:[{x:20,z:264,radius:36},{x:134,z:268,radius:12}],
      place:{
        check:{pause:{kind:'stop',at:p(19.8,264.3)},when:{actor:'move-off-car',at:p(-14.9,264.9)},frame:{yaw:-160,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(19.8,264.3)},when:{actor:'move-off-car',at:p(44.3,264.7)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the silver car',
              message:'The silver car coming along Carterhatch Road from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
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
              message:'The silver car had gone by, on along Carterhatch Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'brimsdown-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Carterhatch Road, left on to Brimsdown Avenue',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(455.3,444.9),
      // (Set going as the car comes along Carterhatch Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(455.3,444.9),delay:0}],
      endAt:p(543.5,456.4),
      // The end of Carterhatch Road, Brimsdown Avenue to the right, where the blue car comes from, and to the left, where
      // it goes.
      quiet:[{x:540,z:497,radius:16},{x:537,z:535,radius:24},{x:544,z:462,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(506.4,476.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Carterhatch Road.'},
        line:{pause:{kind:'stop',at:p(533.8,494.6)},when:{actor:'emerge-car',at:p(537.2,535)},frame:{yaw:60,pitch:26},state:'At the end of Carterhatch Road.'},
        clear:{pause:{kind:'stop',at:p(533.8,494.6)},when:{actor:'emerge-car',at:p(542.9,469.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Carterhatch Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Brimsdown Avenue knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Brimsdown Avenue, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Brimsdown Avenue from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Brimsdown Avenue from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Carterhatch Road on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Brimsdown Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Brimsdown Avenue was clear.'
        }
      ]
    },
    {
      id:'ordnance-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Ordnance Road at the Mollison Avenue lights, left on to Mollison Avenue',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(1197.8,-952.4),
      starts:[],
      // (A junction of dual carriageways: its stop lines and crossings are one set, held together.)
      lights:p(1327.6,-946.9),lightsAll:true,
      endAt:p(1359.9,-1012),
      // The junction, and Mollison Avenue north of it.
      quiet:[{x:1345,z:-955,radius:30},{x:1358,z:-1000,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(1287.3,-943.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Mollison Avenue lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(1322.6,-947.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(1322.6,-947.3)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to Mollison Avenue.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Mollison Avenue, a 40 mph dual carriageway, at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look along Mollison Avenue and at the crossings for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way on to Mollison Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Mollison Avenue, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
