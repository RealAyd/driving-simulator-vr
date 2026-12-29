// The kinds of scenario a set is made of, and the words of each: the marking is always one that is in the app already
// (`like`), with the names changed, and the examiner's sentence one that is recorded.

/** What a scenario is counted as when a set's mix is chosen (`family`), and how much a set wants one (`worth`). */
export const KINDS={
  'emerge-left':{family:'emerge-left',worth:3.4},'emerge-left-cyclist':{family:'emerge-left',worth:3.4},
  'emerge-right':{family:'emerge-right',worth:3.8},'emerge-right-left':{family:'emerge-right',worth:4},'emerge-right-cyclist':{family:'emerge-right',worth:3.6},
  right:{family:'right',worth:4.6},'right-cyclist':{family:'right',worth:4.4},'right-walker':{family:'side-walker',worth:4},
  'left-walker':{family:'side-walker',worth:4.2},
  'lights-left':{family:'lights',worth:5},'lights-right':{family:'lights',worth:5},'lights-ahead':{family:'lights',worth:4.4},'lights-oncoming':{family:'lights',worth:5.2},
  mini:{family:'mini',worth:5},ring:{family:'ring',worth:5},
  zebra:{family:'zebra',worth:4.6},crossing:{family:'crossing',worth:4.4},
  walker:{family:'walker',worth:2.6},meeting:{family:'meeting',worth:3.4},bus:{family:'bus',worth:6},
  // (An extra: never in place of the others, which are worth more.)
  works:{family:'works',worth:2.5},'works-clear':{family:'works',worth:2.4},'works-motorbike':{family:'works',worth:2.5},pull:{family:'pull',worth:6},
};

/**
 * Kinds no set is given for now, and why.
 * The motorbike at roadworks: as the car may go, the camera turns aside after it and shows no roadworks (Brentwood, Mascalls Lane).
 * The other two (all three are on the Practice Ladder, and wanted back): the works are too small in the picture as the question comes. What is
 * missing: works at least 40 pixels wide on a phone at that moment, by the question coming nearer or the app's camera drawing them larger.
 */
export const HELD=new Set(['works-motorbike','works','works-clear']);

const LIKE={
  'emerge-left':'islay-island-1/main-left','emerge-right':'brentwood-3/crescent-emerge','emerge-right-left':'hendon-london-1/church-end-emerge',
  right:'islay-island-1/hawthorn-right','right-cyclist':'bradford-thornbury-1/rushton-right','right-walker':'northampton-2/merthyr-turn','left-walker':'barnsley-1/intake-left',
  'lights-left':'sheffield-middlewood-road-2/parkside-lights','lights-right':'loughborough-1/station-lights','lights-ahead':'cambridge-brookmount-court-1/hedges-crossing','lights-oncoming':'sidcup-london-1/foots-cray-lights',
  'mini-left':'ashford-london-middlesex-1/fordbridge-mini','mini-ahead':'nuneaton-1/black-a-tree-mini','mini-first':'kendal-oxenholme-road-1/whinlatter-mini','mini-right':'nelson-1/lomeshaye-mini',
  'ring-left':'ashford-london-middlesex-1/clockhouse-roundabout','ring-ahead':'nottingham-chilwell-1/ranson-roundabout','ring-first':'ballymena-1/ballykeel-roundabout','ring-right':'medway-ambley-road-1/sovereign-roundabout',
  zebra:'ashford-london-middlesex-1/fordbridge-zebra',crossing:'isle-of-skye-broadford-1/main-crossing','crossing-green':'cambridge-brookmount-court-1/hedges-crossing',walker:'ballachulish-1/loanfern-pedestrian','walker-out':'york-1/jockey-pedestrian',meeting:'brentwood-1/queens-road-meeting',bus:'cambridge-brookmount-court-1/hedges-bus',
  'pull-up':'isleworth-fleming-way-1/whitton-pull-up','pull-up-past':'ballachulish-1/laroch-pull-up','move-off':'enfield-innova-1/totteridge-move-off',
};
/**
 * What is wrong with the borrowed markings: routes are put right all the time, and one's scenario may be another now, turning
 * another way or gone, or its names no longer in it. `routes`: RULED_ROUTES. Empty when every kind can be used.
 */
export function borrowed(routes){
  const goes=k=>/left$/.test(k)&&!/emerge-right/.test(k)?'left':/right/.test(k)?'right':/ahead|first|zebra|crossing/.test(k)?undefined:null,out=[];
  for(const [k,like] of Object.entries(LIKE)){
    const [r,c]=like.split('/'),from=routes.find(q=>q.id===r)?.challenges.find(q=>q.id===c);
    if(!from){out.push(`${k}: ${like} is no more`);continue}
    if(goes(k)!==null&&from.turn!==goes(k))out.push(`${k}: ${like} goes ${from.turn??'ahead'} now`);
    // (Lights that have turned green with nobody there ask nothing: src/decision/plainGreen.ts.)
    if(/^lights-(left|right|ahead)$/.test(k)&&!/still (?:crossing|on the crossing)/.test(from.stages.find(s=>s.id==='green')?.explain))out.push(`${k}: ${like} has nobody still crossing on green now`);
    // (A first way out has its own word on a left signal; and someone well out in the road is not stepping off the kerb.)
    if(/first$/.test(k)&&!from.stages.some(s=>s.rules.some(q=>q.id==='signal-left'&&q.fault.level==='feedback')))out.push(`${k}: ${like} is not gone over by the first way out now`);
    if(/^walker/.test(k)&&/stepping off the kerb/.test(from.stages[0].explain)!==(k==='walker'))out.push(`${k}: ${like} says "${from.stages[0].explain}" now`);
    // (At a circle its words are of one from the right, and are changed where one comes from ahead: "coming towards you, turning right" borrowed for
    // one from the right would be wrong, and nothing would say so.)
    const text=JSON.stringify(from.stages),names=marking(k,{who:'x',road:'x',to:'x',opposite:'x',ordinal:'fourth',towards:/^mini/.test(k)?'mini-roundabout':/^ring/.test(k)?'roundabout':null}).names??{};
    for(const n of Object.keys(names))if(!text.includes(n))out.push(`${k}: ${like} does not say "${n}" now`);
  }
  return out;
}
/** The marking of a kind, its names changed: `who` the road user, `road` the one it comes along, `to` the one turned into. */
export function marking(kind,{who='',road='',to='',opposite='',ordinal='',towards=null}={}){
  const them={'to see it coming':'to see them coming','until it has gone by':'until they have gone by'};
  const names={
    'emerge-left':{'white car':who,'Main Street':road,...(who==='cyclist'?{'to see it coming':them['to see it coming']}:{})},
    'emerge-right':{'white car':who,'Crescent Road':road,...(who==='cyclist'?{'to see it coming':them['to see it coming']}:{})},
    'emerge-right-left':{'The Burroughs and Church Road were clear':`${road} was clear`,'The Burroughs and Church Road':road,'close, going on down The Burroughs in the lane':'close, in the lane','The Burroughs':road,'Church Road':road,'blue van':who,'for the van':`for the ${who}`},
    right:{'blue car':who,'Hawthorn Lane':to},
    'right-cyclist':{'Leeds Road':road,'Lower Rushton Road':to},
    'right-walker':{'Merthyr Road':to,'Dallington Road':road},
    'left-walker':{'Intake Lane':to},
    'lights-right':{'Station Boulevard':road,'Nottingham Road':to},
    'lights-oncoming':{'grey car':who,'down Sidcup Hill':`along ${opposite}`,'Rectory Lane':to},
    'mini-left':{'blue car':who},'mini-ahead':{'white car':who},'mini-first':{'white car':who},'mini-right':{'grey car':who},
    'ring-left':{'white car':who},'ring-ahead':{'white car':who},'ring-first':{'grey car':who},'ring-right':{'red car':who,...(ordinal==='third'?{}:{'the third exit':`the ${ordinal} exit`})},
    meeting:{'black car':who},bus:{'white car':who},
    // (`who`: a rider needs no other words but the name.)
    'move-off':who&&who!=='cyclist'?{'the cyclist':`the ${who}`,'The cyclist':`The ${who}`,...(who==='motorcyclist'?{}:{'Let them go by':'Let it go by'})}:{},
  }[kind]??{};
  // (No road on the right: they come from ahead, and turn right in front of the car.)
  if(towards){const them=Object.keys(names)[0];Object.assign(names,{[`${them} was coming round the ${towards} from your right, close`]:`${who} was coming towards you and turning right at the ${towards}, across your way`,[`${them} coming round from your right was close`]:`${who} coming towards you was turning right, across your way`})}
  const changed=Object.fromEntries(Object.entries(names).filter(([a,b])=>a!==b));
  return {like:LIKE[kind],...(Object.keys(changed).length?{names:changed}:{})};
}

export const ORDINAL=['','first','second','third','fourth','fifth','sixth'];
export const CARS=[['white car','#e5e7eb'],['grey car','#9ca3af'],['blue car','#1e3a8a'],['red car','#b91c1c'],['black car','#1f2328'],['silver car','#cbd5e1']];
export const PEOPLE=['#b45309','#7c3aed','#0e7490','#be123c'];
