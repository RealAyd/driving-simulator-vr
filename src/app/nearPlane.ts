/**
 * How near the camera draws from (metres): no nearer than it has to be, as the depth of far things is only as true as this is far.
 * Drawn from 5 cm, a window 2 cm out from its wall could not be told from the wall 60 m off, and came and went; in a place a
 * mile across it sank into it from 40 m (Chichester, City Fields Way: windows in splinters). From behind the car nothing within
 * a metre is wanted; from the seat, nothing of the car is nearer the eye than 15 cm.
 */
export const nearPlane=(behind:boolean):number=>behind?1:.15;
