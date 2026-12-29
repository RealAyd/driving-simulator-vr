import fs from 'node:fs';

// The scenario sets as the app lists them, so that a test asks for sets there are, however many a centre has.
type Centre={key:string;sets:unknown[][]};
const {centres}=JSON.parse(fs.readFileSync(new URL('../../src/decision/sets/index.json',import.meta.url),'utf8')) as {centres:Centre[]};
const idsOf=(c:Centre)=>c.sets.map(s=>`${c.key}-${s[0]}`);

/** A centre's sets, in the app's order: `lanark-1`, … */
export const setsOf=(key:string):string[]=>idsOf(centres.find(c=>c.key===key)!);
/** The names of a centre's sets, as its list shows them. */
export const titlesOf=(key:string):string[]=>centres.find(c=>c.key===key)!.sets.map(s=>String(s[1]));
/** The sets of the centre with the most of them. */
export const mostSets=():string[]=>idsOf(centres.reduce((a,b)=>b.sets.length>a.sets.length?b:a));
