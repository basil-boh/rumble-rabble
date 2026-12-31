// Everything only story mode needs to paint its places, monsters and magic. It is about half of the game's code, so it is fetched
// only when story mode is on: wait for painted() first, and from then on these names hold the real things.
export let drawMob, drawMorrakh, drawLane, lanesOn, ready, portrait, face, drawSummon, drawShot, drawThing, drawFire, flies, summonTall, zoneArt, fxArt, fxFloor, rolling, shell, daze, warm, backdrop, air, prop, townThings, aura;
export async function painted() {
  const [mobs, wyrm, summons, spells, world, auras] = await Promise.all([import('./mobmoves.js'), import('./wyrm.js'), import('./summons.js'), import('./spells.js'), import('./world.js'), import('./aura.js')]);
  ({ drawMob } = mobs); ({ drawMorrakh, drawLane, lanesOn, ready, portrait, face } = wyrm); ({ drawSummon, drawShot, drawThing, drawFire, flies, tallOf: summonTall } = summons);
  ({ zoneArt, fxArt, fxFloor, rolling, shell, daze, warm } = spells); ({ backdrop, air, prop, townThings } = world); ({ aura } = auras);
}
