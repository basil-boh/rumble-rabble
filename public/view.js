// How story mode lays the flat floor of a fight (map.js) back into its picture.
import { MAPS } from './map.js';
export const FLAT = 0.6, SIGHT = 720, BACK = 350; export let TOP = 360, DEEP = 480, VIEW = SIGHT; // how squashed the floor is, where it starts, how deep it is, how tall the picture is, where the floor starts in it
// Hills are deeper: their floor starts further back and the picture is taller than what is seen at once (SIGHT).
export const measure = (id) => { const t = MAPS[id].tall; TOP = t ? 60 : 360; DEEP = t ? 1080 : 480; VIEW = t ? 1080 : SIGHT; };
export const floorY = (y) => BACK + (y - TOP) * FLAT;
export const depth = (y) => 0.9 + (y - TOP) / DEEP * 0.22; // things further back are a little smaller
