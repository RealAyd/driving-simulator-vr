/**
 * What a check's text says is wrong, a line each: first what vitest found and did not expect ("high-pedestrian: wall ..."), for the scenario a line names is barred
 * from the next try (run.mjs, which keeps three); then the rest. (vitest puts the + of such a line first, with nothing before it.)
 */
export const wrong=text=>{
  const all=text.split('\n'),found=all.map(l=>/^\s*\+\s+"(.*?)",?\s*$/.exec(l)?.[1]).filter(Boolean),rest=all.filter(l=>/AssertionError|^\s+[-+]\s|×|NOT MET|Error:/.test(l)&&!/^\s*\+\s+"/.test(l)).map(l=>l.trim());
  return [...new Set([...found,...rest])].slice(0,14);
};
