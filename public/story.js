// Story mode: levels, coins, items and quests. Plain data and sums, shared by the server and the browser. None of it touches other modes.
export const TOP = 100;
export const need = (lv) => Math.round(80 * lv ** 1.5); // EXP to get from this level to the next
const STEPS = [0]; for (let l = 1; l < TOP; l++) STEPS.push(STEPS.at(-1) + need(l)); // total EXP at which each level starts
export const levelAt = (exp) => { let l = 1; while (l < TOP && exp >= STEPS[l]) l++; return l; };
export const progress = (exp) => { const lv = levelAt(exp); return { lv, have: exp - STEPS[lv - 1], need: lv < TOP ? need(lv) : 0 }; };
export const MAX_EXP = STEPS[TOP - 1];
export const strength = (lv) => 1 + 0.06 * (lv - 1); // health and damage at a level, compared with level 1

// Perk points come at level 5, then every ten levels. Numbers match UPGRADES in modes.js.
export const PERKS = [['Power', '6% more damage'], ['Vitality', '8% more health'], ['Haste', 'Abilities recharge 12% faster'], ['Swift feet', 'Move 8% faster'], ['Life steal', 'Heal for 6% of your damage'], ['Second wind', 'Regain health all the time']];
export const RANKS = 3, points = (lv) => (lv < 5 ? 0 : 1 + Math.floor(lv / 10));
export const perksOk = (p, lv) => Array.isArray(p) && p.length === PERKS.length && p.every((n) => Number.isInteger(n) && n >= 0 && n <= RANKS) && p.reduce((a, b) => a + b, 0) <= points(lv);

// ---------- the shop ----------
export const SLOTS = [['weapon', 'Weapon'], ['armor', 'Armour'], ['helm', 'Headgear'], ['back', 'Back']];
// Six steps up the ladder, the same for everyone; what they are called and look like (gear.js) is different for every fighter.
export const SETS = [
  { lv: 1, price: [120, 120, 80, 100], up: [6, 6, 3, 2] }, { lv: 8, price: [450, 450, 300, 380], up: [10, 10, 5, 3] }, { lv: 18, price: [1400, 1400, 950, 1200], up: [15, 15, 8, 4] },
  { lv: 30, price: [4000, 4000, 2800, 3600], up: [20, 20, 10, 5] }, { lv: 50, price: [9500, 9500, 6500, 8500], up: [26, 26, 13, 6] }, { lv: 75, price: [22000, 22000, 15000, 20000], up: [32, 32, 16, 7] },
];
// In the order of CLASSES: the six sets, then the four things in each and a word about them.
const LINES = [
  ['Scrapyard, Ironsight, Thunderhead, Goldrush, Plasma, Doomsday', 'Cannon, Vest, War Helm, Launcher Rig', 'Loud enough to be heard next door|Pockets for everything, mostly ammo|Loaded, so nod carefully|Point away from friends'],
  ['Ronin, Cherry Blossom, Jade Tiger, Golden Shogun, Midnight Oni, Crimson Dragon', 'Katana, Armour, Kabuto, War Banners', 'Folded a thousand times|Laced plates that never slow a step|The horns are for them, not for you|Let them know who is coming'],
  ['Graverobber, Bonecarver, Plague Doctor, Ghostlight, Soulreaper, Deathless', 'Staff, Shroud, Bone Crown, Bone Wings', 'It whispers names|Warmer than it looks|Borrowed from a king who was done with it|They flap when nobody is watching'],
  ['Matchstick, Campfire, Bluefire, Sunflare, Phoenix, Hellforge', 'Flame, Harness, Fire Crown, Fire Wings', 'Never goes out, even in the bath|Fireproof on the inside|Hair care is up to you|Rise again and again'],
  ['First Snow, Icicle, Northern Light, Blizzard, Deep Winter, Absolute Zero', 'Staff, Gown, Ice Tiara, Ice Wings', 'Cold to everyone but you|Woven from falling snow|It floats, and it never melts|Each shard grew on its own'],
  ['Woodland, Hawkeye, Autumn, Moonhunter, Elderwood, Wild Hunt', 'Bow, Leathers, Antlers, Leaf Cloak', 'Hums just before it hits|Quiet as moss|Mind the doorways|The forest hides its own'],
  ['Squire, Silver Oath, Rose Guard, Sunforged, Dawnbringer, Seraph', 'Hammer, Plate, Halo, Holy Swords', 'Justice, with a handle|Polished every morning|Earned, not given|For when the hammer is busy'],
  ['Alleycat, Viper, Nightshade, Bloodmoon, Phantom, Shadow King', 'Daggers, Wraps, Blade Horns, Shadow Scarf', 'Already behind you|Nothing that jingles|Sharp on both sides|The last thing anyone sees'],
  ['Tinker, Copperpot, Steamhammer, Hazard, Overdrive, Mastermind', 'Scrap Gun, Toolplate, Gear Crown, Robot Arms', 'Fires whatever fits|Bolted on, mostly straight|Thinks faster than you do|Always a spare hand'],
  ['Pebble, Rainmaker, Wolf Spirit, Thunderdrum, Skybreaker, Tempest', 'Totem, Hide, Storm Horns, Thunder Drums', 'The sky listens to it|Smells of rain|Lightning jumps between them|Every beat is a storm'],
  ['Deckhand, Buccaneer, Coral Reef, Treasure Hunter, Ghost Ship, Abyss King', 'Pistol, Coat, Dread Hat, Jolly Roger', 'Won at cards, more or less|Salt will not hurt it|The skull chooses the captain|Other ships turn around'],
  ['Fledgling, Velvet, Masquerade, Blood Count, Nightlord, Eternal', 'Claws, Tailcoat, Bat Crown, Bat Wings', 'Freshly sharpened|Tailored three hundred years ago|The bats came with it|Dinner by air'],
  ['Seedling, Bramble, Spring Bloom, Harvest, Mooncap, World Tree', 'Staff, Barkskin, Flower Crown, Living Branches', 'Still growing|Grown, not made|Water twice a week|Birds have moved in'],
  ['Apprentice, Hourglass, Pendulum, Golden Age, Eclipse, Infinity', 'Sceptre, Robe, Orbit Ring, Great Clock', 'Ticks when you tick|Older than its maker|Always knows the hour|Never late, never early'],
  ['Dusk, Moontide, Harvest Moon, Moonpearl, Crimson Moon, Total Eclipse', 'Scythe, Nightplate, Moon Crown, Moondisc', 'It only cuts what the moon can see|Dark enough to hide the stars in|Waxes, but never wanes|It follows her home every night'],
  ['Street Fool, Candy, Masked Ball, Royal Flush, Nightmare, Wild Card', 'Juggling Balls, Motley, Bell Horns, War Mallet', 'Do not catch them|No two patches match|You will be heard|This is the punchline'],
  ['Shieldmaiden, Swan, Skyrider, Golden Eagle, Stormwing, Valhalla', 'Spear, Mail, Winged Helm, Great Wings', 'Falls like lightning|Light enough to fly in|Points at the sky|Every feather earned in battle'],
  ['Cobblestone, Mossy, Geode, Gold Vein, Obsidian, Volcano Heart', 'Fists, Shoulders, Crown, Spines', 'The ground remembers each one|A mountain in front of a mountain|Grew there overnight|Something new grows up there every time'],
].map(([sets, names, text]) => ({ sets: sets.split(', '), names: names.split(', '), text: text.split('|') }));
export const PER = SETS.length * SLOTS.length; // items per fighter
export const setName = (cls, set) => LINES[cls].sets[set];
const GIVES = ['damage', 'health', 'health', 'speed'];
export const ITEMS = LINES.flatMap((l, cls) => SETS.flatMap((s, t) => SLOTS.map((_, k) => ({ id: cls * PER + t * 4 + k, cls, set: t, slot: k, label: l.names[k], name: `${l.sets[t]} ${l.names[k]}`, text: l.text[k], ...(cls === 15 && t === 5 && k === 3 ? { label: 'Lucky Hand', name: 'Wild Card Lucky Hand', text: 'Pick a card. Then duck' } : {}), ...(cls === 5 && t === 5 && k === 3 ? { label: 'Royal Quiver', name: 'Wild Hunt Royal Quiver', text: 'One arrow for each of them' } : {}), lv: s.lv, price: s.price[k], up: s.up[k], gives: `+${s.up[k]}% ${GIVES[k]}` }))));
export const gearOf = (cls, set) => SLOTS.map((_, k) => cls * PER + set * 4 + k); // a whole set

// ---------- quests ----------
// `mobs` are the monsters that live in each place. Letters are monsters: g goblin, a archer, s sapper, w wolf, h shaman, o ogre, K the Goblin King, D the dragon. In the far lands: c scarab, j tomb guard, y yeti, i ice spirit, n bone knight, l lantern ghost, m Grumpcap, v fire serpent, r sky warden.
export const FOES = { g: 'goblin', a: 'archer', s: 'sapper', w: 'wolf', h: 'shaman', o: 'ogre', K: 'king', D: 'morrakh', c: 'scarab', j: 'jackal', y: 'yeti', i: 'shard', n: 'knight', l: 'ghost', m: 'myco', v: 'magma', r: 'warden' };
// Who can speak: a hero's class number, a monster, and the colour of their name.
export const CAST = { Bram: { cls: 10, color: '#8fd1c9' }, Wren: { cls: 5, color: '#a8ec86' }, Pim: { cls: 8, color: '#ffd98a' }, Goblin: { k: 'goblin', color: '#ffb38a' }, Shaman: { k: 'shaman', color: '#ffb38a' }, Grubnik: { k: 'king', color: '#ff8a5c' }, Morrakh: { k: 'morrakh', color: '#ff7a4a' }, Guard: { k: 'jackal', color: '#8fe0d4' }, Hoarfang: { k: 'yeti', color: '#a9dcff' }, Wick: { k: 'ghost', color: '#9af0cc' }, Grumpcap: { k: 'myco', color: '#ffa9a0' } };
export const CHAPTERS = [
  { name: 'The Goblin Crown', land: 'Old Meadow', text: 'Every year the lands met for the Rumble, a friendly brawl for a golden crown. This year the crown shattered, and whoever picked up a piece went bad.' },
  { name: 'Teeth in the Sand', land: 'Saffron Desert', text: 'When the goblin crown was put back together it rang like a bell, and every old thing in the far lands heard it. The first to wake were under the sand.' },
  { name: 'The Cold King', land: 'Frozen North', text: 'North of the desert it has been winter for as long as anyone remembers. This year the winter has started walking south.' },
  { name: 'Bones and Bells', land: 'Hollowbell', text: 'The bell in the old graveyard has not had a rope for a hundred years. It rings every night now.' },
  { name: 'The Rotten Heart', land: 'Toadstool Hollow', text: 'The mushrooms in the hollow have always been big. They have not always been angry.' },
  { name: 'The Quiet Sky', land: 'Drifting Isles', text: 'The gryphons kept the old sky roads safe, and let nobody through who had no business there. Today that is everybody.' },
  { name: 'The Last Rumble', land: 'Ember Forge', text: 'The crown was made here, long ago, in a fire that was meant to be put out. Nobody put it out.' },
];
export const QUESTS = [
  { id: '1-1', ch: 0, name: 'The Broken Road', lv: [1, 8], coins: 50, at: [14, 70], scene: 'road',
    brief: ['Bram', 'You came for the Rumble too? Bad year for it. The crown is in pieces and the goblins have the road. Clear it and I will explain on the way.'],
    after: 'The road is open again. In a goblin’s pocket is a splinter of gold, warm to the touch. Bram goes pale. “That is a piece of the crown.”',
    stages: [{ map: 'road', mobs: 'ggggggg' }, { map: 'hedge', mobs: 'ggwgga' }, { map: 'cross', mobs: 'gagawwggg' }],
    says: { s0: ['Bram', 'Goblins on the road! Knock some sense into them.'], s1: ['Bram', 'They have wolves now? Since when do goblins like dogs?'], s2: ['Goblin', 'Shiny makes us strong! Shiny makes us MANY!'] } },
  { id: '1-2', ch: 0, name: 'Wolves at the Farm', lv: [2, 10], coins: 60, at: [31, 42], scene: 'farm',
    brief: ['Wren', 'My farm is just past the hill. The wolves used to run from me. Tonight their eyes glow gold. Please hurry.'],
    after: 'The gold fades from the wolves’ eyes, and the last one trots home. Wren picks up a bow. “I am coming with you.”',
    stages: [{ map: 'farm', mobs: 'wwwwwwg' }, { map: 'barn', mobs: 'wwaagwwgw' }, { map: 'wheat', mobs: 'wwwwowww' }],
    says: { s0: ['Wren', 'They are after the sheep. Stay close together!'], s1: ['Wren', 'More of them in the yard! Watch for archers, and mind the mud.'], s2: ['Bram', 'What is THAT? That is no wolf!'] } },
  { id: '1-3', ch: 0, name: 'The Powder Thieves', lv: [3, 12], coins: 72, at: [50, 62], scene: 'camp',
    brief: ['Wren', 'They stole the powder meant for the Rumble fireworks. If they work out what it does, the whole valley will hear it.'],
    after: 'You save half the powder. The other half is now a very large hole. A map on the table shows an old fort, circled in red.',
    stages: [{ map: 'quarry', mobs: 'ggsgsgsg' }, { map: 'camp', mobs: 'ssagoggs' }, { map: 'pit', mobs: 'sasasgoosgg' }],
    says: { s0: ['Wren', 'See the ones with barrels? Shoot them before they reach you.'], s1: ['Goblin', 'Light it! LIGHT IT! No, not THAT one!'], s2: ['Bram', 'Two big ones guarding the last of it. Mind the clubs.'] } },
  { id: '1-4', ch: 0, name: 'Songs in the Dark', lv: [4, 14], coins: 84, at: [69, 36], scene: 'woods',
    brief: ['Bram', 'Hear the drums? Shamans. They are singing to a piece of the crown, and it is singing back. While they stand, the others will not stay down.'],
    after: 'The drums stop. So does the forest. Then, from the fort on the hill, something enormous laughs.',
    stages: [{ map: 'woods', mobs: 'hggghwwgg' }, { map: 'glade', mobs: 'hhgagohgg' }, { map: 'hollow', mobs: 'hsgsgohgha' }],
    says: { s0: ['Wren', 'The one with the mask heals the rest. Take it down first!'], s1: ['Shaman', 'The crown remembers its king. The crown wants a HEAD.'], s2: ['Bram', 'Last of the drums. Finish it!'] } },
  { id: '1-5', ch: 0, name: 'The Goblin King', lv: [6, 18], coins: 120, boss: true, at: [88, 62], scene: 'king',
    brief: ['Bram', 'Grubnik was the worst fighter the Rumble ever had. Lost every year, and laughed every time. I liked him. Go easy, if you can.'],
    after: 'The shard falls from his crown, and Grubnik blinks. “Did I win one?” Bram sits down beside him. “Almost, friend.” Then the floor growls. Something under the fort has woken up, and it is hungry.',
    stages: [{ map: 'yard', mobs: 'ggaagohws' }, { map: 'keep', mobs: 'K' }],
    says: { s0: ['Wren', 'The fort is full of them. Clear a way to the throne.'], s1: ['Grubnik', 'NO MORE LOSING! The crown says it is MY turn!'], half: ['Grubnik', 'Stop! Hitting! The KING! Guards! GUARDS!'] } },
  { id: '1-6', ch: 0, name: 'The Dragon Below', lv: [8, 22], coins: 170, boss: true, at: [70, 86], scene: 'morrakh',
    brief: ['Bram', 'My grandmother told me about her. Morrakh. She slept under this hill before there was a fort, or a valley. The biggest piece of the crown is stuck in her brow. That is what woke her.'],
    after: 'Her head comes down like a falling tree, and the last shard rolls to your feet. Morrakh sighs, curls around her gold, and sleeps. The goblin crown is whole again. Far off in the desert, the sand begins to move.',
    stages: [{ map: 'stair', mobs: 'gahgsosgg' }, { map: 'bones', mobs: 'wwhgwoahgo' }, { map: 'lair', mobs: 'D' }],
    says: { s0: ['Wren', 'It is warm down here. Why is it warm down here?'], s1: ['Goblin', 'Shhh! You will wake HER! Then she eats US!'], s2: ['Morrakh', 'Little lights. You come to my dark, and you bring me nothing?'], half: ['Morrakh', 'You sting. Goblins! Earn your keep.'], rage: ['Morrakh', 'ENOUGH. Let the whole mountain BURN!'] } },
  { id: '2-1', ch: 1, name: 'What the Sand Kept', lv: [11, 24], coins: 185, at: [15, 74], scene: 'sands',
    brief: ['Pim', 'I built a sand-boat! It sank. On the bright side, I have found a road nobody has used in a thousand years, and something with a shell the size of a cow.'],
    after: 'The last of the guards lowers his blade, turns to stone, and is sand by evening. In the water of the oasis, where the sky should be, there is snow.',
    stages: [{ map: 'dunes', mobs: 'ccccjcc' }, { map: 'oasis', mobs: 'cjcjccjj' }],
    says: { s0: ['Pim', 'The beetles are fine until you hit one. Then get out of the way, sideways!'], s1: ['Guard', 'You are standing on a king. Kindly stop.'] } },
  { id: '3-1', ch: 2, name: 'Winter on Foot', lv: [14, 27], coins: 205, at: [31, 25], scene: 'frost',
    brief: ['Wren', 'Those are hoof prints, and the snow in them is still freezing. Whatever made them brought its own weather. Keep moving, and do not stand still on the lake.'],
    after: 'Hoarfang puts down his hammer and sits on it. He was not leading the winter south. He was running from it.',
    stages: [{ map: 'floes', mobs: 'iiwiiwi' }, { map: 'pass', mobs: 'iyiwiiyi' }],
    says: { s0: ['Wren', 'Leave the stags be and they leave you be. The wolves will not.'], s1: ['Hoarfang', 'MY mountain. MY fur. You cannot have either!'] } },
  { id: '4-1', ch: 3, name: 'The Bell with No Rope', lv: [17, 30], coins: 225, at: [49, 57], scene: 'crypt',
    brief: ['Bram', 'I had an uncle buried here. I saw him on Tuesday. He did not say hello. If you see a light among the graves, do not follow it.'],
    after: 'The bell stops in the middle of a note. Old Wick blows out her lantern, for the first time in a hundred years, and says good night.',
    stages: [{ map: 'graves', mobs: 'nnlnnlnnlnl' }],
    says: { s0: ['Wick', 'This way, dears. Mind the step. There is no step.'] } },
  { id: '5-1', ch: 4, name: 'Do Not Step on the Mushrooms', lv: [20, 33], coins: 250, at: [67, 80], scene: 'spore',
    brief: ['Pim', 'I stepped on a mushroom and it called me something I had to look up. Then it stood up. Careful, there are shamans down there, singing to them.'],
    after: 'The singing stops, and one by one the big ones shut their eyes, fold their arms and grumble themselves back to sleep.',
    stages: [{ map: 'caps', mobs: 'mmmhmmhmmm' }],
    says: { s0: ['Grumpcap', 'Asleep! I was ASLEEP! Four hundred YEARS!'] } },
  { id: '6-1', ch: 5, name: 'No Business Here', lv: [23, 36], coins: 275, at: [61, 17], scene: 'skies',
    brief: ['Wren', 'Gryphons. I have wanted to see one since I was six. I did not think it would be trying to push me off an island. When the wings go back, get to the side.'],
    after: 'The oldest of them looks at you for a long time, and steps off the road. From up here you can see all of it, and the one place that is burning.',
    stages: [{ map: 'isles', mobs: 'iririrrr' }],
    says: { s0: ['Wren', 'They are only guarding it! Go gently. Well. Gently for us.'] } },
  { id: '7-1', ch: 6, name: 'The Fire Nobody Put Out', lv: [26, 40], coins: 300, at: [84, 45], scene: 'ember',
    brief: ['Bram', 'So this is where they made it. My grandmother said the smiths ran and left the fire burning, and that something moved in. Several somethings, by the look of it.'],
    after: 'The serpents sink back into the glow. The forge is quiet. On the anvil, still warm, is the mould of a crown, and it is much too big for any goblin.',
    stages: [{ map: 'forge', mobs: 'vsvgvsvo' }],
    says: { s0: ['Bram', 'When one of them rears up, do not be in front of it.'] } },
];
export const questOf = (id) => QUESTS.find((q) => q.id === id);
export const keyOf = (id, hard) => id + (hard ? 'h' : '');
// A quest opens once the one before it is cleared. Hard opens once that quest is cleared on normal.
export function isOpen(cleared, id, hard) { const n = QUESTS.findIndex((q) => q.id === id); return n >= 0 && (hard ? cleared.includes(id) : n === 0 || cleared.includes(QUESTS[n - 1].id) || cleared.includes(id)); }
export const levelOf = (q, hard) => q.lv[hard ? 1 : 0];
const learn = (q, hard, lv) => { const at = levelOf(q, hard), over = lv - at; return 80 * at ** 1.1 * (hard ? 1.3 : 1) * (over > 12 ? 0.15 : over > 6 ? 0.5 : 1); };
// What one player earns for the whole quest. Fighters far above a quest learn less from it, but always get the coins.
export function prize(q, hard, lv, first) {
  const exp = learn(q, hard, lv) * (q.boss ? 1.25 : 1);
  return { exp: Math.round(exp * (first ? 2 : 1)), coins: Math.round(q.coins * (hard ? 3 : 1) * (first ? 2 : 1)) };
}
// What one monster drops, for everyone on the quest. A rich one carries a purse. Hunting pays about as well as running quests.
const WORTH = { goblin: 1, archer: 1, wolf: 1.1, sapper: 1.1, shaman: 1.6, ogre: 4, scarab: 1.2, jackal: 1.4, shard: 1.4, knight: 1.5, ghost: 1.5, myco: 1.5, yeti: 3.5, magma: 3, warden: 3 };
export const drop = (q, hard, lv, k, rich) => ({ exp: Math.max(1, Math.round(learn(q, hard, lv) * 0.05 * (WORTH[k] ?? 1))), coins: Math.max(1, Math.round(q.coins * (hard ? 3 : 1) * 0.04 * (WORTH[k] ?? 1) * (rich ? 4 : 1))) });

// ---------- a player's save ----------
export const blank = () => ({ coins: 0, cleared: [], items: [], heroes: {} });
export const heroOf = (prof, cls) => prof.heroes[cls] ?? { exp: 0, perks: [0, 0, 0, 0, 0, 0], gear: [-1, -1, -1, -1] };
export const SYNC = 3; // fighters count as at most this many levels above the quest, so friends of any level can play together
// How a fighter goes into a quest, compared with a plain fighter of the quest's own level.
export function outfit(prof, cls, q, hard) {
  const h = heroOf(prof, cls), at = levelOf(q, hard), lv = levelAt(h.exp), k = strength(Math.min(lv, at + SYNC)) / strength(at), up = (slot) => (ITEMS[h.gear[slot]]?.cls === cls ? ITEMS[h.gear[slot]].up : 0) / 100;
  return { lv, gear: h.gear, perk: [0, 0, ...h.perks.slice(2), 0], pw: k * (1 + up(0) + h.perks[0] * 0.06), vit: k * (1 + up(1) + up(2) + h.perks[1] * 0.08), sp: 1 + up(3) };
}
