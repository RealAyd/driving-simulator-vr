import {countryOf} from '../contracts';
import {LIVE_CENTRE_COUNTRIES} from '../ui/areaSearch';
import type {DecisionRoute} from './route';
import {DECISION_ROUTES} from './routes';

/**
 * The routes the app offers: those of the countries whose centres it offers (LIVE_CENTRE_COUNTRIES; today Great
 * Britain, so every route built before countries). A route in a country that is not live yet (Ireland's first,
 * ie-tallaght-1) is in DECISION_ROUTES, for the route checker and the drive tests, and is not listed, counted or
 * suggested anywhere: it opens only by its address (/?go=scenario/ie-tallaght-1) or the test hook
 * (window.__drivingPractice.openDecision). Switching a country on is the owner's decision (docs/MULTI-COUNTRY.md).
 */
export const LISTED_ROUTES:readonly DecisionRoute[]=DECISION_ROUTES.filter(r=>LIVE_CENTRE_COUNTRIES.includes(countryOf(r)));
