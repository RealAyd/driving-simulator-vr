/** Long work with places to pause: each yield is one, a few milliseconds from the last. The app lets the page draw at them while a
 * place is built (main.ts, `paced`); tests and tools run it in one go. */
export type Steps<T=void>=Generator<void,T,void>;
/** Runs it to the end without a pause. */
export function all<T>(steps:Steps<T>):T{for(;;){const s=steps.next();if(s.done)return s.value}}
