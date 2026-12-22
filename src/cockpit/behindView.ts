import {degToRad} from '../contracts';

/**
 * The view from behind the car: where the eye is in the car's own frame (metres: y up, forward −z, so +z is behind it)
 * and how far it is tipped down. One place for it: the drive's behind view (main.ts) and the "How to do it"
 * demonstrations (guides/guideStage.ts) look from the same spot.
 */
export const BEHIND_EYE={x:0,y:3.2,z:7.5};
export const BEHIND_TILT=degToRad(12);
