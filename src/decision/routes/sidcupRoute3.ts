import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MAIDSTONE_VAN,MINI_CAR} from './sidcupRoute3Paths';

/**
 * Sidcup, Sidcup Hill and Watery Lane: eight challenges from the test centre at Five Arches Business Estate, Maidstone
 * Road: right out of the way out on to Maidstone Road, ahead at the Foots Cray lights up Sidcup Hill, ahead at the
 * Church Road mini-roundabout on the High Street, left at the Elm Road lights, Elm Road and Chislehurst Road over its
 * signal crossing, left into Frognal Avenue, Watery Lane (pulling up and moving off), Cray Road, right at the Foots Cray
 * lights and Maidstone Road back to the way in. Chosen from the map and the published evidence
 * (content/packs/sidcup-london/ROUTES.md). Scene sidcup-london-route-3 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
  // (At the line: the walls of the way out hide Maidstone Road until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(796.2,317.7)},when:{actor:'maidstone-van',at:p(813.4,345.8)},frame:{yaw:30,pitch:40,shift:-4},
    state:'At the edge of Maidstone Road.'}},
  'foots-cray-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(559.4,189.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Foots Cray High Street, the Foots Cray lights ahead. They are red.'}},
  // (At the line: the mini-roundabout's traffic from the right is in view only there.)
  'church-road-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-368,-561.1)},when:{actor:'mini-car',at:p(-386.9,-578.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Church Road mini-roundabout.'}},
  'elm-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-622.5,-710.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On the High Street, the Elm Road lights ahead. They are red.'}},
  'chislehurst-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-777.5,-111.7)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-783.8,-65.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Chislehurst Road. The lights are red.'}},
  'cray-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(474.4,203.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Cray Road, the Foots Cray lights ahead. They are red.'}}
};

export const SIDCUP_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'sidcup-london-3',
  title:'Sidcup: Sidcup Hill and Watery Lane',
  scene:'sidcup-london-route-3',
  briefing:'Sidcup, Sidcup Hill and Watery Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:835.3,z:150,headingDeg:119.5},
  // The estate road, Maidstone Road west, Foots Cray High Street, Sidcup Hill, the High Street, Elm Road, Chislehurst Road,
  // Frognal Avenue, Watery Lane, Cray Road, the Foots Cray lights, Maidstone Road and the way in.
  through:pts([[676.7,247.9],[508,148],[347,20],[74,-146],[-141,-355],[-284,-525],[-436,-625],[-626,-713],[-678,-690],[-673,-520],[-668,-415],[-741,-303],
    [-775,-135],[-797,64],[-710,140],[-518,291],[-240,525],[107,640],[235,567],[341,361],[433,275],[559,187],[700,274],[781,316],[834,260]]),
  shifts:[
    // Into and along Frognal Avenue (one lane, 3 m wide), kept in the middle of it and off the corner's kerb.
    {from:p(-783.1,-55.7),to:p(-768.2,-13.6),left:1.3},
    // Pulled in to the kerb on Watery Lane (nothing parked either side: room for the cyclist to pass).
    {from:p(-401.1,380.9),to:p(-368.7,404.3),left:0.4}],
  actors:[
    {id:'maidstone-van',name:'white van',colour:'#e5e7eb',speed:8,path:pts(MAIDSTONE_VAN)},
    {id:'mini-car',name:'blue car',colour:'#2563eb',speed:7,path:pts(MINI_CAR)},
    // On the crossing on Chislehurst Road, from the island on the right across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-785.5,-65.4],[-783.8,-65.4],[-782.1,-65.4],[-780.4,-65.4],[-778.6,-65.4],[-776.8,-65.4]])},
    // Behind the car along Watery Lane, past it at the kerb, and on towards Cray Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Maidstone Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(835.3,150),
      // (Set going as the car moves off, so it comes along Maidstone Road as the car reaches the line.)
      starts:[{actor:'maidstone-van',at:p(835.3,150),delay:0}],
      endAt:p(742,296),
      // The way out, Maidstone Road to the left, where the white van comes from, and to the right, where it and the car go.
      quiet:[{x:797,z:317,radius:16},{x:830,z:350,radius:24},{x:760,z:300,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(813.5,288.4)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(796.2,317.7)},when:{actor:'maidstone-van',at:p(813.4,345.8)},frame:{yaw:30,pitch:30},state:'At the edge of Maidstone Road.'},
        clear:{pause:{kind:'stop',at:p(796.2,317.7)},when:{actor:'maidstone-van',at:p(765.8,309.9)},frame:{yaw:-20,pitch:30},state:'Still at the edge of Maidstone Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Maidstone Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left first: the white van coming along Maidstone Road from the left, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming along Maidstone Road from the left, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming along Maidstone Road from the left, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white van went by. Look left again just before you go.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Maidstone Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white van had gone by and Maidstone Road was clear.'
        }
      ]
    },
    {
      id:'foots-cray-lights',
      title:'Traffic lights',
      where:'Foots Cray High Street, ahead at the Foots Cray lights up Sidcup Hill',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(569.7,195.4),
      starts:[],
      lights:p(523.5,157.9),lightsAll:true,
      endAt:p(497.8,141.5),
      // The Foots Cray lights, Rectory Lane and Cray Road to the sides, whose traffic crosses in front, and Sidcup Hill.
      quiet:[{x:510,z:152,radius:24},{x:530,z:120,radius:22},{x:490,z:175,radius:22},{x:490,z:135,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(559.4,189.2)},lights:'red',frame:{yaw:0,pitch:22},state:'On Foots Cray High Street, the Foots Cray lights ahead.'},
        line:{pause:{kind:'stop',at:p(531.6,166.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(531.6,166.3)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts everyone crossing at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down for the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Rectory Lane and Cray Road traffic crossing in front. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways at the junction for anyone late through the lights before you go across.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways, then go ahead up Sidcup Hill: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'church-road-mini',
      title:'Mini-roundabout, ahead',
      where:'The High Street, ahead at the Church Road mini-roundabout',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-335.3,-543.8),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-335.3,-543.8),delay:0}],
      endAt:p(-395.8,-581.8),
      // The mini-roundabout, the High Street ahead, where the blue car comes from, and Church Road, where it goes.
      quiet:[{x:-376,z:-568,radius:14},{x:-395,z:-585,radius:18},{x:-388,z:-540,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-350.6,-551.3)},frame:{yaw:0,pitch:22},state:'On the High Street, the mini-roundabout at Church Road ahead.'},
        line:{pause:{kind:'stop',at:p(-368,-561.1)},when:{actor:'mini-car',at:p(-386.9,-578.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-368,-561.1)},when:{actor:'mini-car',at:p(-393.1,-521.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'A left signal says you are turning into Church Road. Going ahead along the High Street, give no signal on the approach.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach a mini-roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along the High Street the other way, turning right round the mini-roundabout into Church Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along the High Street the other way, turning right round the mini-roundabout into Church Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone into Church Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone into Church Road.'
        }
      ]
    },
    {
      id:'elm-road-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'The High Street, left at the lights into Elm Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-582,-704.1),
      starts:[],
      lights:p(-668,-718.4),lightsAll:true,
      endAt:p(-676.4,-692.5),
      // The junction, Main Road beyond it, whose traffic crosses in front, and Elm Road, where the car goes.
      quiet:[{x:-672,z:-716,radius:22},{x:-700,z:-722,radius:22},{x:-676,z:-692,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-622.5,-710.4)},lights:'red',frame:{yaw:0,pitch:22},state:'On the High Street, the Elm Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(-655.2,-714.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-655.2,-714.8)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with people crossing at the junction. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing over Elm Road and your left mirror for a cyclist before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and your left side, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'chislehurst-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Chislehurst Road, the signal crossing by Frognal Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-770.5,-152.1),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-770.5,-152.1),delay:0}],
      lights:p(-781.5,-70),
      endAt:p(-783.2,-43.8),
      // The crossing, the approach to it, and Chislehurst Road beyond it.
      quiet:[{x:-782,z:-65,radius:20},{x:-777,z:-112,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-777.5,-111.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Chislehurst Road.'},
        line:{pause:{kind:'stop',at:p(-783.4,-80.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-782.1,-65.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-783.4,-80.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-778.6,-65.4)},frame:{yaw:0,pitch:30},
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
      id:'watery-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Watery Lane, between Frognal Place and Townshend Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-401.1,380.9),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(-401.1,380.9),delay:0}],
      endAt:p(-368.7,404.3),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:-369,z:404,radius:34},{x:-401,z:381,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-385,392.8)},frame:{yaw:-15,pitch:28},state:'On Watery Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-368.7,404.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Frognal Place behind you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Frognal Place behind you could not see past you.'}},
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
      id:'watery-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Watery Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-368.7,404.3),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-401.1,380.9),delay:0}],
      endAt:p(-319,437.9),
      quiet:[{x:-369,z:404,radius:40},{x:-319,z:438,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-368.7,404.3)},when:{actor:'cyclist',at:p(-375.7,402)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-368.7,404.3)},when:{actor:'cyclist',at:p(-334.7,426.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Watery Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'cray-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Cray Road, right at the Foots Cray lights on to Foots Cray High Street',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(460.5,230.3),
      starts:[],
      lights:p(499,163.5),lightsAll:true,
      endAt:p(528.1,159.2),
      // The Foots Cray lights, Sidcup Hill opposite, whose traffic comes through, and Foots Cray High Street, where the car goes.
      quiet:[{x:505,z:155,radius:24},{x:480,z:130,radius:24},{x:530,z:160,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(474.4,203.8)},lights:'red',frame:{yaw:0,pitch:22},state:'On Cray Road, the Foots Cray lights ahead.'},
        line:{pause:{kind:'stop',at:p(491.9,172.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(491.9,172.3)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Foots Cray High Street traffic crossing in front. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways, and at Sidcup Hill opposite for anything coming through, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways and across to Sidcup Hill, then turn right: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
