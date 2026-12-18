// Emberfall — battle & run engine. Pure logic, no DOM: every mutating call
// returns a list of fx events ({type, ...}) that the UI turns into animation
// and sound. This module is unit-tested headlessly under Node.

import { CARDS, DRAFT_POOL, ENEMIES, ELITES, BOSS, RELICS, POTIONS, EVENTS } from './data.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let uidSeq = 1;
export const mkCard = (id, plus = false) => ({ uid: uidSeq++, id, plus });
export const cardDef = (inst) => CARDS[inst.id];
export const cardName = (inst) => CARDS[inst.id].name + (inst.plus ? '+' : '');
export const cardText = (inst) => (inst.plus ? CARDS[inst.id].textPlus : CARDS[inst.id].text);
export const cardFx = (inst) => (inst.plus ? CARDS[inst.id].fxPlus : CARDS[inst.id].fx);
export const isPlayable = (inst) => CARDS[inst.id].cost !== null;

export function createRun(seed) {
  const rng = makeRng(seed);
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(mkCard('strike'));
  for (let i = 0; i < 4; i++) deck.push(mkCard('guard'));
  deck.push(mkCard('kindle'));
  return {
    seed, rng, floor: 1, hp: 72, maxHp: 72, gold: 40, score: 0,
    deck, relics: [], potions: ['draught'], phoenixUsed: false,
    kills: 0, cardsPlayed: 0, turnsTaken: 0,
  };
}

export const hasRelic = (run, id) => run.relics.includes(id);

// ---------- path choices ----------
export function genPaths(run) {
  const f = run.floor;
  if (f >= 9) return [{ kind: 'boss', label: 'The Pyre Lord', desc: 'The ninth floor. End the climb — or be ended.' }];
  const node = (kind) => ({
    battle: { kind, label: 'Battle', desc: 'Fight the tower\u2019s servants. Draft a card after.' },
    elite: { kind, label: 'Elite', desc: 'A stronger foe guarding a relic and a potion.' },
    campfire: { kind, label: 'Campfire', desc: 'Rest, train, or forge-upgrade a card.' },
    event: { kind, label: 'Strange Door', desc: 'Something waits behind it. Risk and reward.' },
  }[kind]);
  if (f === 1) return [node('battle'), node('battle')];
  if (f === 8) return [node('campfire'), node('elite'), node('battle')];
  const pool = ['battle', 'battle', 'battle', 'event'];
  if (f >= 3) pool.push('elite');
  if (f >= 4) pool.push('campfire');
  const kinds = [];
  while (kinds.length < 3) {
    const k = pick(run.rng, pool);
    if (k === 'campfire' && kinds.includes('campfire')) continue;
    if (k === 'elite' && kinds.includes('elite')) continue;
    kinds.push(k);
  }
  if (!kinds.includes('battle')) kinds[0] = 'battle';
  return kinds.map(node);
}

// ---------- battle setup ----------
function spawnEnemy(run, baseId, opts = {}) {
  const def = opts.boss ? BOSS : ENEMIES[baseId];
  const floorScale = 1 + Math.max(0, run.floor - 1) * 0.07;
  const hp = Math.round(def.hp * floorScale * (opts.hpMul || 1));
  const e = {
    id: baseId || 'boss', name: opts.name || def.name, art: def.art, hue: def.hue,
    hp, maxHp: hp, ward: 0, might: 0, scorched: 0, exposed: 0, feeble: 0,
    elite: !!opts.elite, boss: !!opts.boss,
    moves: def.moves, moveIdx: opts.boss ? 0 : ri(run.rng, 0, def.moves.length - 1),
    dmgBonus: (opts.dmgBonus || 0) + Math.floor(run.floor / 3),
    intent: null,
  };
  e.intent = e.moves[e.moveIdx % e.moves.length];
  return e;
}

export function startBattle(run, kind) {
  const rng = run.rng;
  let enemies;
  if (kind === 'boss') {
    enemies = [spawnEnemy(run, null, { boss: true })];
  } else if (kind === 'elite') {
    const el = pick(rng, ELITES);
    enemies = [spawnEnemy(run, el.base, { name: el.name, hpMul: el.hpMul, dmgBonus: el.dmgBonus, elite: true })];
  } else {
    const f = run.floor;
    const small = ['imp', 'hound', 'wraith'];
    const mid = ['cultist', 'golem', 'knight', 'hound', 'wraith'];
    if (f <= 1) enemies = [spawnEnemy(run, pick(rng, small))];
    else if (f <= 3) enemies = rng() < 0.5
      ? [spawnEnemy(run, pick(rng, small)), spawnEnemy(run, pick(rng, small))]
      : [spawnEnemy(run, pick(rng, mid))];
    else enemies = rng() < 0.6
      ? [spawnEnemy(run, pick(rng, mid)), spawnEnemy(run, pick(rng, small))]
      : [spawnEnemy(run, pick(rng, mid))];
  }
  const b = {
    kind, enemies, turn: 1, energy: 3, combo: 0, target: 0,
    hand: [], drawPile: shuffle(rng, [...run.deck]), discard: [], exhaustPile: [],
    ward: hasRelic(run, 'wardstone') ? 8 : 0,
    might: hasRelic(run, 'whetstone') ? 1 : 0,
    thorns: 0, scorched: 0, exposed: 0, feeble: 0,
    over: null, // 'won' | 'lost'
  };
  drawCards(run, b, 5 + (hasRelic(run, 'lens') ? 2 : 0), []);
  return b;
}

export function drawCards(run, b, n, events) {
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (b.drawPile.length === 0) {
      if (b.discard.length === 0) return;
      b.drawPile = shuffle(run.rng, b.discard);
      b.discard = [];
      events.push({ type: 'reshuffle' });
    }
    b.hand.push(b.drawPile.pop());
  }
}

// ---------- damage ----------
export function comboBonus(run, b) {
  return hasRelic(run, 'metronome') ? b.combo : Math.floor(b.combo / 2);
}

function dealToEnemy(run, b, idx, base, events, isAttack = true) {
  const e = b.enemies[idx];
  if (!e || e.hp <= 0) return 0;
  let dmg = base;
  if (isAttack) {
    dmg += b.might + comboBonus(run, b);
    if (b.feeble > 0) dmg = Math.floor(dmg * 0.75);
    if (e.exposed > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(e.ward, dmg);
  e.ward -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  run.score += dealt;
  events.push({ type: 'enemyHit', idx, amount: dealt, blocked, killed: e.hp <= 0 });
  if (e.hp <= 0) { run.kills++; run.score += 50; }
  return dealt;
}

function dealToPlayer(run, b, base, events, isAttack = true, attackerIdx = -1) {
  if (run.hp <= 0) return;
  let dmg = base;
  if (isAttack && b.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(b.ward, dmg);
  b.ward -= blocked;
  const dealt = Math.max(0, dmg - blocked);
  run.hp -= dealt;
  events.push({ type: 'playerHit', amount: dealt, blocked });
  if (isAttack && b.thorns > 0 && attackerIdx >= 0 && b.enemies[attackerIdx]?.hp > 0) {
    const e = b.enemies[attackerIdx];
    e.hp -= b.thorns;
    events.push({ type: 'enemyHit', idx: attackerIdx, amount: b.thorns, blocked: 0, thorns: true, killed: e.hp <= 0 });
    if (e.hp <= 0) { run.kills++; run.score += 50; }
  }
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      events.push({ type: 'revive', hp: run.hp });
    } else {
      run.hp = 0;
      b.over = 'lost';
      events.push({ type: 'playerDown' });
    }
  }
}

function checkWon(b, events) {
  if (!b.over && b.enemies.every((e) => e.hp <= 0)) {
    b.over = 'won';
    events.push({ type: 'battleWon' });
  }
}

// ---------- playing cards & potions ----------
export function playCard(run, b, handIdx) {
  const events = [];
  if (b.over) return { ok: false, reason: 'over', events };
  const inst = b.hand[handIdx];
  if (!inst) return { ok: false, reason: 'nocard', events };
  const def = cardDef(inst);
  if (def.cost === null) return { ok: false, reason: 'unplayable', events };
  if (def.cost > b.energy) return { ok: false, reason: 'energy', events };

  b.energy -= def.cost;
  b.hand.splice(handIdx, 1);
  run.cardsPlayed++;
  const target = b.enemies[b.target]?.hp > 0 ? b.target : b.enemies.findIndex((e) => e.hp > 0);
  let exhaustSelf = false;

  for (const [op, v, extra] of cardFx(inst)) {
    switch (op) {
      case 'dmg': for (let h = 0; h < (extra || 1); h++) dealToEnemy(run, b, target, v, events); break;
      case 'execute': {
        const doubled = b.enemies[target]?.exposed > 0;
        dealToEnemy(run, b, target, doubled ? v * 2 : v, events);
        break;
      }
      case 'dmgAll': b.enemies.forEach((e, i) => { if (e.hp > 0) dealToEnemy(run, b, i, v, events); }); break;
      case 'ward': b.ward += v; events.push({ type: 'ward', amount: v }); break;
      case 'draw': drawCards(run, b, v, events); events.push({ type: 'draw', amount: v }); break;
      case 'energy': b.energy += v; events.push({ type: 'energy', amount: v }); break;
      case 'heal': {
        const healed = Math.min(v, run.maxHp - run.hp);
        run.hp += healed; events.push({ type: 'heal', amount: healed });
        break;
      }
      case 'might': b.might += v; events.push({ type: 'might', amount: v }); break;
      case 'thorns': b.thorns += v; events.push({ type: 'thorns', amount: v }); break;
      case 'combo': b.combo += v; events.push({ type: 'combo', amount: v }); break;
      case 'scorch': if (b.enemies[target]) { b.enemies[target].scorched += v; events.push({ type: 'status', idx: target, status: 'scorched', amount: v }); } break;
      case 'scorchAll': b.enemies.forEach((e, i) => { if (e.hp > 0) { e.scorched += v; events.push({ type: 'status', idx: i, status: 'scorched', amount: v }); } }); break;
      case 'exposed': if (b.enemies[target]) { b.enemies[target].exposed += v; events.push({ type: 'status', idx: target, status: 'exposed', amount: v }); } break;
      case 'feeble': if (b.enemies[target]) { b.enemies[target].feeble += v; events.push({ type: 'status', idx: target, status: 'feeble', amount: v }); } break;
      case 'exhaust': exhaustSelf = true; break;
    }
    if (b.enemies.every((e) => e.hp <= 0)) break;
  }

  b.combo += 1; // every card played builds Momentum for the next one
  (exhaustSelf ? b.exhaustPile : b.discard).push(inst);
  if (b.enemies[b.target]?.hp <= 0) {
    const next = b.enemies.findIndex((e) => e.hp > 0);
    if (next >= 0) b.target = next;
  }
  events.unshift({ type: 'cardPlayed', name: cardName(inst), cardType: def.type });
  checkWon(b, events);
  return { ok: true, events };
}

export function usePotion(run, b, slot) {
  const events = [];
  const id = run.potions[slot];
  if (!id || b.over) return { ok: false, events };
  run.potions.splice(slot, 1);
  events.push({ type: 'potion', name: POTIONS[id].name });
  if (id === 'draught') b.enemies.forEach((e, i) => { if (e.hp > 0) dealToEnemy(run, b, i, 12, events, false); });
  else if (id === 'stoneskin') { b.ward += 14; events.push({ type: 'ward', amount: 14 }); }
  else if (id === 'tonic') { drawCards(run, b, 2, events); b.energy += 1; events.push({ type: 'draw', amount: 2 }, { type: 'energy', amount: 1 }); }
  else if (id === 'salve') {
    const healed = Math.min(14, run.maxHp - run.hp);
    run.hp += healed; events.push({ type: 'heal', amount: healed });
  }
  checkWon(b, events);
  return { ok: true, events };
}

// ---------- enemy phase / turn flow ----------
function applyThen(run, b, e, idx, then, events) {
  if (!then) return;
  if (then.might) { e.might += then.might; events.push({ type: 'enemyBuff', idx, status: 'might', amount: then.might }); }
  if (then.status) {
    b[then.status] += then.n;
    events.push({ type: 'playerStatus', status: then.status, amount: then.n });
  }
}

export function endTurn(run, b) {
  const events = [];
  if (b.over) return events;
  run.turnsTaken++;

  // curses bite, then the hand is discarded
  for (const inst of [...b.hand]) {
    if (cardDef(inst).type === 'curse') {
      b.hand.splice(b.hand.indexOf(inst), 1);
      b.exhaustPile.push(inst);
      events.push({ type: 'curseBite', name: cardName(inst) });
      dealToPlayer(run, b, 2, events, false);
      if (b.over) return events;
    }
  }
  b.discard.push(...b.hand);
  b.hand = [];

  // enemies act
  b.enemies.forEach((e, idx) => {
    if (b.over || e.hp <= 0) return;
    if (e.scorched > 0) {
      const burn = e.scorched;
      e.scorched -= 1;
      e.hp -= burn;
      run.score += burn;
      events.push({ type: 'enemyHit', idx, amount: burn, blocked: 0, burn: true, killed: e.hp <= 0 });
      if (e.hp <= 0) { run.kills++; run.score += 50; return; }
    }
    e.ward = 0; // enemy Ward expires as its turn begins
    const mv = e.intent;
    events.push({ type: 'enemyAct', idx, label: mv.label });
    if (mv.kind === 'attack') {
      let dmg = mv.dmg + e.dmgBonus + e.might;
      if (e.feeble > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (mv.hits || 1); h++) {
        dealToPlayer(run, b, dmg, events, true, idx);
        if (b.over || e.hp <= 0) break;
      }
      applyThen(run, b, e, idx, mv.then, events);
    } else if (mv.kind === 'ward') {
      e.ward += mv.n;
      events.push({ type: 'enemyWard', idx, amount: mv.n });
      applyThen(run, b, e, idx, mv.then, events);
    } else if (mv.kind === 'might') {
      e.might += mv.n;
      events.push({ type: 'enemyBuff', idx, status: 'might', amount: mv.n });
    } else if (mv.kind === 'debuff') {
      b[mv.status] += mv.n;
      events.push({ type: 'playerStatus', status: mv.status, amount: mv.n });
      applyThen(run, b, e, idx, mv.then, events);
    }
    if (e.exposed > 0) e.exposed -= 1;
    if (e.feeble > 0) e.feeble -= 1;
    e.moveIdx += 1;
    e.intent = e.moves[e.moveIdx % e.moves.length];
  });
  checkWon(b, events);
  if (b.over) return events;

  // new player turn
  if (b.exposed > 0) b.exposed -= 1;
  if (b.feeble > 0) b.feeble -= 1;
  b.ward = 0;
  b.energy = 3;
  b.combo = 0;
  b.turn += 1;
  if (b.scorched > 0) {
    const burn = b.scorched;
    b.scorched -= 1;
    events.push({ type: 'playerBurn', amount: burn });
    dealToPlayer(run, b, burn, events, false);
    if (b.over) return events;
  }
  drawCards(run, b, 5, events);
  events.push({ type: 'newTurn', turn: b.turn });
  return events;
}

// ---------- rewards / progression ----------
export function rollDraft(run) {
  const out = [];
  const used = new Set();
  while (out.length < 3) {
    const roll = run.rng();
    const rarity = roll < 0.55 ? 'common' : roll < 0.87 ? 'uncommon' : 'rare';
    const pool = DRAFT_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    if (!pool.length) continue;
    const id = pick(run.rng, pool);
    used.add(id);
    out.push(mkCard(id));
  }
  return out;
}

export function gainRelic(run, id) {
  run.relics.push(id);
  if (id === 'heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

export function rollRelic(run) {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(run, id));
  return pool.length ? pick(run.rng, pool) : null;
}

export function gainPotion(run) {
  if (run.potions.length >= 3) return null;
  const id = pick(run.rng, Object.keys(POTIONS));
  run.potions.push(id);
  return id;
}

export function battleRewards(run, b) {
  const elite = b.kind === 'elite';
  let gold = elite ? ri(run.rng, 40, 60) : ri(run.rng, 15, 30);
  if (hasRelic(run, 'purse')) gold = Math.round(gold * 1.5);
  run.gold += gold;
  run.score += 100 + gold;
  const reward = { gold, draft: rollDraft(run), relic: null, potion: null };
  if (elite) {
    reward.relic = rollRelic(run);
    if (reward.relic) gainRelic(run, reward.relic);
    reward.potion = gainPotion(run);
  } else if (run.rng() < 0.3) {
    reward.potion = gainPotion(run);
  }
  return reward;
}

export function campfire(run, choice, cardUid = null) {
  if (choice === 'rest') {
    const healed = Math.min(Math.round(run.maxHp * 0.3), run.maxHp - run.hp);
    run.hp += healed;
    return `You rest by the fire and recover ${healed} HP.`;
  }
  if (choice === 'train') {
    run.maxHp += 6;
    run.hp += 6;
    return 'You train with the tower\u2019s heat. +6 Max HP.';
  }
  if (choice === 'forge') {
    const inst = run.deck.find((c) => c.uid === cardUid && !c.plus && cardDef(c).type !== 'curse');
    if (!inst) return 'The forge sputters out. Nothing was upgraded.';
    inst.plus = true;
    return `${cardName(inst)} is reforged — stronger now.`;
  }
  return '';
}

export function rollEvent(run) {
  return pick(run.rng, EVENTS);
}

export function applyEventChoice(run, fx) {
  const rng = run.rng;
  switch (fx) {
    case 'relicCurse': {
      const relic = rollRelic(run);
      run.deck.push(mkCard('burden'));
      if (relic) { gainRelic(run, relic); return `You take the ${RELICS[relic].name}. The ash settles on your shoulders — an Ashen Burden joins your deck.`; }
      run.gold += 40;
      return 'No relic remains, only 40 gold — and an Ashen Burden joins your deck.';
    }
    case 'heal12': { const h = Math.min(12, run.maxHp - run.hp); run.hp += h; return `Warmth returns to your hands. +${h} HP.`; }
    case 'gamble': {
      if (run.gold < 20) return 'You cannot cover the wager. The gambler shrugs and vanishes.';
      run.gold -= 20;
      if (rng() < 0.5) { run.gold += 55; return 'The copper card flips: a phoenix. You win 55 gold!'; }
      return 'The copper card flips: a skull. Your 20 gold is gone.';
    }
    case 'potion': {
      const p = gainPotion(run);
      return p ? `The gambler presses a ${POTIONS[p].name} into your hand.` : 'Your potion belt is full. The gambler keeps the bottle.';
    }
    case 'upgradeRandom': {
      const pool = run.deck.filter((c) => !c.plus && cardDef(c).type !== 'curse');
      if (!pool.length) return 'Every card already gleams. The forge rests.';
      const inst = pick(rng, pool);
      inst.plus = true;
      return `Sparks fly: ${cardName(inst)} is reforged.`;
    }
    case 'forgeRest': {
      const h = Math.min(10, run.maxHp - run.hp);
      run.hp += h; run.gold += 15;
      return `You rest (+${h} HP) and pocket 15 gold of scrap.`;
    }
    case 'wellRare': {
      run.hp = Math.max(1, run.hp - 7);
      const rares = DRAFT_POOL.filter((id) => CARDS[id].rarity === 'rare');
      const inst = mkCard(pick(rng, rares));
      run.deck.push(inst);
      return `Scraped and singed (-7 HP), you haul up ${cardName(inst)}!`;
    }
    case 'gold30': run.gold += 30; return 'The bucket comes up heavy: 30 gold.';
    default: return 'You move on, unchanged.';
  }
}

export function intentInfo(e) {
  const mv = e.intent;
  if (!mv) return { icon: '?', text: '' };
  if (mv.kind === 'attack') {
    let dmg = mv.dmg + e.dmgBonus + e.might;
    if (e.feeble > 0) dmg = Math.floor(dmg * 0.75);
    return { icon: '⚔', text: mv.hits > 1 ? `${dmg}×${mv.hits}` : `${dmg}`, label: mv.label, danger: dmg * (mv.hits || 1) >= 14 };
  }
  if (mv.kind === 'ward') return { icon: '⬢', text: `${mv.n}`, label: mv.label };
  if (mv.kind === 'might') return { icon: '↑', text: `Might +${mv.n}`, label: mv.label };
  const names = { scorched: 'Scorched', exposed: 'Exposed', feeble: 'Feeble' };
  return { icon: '✦', text: `${names[mv.status]} ${mv.n}`, label: mv.label };
}
