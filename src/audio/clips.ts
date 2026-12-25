/** Which recorded clip says a sentence (the list of what is recorded: phrases.ts, for the tools). */

/** The sentences of `text` (split after . ! or ? and a space, so "1.4 m" stays whole). */
export const sentences=(text:string):string[]=>text.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);

/** The same sentence however it was typed (quotes, spaces, case). */
export const phraseKey=(sentence:string)=>sentence.replace(/[’‘]/g,'\'').replace(/\s+/g,' ').trim().toLowerCase();

/** The clip's file name (FNV-1a of the key, base 36). */
export function phraseFile(sentence:string):string{
  let h=0x811c9dc5;
  for(const c of phraseKey(sentence)){h^=c.codePointAt(0)!;h=Math.imul(h,0x01000193)>>>0}
  return `${h.toString(36)}.mp3`;
}
