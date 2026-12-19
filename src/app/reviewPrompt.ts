// When the results screen asks for a review (the owner's decision, 19 December 2026):
// - a store review after the first passed mock test, the first finished Scenarios route, or the second Guided Practice;
// - "What can we improve?" after the fifth finished drive.
// Each is asked once on this device. The answers go to support as suggestions (rate.html), for the owner's review.

export type Finished={kind:'mock'|'scenario'|'guided'|'other';completed:boolean;passed?:boolean|undefined;centre?:string|undefined};
export type Ask={kind:'review'|'improve';label:string;href:string};
export interface Memory{get(key:string):string|null;set(key:string,value:string):void}

const KEY='dp.review';

export function reviewAsk(drive:Finished,memory:Memory):Ask|null{
  const read=():Record<string,number>=>{try{return JSON.parse(memory.get(KEY)??'{}')??{}}catch{return {}}};
  const seen=read();
  if(!drive.completed)return null;
  seen.uses=(seen.uses??0)+1;
  if(drive.kind==='guided')seen.lessons=(seen.lessons??0)+1;
  const moment=drive.kind==='mock'&&drive.passed&&!seen.mock?'mock'
    :drive.kind==='scenario'&&!seen.scenario?'scenario'
    :drive.kind==='guided'&&seen.lessons===2?'guided':null;
  let ask:Ask|null=null;
  if(moment&&!seen.reviewed){
    seen[moment]=1;
    ask={kind:'review',label:'Enjoying Driving Practice? Leave a review',href:link({from:`first-${moment==='guided'?'guided-2':moment}`,centre:drive.centre})};
  }else if(seen.uses>=5&&!seen.improve){
    seen.improve=1;
    ask={kind:'improve',label:'What can we improve?',href:link({ask:'improve',from:'fifth-drive',centre:drive.centre})};
  }
  if(drive.kind==='mock'&&drive.passed)seen.mock=1;
  if(drive.kind==='scenario')seen.scenario=1;
  memory.set(KEY,JSON.stringify(seen));
  return ask;
}

/** Tapping the review link counts as reviewed: no more review asks on this device. */
export function markReviewed(memory:Memory):void{
  let seen:Record<string,number>={};try{seen=JSON.parse(memory.get(KEY)??'{}')??{}}catch{/* start again */}
  seen.reviewed=1;memory.set(KEY,JSON.stringify(seen));
}

function link(params:Record<string,string|undefined>):string{
  const q=new URLSearchParams();for(const [k,v] of Object.entries(params))if(v)q.set(k,v);
  return `rate.html?${q}`;
}
