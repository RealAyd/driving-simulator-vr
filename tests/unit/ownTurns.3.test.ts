import {describe} from 'vitest';
import {checkSignals} from './ownTurns';

// (Every set's way: in four parts, side by side.)
describe('the car signals for every turn it makes, and for nothing else',()=>checkSignals(2,4));
