import {actionLabel} from '../decision/actions';
import type {DecisionReport} from '../decision/report';
import {challengeEvidence} from '../decision/evidence';
import {countryConfig,countryOf} from '../contracts';
import {DECISION_ROUTES} from '../decision/routes';
import {decisionMarking} from '../decision/marking';


function el<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,className?:string):HTMLElementTagNameMap[K]{
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(className)node.className=className;
  return node;
}

/**
 * A decision mock test's results: each challenge with how it went, every decision in the order made (the buttons
 * chosen, the faults marked and why, the right decision there), and a way to practise a challenge again. Text only.
 */
export function renderDecisionResults(target:HTMLElement,report:DecisionReport,practise:(index:number)=>void):void{
  target.replaceChildren();
  target.hidden=false;
  const country=countryOf(DECISION_ROUTES.find(r=>r.id===report.route));
  // (Initials, read letter by letter: "a DVSA result", "an RSA result".)
  const authority=countryConfig(country).wording.authority;
  const marking=decisionMarking(country);
  target.append(el('p',`The app's assessment of your decisions, not ${/^[AEFHILMNORSX]/.test(authority)?'an':'a'} ${authority} result.`,'decision-disclaimer'));
  // (A scheme other than the DVSA's: its pass rule, and what a fail was for.)
  if(marking.passRule&&!report.practice){
    target.append(el('p',marking.passRule,'decision-disclaimer'));
    const why=report.rsa?marking.failed(report.rsa):[];
    if(why.length)target.append(el('p',`Not passed: ${why.join('; ')}.`,'decision-disclaimer'));
  }
  for(const c of report.challenges){
    const card=el('section',undefined,`decision-result worst-${c.worst??'none'}`);
    const head=el('div',undefined,'decision-result-head');
    head.append(el('h3',c.title),el('span',marking.status(c.worst),'decision-status'));
    card.append(head,el('p',`${c.where}. “${c.instruction}”`,'decision-where'));
    const named=challengeEvidence(report.route,c.id);
    if(named)card.append(el('p',named,'decision-evidence'));
    for(const d of c.decisions){
      const item=el('div',undefined,'decision-step');
      item.append(el('p',d.state,'decision-state'));
      const chose=el('ol',undefined,'decision-chosen');
      // (In the words the buttons had: Stop at traffic lights, not Give way.)
      const labels=DECISION_ROUTES.find(r=>r.id===report.route)?.challenges.find(x=>x.id===c.id)?.stages.find(s=>s.id===d.stageId)?.labels;
      d.sequence.forEach((a,i)=>chose.append(el('li',`${i+1}. ${labels?.[a]??actionLabel(a)}`)));
      if(d.sequence.length===0)chose.append(el('li','Nothing chosen'));
      item.append(chose);
      if(d.intervened)item.append(el('p','The examiner took control and stopped the car.','decision-intervened'));
      if(d.faults.length){
        const faults=el('ul',undefined,'decision-faults');
        for(const f of d.faults){
          const li=el('li',undefined,`sev-${f.level}`);
          li.append(el('b',`${marking.level(f.level)}: ${f.title}`),el('span',` (${f.heading}). `,'decision-heading'),f.message);
          faults.append(li);
        }
        item.append(faults);
      }
      item.append(el('p',d.explain,'decision-right'));
      card.append(item);
    }
    const again=el('button',report.practice?'Practise it again':'Practise this scenario','decision-practise');
    again.type='button';
    again.addEventListener('click',()=>practise(c.index));
    card.append(again);
    target.append(card);
  }
}
