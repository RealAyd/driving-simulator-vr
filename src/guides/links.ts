import type {ChallengeDef} from '../decision/route';

/**
 * How the Scenarios guides tie to the decision engine (src/decision): for each guide, the challenges it describes and
 * the buttons its steps stand for, stage by stage, in the guide's order. tests/unit/guides.test.ts judges each sequence
 * with the engine's own rules on every matching challenge of every route, so a guide can never teach an order the
 * marking faults. No text here: the words are in content.ts.
 */
export interface DecisionLink{
  /** The challenges this describes (as the routes are driven: with the owner's rules applied). */
  match:(c:ChallengeDef)=>boolean;
  /** The buttons pressed at each stage, in order; each with the guide step it belongs to. */
  stages:readonly (readonly (readonly [action:string,step:string])[])[];
}

const models=(c:ChallengeDef)=>c.stages.map(st=>st.accepted[0]??[]);
const has=(c:ChallengeDef,action:string)=>models(c).some(m=>m.includes(action));
/** Two stages: one that waits, then one that goes. */
const waitThenGo=(c:ChallengeDef)=>c.stages.length===2&&c.stages[0]!.safe==='wait'&&c.stages[1]!.safe==='go';
const named=(c:ChallengeDef,re:RegExp)=>re.test(c.id);
const JUNCTION=/roundabout|mini|crossing|zebra|pedestrian|meeting|move-off|pull-up/;

export const DECISION_LINKS:Readonly<Record<string,readonly DecisionLink[]>>={
  'scn-move-off':[{
    match:c=>/-move-off$/.test(c.id)&&c.turn==='right'&&waitThenGo(c),
    stages:[[['drive','drive'],['mirror-interior','mirror-interior'],['mirror-left','mirror-kerb'],['blind-spot-left','blind-spot-kerb'],['blind-spot-right','blind-spot-road'],
      ['mirror-right','mirror-road'],['signal-right','signal'],['give-way','wait']],
    [['mirror-interior','go'],['mirror-left','go'],['blind-spot-left','go'],['blind-spot-right','go'],['mirror-right','go'],['go','go']]]}],
  'scn-pull-up':[{
    match:c=>/-pull-up$/.test(c.id)&&c.turn==='left'&&c.stages.length===2&&!has(c,'stop-past-junction')&&!has(c,'stop-at-junction')&&!c.stages.some(st=>st.buttons.some(b=>/^spot-|bus-stop/.test(b))),
    stages:[[['mirror-interior','mirror-interior'],['mirror-left','mirror-left'],['signal-left','signal']],[['park','park'],['signal-off','cancel']]]},
  {
    match:c=>/-pull-up$/.test(c.id)&&c.turn==='left'&&c.stages.length===2&&has(c,'stop-past-junction'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-left','mirror-left'],['stop-past-junction','place'],['signal-left','signal']],[['park','park'],['signal-off','cancel']]]}],
  'scn-emerge-left':[{
    match:c=>c.turn==='left'&&!c.lights&&waitThenGo(c)&&!named(c,JUNCTION)&&has(c,'look-right')&&models(c)[0]!.includes('signal-left'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-left','mirror-left'],['signal-left','signal'],['look-right','look'],['look-left','look'],['give-way','wait']],
      [['look-right','go'],['look-left','go'],['go','go']]]}],
  'scn-emerge-right':[{
    match:c=>c.turn==='right'&&!c.lights&&waitThenGo(c)&&!named(c,JUNCTION)&&models(c)[0]!.includes('look-right')&&models(c)[1]!.includes('look-left'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-right','mirror-right'],['signal-right','signal'],['look-right','look'],['look-left','look'],['give-way','wait']],
      [['look-right','go'],['look-left','go'],['go','go']]]}],
  'scn-turn-left':[{
    match:c=>c.turn==='left'&&!c.lights&&waitThenGo(c)&&!named(c,JUNCTION)&&!has(c,'look-right')&&models(c)[1]!.includes('look-left'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-left','mirror-left'],['signal-left','signal'],['look-left','look'],['give-way','wait']],[['look-left','go'],['mirror-left','go'],['go','go']]]}],
  'scn-turn-right':[{
    match:c=>c.turn==='right'&&!c.lights&&waitThenGo(c)&&!named(c,JUNCTION)&&!models(c)[0]!.some(a=>/^look-/.test(a))&&models(c)[1]!.join()==='look-right,go',
    stages:[[['mirror-interior','mirror-interior'],['mirror-right','mirror-right'],['signal-right','signal'],['give-way','wait']],[['look-right','look'],['go','go']]]}],
  'scn-roundabout':[{
    match:c=>named(c,/roundabout/)&&c.turn==='left'&&waitThenGo(c)&&models(c)[0]!.includes('signal-left'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-left','mirror-side'],['signal-left','signal'],['look-right','look'],['give-way','wait']],[['look-right','go'],['go','go']]]},
  {
    match:c=>named(c,/roundabout/)&&c.turn==='right'&&waitThenGo(c)&&models(c)[0]!.includes('signal-right')&&!has(c,'lane-right'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-right','mirror-side'],['signal-right','signal'],['look-right','look'],['give-way','wait']],[['look-right','go'],['go','go']]]},
  {
    match:c=>named(c,/roundabout/)&&c.turn==='right'&&waitThenGo(c)&&models(c)[0]!.includes('signal-right')&&has(c,'lane-right'),
    stages:[[['mirror-interior','mirror-interior'],['mirror-right','mirror-side'],['signal-right','signal'],['lane-right','lane'],['look-right','look'],['give-way','wait']],[['look-right','go'],['go','go']]]},
  {
    match:c=>named(c,/roundabout/)&&!c.turn&&waitThenGo(c),
    stages:[[['mirror-interior','mirror-interior'],['look-right','look'],['give-way','wait']],[['look-right','go'],['go','go']]]}],
  'scn-mini-roundabout':[{
    match:c=>named(c,/mini/)&&c.turn==='left'&&waitThenGo(c),
    stages:[[['mirror-interior','mirror-interior'],['mirror-left','mirror-side'],['signal-left','signal'],['look-right','look'],['look-left','look'],['give-way','wait']],[['look-right','go'],['look-left','go'],['go','go']]]},
  {
    match:c=>named(c,/mini/)&&c.turn==='right'&&waitThenGo(c),
    stages:[[['mirror-interior','mirror-interior'],['mirror-right','mirror-side'],['signal-right','signal'],['look-right','look'],['look-left','look'],['give-way','wait']],[['look-right','go'],['look-left','go'],['go','go']]]},
  {
    match:c=>named(c,/mini/)&&!c.turn&&waitThenGo(c),
    stages:[[['mirror-interior','mirror-interior'],['look-right','look'],['look-left','look'],['give-way','wait']],[['look-right','go'],['look-left','go'],['go','go']]]}],
  'scn-crossings':[{
    match:c=>named(c,/zebra/)&&!c.turn&&!c.lights&&waitThenGo(c)&&models(c)[0]!.includes('slow-down'),
    stages:[[['mirror-interior','mirror-interior'],['slow-down','speed'],['give-way','wait']],[['look-right','look'],['look-left','look'],['go','go']]]}],
  'scn-lights':[{
    match:c=>!!c.lights&&!c.turn&&waitThenGo(c)&&models(c)[0]!.join()==='mirror-interior,give-way'&&models(c)[1]!.join()==='mirror-interior,go',
    stages:[[['mirror-interior','mirror-interior'],['give-way','stop']],[['mirror-interior','mirror-again'],['go','continue']]]}],
  'scn-meeting':[{
    match:c=>named(c,/meeting/)&&c.stages.length===2&&models(c)[0]!.join()==='mirror-interior,give-way'&&models(c)[1]!.join()==='mirror-right,go',
    stages:[[['mirror-interior','mirror-interior'],['give-way','wait']],[['mirror-right','mirror-right'],['go','go']]]}]
};
