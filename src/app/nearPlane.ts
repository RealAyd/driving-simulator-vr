/**
 * How near the camera draws from (metres). From behind the car nothing within a metre is wanted, and the depth of far things is
 * kept true: drawn from 5 cm, as from the seat (the dashboard), a window 2 cm out from its wall sank into it 40 m off where
 * the place is a mile across (Chichester, City Fields Way: windows in splinters).
 */
export const nearPlane=(behind:boolean):number=>behind?1:.05;
