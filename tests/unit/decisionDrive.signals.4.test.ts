import {describe} from 'vitest';
import {checkSignals} from './ownTurns';

// (Every set's way, in four parts side by side; one in eight of them is in ownTurns.test.ts, with the unit tests.)
describe('the car signals for every turn it makes, and for nothing else',()=>checkSignals(3,4));
