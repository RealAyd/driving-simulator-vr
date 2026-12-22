import {LANGS,also,getLang,langDir,t,tx} from './index';

/**
 * Teaching text that is put together as it is shown (a fault's reason and its consequence, the gap and the right
 * decision, a spoken line with a distance in it), translated piece by piece:
 *
 * 1. the whole text, if the language has it;
 * 2. otherwise each sentence, and for a sentence it does not have, the same sentence with its numbers taken out
 *    ("Stopped {0} m from the kerb."), then the patterns below.
 *
 * A piece with no translation stays in English, so a half-translated line is still a correct one.
 */

/** The sentences of `text` (split after . ! or ? and a space, so "1.4 m" stays whole), as src/audio/phrases.ts. */
export const sentences=(text:string):string[]=>text.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);

const NUMBER=/\d+(?:\.\d+)?/g;
/** "Stopped 1.4 m from the kerb." as the key "Stopped {0} m from the kerb." and its numbers. */
export function numbered(sentence:string):{key:string;vars:Record<string,string>}{
  const vars:Record<string,string>={};let i=0;
  const key=sentence.replace(NUMBER,n=>{vars[String(i)]=n;return `{${i++}}`});
  return {key,vars};
}

const upper=(s:string)=>s[0]!.toUpperCase()+s.slice(1);

/** One sentence: null when the language has nothing for it. */
function sentence(s:string):string|null{
  // (Or with its first letter a capital: "signal left: you are turning left." after a lane.)
  const whole=also(s)??(s!==upper(s)?also(upper(s)):null);
  if(whole!==null)return whole;
  const n=numbered(s);
  if(n.key!==s){const found=also(n.key,n.vars);if(found!==null)return found}
  // "The blue car was 3.1 s away." (src/decision/gap.ts): the road user's name and the seconds.
  const gap=/^The (.+) was (\d+(?:\.\d+)?) s away\.$/.exec(s);
  if(gap)return also('The {who} was {seconds} s away.',{who:upper(tx(gap[1]!)),seconds:gap[2]!});
  // "Lesson 3: Left turns": a lesson's heading on its briefing.
  const lesson=/^Lesson (\d+): (.+)$/.exec(s);
  if(lesson&&getLang()!=='en')return t('learn.lessonTitle',{n:lesson[1]!,title:tx(lesson[2]!)});
  // "Then take the next road on the left.": a direction repeated soon after another.
  const then=/^Then (.+)$/.exec(s);
  if(then){const rest=sentence(upper(then[1]!));if(rest!==null)return also('Then: {rest}',{rest})}
  // "Next time, check your mirrors.": the instructor's correction after a junction.
  const next=/^Next time, (.+)\.$/.exec(s);
  if(next){const rest=sentence(`${upper(next[1]!)}.`);if(rest!==null)return also('Next time: {rest}',{rest})}
  return null;
}

/** `text` in the learner's language where it is translated (see above); null when nothing of it is. */
export function alsoText(text:string):string|null{
  const whole=also(text);
  if(whole!==null)return whole;
  let any=false;
  const out=text.split('\n').map(line=>sentences(line).map(s=>{const found=sentence(s);if(found!==null)any=true;return found??s}).join(' ')).join('\n');
  return any?out:null;
}

/** `text` in the learner's language, piece by piece; in English where it is not translated. */
export const txs=(text:string):string=>alsoText(text)??text;

/**
 * Words that stay English with the learner's language under them, piece by piece (the examiner's instruction, a
 * fault's heading): `shown` (the English, as it is written on the screen) then a second line. In English, or with
 * nothing translated, `shown` alone, exactly as before.
 */
export function setBothText(el:HTMLElement,english:string,shown=english):void{
  const second=alsoText(english);
  if(second===null){el.textContent=shown;return}
  const first=document.createElement('span');first.className='i18n-en';first.lang='en-GB';first.dir='ltr';first.textContent=shown;
  const line=document.createElement('span');line.className='i18n-also';line.lang=LANGS.find(l=>l.code===getLang())!.tag;line.dir=langDir();line.textContent=second;
  el.replaceChildren(first,line);
}
