import {actionLabel} from '../decision/actions';
import type {DecisionReport} from '../decision/report';
import {challengeEvidence} from '../decision/evidence';
import {DECISION_ROUTES} from '../decision/routes';
import {setBoth,t,tx,type Key} from '../i18n';
import {alsoText,setBothText,txs} from '../i18n/text';

const level=(l:string)=>t(`level.${l}` as Key);
const status=(worst:string)=>t(`status.${worst==='feedback'?'none':worst}` as Key);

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
  target.append(el('p',t('results.disclaimer'),'decision-disclaimer'));
  for(const c of report.challenges){
    const card=el('section',undefined,`decision-result worst-${c.worst??'none'}`);
    const head=el('div',undefined,'decision-result-head');
    head.append(el('h3',txs(c.title)),el('span',status(c.worst??'none'),'decision-status'));
    // (Where it was and what the examiner said, as said: in English, the learner's language under it.)
    const where=el('p',undefined,'decision-where');
    setBothText(where,c.instruction,`${c.where}. “${c.instruction}”`);
    card.append(head,where);
    const named=challengeEvidence(report.route,c.id);
    if(named)card.append(el('p',tx(named),'decision-evidence'));
    for(const d of c.decisions){
      const item=el('div',undefined,'decision-step');
      item.append(el('p',txs(d.state),'decision-state'));
      const chose=el('ol',undefined,'decision-chosen');
      // (In the words the buttons had: Stop at traffic lights, not Give way.)
      const labels=DECISION_ROUTES.find(r=>r.id===report.route)?.challenges.find(x=>x.id===c.id)?.stages.find(s=>s.id===d.stageId)?.labels;
      d.sequence.forEach((a,i)=>{const li=el('li'),label=labels?.[a]??actionLabel(a);setBoth(li,label,`${i+1}. ${label}`);chose.append(li)});
      if(d.sequence.length===0)chose.append(el('li',t('results.nothing')));
      item.append(chose);
      if(d.intervened)item.append(el('p',t('decision.intervened'),'decision-intervened'));
      if(d.faults.length){
        const faults=el('ul',undefined,'decision-faults');
        for(const f of d.faults){
          const li=el('li',undefined,`sev-${f.level}`);
          // (The heading is the marking sheet's: in English as on the sheet, with the learner's language beside it.)
          const heading=alsoText(f.heading);
          li.append(el('b',`${level(f.level)}: ${txs(f.title)}`),el('span',` (${f.heading}${heading?` · ${heading}`:''}). `,'decision-heading'),txs(f.message));
          faults.append(li);
        }
        item.append(faults);
      }
      item.append(el('p',txs(d.explain),'decision-right'));
      card.append(item);
    }
    const again=el('button',t(report.practice?'results.practiseAgain':'results.practiseThis'),'decision-practise');
    again.type='button';
    again.addEventListener('click',()=>practise(c.index));
    card.append(again);
    target.append(card);
  }
}
