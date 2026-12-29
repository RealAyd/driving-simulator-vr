import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AVENUE_CAR,CYCLIST,PARC_CAR,RING_CAR} from './cardiffLlanishenRoute3Paths';

/**
 * Cardiff (Llanishen), Tŷ Glas Road and Station Road: eight challenges from the test centre on Lambourne Crescent: right
 * out of Lambourne Crescent on to Parc Tŷ Glas, left out of Parc Tŷ Glas on to Tŷ Glas Avenue, the second exit at the
 * Heol Hir roundabout on to Station Road, pulling up and moving off on Fidlas Road, the signal crossing on Tŷ Glas Avenue
 * by Fishguard Road, and left into Parc Tŷ Glas and Lambourne Crescent with someone crossing each mouth. Chosen from the
 * map and the recorded test routes (content/packs/cardiff-llanishen/ROUTES.md). Scene cardiff-llanishen-route-3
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the buildings on the corner hide Parc Tŷ Glas to the right until there.)
  'lambourne-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-128.9,354.1)},when:{actor:'parc-car',at:p(-98.7,346.7)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line at the end of Lambourne Crescent.'}},
  // (At the line: the units on the corner hide Tŷ Glas Avenue to the right until there.)
  'avenue-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-62.2,-77.9)},when:{actor:'avenue-car',at:p(-32.8,-87.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line at the end of Parc Tŷ Glas.'}},
  'heol-hir-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(72,-343.7)},when:{actor:'ring-car',at:p(86.6,-332.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Heol Hir roundabout.'}},
  'avenue-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(452.3,-148.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(423.5,-144.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Tŷ Glas Avenue, the crossing just ahead, at red.'}},
  'parc-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-54.1,-86.1)},when:{actor:'parc-pedestrian',at:p(-58.8,-78)},panel:'right',frame:{yaw:-20,pitch:40,shift:-3},
    state:'Slowed to turn into Parc Tŷ Glas.'}},
  'lambourne-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-122.2,347.9)},when:{actor:'lambourne-pedestrian',at:p(-126.3,356)},panel:'right',frame:{yaw:-20,pitch:40,shift:-3},
    state:'Slowed to turn into Lambourne Crescent.'}}
};

export const CARDIFF_LLANISHEN_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'cardiff-llanishen-3',
  title:'Cardiff (Llanishen): Tŷ Glas Road and Station Road',
  scene:'cardiff-llanishen-route-3',
  briefing:'Cardiff (Llanishen), Tŷ Glas Road and Station Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-127.21,z:400.09,headingDeg:356.87},
  // Lambourne Crescent, Parc Tŷ Glas north (the east side), Tŷ Glas Avenue west, Tŷ Glas Road east to the Heol Hir
  // roundabout, Station Road, Fidlas Road south to the mini-roundabout, Tŷ Glas Avenue west, Parc Tŷ Glas south, and
  // Lambourne Crescent to the finish.
  through:pts([[-59,200],[-150,-87],[-330,-140],[-200,-247],[200,-360],[360,-345],[480,-230],[400,-143],[0,-89],[-59,150],[-110,348],[-90,414]]),
  // 1 m left into the Heol Hir roundabout (the line touched the keep-left bollard at the island's nose); 1.2 m left through the Station Road / Fidlas Road junction (as planned, the line ran over the pavement at the island, and by the street name's post); and pulled in to the kerb on Fidlas Road (room for the cyclist to pass).
  // (The lights at the end of Tŷ Glas Avenue: everyday cars from three sides met nose to nose in the middle, and the learner's queue stood four minutes.)
  clear:[{x:-385,z:-214,radius:14,from:p(-320,-129),to:p(-372,-233)}],
  shifts:[{from:p(302,-415),to:p(316,-413),left:1.2},{from:p(365.9,-342.4),to:p(373.8,-328.5),left:0.5}],
  actors:[
    {id:'parc-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(PARC_CAR)},
    {id:'avenue-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(AVENUE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Along Fidlas Road from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing on Tŷ Glas Avenue by Fishguard Road, from the pavement on the car's left across to the far one.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[424,-140.7],[423.6,-143.4],[423.3,-146.1],[423,-148.8],[422.6,-151.5]])},
    // Walking along the footway of Tŷ Glas Avenue, across the mouth of Parc Tŷ Glas as the car comes to turn in.
    {id:'parc-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-55.5,-78],[-66.5,-78]])},
    // Walking along the footway of Parc Tŷ Glas, across the mouth of Lambourne Crescent as the car comes to turn in.
    {id:'lambourne-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-123,356],[-134,356]])}
  ],
  challenges:[
    {
      id:'lambourne-emerge',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of Lambourne Crescent, right on to Parc Tŷ Glas',
      instruction:'At the end of the road, turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(-127.2,399.6),
      // (Set going as the car moves off, so it comes down Parc Tŷ Glas as the car reaches the end.)
      starts:[{actor:'parc-car',at:p(-127.2,399.6),delay:0}],
      endAt:p(-99.9,345.2),
      // The end of Lambourne Crescent, Parc Tŷ Glas to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:-127,z:346,radius:14},{x:-90,z:342,radius:24},{x:-165,z:350,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-128.5,376.1)},frame:{yaw:0,pitch:22},state:'On Lambourne Crescent, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-128.9,354.1)},when:{actor:'parc-car',at:p(-98.7,346.7)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-128.9,354.1)},when:{actor:'parc-car',at:p(-166,350.3)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Parc Tŷ Glas know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Parc Tŷ Glas, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Parc Tŷ Glas from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Parc Tŷ Glas from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Parc Tŷ Glas was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Parc Tŷ Glas was clear.'
        }
      ]
    },
    {
      id:'avenue-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Parc Tŷ Glas, left on to Tŷ Glas Avenue',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-60.2,15),
      // (Set going as the car comes up Parc Tŷ Glas, so it comes along Tŷ Glas Avenue as the car reaches the end.)
      starts:[{actor:'avenue-car',at:p(-60.2,15),delay:0}],
      endAt:p(-83.4,-84.8),
      // The end of Parc Tŷ Glas, Tŷ Glas Avenue to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-62,z:-86,radius:14},{x:-25,z:-91,radius:26},{x:-95,z:-86,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-60.9,-55.9)},frame:{yaw:0,pitch:22},state:'On Parc Tŷ Glas, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-62.2,-77.9)},when:{actor:'avenue-car',at:p(-32.8,-87.5)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-62.2,-77.9)},when:{actor:'avenue-car',at:p(-99.1,-84.6)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Tŷ Glas Avenue know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Tŷ Glas Avenue, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Tŷ Glas Avenue from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Tŷ Glas Avenue from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Tŷ Glas Avenue, and anyone crossing the end of the road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Tŷ Glas Avenue was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Tŷ Glas Avenue was clear.'
        }
      ]
    },
    {
      id:'heol-hir-roundabout',
      title:'Roundabout, ahead',
      where:'Tŷ Glas Road at the Heol Hir roundabout, second exit, on to Station Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(0.7,-302.7),
      // (Set going as the car comes along Tŷ Glas Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(0.7,-302.7),delay:0}],
      endAt:p(119,-328.9),
      // The entry, the roundabout, Station Road, where the black car comes from, and Heol Hir, where it goes.
      quiet:[{x:88,z:-343,radius:16},{x:125,z:-332,radius:20},{x:96,z:-385,radius:18},{x:60,z:-330,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(57.9,-330)},frame:{yaw:0,pitch:22},state:'On Tŷ Glas Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(72,-343.7)},when:{actor:'ring-car',at:p(86.6,-332.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(72,-343.7)},when:{actor:'ring-car',at:p(98.4,-392.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Heol Hir.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Station Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Station Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off up Heol Hir and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off up Heol Hir. Signal left once you pass Heol Hir.'
        }
      ]
    },
    {
      id:'fidlas-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Fidlas Road, south of Station Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(339.4,-379.8),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(374.2,-328.7),
      selfCancel:false,
      // The pull-up, and the stretch of Fidlas Road behind it.
      quiet:[{x:374.2,z:-328.7,radius:34},{x:352.1,z:-364.4,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(362,-349.4)},frame:{yaw:-15,pitch:28},state:'On Fidlas Road.'},
        stopped:{pause:{kind:'stop',at:p(374.2,-328.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Station Road behind and The Close ahead.'}},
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
      id:'fidlas-move-off',
      turn:'right',
      title:'Moving off',
      where:'Fidlas Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(374.2,-328.7),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(374.2,-328.7),delay:0}],
      endAt:p(385.7,-307.6),
      // (Kept to until the car is through the Fidlas Road mini-roundabout: with traffic (pattern 4) a car crept past it 0.25 m off as it waited there)
      quietUntil:p(533.4,-161.8),
      quiet:[{x:374.2,z:-328.7,radius:40},{x:352.1,z:-364.4,radius:30},{x:553,z:-184,radius:20},{x:532,z:-205,radius:14}],
      place:{
        check:{pause:{kind:'stop',at:p(374.2,-328.7)},when:{actor:'cyclist',at:p(363.8,-342.9)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(374.2,-328.7)},when:{actor:'cyclist',at:p(382.3,-312.5)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Fidlas Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'avenue-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Tŷ Glas Avenue, the signal crossing by Fishguard Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(509.3,-156.4),
      // (Set going as the car comes along Tŷ Glas Avenue from the mini-roundabout, so they are on it as the car arrives.)
      starts:[{actor:'crossing-pedestrian',at:p(509.3,-156.4),delay:0}],
      lights:p(427.3,-146.6),
      endAt:p(402.7,-141.7),
      // The crossing, the approach to it, and where Tŷ Glas Avenue's two carriageways meet on one point as the car comes
      // off the one-way stretch (in traffic a car waiting there to go the other way met it).
      quiet:[{x:423.3,z:-146.1,radius:16},{x:450.3,z:-148,radius:16},{x:521,z:-160,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(452.3,-148.3)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(432.5,-145.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(423.6,-143.4)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(432.5,-145.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(422.6,-151.5)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'parc-left',
      turn:'left',
      title:'Turning left into a side road',
      where:'Tŷ Glas Avenue, left into Parc Tŷ Glas',
      instruction:'Take the next road on the left, please.',
      instructAt:p(23.7,-91.5),
      // (Set going as the car comes along Tŷ Glas Avenue towards Parc Tŷ Glas.)
      starts:[{actor:'parc-pedestrian',at:p(13.7,-90.8),delay:0}],
      endAt:p(-59.3,-42.9),
      // The mouth of Parc Tŷ Glas, and Tŷ Glas Avenue at it.
      laneClear:true,
      quiet:[{x:-61,z:-84,radius:16},{x:-35,z:-90,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-28.2,-87.8)},frame:{yaw:0,pitch:22},state:'On Tŷ Glas Avenue, Parc Tŷ Glas ahead on the left.'},
        line:{pause:{kind:'stop',at:p(-54.1,-86.1)},when:{actor:'parc-pedestrian',at:p(-58.8,-78)},panel:'right',frame:{yaw:-20,pitch:34,shift:-3},state:'Slowed to turn into Parc Tŷ Glas.'},
        clear:{pause:{kind:'stop',at:p(-54.1,-86.1)},when:{actor:'parc-pedestrian',at:p(-66.5,-78)},panel:'right',frame:{yaw:-30,pitch:34,shift:-3},state:'Still waiting to turn in.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: someone was walking towards the mouth of Parc Tŷ Glas.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in on the pedestrian',
              message:'The pedestrian was crossing the mouth of Parc Tŷ Glas. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Parc Tŷ Glas, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Parc Tŷ Glas',
              message:'Look into Parc Tŷ Glas again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Parc Tŷ Glas again, then turn in: the pedestrian was across.'
        }
      ]
    },
    {
      id:'lambourne-left',
      turn:'left',
      title:'Turning left into a side road',
      where:'Parc Tŷ Glas, left into Lambourne Crescent, back to the test centre',
      // (Cleeve Drive, 15 m on, is the first road on the left.)
      instruction:'Take the second road on the left, please.',
      instructAt:p(-56.2,322.1),
      // (Set going as the car comes along Parc Tŷ Glas towards Lambourne Crescent.)
      starts:[{actor:'lambourne-pedestrian',at:p(-59.3,331.5),delay:0}],
      endAt:p(-125.3,386),
      // The mouth of Lambourne Crescent, and Parc Tŷ Glas at it.
      quiet:[{x:-127,z:350,radius:16},{x:-100,z:343,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-96.2,346.5)},frame:{yaw:0,pitch:22},state:'On Parc Tŷ Glas, Lambourne Crescent ahead on the left.'},
        line:{pause:{kind:'stop',at:p(-122.2,347.9)},when:{actor:'lambourne-pedestrian',at:p(-126.3,356)},panel:'right',frame:{yaw:-20,pitch:34,shift:-3},state:'Slowed to turn into Lambourne Crescent.'},
        clear:{pause:{kind:'stop',at:p(-122.2,347.9)},when:{actor:'lambourne-pedestrian',at:p(-134,356)},panel:'right',frame:{yaw:-30,pitch:34,shift:-3},state:'Still waiting to turn in.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: someone was walking towards the mouth of Lambourne Crescent.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in on the pedestrian',
              message:'The pedestrian was crossing the mouth of Lambourne Crescent. People crossing the road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the mouth of Lambourne Crescent, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Lambourne Crescent',
              message:'Look into Lambourne Crescent again before you turn: the pedestrian may not be the only one crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Lambourne Crescent again, then turn in: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
