# Painting a champion

Rumble Rabble is a browser fighting game. Its owner loves the art of the monsters in story mode (AdventureQuest Worlds style: hand-painted fantasy, sharp, detailed, epic) and wants all 18 playable champions redesigned to match. You paint ONE champion, in canvas 2D code. This is concept art that must also work as a game sprite.

## Look first
- `/Users/basil/Desktop/game/art/mobs/page/lineup.jpg`, `king_new.jpg`, `goblin_new.jpg`, `ogre_new.jpg`: the quality and style to match. Study them closely.
- `/Users/basil/Desktop/game/art/champions/page/<n>_now.jpg` (in the game now) and `<n>_new.jpg` (an earlier, plainer redesign). Keep who the champion is: class, weapon, main colours, headgear. Everything else can and should become far richer.
- `/Users/basil/Desktop/game/public/mobkit.js`: the painting kit. Read all of it.
- `/Users/basil/Desktop/game/public/mobs.js`: how the monsters were made with it. Read `goblin`, `archer` and `king` for technique (lines are long; print them whole).

## Your file
Write only `/Users/basil/Desktop/game/art/champions/hero-<slug>.js`:
```js
import { mix, ramp, deep, at, along, line, fill, dot, ball, glow, ff, plate, strap, chain, thorn, stud, gem, teeth, cloth, skull, deltoid, upper, fore, thigh, calf, grip, talons, pose, turn, done, strike, step, g } from './mobkit.js'; // take what you need
import { fur } from './wolf.js'; // only for shaggy outlines
export const hero = { size: [460, 420], air: ['#light', '#shadow', '#rim'], draw(t) { /* paint */ } };
```
- Feet at 0,0; up is negative y; the champion faces RIGHT, turned three-quarters. Top of the head about y = -300 (hats, horns, weapons may go higher). `size` is the sheet: everything incl. weapon, cape and glow must fit within ±W/2 and H-30 above the feet, also mid-strike. Use sizes up to about [700, 560] if needed.
- `air`: a light colour from the upper left, a dark cool one for the lower right, and the edge light.
- `t` is seconds, for gentle life (flicker of a flame, floating crystals). Same t, same picture: no Math.random.
- It must be able to move, using the kit: each leg through `step(hip, ankle, pose.near|pose.far, pose.nl|pose.fl, leg, foot)` as in `gobLegs`/`king` (under a long robe just shift the feet, like `shaman`); the main weapon arm wrapped in `turn(shoulderX, shoulderY, strike(windupAngle, landedAngle)) ... done()`, with the weapon and gripping hand inside the same turn. Bows and guns: recoil/loosed string at `pose.hit > 0`. Negative angles lift a forward-pointing arm.
- Plain code in the style of mobs.js. Comments short. Only the kit's functions and your own local helpers.

## Anatomy (heroic human)
Head about 46 to 50 tall without hair (roughly 1:6.3), neck base near y = -248, shoulders near y = -238 and about 100 wide in all (a powerful, V-shaped chest; slimmer for slim characters), waist y = -165, hips y = -150, knee y = -82, ankle y = -20. Arms reach mid-thigh; upper arm about 58, forearm about 55 (`along` stretches the 100-long limb shapes; the `fat` argument sets the width, about 0.5 to 0.8 for humans). Legs apart in a strong fighting stance, weight on them, body with a line of action, never a stiff standing doll. Weapon held ready, in a hand that really grips it.

## What the owner likes and dislikes (he checks for these)
- LIKES: beautiful, cool, epic, many small sharp parts, layered armour and cloth, engraved trims, gems and glows, scars, stitching, worn edges, flowing capes, real folds, muscles that look like muscles, dramatic light, a strong clear silhouette.
- DISLIKES: cartoonish or toy-like; ball heads, big round eyes, dot noses; tube arms and legs; thick black outlines; solid black limbs on the far side (use `deep(ramp, 0.4..0.5)` so they stay coloured and shaded); zigzag "stitched on" hair or fur edges on the face (paint hair as separate soft locks); anything floating or not joined: horns, heads, hands, straps, dangling chains with no purpose; weapons that seem glued to a hand.
- FACES are the hardest and matter most. A handsome, grown-up, painted fantasy face in three-quarter view to the right: planes of the brow, cheekbone, nose bridge with shadow side, lips, jaw and chin; narrow, intense, properly placed almond eyes under a brow shadow with a lid line, iris and small highlight; ears where they belong; hair in layered locks with highlights. Work big: draw the head in its own `at(...)` at a scale where you can add detail, and look at the close-up again and again. If the face is covered (helm, mask, hood), make the covering superb.
- Tasteful, for all ages: nobody is sexualised, armour is real armour, no gore.

## How to work
A game server is already running on port 3073: do not start, stop or restart anything. See your work with
`node /Users/basil/Desktop/game/art/champions/try.mjs <slug>`
then Read `/Users/basil/Desktop/game/art/champions/try/<slug>.jpg`. It shows the full figure, a close-up of head and chest, then size beside a goblin, two walking steps, wind-up and strike.
Look at it honestly, as a demanding art director beside `king_new.jpg`, list what is weakest, fix it, look again. Expect 6 to 10 rounds. Check: face, hands, joints, far limbs, silhouette, richness, nothing cut off at the sheet's edge, no page errors, walking and strike not broken.
Do not edit any other file, use git, publish anything, start other agents, or put files elsewhere in the project. Finish with a two- or three-line report: what you designed, and anything still weak.
