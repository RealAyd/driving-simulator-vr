import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MAES_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './cardiffLlanishenRoute2Paths';

/**
 * Cardiff (Llanishen) route 2, Fidlas Road and Heath: eight challenges from the test centre on Lambourne Crescent in
 * Cardiff Business Park, right at the Parc Tŷ Glas lights on to Tŷ Glas Avenue, over its signal crossing by Kimberley
 * Terrace, ahead at the Fidlas Road mini-roundabout, down Fidlas Road to the Rhydypenau roundabout and right on to
 * Heathwood Road, right into Heathway, St Isan Road and right out on to Maes-y-coed Road; back by Heathwood Road and Fidlas
 * Road (pulling up and moving off), Tŷ Glas Avenue and Parc Tŷ Glas. Chosen from the map and the published evidence
 * (content/packs/cardiff-llanishen/ROUTES.md). Scene cardiff-llanishen-route-2 (OpenStreetMap). A practice route, not a
 * confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first taken where the
 * hazard is in view: on the move at the lights and the crossing, at the line where a corner or the island hides it. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-534.8,-634.6)},lights:'red',frame:{yaw:0,pitch:40,shift:-3},
    state:'Approaching the Parc Tŷ Glas lights on red.'}},
  'tyglas-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-129.4,-692.4)},lights:'red',when:{actor:'tyglas-pedestrian',at:p(-91.7,-697.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Tŷ Glas Avenue. The lights are red.'}},
  // (At the line: the houses on the corner hide Fidlas Road until there.)
  'fidlas-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(275.2,-762.8)},when:{actor:'mini-car',at:p(291.9,-762.1)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Fidlas Road mini-roundabout.'}},
  // (At the line: the shops on the corner hide Heathwood Road until there.)
  'rhydypenau-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(557.9,79.4)},when:{actor:'ring-car',at:p(556.5,92.8)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the Rhydypenau roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'heathway-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-447.9,767.1)},when:{actor:'oncoming-car',at:p(-481,784)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Heathwood Road to turn right into Heathway.'}},
  // (At the line: the houses on the corner hide Maes-y-coed Road until there.)
  'st-isan-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-45.2,287)},when:{actor:'maes-car',at:p(-26.8,306.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of St Isan Road.'}}
};

export const CARDIFF_LLANISHEN_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'cardiff-llanishen-2',
  title:'Cardiff (Llanishen): Fidlas Road and Heath',
  scene:'cardiff-llanishen-route-2',
  briefing:'Cardiff (Llanishen), Fidlas Road and Heath: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-395.71,z:-183.56,headingDeg:356.89},
  // Lambourne Crescent, Parc Tŷ Glas, Tŷ Glas Avenue, the Fidlas Road mini-roundabout, Fidlas Road, the Rhydypenau
  // roundabout, Heathwood Road, Heathway, St Isan Road, Maes-y-coed Road, Heathwood Road, the Rhydypenau roundabout,
  // Fidlas Road, the mini-roundabout, Tŷ Glas Avenue, Parc Tŷ Glas and back into Lambourne Crescent.
  through:pts([[-540,-450],[-460,-670],[-25,-697],[337,-754],[442,-321],[517,-37],[471,176],[130,409],[-144,577],[-344,701],[-487,649],[-480,560],
    [-377,499],[-200,388],[20,380],[180,375],[315,288],[471,176],[478,-175],[409,-529],[159,-720],[-201,-682],[-459,-671],[-540,-450],[-462,-233],[-330,-171]]),
  // Pulled in to the kerb on Fidlas Road (no cars parked along it: room for the cyclist to pass). And clear of the
  // island's nose where Heathwood Road splits before the Rhydypenau roundabout, on the way back (the line ran over it).
  // And, coming back, kept off the kerb build-out before the Fidlas Road mini-roundabout (the line ran along its edge)
  // and off the splitter island leaving it. Kept 1.2 m right going into the Heath Halt Road roundabout on Heathwood
  // Road, clear of the bollard on its splitter's nose.
  shifts:[{from:p(450.9,-281.4),to:p(441,-320.1),left:.35},{from:p(541,113),to:p(546,105),left:.7},{from:p(321.55,-760.87),to:p(295.81,-762.24),left:1.6},
    {from:p(316.89,-762.5),to:p(307.62,-762.49),left:1},
    {from:p(403.18,254.7),to:p(398.19,261.12),left:-1.2},
    // (Between the lamp on the left and the grass on the right.)
    {from:p(284.2,-761),to:p(281.4,-756.5),left:1.4}],
  actors:[
    // On the crossing over Tŷ Glas Avenue by Kimberley Terrace, from the left-hand kerb across the car's lane, on the red.
    {id:'tyglas-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-91.7,-701.2],[-91.7,-691.6],[-88.5,-691.6]])},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(MINI_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'maes-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(MAES_CAR)},
    // Behind the car up Fidlas Road, past it at the kerb, and on towards Tŷ Glas Avenue.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, right at the traffic lights',
      where:'Parc Tŷ Glas at the Tŷ Glas Avenue lights, right on to Tŷ Glas Avenue',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-543.2,-570.3),
      starts:[],
      lights:p(-534.3,-655.5),
      endAt:p(-478.2,-672.9),
      // The junction, and Tŷ Glas Avenue both ways.
      quiet:[{x:-528,z:-672,radius:28},{x:-490,z:-673,radius:22},{x:-565,z:-692,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-534.8,-634.6)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Parc Tŷ Glas lights on red.'},
        line:{pause:{kind:'stop',at:p(-534.6,-651.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-534.6,-651.6)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind know where you are going.'}},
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
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'mirror-right',anyOf:['mirror-right'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No right mirror before turning',
              message:'Check the right mirror just before you turn: a motorcyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Tŷ Glas Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['mirror-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Right mirror, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'tyglas-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Tŷ Glas Avenue, the signal crossing by Kimberley Terrace',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-169,-687.5),
      // (Set going as the car comes along Tŷ Glas Avenue, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'tyglas-pedestrian',at:p(-169,-687.5),delay:0}],
      lights:p(-96.1,-695.9),
      endAt:p(-60,-701.4),
      // The crossing, the approach to it, and Tŷ Glas Avenue past it.
      quiet:[{x:-92,z:-697,radius:22},{x:-125,z:-692,radius:18},{x:-62,z:-701,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-129.4,-692.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-100.7,-696.7)},lights:'red',when:{actor:'tyglas-pedestrian',at:p(-91.7,-697.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-100.7,-696.7)},lights:'red',when:{actor:'tyglas-pedestrian',at:p(-91.7,-692.6)},frame:{yaw:0,pitch:30},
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
      id:'fidlas-mini',
      title:'Mini-roundabout, ahead',
      where:'Tŷ Glas Avenue at the Fidlas Road mini-roundabout, ahead on to Fidlas Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(217.4,-739.3),
      // (Set going as the car comes along Tŷ Glas Avenue, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(217.4,-739.3),delay:0}],
      endAt:p(320.1,-760),
      // The mini-roundabout, Fidlas Road to the right (east), where the red car comes from, Fidlas Road to the left, where
      // it goes, and the car's own approach.
      quiet:[{x:284,z:-767,radius:16},{x:330,z:-757,radius:22},{x:262,z:-784,radius:16},{x:255,z:-746,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(256.4,-745.4)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(275.2,-762.8)},when:{actor:'mini-car',at:p(291.9,-762.1)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(275.2,-762.8)},when:{actor:'mini-car',at:p(259.9,-789.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'You are going ahead on to Fidlas Road: a left signal says you are taking Fidlas Road off to the left, towards Llanishen.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on to Fidlas Road: a right signal says you are going all the way round.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming along Fidlas Road to it from the right.'}}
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
              message:'The red car coming along Fidlas Road, on your right, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Fidlas Road, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Fidlas Road towards Llanishen and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the red car had gone.'
        }
      ]
    },
    {
      id:'rhydypenau-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Fidlas Road at the Rhydypenau roundabout, right (third exit) on to Heathwood Road',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(534.8,17),
      // (Set going as the car comes down Fidlas Road: paced to come round as the car stops at the line, whatever traffic,
      // or someone on the zebra, held the car up on the way.)
      starts:[{actor:'ring-car',at:p(534.8,17),delay:0}],
      endAt:p(523.9,130.1),
      // The entry, the roundabout, Heathwood Road, where the black car comes from, and Rhyd-y-Penau Road and Llandennis
      // Road, where it goes.
      quiet:[{x:562,z:98,radius:20},{x:530,z:125,radius:22},{x:582,z:78,radius:16},{x:577,z:124,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(543.9,45.2)},frame:{yaw:0,pitch:22},state:'Approaching the Rhydypenau roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(557.9,79.4)},when:{actor:'ring-car',at:p(556.5,92.8)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(557.9,79.4)},when:{actor:'ring-car',at:p(575.3,113.3)},frame:{yaw:-25,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Rhyd-y-Penau Road or Llandennis Road.'}},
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
              message:'The black car coming round the roundabout from Heathwood Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Heathwood Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Llandennis Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Llandennis Road.'
        }
      ]
    },
    {
      id:'heathway-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Heathwood Road, right into Heathway',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-381.5,726.3),
      // (Set going before the direction is given, so it comes along Heathwood Road as the car comes up to wait, whatever
      // held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-330.5,694.8),delay:0}],
      endAt:p(-483.1,727.9),
      // (And Heathway and St Isan Road, narrow with cars parked along them, kept quiet until the car is at the end of St
      // Isan Road: in traffic, one coming the other way would meet the car face to face there.)
      quietUntil:p(-45.2,287),
      // The junction, Heathwood Road to the south-west, where the grey car comes from, and to the north-east, where it
      // goes; then Heathway and St Isan Road all the way along.
      quiet:[{x:-458,z:771,radius:20},{x:-505,z:800,radius:26},{x:-415,z:744,radius:18},
        {x:-484,z:700,radius:40},{x:-486,z:620,radius:40},{x:-470,z:540,radius:40},{x:-400,z:512,radius:40},{x:-330,z:468,radius:40},
        {x:-260,z:425,radius:40},{x:-190,z:381,radius:40},{x:-120,z:336,radius:40},{x:-72,z:308,radius:30},{x:-42,z:288,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-428.3,755.1)},frame:{yaw:0,pitch:20},state:'On Heathwood Road at 20 mph.'},
        centre:{pause:{kind:'stop',at:p(-447.9,767.1)},when:{actor:'oncoming-car',at:p(-481,784)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Heathway.'},
        clear:{pause:{kind:'stop',at:p(-447.9,767.1)},when:{actor:'oncoming-car',at:p(-419.5,746.1)},frame:{yaw:40,pitch:32},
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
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
              message:'The grey car coming along Heathwood Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Heathwood Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Heathway',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Heathway is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'st-isan-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'St Isan Road, right on to Maes-y-coed Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-100.1,321.6),
      // (Set going as the car comes up to the end of the road, so it comes along Maes-y-coed Road as the car gets to the line.)
      starts:[{actor:'maes-car',at:p(-100.1,321.6),delay:0}],
      endAt:p(-12.3,324.3),
      // The junction, Maes-y-coed Road to the right, where the blue car comes from, and to the left, where it goes, and St
      // Cenydd Road opposite.
      quiet:[{x:-38,z:285,radius:20},{x:-15,z:325,radius:28},{x:-68,z:262,radius:24},{x:-20,z:262,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-61.3,298.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of St Isan Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-45.2,287)},when:{actor:'maes-car',at:p(-26.8,306.1)},frame:{yaw:-60,pitch:26},state:'At the end of St Isan Road.'},
        clear:{pause:{kind:'stop',at:p(-45.2,287)},when:{actor:'maes-car',at:p(-61.4,266.4)},frame:{yaw:-10,pitch:26},state:'Still at the end of St Isan Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Maes-y-coed Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane, which you cross, comes from the right, along Maes-y-coed Road from the lights.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Maes-y-coed Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Maes-y-coed Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, along Maes-y-coed Road from Heathway.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Maes-y-coed Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Maes-y-coed Road was clear both ways.'
        }
      ]
    },
    {
      id:'fidlas-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Fidlas Road, on the straight between Three Arches Avenue and Fidlas Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(463.1,-232.9),
      starts:[{actor:'cyclist',at:p(463.1,-232.9),delay:0}],
      endAt:p(441,-320.1),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:441,z:-320,radius:34},{x:452,z:-276,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(450.9,-281.4)},frame:{yaw:-15,pitch:28},state:'On Fidlas Road at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(441,-320.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming out of Three Arches Avenue or Fidlas Avenue could not see past you.'}},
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
      id:'fidlas-move-off',
      turn:'right',
      title:'Moving off',
      where:'Fidlas Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(441,-320.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(463.1,-232.9),delay:0}],
      endAt:p(421.5,-397.7),
      // (And Fidlas Road on to the mini-roundabout, and the mini-roundabout itself, kept quiet until the car is past its
      // bend: there the one-way pair into the mini-roundabout meets the two-way road at one point, and a car coming the
      // other way, in from the mini-roundabout, met the car there.)
      quietUntil:p(337,-754),
      quiet:[{x:441,z:-320,radius:50},{x:420,z:-400,radius:22},{x:411,z:-475,radius:40},{x:409,z:-555,radius:40},{x:407,z:-635,radius:40},
        {x:401,z:-705,radius:35},{x:370,z:-745,radius:28},{x:322,z:-759,radius:24},{x:286,z:-766,radius:20},{x:262,z:-784,radius:16},
        {x:255,z:-746,radius:12}],
      place:{
        check:{pause:{kind:'stop',at:p(441,-320.1)},when:{actor:'cyclist',at:p(446.2,-307.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(441,-320.1)},when:{actor:'cyclist',at:p(433.5,-347.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on towards Tŷ Glas Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
