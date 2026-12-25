// How many challenges a decision route has: read by the route checker (check_route.mjs), the unit tests and the drive
// checks, so the rule is in one place.
import {readFileSync} from 'node:fs';

/** The rule for every route not named below. */
export const CHALLENGES=8;

/**
 * Routes that have seven (the owner's decision, 22 December 2026): only where the centre's loop on its known roads
 * cannot fit eight challenges 300 m apart. A route is added here by name, with the reason in its ROUTES.md; every
 * other rule applies to it unchanged.
 */
export const SEVEN_CHALLENGE_ROUTES=['borehamwood-london-1','poole-1','sunderland-1','armagh-1','arbroath-1','rotherham-1'];

/** A set written as data says so itself (`"seven": true`): the builder makes one only where eight do not fit (tools/centres/sets). */
const writtenSeven=id=>{try{return JSON.parse(readFileSync(new URL(`../../content/sets/${id}.json`,import.meta.url),'utf8')).seven===true}catch{return false}};

/** The number of challenges a route must have. */
export const challengesFor=id=>SEVEN_CHALLENGE_ROUTES.includes(id)||writtenSeven(id)?7:CHALLENGES;
