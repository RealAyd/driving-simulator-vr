/**
 * The marking scheme's pass rule, as the server needs it to tell a believable result from one that is not. A copy of
 * the app's (src/examiner/marking.ts: the server builds on its own); tests/unit/serverMarking.test.ts keeps the two in
 * step. Only the DVSA scheme (Great Britain) has results today.
 */
export interface TestTotals{passed:boolean;driving:number;serious:number;dangerous:number}

/** DVSA: more than this many driving faults is a fail; so is any serious or dangerous fault. */
export const DVSA_MAX_DRIVING_FAULTS=15;

export const SERVER_SCHEMES={
  dvsa:{
    /** Whether these totals are a pass under the scheme. */
    passes:(t:Omit<TestTotals,'passed'>)=>!(t.serious>0||t.dangerous>0||t.driving>DVSA_MAX_DRIVING_FAULTS)
  }
} as const;

/** A result claiming a pass its own totals do not allow (null scheme: DVSA). */
export const impossiblePass=(t:TestTotals,scheme:keyof typeof SERVER_SCHEMES='dvsa')=>t.passed&&!SERVER_SCHEMES[scheme].passes(t);
