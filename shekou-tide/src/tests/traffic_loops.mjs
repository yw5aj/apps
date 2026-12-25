// loops live in the module; tests import them without a ctx
import { createAmbientBoats } from '../js/actors/traffic_boats.js'; export const LOOPS = createAmbientBoats({}, {}).loops;
