/** Sets a centre has at the most for now, those already in the app counted (the owner, 26 December 2026). */
export const MOST=6;
/** Nobody steps off the kerb nearer than this to a zebra or signal crossing on the same road (metres). */
export const OFF_CROSSING=50;
/** A set's number in its centre. */
export const num=id=>Number(/\d+$/.exec(id)[0]);
/** A set has at least this many places that no earlier set of its centre has (the owner's session, 28 December 2026): a place is where, and which way. */
export const NEW_PLACES=3;
export const placeOf=c=>`${c.where}|${c.turn??''}`;
/** The places of these scenarios that are not in `had`. */
export const newPlaces=(challenges,had)=>[...new Set(challenges.map(placeOf))].filter(p=>!had.has(p));
