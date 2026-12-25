import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {B736_PEDESTRIAN,B736_RIGHT_CAR,CYCLIST,KING_LEFT_CAR,KING_RIGHT_3_CAR,KING_RIGHT_CAR,ST_ANDREW_RIGHT_CAR} from './castleDouglasRoute1Paths';

/**
 * Castle Douglas: King Street and Queen Street: eight challenges on a loop from the test centre: pulling up and moving off on B736, turning right on to B736, right into St Andrew Street across oncoming traffic, turning right on to King Street, right into King Street across oncoming traffic, turning left on to King Street and a pedestrian stepping out on B736. Chosen from the map and the published evidence (content/packs/castle-douglas/ROUTES.md). Scene castle-douglas-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'b736-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-139.1,214.6)},when:{actor:'b736-right-car',at:p(-107.6,204.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of the road, at the edge of the B736.'}},
  'st-andrew-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(249.5,-838.9)},when:{actor:'st-andrew-right-car',at:p(277.2,-869.5)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into St Andrew Street.'}},
  'king-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(181.1,-557.8)},when:{actor:'king-right-car',at:p(168.9,-585.0)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Queen Street, at the edge of King Street.'}},
  'king-right-3':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(260.5,-840.5)},when:{actor:'king-right-3-car',at:p(233.0,-866.0)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into King Street.'}},
  'king-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(181.0,-557.6)},when:{actor:'king-left-car',at:p(169.8,-580.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Queen Street, at the edge of King Street.'}}
};

export const CASTLE_DOUGLAS_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'castle-douglas-1',
  title:'Castle Douglas: King Street and Queen Street',
  scene:'castle-douglas-route-1',
  briefing:'Castle Douglas: King Street and Queen Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:15.3,z:1.1,headingDeg:217},
  through:pts([[8,13],[-29,125],[-118,205],[-137,221],[-217,327],[-290,434],[-217,327],[-137,221],[-118,205],[-29,125],[27,-12],[73,-53],[144,-204],[180,-523],[201,-772],[300,-810],[263,-668],[170,-570],[128,-592],[104,-657],[137,-703],[160,-623],[263,-668],[300,-810],[301,-904],[390,-927],[388,-833],[263,-668],[194,-452],[144,-204],[73,-53],[23,-9]]),
  shifts:[{from:p(-302.5,434.8),to:p(-292.1,440.3),left:-0.35},{from:p(165.6,-583.7),to:p(162.7,-585.5),left:-0.35},{from:p(97.0,-599.2),to:p(94.1,-600.0),left:-0.2},{from:p(339.9,-772.4),to:p(339.9,-774.3),left:0},{from:p(177.0,-553.1),to:p(176.0,-549.8),left:-0.5},{from:p(-12.1,70.9),to:p(-18.1,95.1),left:0.5}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'b736-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(B736_RIGHT_CAR)},
    {id:'st-andrew-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(ST_ANDREW_RIGHT_CAR)},
    {id:'king-right-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(KING_RIGHT_CAR)},
    {id:'king-right-3-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(KING_RIGHT_3_CAR)},
    {id:'king-left-car',name:'black car',colour:'#1f2328',speed:9,path:pts(KING_LEFT_CAR)},
    {id:'b736-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(B736_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'b736-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'B736, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-6.1,50.8),
      starts:[{actor:'cyclist',at:p(-6.1,50.8),delay:0}],
      endAt:p(-18.1,95.1),
      selfCancel:false,
      quiet:[{x:-18,z:95,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-12.1,70.9)},frame:{yaw:-15,pitch:28},state:'On B736.'},
        stopped:{pause:{kind:'stop',at:p(-18.1,95.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'b736-move-off',
      turn:'right',
      title:'Moving off',
      where:'B736, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-18.1,95.1),
      starts:[{actor:'cyclist',at:p(-6.1,50.8),delay:0}],
      endAt:p(-28.8,128.5),
      quietUntil:p(-113.5,202.6),
      quiet:[{x:-18,z:95,radius:42},{x:-137,z:209,radius:30},{x:-303,z:435,radius:30},{x:-293,z:441,radius:30},{x:-138,z:206,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-18.1,95.1)},when:{actor:'cyclist',at:p(-14.3,74.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-18.1,95.1)},when:{actor:'cyclist',at:p(-28.8,128.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'b736-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of the road, right on to the B736',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-175.0,283.2),
      starts:[{actor:'b736-right-car',at:p(-175.0,283.2),delay:0}],
      endAt:p(-89.6,195.5),
      quietUntil:p(277.4,-830.7),
      quiet:[{x:-139,z:215,radius:18},{x:-108,z:205,radius:14},{x:257,z:-845,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-138.7,232.5)},frame:{yaw:0,pitch:22},state:'On C3s, B736 ahead.'},
        line:{pause:{kind:'stop',at:p(-139.1,214.6)},when:{actor:'b736-right-car',at:p(-107.6,204.6)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-139.1,214.6)},when:{actor:'b736-right-car',at:p(-162.0,208.0)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on B736 know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along B736 from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along B736 from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along B736 from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and B736 was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'st-andrew-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'King Street, right into St Andrew Street',
      instruction:'Take the next road on the right, please.',
      instructAt:p(198.5,-771.3),
      starts:[{actor:'st-andrew-right-car',at:p(198.5,-771.3),delay:0}],
      endAt:p(279.7,-828.8),
      quietUntil:p(166.9,-577.9),
      quiet:[{x:244,z:-833,radius:14},{x:277,z:-870,radius:22},{x:198,z:-771,radius:16},{x:340,z:-773,radius:30},{x:174,z:-554,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(229.4,-813.9)},frame:{yaw:0,pitch:20},state:'On King Street.'},
        centre:{pause:{kind:'stop',at:p(249.5,-838.9)},when:{actor:'st-andrew-right-car',at:p(277.2,-869.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into St Andrew Street.'},
        clear:{pause:{kind:'stop',at:p(249.5,-838.9)},when:{actor:'st-andrew-right-car',at:p(233.8,-814.2)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The grey car was coming along King Street towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along King Street towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into St Andrew Street',
              message:'Look into St Andrew Street before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check St Andrew Street is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'king-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Queen Street, right on to King Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(230.2,-621.6),
      starts:[{actor:'king-right-car',at:p(230.2,-621.6),delay:0}],
      endAt:p(168.7,-568.6),
      quietUntil:p(270.8,-866.7),
      quiet:[{x:181,z:-558,radius:18},{x:169,z:-585,radius:14},{x:90,z:-604,radius:30},{x:123,z:-709,radius:30},{x:151,z:-694,radius:30},{x:176,z:-557,radius:30},{x:340,z:-774,radius:30},{x:257,z:-846,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(192.6,-571.6)},frame:{yaw:0,pitch:22},state:'On Queen Street, King Street ahead.'},
        line:{pause:{kind:'stop',at:p(181.1,-557.8)},when:{actor:'king-right-car',at:p(168.9,-585.0)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(181.1,-557.8)},when:{actor:'king-right-car',at:p(179.6,-531.5)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on King Street know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along King Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along King Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along King Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and King Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'king-right-3',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'St Andrew Street, right into King Street',
      instruction:'Take the next road on the right, please.',
      instructAt:p(328.6,-784.1),
      starts:[{actor:'king-right-3-car',at:p(328.6,-784.1),delay:0}],
      endAt:p(272.6,-869.1),
      quietUntil:p(180.5,-526.2),
      quiet:[{x:260,z:-841,radius:14},{x:233,z:-866,radius:22},{x:329,z:-784,radius:16},{x:346,z:-959,radius:30},{x:431,z:-892,radius:30},{x:176,z:-551,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(279.0,-825.2)},frame:{yaw:0,pitch:20},state:'On St Andrew Street.'},
        centre:{pause:{kind:'stop',at:p(260.5,-840.5)},when:{actor:'king-right-3-car',at:p(233.0,-866.0)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into King Street.'},
        clear:{pause:{kind:'stop',at:p(260.5,-840.5)},when:{actor:'king-right-3-car',at:p(278.8,-829.6)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The red car was coming along St Andrew Street towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along St Andrew Street towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into King Street',
              message:'Look into King Street before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check King Street is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'king-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Queen Street, left on to King Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(230.6,-622.2),
      starts:[{actor:'king-left-car',at:p(230.6,-622.2),delay:0}],
      endAt:p(185.6,-501.8),
      quiet:[{x:181,z:-558,radius:18},{x:170,z:-580,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(192.5,-571.4)},frame:{yaw:0,pitch:22},state:'On Queen Street, King Street ahead.'},
        line:{pause:{kind:'stop',at:p(181.0,-557.6)},when:{actor:'king-left-car',at:p(169.8,-580.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(181.0,-557.6)},when:{actor:'king-left-car',at:p(181.1,-524.3)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on King Street know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along King Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along King Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along King Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and King Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'b736-pedestrian',
      title:'Pedestrian stepping out',
      where:'B736, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(194.9,-331.8),
      starts:[{actor:'b736-pedestrian',at:p(194.9,-331.8),delay:0}],
      endAt:p(159.3,-239.5),
      quiet:[{x:173,z:-274,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(191.1,-320.5)},when:{actor:'b736-pedestrian',at:p(174.2,-273.4)},frame:{yaw:0,pitch:28},
          state:'On B736.'},
        held:{pause:{kind:'stop',at:p(178.3,-289.0)},when:{actor:'b736-pedestrian',at:p(167.7,-275.9)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
