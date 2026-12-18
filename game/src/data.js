// Emberfall — all game content definitions (original, generated in code).
// Card effects are data ops interpreted by engine.js:
//   ['dmg', amount, hits]  attack the chosen enemy
//   ['dmgAll', amount]     attack every enemy
//   ['execute', amount]    attack; double if the target is Exposed
//   ['ward', n] ['draw', n] ['energy', n] ['heal', n] ['might', n]
//   ['scorch', n] ['scorchAll', n] ['exposed', turns] ['feeble', turns]
//   ['thorns', n] ['combo', n] ['exhaust'] (exhaust this card after play)

export const CARDS = {
  // ---- starter ----
  strike: { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', art: 'blade',
    text: 'Deal 6 damage.', fx: [['dmg', 6, 1]],
    textPlus: 'Deal 9 damage.', fxPlus: [['dmg', 9, 1]] },
  guard: { name: 'Ash Guard', cost: 1, type: 'guard', rarity: 'starter', art: 'shield',
    text: 'Gain 8 Ward.', fx: [['ward', 8]],
    textPlus: 'Gain 11 Ward.', fxPlus: [['ward', 11]] },
  kindle: { name: 'Kindle', cost: 1, type: 'skill', rarity: 'starter', art: 'flame',
    text: 'Apply 4 Scorched.', fx: [['scorch', 4]],
    textPlus: 'Apply 6 Scorched.', fxPlus: [['scorch', 6]] },

  // ---- common ----
  heavy: { name: 'Cinder Maul', cost: 2, type: 'attack', rarity: 'common', art: 'maul',
    text: 'Deal 14 damage.', fx: [['dmg', 14, 1]],
    textPlus: 'Deal 19 damage.', fxPlus: [['dmg', 19, 1]] },
  twin: { name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', art: 'sparks',
    text: 'Deal 4 damage twice.', fx: [['dmg', 4, 2]],
    textPlus: 'Deal 6 damage twice.', fxPlus: [['dmg', 6, 2]] },
  sweep: { name: 'Ash Sweep', cost: 1, type: 'attack', rarity: 'common', art: 'wave',
    text: 'Deal 5 damage to ALL enemies.', fx: [['dmgAll', 5]],
    textPlus: 'Deal 8 damage to ALL enemies.', fxPlus: [['dmgAll', 8]] },
  dart: { name: 'Ember Dart', cost: 0, type: 'attack', rarity: 'common', art: 'dart',
    text: 'Deal 3 damage. Apply 2 Scorched.', fx: [['dmg', 3, 1], ['scorch', 2]],
    textPlus: 'Deal 5 damage. Apply 3 Scorched.', fxPlus: [['dmg', 5, 1], ['scorch', 3]] },
  brace: { name: 'Brace', cost: 1, type: 'guard', rarity: 'common', art: 'shield',
    text: 'Gain 5 Ward. Draw 1 card.', fx: [['ward', 5], ['draw', 1]],
    textPlus: 'Gain 8 Ward. Draw 1 card.', fxPlus: [['ward', 8], ['draw', 1]] },
  wall: { name: 'Obsidian Wall', cost: 2, type: 'guard', rarity: 'common', art: 'wall',
    text: 'Gain 16 Ward.', fx: [['ward', 16]],
    textPlus: 'Gain 23 Ward.', fxPlus: [['ward', 23]] },
  expose: { name: 'Spot Weakness', cost: 1, type: 'skill', rarity: 'common', art: 'eye',
    text: 'Apply 2 Exposed.', fx: [['exposed', 2]],
    textPlus: 'Apply 3 Exposed.', fxPlus: [['exposed', 3]] },
  sap: { name: 'Dousing Mist', cost: 1, type: 'skill', rarity: 'common', art: 'mist',
    text: 'Apply 2 Feeble. Gain 4 Ward.', fx: [['feeble', 2], ['ward', 4]],
    textPlus: 'Apply 3 Feeble. Gain 6 Ward.', fxPlus: [['feeble', 3], ['ward', 6]] },
  jab: { name: 'Quick Jab', cost: 0, type: 'attack', rarity: 'common', art: 'fist',
    text: 'Deal 4 damage. Gain 1 Combo.', fx: [['dmg', 4, 1], ['combo', 1]],
    textPlus: 'Deal 6 damage. Gain 1 Combo.', fxPlus: [['dmg', 6, 1], ['combo', 1]] },

  // ---- uncommon ----
  flurry: { name: 'Spark Flurry', cost: 1, type: 'attack', rarity: 'uncommon', art: 'sparks',
    text: 'Deal 3 damage 3 times.', fx: [['dmg', 3, 3]],
    textPlus: 'Deal 4 damage 3 times.', fxPlus: [['dmg', 4, 3]] },
  pierce: { name: 'Glass Spear', cost: 2, type: 'attack', rarity: 'uncommon', art: 'spear',
    text: 'Deal 10 damage. Apply 1 Exposed.', fx: [['dmg', 10, 1], ['exposed', 1]],
    textPlus: 'Deal 14 damage. Apply 2 Exposed.', fxPlus: [['dmg', 14, 1], ['exposed', 2]] },
  siphon: { name: 'Siphon Flame', cost: 1, type: 'attack', rarity: 'uncommon', art: 'flame',
    text: 'Deal 7 damage. Heal 3 HP.', fx: [['dmg', 7, 1], ['heal', 3]],
    textPlus: 'Deal 10 damage. Heal 4 HP.', fxPlus: [['dmg', 10, 1], ['heal', 4]] },
  rally: { name: 'Second Wind', cost: 0, type: 'skill', rarity: 'uncommon', art: 'wind',
    text: 'Gain 1 Energy. Draw 1 card. Exhaust.', fx: [['energy', 1], ['draw', 1], ['exhaust']],
    textPlus: 'Gain 1 Energy. Draw 2 cards. Exhaust.', fxPlus: [['energy', 1], ['draw', 2], ['exhaust']] },
  inferno: { name: 'Inferno Wave', cost: 2, type: 'attack', rarity: 'uncommon', art: 'wave',
    text: 'Deal 8 to ALL. 3 Scorched to ALL.', fx: [['dmgAll', 8], ['scorchAll', 3]],
    textPlus: 'Deal 11 to ALL. 4 Scorched to ALL.', fxPlus: [['dmgAll', 11], ['scorchAll', 4]] },
  focus: { name: 'Stoke the Fire', cost: 1, type: 'power', rarity: 'uncommon', art: 'flame',
    text: 'Gain 2 Might.', fx: [['might', 2]],
    textPlus: 'Gain 3 Might.', fxPlus: [['might', 3]] },
  thornmail: { name: 'Cinder Thorns', cost: 1, type: 'power', rarity: 'uncommon', art: 'thorns',
    text: 'Gain 4 Thorns. Gain 6 Ward.', fx: [['thorns', 4], ['ward', 6]],
    textPlus: 'Gain 6 Thorns. Gain 8 Ward.', fxPlus: [['thorns', 6], ['ward', 8]] },
  rhythm: { name: 'War Rhythm', cost: 1, type: 'skill', rarity: 'uncommon', art: 'drum',
    text: 'Gain 2 Combo. Draw 2 cards.', fx: [['combo', 2], ['draw', 2]],
    textPlus: 'Gain 3 Combo. Draw 2 cards.', fxPlus: [['combo', 3], ['draw', 2]] },
  aegis: { name: 'Aegis of Ash', cost: 2, type: 'guard', rarity: 'uncommon', art: 'shield',
    text: 'Gain 11 Ward. Gain 1 Might.', fx: [['ward', 11], ['might', 1]],
    textPlus: 'Gain 15 Ward. Gain 1 Might.', fxPlus: [['ward', 15], ['might', 1]] },

  // ---- rare ----
  nova: { name: 'Supernova', cost: 3, type: 'attack', rarity: 'rare', art: 'nova',
    text: 'Deal 18 to ALL. 4 Scorched to ALL.', fx: [['dmgAll', 18], ['scorchAll', 4]],
    textPlus: 'Deal 24 to ALL. 5 Scorched to ALL.', fxPlus: [['dmgAll', 24], ['scorchAll', 5]] },
  execution: { name: 'Pyre Execution', cost: 2, type: 'attack', rarity: 'rare', art: 'axe',
    text: 'Deal 13 damage. Double vs Exposed.', fx: [['execute', 13]],
    textPlus: 'Deal 17 damage. Double vs Exposed.', fxPlus: [['execute', 17]] },
  phoenixform: { name: 'Phoenix Form', cost: 2, type: 'power', rarity: 'rare', art: 'phoenix',
    text: '+3 Might, +10 Ward, heal 5 HP.', fx: [['might', 3], ['ward', 10], ['heal', 5]],
    textPlus: '+4 Might, +14 Ward, heal 7 HP.', fxPlus: [['might', 4], ['ward', 14], ['heal', 7]] },
  timewarp: { name: 'Stolen Moment', cost: 1, type: 'skill', rarity: 'rare', art: 'hourglass',
    text: 'Draw 3 cards. +1 Energy. Exhaust.', fx: [['draw', 3], ['energy', 1], ['exhaust']],
    textPlus: 'Draw 3 cards. +2 Energy. Exhaust.', fxPlus: [['draw', 3], ['energy', 2], ['exhaust']] },
  laststand: { name: 'Last Stand', cost: 2, type: 'guard', rarity: 'rare', art: 'wall',
    text: 'Gain 20 Ward. Heal 6 HP.', fx: [['ward', 20], ['heal', 6]],
    textPlus: 'Gain 27 Ward. Heal 9 HP.', fxPlus: [['ward', 27], ['heal', 9]] },
  barrage: { name: 'Meteor Barrage', cost: 2, type: 'attack', rarity: 'rare', art: 'nova',
    text: 'Deal 5 damage 4 times.', fx: [['dmg', 5, 4]],
    textPlus: 'Deal 6 damage 4 times.', fxPlus: [['dmg', 6, 4]] },

  // ---- curse (gained from events; never drafted) ----
  burden: { name: 'Ashen Burden', cost: null, type: 'curse', rarity: 'curse', art: 'chain',
    text: 'Unplayable. In hand at end of turn: lose 2 HP, Exhaust.',
    fx: [], textPlus: '', fxPlus: [] },
};

export const DRAFT_POOL = Object.keys(CARDS).filter(
  (id) => !['starter', 'curse'].includes(CARDS[id].rarity));

// Enemy move kinds: attack {dmg,hits} / ward {n} / might {n} /
// debuff {status:'scorched'|'exposed'|'feeble', n} / combo moves via list.
export const ENEMIES = {
  imp: { name: 'Cinder Imp', hp: 28, art: 'imp', hue: 18, moves: [
    { kind: 'attack', dmg: 6, hits: 1, label: 'Scratch' },
    { kind: 'attack', dmg: 4, hits: 2, label: 'Double Scratch' },
    { kind: 'debuff', status: 'scorched', n: 2, label: 'Spit Embers' },
  ] },
  hound: { name: 'Ash Hound', hp: 36, art: 'hound', hue: 28, moves: [
    { kind: 'attack', dmg: 8, hits: 1, label: 'Bite' },
    { kind: 'attack', dmg: 5, hits: 1, then: { status: 'feeble', n: 1 }, label: 'Hamstring' },
    { kind: 'attack', dmg: 11, hits: 1, label: 'Lunge' },
  ] },
  wraith: { name: 'Smoke Wraith', hp: 32, art: 'wraith', hue: 265, moves: [
    { kind: 'debuff', status: 'exposed', n: 2, label: 'Unveil' },
    { kind: 'attack', dmg: 7, hits: 1, label: 'Cold Touch' },
    { kind: 'ward', n: 10, then: { might: 1 }, label: 'Gather Smoke' },
  ] },
  cultist: { name: 'Pyre Cultist', hp: 40, art: 'cultist', hue: 350, moves: [
    { kind: 'might', n: 2, label: 'Chant' },
    { kind: 'attack', dmg: 9, hits: 1, label: 'Flame Lash' },
    { kind: 'debuff', status: 'scorched', n: 3, label: 'Brand' },
  ] },
  golem: { name: 'Forge Golem', hp: 56, art: 'golem', hue: 32, moves: [
    { kind: 'attack', dmg: 12, hits: 1, label: 'Slam' },
    { kind: 'ward', n: 14, label: 'Harden' },
    { kind: 'attack', dmg: 7, hits: 2, label: 'Twin Fists' },
  ] },
  knight: { name: 'Obsidian Knight', hp: 62, art: 'knight', hue: 230, moves: [
    { kind: 'attack', dmg: 11, hits: 1, label: 'Cleave' },
    { kind: 'ward', n: 12, then: { might: 1 }, label: 'Raise Shield' },
    { kind: 'attack', dmg: 6, hits: 2, label: 'Flurry of Cuts' },
  ] },
};

export const ELITES = [
  { base: 'imp', name: 'Cinder Matriarch', hpMul: 2.6, dmgBonus: 3 },
  { base: 'knight', name: 'Obsidian Warden', hpMul: 1.9, dmgBonus: 3 },
  { base: 'golem', name: 'Forge Titan', hpMul: 2.1, dmgBonus: 3 },
  { base: 'cultist', name: 'High Pyre Priest', hpMul: 2.4, dmgBonus: 3 },
];

export const BOSS = { name: 'The Pyre Lord', hp: 132, art: 'boss', hue: 12, moves: [
  { kind: 'attack', dmg: 12, hits: 1, label: 'Crown of Flame' },
  { kind: 'debuff', status: 'scorched', n: 4, then: { status: 'exposed', n: 1 }, label: 'Mark for Burning' },
  { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Pyres' },
  { kind: 'ward', n: 16, then: { might: 2 }, label: 'Feed the Pyre' },
  { kind: 'attack', dmg: 18, hits: 1, label: 'Judgement' },
] };

export const RELICS = {
  phoenix: { name: 'Phoenix Feather', icon: '🪶', text: 'The first time you would die, revive at 30% HP.' },
  heart: { name: 'Ember Heart', icon: '❤', text: '+12 Max HP, and heal 12.' },
  lens: { name: 'Kindled Lens', icon: '◎', text: 'Draw 2 extra cards on the first turn of each battle.' },
  purse: { name: 'Gilded Purse', icon: '◉', text: 'Gain 50% more gold from battles.' },
  whetstone: { name: 'Whetstone', icon: '◆', text: 'Start each battle with 1 Might.' },
  wardstone: { name: 'Wardstone', icon: '⬢', text: 'Start each battle with 8 Ward.' },
  metronome: { name: 'War Metronome', icon: '♩', text: 'Combo bonus: +1 attack damage per Combo (instead of per 2).' },
};

export const POTIONS = {
  draught: { name: 'Ember Draught', icon: '⚗', color: '#ff7a3c', text: 'Deal 12 damage to ALL enemies.' },
  stoneskin: { name: 'Stone Skin', icon: '⚗', color: '#9db4c8', text: 'Gain 14 Ward.' },
  tonic: { name: 'Star Tonic', icon: '⚗', color: '#ffd75e', text: 'Draw 2 cards. Gain 1 Energy.' },
  salve: { name: 'Mending Salve', icon: '⚗', color: '#7fe0a8', text: 'Heal 14 HP.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'The Ash Shrine',
    body: 'A shrine of fused glass hums with old heat. Something glitters in the ash — and something heavy waits to be carried.',
    choices: [
      { label: 'Take the offering', detail: 'Gain a random relic. Add an Ashen Burden (curse) to your deck.', fx: 'relicCurse' },
      { label: 'Pray quietly', detail: 'Heal 12 HP.', fx: 'heal12' },
      { label: 'Walk away', detail: 'Nothing happens.', fx: 'nothing' },
    ] },
  { id: 'gambler', title: 'The Ember Gambler',
    body: 'A hooded figure shuffles cards of hammered copper. “One draw, Ashwalker. The tower loves a wager.”',
    choices: [
      { label: 'Wager 20 gold', detail: '50%: win 55 gold. Otherwise lose your stake.', fx: 'gamble' },
      { label: 'Trade stories', detail: 'Gain a random potion.', fx: 'potion' },
      { label: 'Decline', detail: 'Nothing happens.', fx: 'nothing' },
    ] },
  { id: 'forge', title: 'The Abandoned Forge',
    body: 'The bellows still breathe on their own. Your weapon-arm aches; the anvil is warm.',
    choices: [
      { label: 'Reforge a card', detail: 'Upgrade a random card in your deck.', fx: 'upgradeRandom' },
      { label: 'Rest by the coals', detail: 'Heal 10 HP and gain 15 gold from the scrap bin.', fx: 'forgeRest' },
      { label: 'Leave it be', detail: 'Nothing happens.', fx: 'nothing' },
    ] },
  { id: 'well', title: 'The Cinder Well',
    body: 'Far below, something bright swims in circles. The rope is old, but so are you, in spirit.',
    choices: [
      { label: 'Climb down', detail: 'Lose 7 HP. Gain a rare card.', fx: 'wellRare' },
      { label: 'Lower a bucket', detail: 'Gain 30 gold.', fx: 'gold30' },
      { label: 'Walk away', detail: 'Nothing happens.', fx: 'nothing' },
    ] },
];
