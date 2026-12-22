/**
 * A sentence's stable key, derived from its English (FNV-1a of the sentence however it was typed, base 36): the
 * same scheme the recorded voice clips are named by (src/audio/phrases.ts). The generated catalogue of the routes'
 * text is keyed by it, so a route file never carries a key and a sentence used on fifty routes is translated once.
 */
export function routeKey(english:string):string{
  const key=english.replace(/[’‘]/g,'\'').replace(/\s+/g,' ').trim().toLowerCase();
  let h=0x811c9dc5;
  for(const c of key){h^=c.codePointAt(0)!;h=Math.imul(h,0x01000193)>>>0}
  return h.toString(36);
}
