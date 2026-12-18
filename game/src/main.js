// Emberfall — UI, rendering, input and animation. Game rules live in engine.js.
import {
  createRun, genPaths, startBattle, playCard, usePotion, endTurn, battleRewards,
  campfire, rollEvent, applyEventChoice, intentInfo, comboBonus, mkCard,
  cardDef, cardName, cardText, isPlayable,
} from './engine.js';
import { RELICS, POTIONS } from './data.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const $screen = document.getElementById('screen');
const $stage = document.getElementById('stage');
const $fx = document.getElementById('fx');
const params = new URLSearchParams(location.search);
const seedParam = parseInt(params.get('seed') || '', 10);
const shot = params.get('shot');

const G = {
  screen: 'title', run: null, battle: null, paths: [], reward: null,
  event: null, eventResult: null, campResult: null, forgePick: false,
  log: [], busy: false, showDeck: false,
  seed: Number.isFinite(seedParam) ? seedParam : (Date.now() % 100000000),
};

// ---------- stage scaling ----------
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / 960, innerHeight / 600);
  $stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fit);
fit();

// ---------- background ----------
(function buildBg() {
  const bg = document.getElementById('bg');
  let tower = '<svg class="tower" width="300" height="560" viewBox="0 0 300 560">';
  tower += '<path d="M118 560 L132 150 L150 60 L168 150 L182 560 Z" fill="#160a12"/>';
  tower += '<path d="M104 560 L116 300 L128 560 Z M172 560 L186 320 L198 560 Z" fill="#1d0d16"/>';
  for (let i = 0; i < 9; i++) {
    const y = 500 - i * 52;
    tower += `<rect x="${140 + (i % 2) * 12}" y="${y}" width="8" height="12" rx="4" fill="#ffb25e" opacity="${0.35 + (i % 3) * 0.2}"/>`;
  }
  tower += '</svg>';
  const ridge = '<svg class="ridge" height="150" viewBox="0 0 960 150" preserveAspectRatio="none">'
    + '<path d="M0 150 L0 96 L130 58 L260 92 L420 44 L580 88 L720 52 L850 90 L960 62 L960 150 Z" fill="#1a0b10"/>'
    + '<path d="M0 150 L0 122 L180 92 L360 118 L560 86 L760 116 L960 96 L960 150 Z" fill="#12060a"/></svg>';
  bg.innerHTML = `<div class="moon"></div>${tower}${ridge}`;
  for (let i = 0; i < 34; i++) {
    const e = document.createElement('div');
    e.className = 'ember';
    const s = 2 + Math.random() * 4;
    e.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s}px;`
      + `--drift:${(Math.random() * 90 - 45).toFixed(0)}px;`
      + `animation-duration:${(6 + Math.random() * 8).toFixed(1)}s;`
      + `animation-delay:${(-Math.random() * 12).toFixed(1)}s;`;
    bg.appendChild(e);
  }
})();

// ---------- SVG character art (all drawn in code) ----------
function artSVG(kind, hue = 24) {
  const c = (l, s = 72) => `hsl(${hue} ${s}% ${l}%)`;
  const eye = (x, y, r = 3.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a3"/><circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="#ffb25e" opacity=".35"/>`;
  const defs = `<defs><linearGradient id="g${kind}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${c(46)}"/><stop offset="1" stop-color="${c(16, 60)}"/></linearGradient></defs>`;
  const body = {
    player: `<path d="M80 18 C52 30 44 62 48 96 L40 162 L120 162 L112 96 C116 62 108 30 80 18Z" fill="url(#gplayer)"/>
      <path d="M80 18 C60 26 52 48 56 70 C64 58 96 58 104 70 C108 48 100 26 80 18Z" fill="${c(58)}"/>
      <ellipse cx="80" cy="56" rx="17" ry="19" fill="#f2d3ac"/><circle cx="73" cy="54" r="2.8" fill="#3a1c10"/><circle cx="87" cy="54" r="2.8" fill="#3a1c10"/><path d="M74 66 Q80 70 86 66" stroke="#a85a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M62 92 L98 92 L104 162 L56 162Z" fill="${c(24, 55)}"/>
      <rect x="72" y="104" width="16" height="7" rx="3" fill="#c98f3d"/>
      <path d="M104 96 L128 118" stroke="${c(40)}" stroke-width="11" stroke-linecap="round"/>
      <circle cx="134" cy="132" r="17" fill="#ffb25e" opacity=".28"/>
      <rect x="124" y="118" width="20" height="27" rx="5" fill="#3a2418" stroke="#c98f3d" stroke-width="2.5"/>
      <circle cx="134" cy="132" r="7" fill="#ffd98a"/>
      <path d="M56 96 L38 128" stroke="${c(40)}" stroke-width="11" stroke-linecap="round"/>`,
    imp: `<path d="M28 74 L4 44 L40 52Z M132 74 L156 44 L120 52Z" fill="${c(30)}"/>
      <ellipse cx="80" cy="108" rx="38" ry="46" fill="url(#gimp)"/>
      <circle cx="80" cy="56" r="30" fill="url(#gimp)"/>
      <path d="M56 38 L44 8 L70 28Z M104 38 L116 8 L90 28Z" fill="${c(62)}"/>
      ${eye(68, 54)}${eye(92, 54)}
      <path d="M64 74 Q80 86 96 74 L90 84 L80 76 L70 84Z" fill="#fff2d8"/>
      <path d="M46 104 L16 132 M114 104 L144 132" stroke="${c(38)}" stroke-width="12" stroke-linecap="round"/>
      <path d="M112 146 Q146 150 140 118" stroke="${c(45)}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    hound: `<ellipse cx="78" cy="104" rx="52" ry="30" fill="url(#ghound)"/>
      <path d="M116 84 L148 70 L156 92 L128 108Z" fill="url(#ghound)"/>
      <path d="M120 78 L112 48 L134 66Z" fill="${c(34)}"/>
      ${eye(140, 82, 3)}
      <path d="M146 92 L158 96 L146 102Z" fill="#fff2d8"/>
      <path d="M44 124 L38 162 M66 128 L64 162 M102 128 L106 162 M122 120 L130 162" stroke="${c(30)}" stroke-width="11" stroke-linecap="round"/>
      <path d="M28 92 Q2 76 10 48" stroke="${c(42)}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M52 82 Q66 62 84 80 Q98 60 112 82" stroke="#ff8a3c" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`,
    wraith: `<path d="M80 14 C48 14 36 48 40 88 L34 158 L54 138 L68 160 L82 140 L96 160 L108 138 L126 158 L120 88 C124 48 112 14 80 14Z" fill="url(#gwraith)" opacity=".94"/>
      <ellipse cx="80" cy="52" rx="24" ry="28" fill="${c(12, 40)}"/>
      ${eye(70, 50, 4)}${eye(90, 50, 4)}
      <ellipse cx="80" cy="70" rx="6" ry="9" fill="${c(8, 40)}"/>
      <path d="M42 96 L12 118 M118 96 L148 118" stroke="${c(38, 45)}" stroke-width="11" stroke-linecap="round"/>`,
    cultist: `<path d="M80 22 C54 34 46 66 50 100 L42 162 L118 162 L110 100 C114 66 106 34 80 22Z" fill="url(#gcultist)"/>
      <ellipse cx="80" cy="58" rx="18" ry="21" fill="${c(10, 45)}"/>${eye(73, 56, 2.8)}${eye(87, 56, 2.8)}
      <path d="M62 96 L98 96 L100 162 L60 162Z" fill="${c(20, 55)}"/>
      <path d="M80 108 C70 122 74 134 80 144 C86 134 90 122 80 108Z" fill="#ff8a3c"/>
      <path d="M110 84 L126 162" stroke="#6e4a2a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="108" cy="72" r="12" fill="#ffb25e" opacity=".3"/><circle cx="108" cy="72" r="6.5" fill="#ffd98a"/>`,
    golem: `<rect x="44" y="58" width="72" height="66" rx="12" fill="url(#ggolem)"/>
      <rect x="58" y="22" width="44" height="40" rx="9" fill="url(#ggolem)"/>
      ${eye(70, 42, 3.6)}${eye(90, 42, 3.6)}
      <rect x="68" y="54" width="24" height="5" rx="2" fill="${c(14, 40)}"/>
      <circle cx="80" cy="90" r="15" fill="#ffb25e" opacity=".35"/><circle cx="80" cy="90" r="8.5" fill="#ffd98a"/>
      <path d="M44 66 L14 118 M116 66 L146 118" stroke="${c(34)}" stroke-width="19" stroke-linecap="round"/>
      <circle cx="13" cy="126" r="14" fill="${c(40)}"/><circle cx="147" cy="126" r="14" fill="${c(40)}"/>
      <path d="M60 124 L56 162 M100 124 L104 162" stroke="${c(28)}" stroke-width="17" stroke-linecap="round"/>
      <path d="M48 66 L66 82 M112 66 L96 84" stroke="#ff8a3c" stroke-width="3.5" opacity=".8"/>`,
    knight: `<path d="M52 74 L108 74 L116 162 L44 162Z" fill="url(#gknight)"/>
      <path d="M58 70 L58 34 Q80 16 102 34 L102 70Z" fill="url(#gknight)"/>
      <path d="M80 16 Q104 2 118 22 Q98 24 88 34Z" fill="#e8543a"/>
      <rect x="64" y="46" width="32" height="6" rx="3" fill="#12080c"/>
      ${eye(72, 49, 2.2)}${eye(88, 49, 2.2)}
      <path d="M80 84 C71 97 75 108 80 117 C85 108 89 97 80 84Z" fill="#ff8a3c"/>
      <path d="M30 82 L58 74 L58 128 Q44 142 30 128Z" fill="${c(26, 45)}" stroke="#c98f3d" stroke-width="2.5"/>
      <path d="M112 88 L146 44" stroke="#d9e4ee" stroke-width="7" stroke-linecap="round"/>
      <path d="M104 96 L120 82" stroke="#c98f3d" stroke-width="6" stroke-linecap="round"/>`,
    boss: `<path d="M80 30 C40 48 30 96 38 162 L122 162 C130 96 120 48 80 30Z" fill="url(#gboss)"/>
      <path d="M48 40 L58 8 L72 34 L80 4 L88 34 L102 8 L112 40 Q80 26 48 40Z" fill="#e8a83c"/>
      <ellipse cx="80" cy="62" rx="24" ry="27" fill="${c(13, 55)}"/>
      ${eye(69, 60, 4)}${eye(91, 60, 4)}
      <path d="M64 82 Q80 92 96 82" stroke="#ff8a3c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="122" r="21" fill="#ffb25e" opacity=".3"/>
      <path d="M80 102 C66 120 70 136 80 150 C90 136 94 120 80 102Z" fill="#ff8a3c"/>
      <path d="M80 116 C73 127 76 136 80 143 C84 136 87 127 80 116Z" fill="#ffd98a"/>
      <path d="M40 92 L8 128 M120 92 L152 128" stroke="${c(34)}" stroke-width="14" stroke-linecap="round"/>`,
  };
  return `<svg width="168" height="170" viewBox="0 0 160 170">${defs}${body[kind] || body.imp}</svg>`;
}

const GLYPHS = { blade: '⚔', shield: '⬢', flame: '♨', maul: '⚒', sparks: '✦', wave: '≈',
  dart: '➤', wall: '▦', eye: '◎', mist: '☁', fist: '●', spear: '⚑', wind: '≋',
  thorns: '♣', drum: '◉', nova: '☀', axe: '⚔', phoenix: '☾', hourglass: '⌛', chain: '∞' };
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// ---------- shared fragments ----------
function topbar() {
  const r = G.run;
  if (!r) return '';
  const hpPct = Math.max(0, (r.hp / r.maxHp) * 100);
  const relics = r.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = r.potions[i];
    return id
      ? `<div class="potion" data-action="potion" data-i="${i}" style="color:${POTIONS[id].color}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)} (click to use)">${POTIONS[id].icon}</div>`
      : '<div class="potion empty">·</div>';
  }).join('');
  return `<div class="topbar">
    <div class="brand">EMBERFALL</div>
    <div class="hpbar"><div class="fill" style="width:${hpPct}%"></div><span>${r.hp} / ${r.maxHp} HP</span></div>
    <div class="stat">Floor <b>${Math.min(r.floor, 9)} / 9</b></div>
    <div class="stat">◉ <b>${r.gold}</b></div>
    <div class="stat">Score <b>${r.score}</b></div>
    <div class="spacer"></div>
    <div class="relicrow">${relics}</div>
    <div class="potionrow">${potions}</div>
    <button class="iconbtn" data-action="deck">Deck (${r.deck.length})</button>
    <button class="iconbtn" data-action="mute">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function deckOverlay() {
  if (!G.showDeck || !G.run) return '';
  const counts = {};
  for (const c of G.run.deck) counts[cardName(c)] = (counts[cardName(c)] || 0) + 1;
  const chips = Object.entries(counts).sort().map(([n, k]) =>
    `<span class="deckchip">${esc(n)}${k > 1 ? ` ×${k}` : ''}</span>`).join('');
  return `<div class="overlay" data-action="closedeck"><div class="panel">
    <h2>Your Deck (${G.run.deck.length})</h2><div class="decklist">${chips}</div>
    <p style="margin-top:16px;font-size:13.5px">Click anywhere to close.</p></div></div>`;
}

function cardHTML(inst, opts = {}) {
  const def = cardDef(inst);
  const classes = ['card', def.type === 'curse' ? 'curse' : '', opts.big ? 'big' : '',
    opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-i="${opts.i}"` : '';
  return `<div class="${classes}"${style}${action}>
    <div class="cost">${def.cost === null ? '✕' : def.cost}</div>
    ${opts.key ? `<div class="keyhint">${opts.key}</div>` : ''}
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="cart">${GLYPHS[def.art] || '✦'}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${esc(cardText(inst))}</div>
    <div class="rarity ${def.rarity}">◆ ${def.rarity.toUpperCase()} ◆</div>
  </div>`;
}

function statusChips(list) {
  return `<div class="statusrow">${list.filter(Boolean).map(([cls, txt]) =>
    `<span class="chip ${cls}">${txt}</span>`).join('')}</div>`;
}

// ---------- screens ----------
function renderTitle() {
  $screen.innerHTML = `<div class="titlebox">
    <div class="gametitle">EMBERFALL</div>
    <div class="subtitle">A ROGUELIKE CARD CLIMB · NINE FLOORS OF FIRE</div>
    <button class="btn" data-action="start" style="font-size:22px;padding:15px 46px">⚔ &nbsp;Begin the Climb</button>
    <div class="howto">
      You are <b>Wren the Ashwalker</b>. Climb 9 floors, choose your path — battle, elite,
      campfire, strange door — draft cards, gather relics and potions, and face <b>The Pyre Lord</b>.<br>
      <b>Click a card</b> to play it · <b>click an enemy</b> to target · enemy intent is shown above each foe.<br>
      <b>Combo:</b> every card played builds Momentum — attacks gain +1 damage per 2 Combo.
      Keys <b>1–9</b> play cards, <b>E</b> ends turn, <b>Tab</b> switches target, <b>M</b> mutes.
    </div>
  </div>`;
}

function renderMap() {
  const r = G.run;
  const prog = Array.from({ length: 9 }, (_, i) => {
    const f = i + 1;
    const cls = [f < r.floor ? 'done' : f === r.floor ? 'now' : '', f === 9 ? 'boss' : ''].join(' ');
    return `<i class="${cls}"></i>`;
  }).join('');
  const glyphs = { battle: '⚔', elite: '♛', campfire: '♨', event: '？', boss: '☀' };
  const choices = G.paths.map((p, i) => `<div class="choice" data-action="path" data-i="${i}">
      <div class="glyph">${glyphs[p.kind]}</div><h3>${p.label}</h3><p>${p.desc}</p></div>`).join('');
  $screen.innerHTML = `${topbar()}<div class="panel" style="top:70px">
    <h2>${r.floor >= 9 ? 'The Ninth Floor' : `Floor ${r.floor} of 9`}</h2>
    <div class="towerprog">${prog}</div>
    <p>${r.floor >= 9 ? 'Heat rolls down the final stair. There is only one way.' : 'The tower offers you a choice of paths.'}</p>
    <div class="choices">${choices}</div>
  </div>${deckOverlay()}`;
}

function renderBattle() {
  const r = G.run; const b = G.battle;
  const playerChips = statusChips([
    b.ward > 0 && ['ward', `⬢ Ward ${b.ward}`],
    b.might > 0 && ['might', `↑ Might ${b.might}`],
    b.thorns > 0 && ['thorns', `♣ Thorns ${b.thorns}`],
    b.scorched > 0 && ['scorched', `♨ Scorched ${b.scorched}`],
    b.exposed > 0 && ['exposed', `◎ Exposed ${b.exposed}`],
    b.feeble > 0 && ['feeble', `☁ Feeble ${b.feeble}`],
  ]);
  const player = `<div class="fighter" data-fighter="player" style="left:64px">
    <div style="height:38px"></div>
    <div class="art">${artSVG('player', 24)}</div><div class="shadow"></div>
    <div class="name">Wren the Ashwalker</div>
    <div class="ehp"><div class="fill" style="width:${Math.max(0, r.hp / r.maxHp * 100)}%"></div>
      <span>${r.hp} / ${r.maxHp}</span></div>${playerChips}</div>`;

  const slotX = b.enemies.length === 1 ? [618] : b.enemies.length === 2 ? [478, 688] : [408, 578, 748];
  const enemies = b.enemies.map((e, i) => {
    const intent = intentInfo(e);
    const chips = statusChips([
      e.ward > 0 && ['ward', `⬢ ${e.ward}`],
      e.might > 0 && ['might', `↑ Might ${e.might}`],
      e.scorched > 0 && ['scorched', `♨ ${e.scorched}`],
      e.exposed > 0 && ['exposed', `◎ Exposed ${e.exposed}`],
      e.feeble > 0 && ['feeble', `☁ Feeble ${e.feeble}`],
    ]);
    return `<div class="fighter enemy ${e.hp <= 0 ? 'dead' : ''} ${b.target === i && e.hp > 0 ? 'targeted' : ''}"
        data-fighter="${i}" data-action="target" data-i="${i}" style="left:${slotX[i]}px">
      <div style="height:38px"><span class="intent ${intent.danger ? 'danger' : ''}"
        title="Intent: ${esc(intent.label)}">${intent.icon} ${intent.text}<small>${esc(intent.label)}</small></span></div>
      <div class="artwrap"><div class="art">${artSVG(e.art, e.hue)}</div><div class="shadow"></div>
      <div class="targetring"></div></div>
      <div class="name">${e.elite ? '♛ ' : ''}${esc(e.name)}</div>
      <div class="ehp"><div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div>
        <span>${Math.max(0, e.hp)} / ${e.maxHp}</span></div>${chips}</div>`;
  }).join('');

  const n = b.hand.length;
  const hand = b.hand.map((inst, i) => {
    const def = cardDef(inst);
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = n > 1 ? Math.abs(i - (n - 1) / 2) * 5 : 0;
    const overlap = n <= 5 ? -8 : n <= 7 ? -17 : -27;
    return cardHTML(inst, {
      action: 'card', i, key: i + 1 <= 9 ? i + 1 : '',
      unaffordable: def.cost === null || def.cost > b.energy,
      style: `margin:0 ${overlap}px;transform:rotate(${rot.toFixed(1)}deg) translateY(${lift.toFixed(0)}px);z-index:${i + 1}`,
    });
  }).join('');

  const bonus = comboBonus(r, b);
  $screen.innerHTML = `${topbar()}
  <div class="arena"><div class="ground"></div>${player}${enemies}</div>
  <div class="handbar">
    <div class="combo">COMBO <b>${b.combo}</b><div class="pips">${'◆'.repeat(Math.min(b.combo, 8))}</div>
      <div style="font-size:11.5px">${bonus > 0 ? `attacks +${bonus} dmg` : 'play cards to build it'}</div></div>
    <div class="energyorb"><b>${b.energy}</b><small>ENERGY</small></div>
    <div class="piles">
      <div class="pile"><b>${b.drawPile.length}</b>Draw</div>
      <div class="pile"><b>${b.discard.length}</b>Discard</div>
      <div class="pile"><b>${b.exhaustPile.length}</b>Exhaust</div>
    </div>
    <div class="hand">${hand}</div>
    <button class="btn endturn" data-action="endturn" ${G.busy || b.over ? 'disabled' : ''}>End Turn ⏎</button>
    <div class="turnlabel">Turn ${b.turn} · Floor ${Math.min(r.floor, 9)}${b.kind === 'elite' ? ' · ELITE' : b.kind === 'boss' ? ' · BOSS' : ''}</div>
    <div class="log">${G.log.slice(-3).map(esc).join('<br>')}</div>
  </div>${deckOverlay()}`;
}

function renderReward() {
  const rw = G.reward;
  const notices = [
    `◉ +${rw.gold} gold`,
    rw.relic ? `${RELICS[rw.relic].icon} Relic: <b>${RELICS[rw.relic].name}</b> — ${RELICS[rw.relic].text}` : '',
    rw.potion ? `⚗ Potion: <b>${POTIONS[rw.potion].name}</b> — ${POTIONS[rw.potion].text}` : '',
  ].filter(Boolean).join('<br>');
  $screen.innerHTML = `${topbar()}<div class="panel" style="top:44px;width:780px">
    <h2>Victory!</h2><p class="notice">${notices}</p>
    <p style="margin-top:8px">Draft one card into your deck:</p>
    <div class="rewardrow">${rw.draft.map((inst, i) => cardHTML(inst, { big: true, action: 'draft', i })).join('')}</div>
    <button class="btn" data-action="skipdraft" style="margin-top:18px;padding:9px 26px;font-size:15px">Skip — take none</button>
  </div>${deckOverlay()}`;
}

function renderCampfire() {
  let inner;
  if (G.campResult) {
    inner = `<p style="font-size:18px;margin:14px 0 22px">${esc(G.campResult)}</p>
      <button class="btn" data-action="continue">Climb On ↑</button>`;
  } else if (G.forgePick) {
    const pool = G.run.deck.filter((c) => !c.plus && cardDef(c).type !== 'curse');
    inner = `<p>Choose a card to forge-upgrade:</p><div class="forgegrid">${
      pool.map((inst) => cardHTML(inst, { action: 'forge', i: inst.uid })).join('')}</div>`;
  } else {
    const heal = Math.round(G.run.maxHp * 0.3);
    inner = `<div class="choices">
      <div class="choice" data-action="camp" data-i="rest"><div class="glyph">♨</div>
        <h3>Rest</h3><p>Heal ${heal} HP (30% of Max).</p></div>
      <div class="choice" data-action="camp" data-i="train"><div class="glyph">↑</div>
        <h3>Train</h3><p>+6 Max HP, and heal 6.</p></div>
      <div class="choice" data-action="camp" data-i="forge"><div class="glyph">⚒</div>
        <h3>Forge</h3><p>Upgrade one card in your deck.</p></div></div>`;
  }
  $screen.innerHTML = `${topbar()}<div class="panel" style="top:${G.forgePick ? 56 : 96}px;width:800px">
    <h2>♨ Campfire</h2><p>A pocket of calm in the burning tower.</p>${inner}
  </div>${deckOverlay()}`;
}

function renderEvent() {
  const ev = G.event;
  const inner = G.eventResult
    ? `<p style="font-size:17.5px;margin:16px 0 22px;line-height:1.6">${esc(G.eventResult)}</p>
       <button class="btn" data-action="continue">Climb On ↑</button>`
    : `<div class="choices">${ev.choices.map((ch, i) => `<div class="choice" data-action="event" data-i="${i}">
        <div class="glyph">${['✦', '◉', '➤'][i] || '✦'}</div><h3>${esc(ch.label)}</h3><p>${esc(ch.detail)}</p></div>`).join('')}</div>`;
  $screen.innerHTML = `${topbar()}<div class="panel" style="top:92px">
    <h2>${esc(ev.title)}</h2><p>${esc(ev.body)}</p>${inner}
  </div>${deckOverlay()}`;
}

function renderEnd(won) {
  const r = G.run;
  $screen.innerHTML = `${topbar()}<div class="panel" style="top:104px">
    <h2 style="font-size:44px">${won ? '☀ THE PYRE FALLS' : '♨ ASHES TO ASHES'}</h2>
    <p>${won
      ? 'The Pyre Lord crumbles into embers. Dawn breaks over a tower that no longer burns — and Wren walks down into the light.'
      : `The tower keeps another climber. Wren fell on floor ${Math.min(r.floor, 9)} — but every ember remembers the way up.`}</p>
    <div class="statsgrid">
      <div><b>${r.score}</b><span>Score</span></div>
      <div><b>${Math.min(r.floor, 9)}/9</b><span>Floors</span></div>
      <div><b>${r.kills}</b><span>Kills</span></div>
      <div><b>${r.cardsPlayed}</b><span>Cards Played</span></div>
      <div><b>${r.deck.length}</b><span>Deck Size</span></div>
    </div>
    <button class="btn" data-action="restart">↻ &nbsp;Climb Again</button>
  </div>${deckOverlay()}`;
}

function render() {
  ({ title: renderTitle, map: renderMap, battle: renderBattle, reward: renderReward,
     campfire: renderCampfire, event: renderEvent,
     victory: () => renderEnd(true), defeat: () => renderEnd(false) })[G.screen]();
}

// ---------- fx ----------
function fighterCenter(key) {
  const el = $screen.querySelector(`[data-fighter="${key}"]`);
  if (!el) return { x: 480, y: 240 };
  const sr = $stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2 - sr.left) / scale, y: (r.top + r.height * 0.42 - sr.top) / scale };
}
function floater(x, y, text, cls = '') {
  const d = document.createElement('div');
  d.className = `floater ${cls}`;
  d.textContent = text;
  d.style.left = `${x + (Math.random() * 36 - 18)}px`;
  d.style.top = `${y}px`;
  $fx.appendChild(d);
  setTimeout(() => d.remove(), 1100);
}
function burst(x, y, count = 12) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const ang = Math.random() * Math.PI * 2;
    const dist = 34 + Math.random() * 62;
    p.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.cos(ang) * dist).toFixed(0)}px;--dy:${(Math.sin(ang) * dist - 22).toFixed(0)}px`;
    $fx.appendChild(p);
    setTimeout(() => p.remove(), 600);
  }
}
function logLine(s) { G.log.push(s); if (G.log.length > 8) G.log.shift(); }

function applyFx(ev) {
  switch (ev.type) {
    case 'cardPlayed': sfx.card(); logLine(`Played ${ev.name}.`); break;
    case 'enemyHit': {
      const { x, y } = fighterCenter(ev.idx);
      if (ev.amount > 0) floater(x, y, `-${ev.amount}`, ev.burn ? 'burn' : '');
      else if (ev.blocked > 0) floater(x, y, `⬢ blocked ${ev.blocked}`, 'ward small');
      burst(x, y, ev.killed ? 26 : 10);
      const el = $screen.querySelector(`[data-fighter="${ev.idx}"]`);
      if (el) { el.classList.remove('hitflash'); void el.offsetWidth; el.classList.add('hitflash'); }
      if (ev.burn) sfx.burn(); else if (ev.amount >= 14) sfx.bigHit(); else sfx.hit();
      if (ev.killed) logLine('Enemy destroyed!');
      break;
    }
    case 'playerHit': {
      const { x, y } = fighterCenter('player');
      if (ev.amount > 0) {
        floater(x, y, `-${ev.amount}`, 'hurt');
        $screen.classList.remove('shake'); void $screen.offsetWidth; $screen.classList.add('shake');
        sfx.hurt();
      } else if (ev.blocked > 0) { floater(x, y, `⬢ blocked ${ev.blocked}`, 'ward small'); sfx.ward(); }
      break;
    }
    case 'playerBurn': { const { x, y } = fighterCenter('player'); floater(x, y, `♨ -${ev.amount}`, 'burn'); sfx.burn(); break; }
    case 'curseBite': logLine(`${ev.name} bites for 2!`); sfx.debuff(); break;
    case 'ward': { const { x, y } = fighterCenter('player'); floater(x, y - 30, `⬢ +${ev.amount} Ward`, 'ward small'); sfx.ward(); break; }
    case 'heal': if (ev.amount > 0) { const { x, y } = fighterCenter('player'); floater(x, y - 30, `+${ev.amount} HP`, 'heal'); sfx.heal(); } break;
    case 'might': sfx.buff(); logLine(`+${ev.amount} Might.`); break;
    case 'thorns': sfx.buff(); logLine(`+${ev.amount} Thorns.`); break;
    case 'combo': logLine(`Combo +${ev.amount}.`); break;
    case 'draw': sfx.draw(); break;
    case 'energy': { const { x, y } = fighterCenter('player'); floater(x, y - 56, `+${ev.amount} Energy`, 'small'); sfx.buff(); break; }
    case 'status': { const { x, y } = fighterCenter(ev.idx); floater(x, y - 44, `${ev.status} +${ev.amount}`, 'small'); sfx.debuff(); break; }
    case 'playerStatus': { const { x, y } = fighterCenter('player'); floater(x, y - 44, `${ev.status} +${ev.amount}`, 'hurt small'); sfx.debuff(); logLine(`You gain ${ev.amount} ${ev.status}.`); break; }
    case 'enemyAct': logLine(`${G.battle.enemies[ev.idx]?.name}: ${ev.label}.`); break;
    case 'enemyWard': { const { x, y } = fighterCenter(ev.idx); floater(x, y - 30, `⬢ +${ev.amount}`, 'ward small'); sfx.ward(); break; }
    case 'enemyBuff': sfx.buff(); logLine(`Enemy gains ${ev.amount} Might.`); break;
    case 'potion': sfx.potion(); logLine(`Drank ${ev.name}.`); break;
    case 'revive': { const { x, y } = fighterCenter('player'); floater(x, y - 40, '🪶 REVIVED!', 'heal'); burst(x, y, 30); sfx.relic(); logLine('The Phoenix Feather burns — you rise again!'); break; }
    case 'reshuffle': logLine('Discard shuffled into draw pile.'); break;
    case 'newTurn': logLine(`— Turn ${ev.turn} —`); break;
    case 'battleWon': sfx.victory(); break;
    case 'playerDown': sfx.defeat(); break;
  }
}
function playFx(events) {
  events.forEach((ev, i) => setTimeout(() => applyFx(ev), i * 150));
  return events.length * 150 + 350;
}

// ---------- flow ----------
function startRun() {
  G.run = createRun(G.seed);
  G.battle = null; G.log = []; G.showDeck = false;
  G.paths = genPaths(G.run);
  G.screen = 'map';
  render();
}
function nextFloor() {
  G.run.floor += 1;
  G.campResult = null; G.eventResult = null; G.forgePick = false; G.reward = null;
  if (G.run.floor > 9) { G.screen = 'victory'; render(); return; }
  G.paths = genPaths(G.run);
  G.screen = 'map';
  render();
}
function afterBattle() {
  const b = G.battle;
  if (b.over === 'lost') { G.screen = 'defeat'; render(); return; }
  if (b.kind === 'boss') {
    G.run.score += 500;
    G.screen = 'victory'; sfx.victory(); render(); return;
  }
  G.reward = battleRewards(G.run, b);
  if (G.reward.relic) sfx.relic();
  G.screen = 'reward';
  render();
}
function settleBattle(events) {
  render();
  const wait = playFx(events);
  if (G.battle.over) {
    G.busy = true;
    setTimeout(() => { G.busy = false; afterBattle(); }, Math.max(wait, 950));
  }
}

function doPlayCard(i) {
  if (G.screen !== 'battle' || G.busy) return;
  const res = playCard(G.run, G.battle, i);
  if (!res.ok) {
    sfx.error();
    logLine(res.reason === 'energy' ? 'Not enough Energy!' : res.reason === 'unplayable' ? 'That card cannot be played.' : 'Cannot play that.');
    render();
    return;
  }
  settleBattle(res.events);
}
function doEndTurn() {
  if (G.screen !== 'battle' || G.busy || G.battle.over) return;
  G.busy = true;
  const events = endTurn(G.run, G.battle);
  render();
  const wait = playFx(events);
  setTimeout(() => {
    G.busy = false;
    if (G.battle.over) afterBattle(); else render();
  }, Math.max(wait, 500));
}

// ---------- input ----------
$screen.addEventListener('click', (ev) => {
  ensureAudio();
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const i = el.dataset.i;
  if (action === 'mute') { toggleMute(); render(); return; }
  if (action === 'deck') { G.showDeck = true; sfx.click(); render(); return; }
  if (action === 'closedeck') { G.showDeck = false; render(); return; }
  if (G.busy) return;
  switch (action) {
    case 'start': sfx.click(); startRun(); break;
    case 'restart': G.seed = (Date.now() % 100000000); sfx.click(); startRun(); break;
    case 'path': {
      sfx.click();
      const node = G.paths[Number(i)];
      if (node.kind === 'campfire') { G.campResult = null; G.forgePick = false; G.screen = 'campfire'; render(); }
      else if (node.kind === 'event') { G.event = rollEvent(G.run); G.eventResult = null; G.screen = 'event'; render(); }
      else {
        G.battle = startBattle(G.run, node.kind);
        G.log = [node.kind === 'boss' ? 'The Pyre Lord rises!' : node.kind === 'elite' ? 'An elite blocks the way!' : 'Battle joined!'];
        G.screen = 'battle'; render();
      }
      break;
    }
    case 'target': {
      if (G.screen !== 'battle') break;
      const idx = Number(i);
      if (G.battle.enemies[idx]?.hp > 0) { G.battle.target = idx; sfx.click(); render(); }
      break;
    }
    case 'card': doPlayCard(Number(i)); break;
    case 'endturn': doEndTurn(); break;
    case 'potion': {
      if (G.screen !== 'battle') { logLine('Potions are for battle.'); break; }
      const res = usePotion(G.run, G.battle, Number(i));
      if (res.ok) settleBattle(res.events);
      break;
    }
    case 'draft': {
      const inst = G.reward.draft[Number(i)];
      G.run.deck.push(inst);
      sfx.relic();
      nextFloor();
      break;
    }
    case 'skipdraft': sfx.click(); nextFloor(); break;
    case 'camp': {
      if (i === 'forge') { G.forgePick = true; sfx.click(); render(); }
      else { G.campResult = campfire(G.run, i); sfx.heal(); render(); }
      break;
    }
    case 'forge': G.campResult = campfire(G.run, 'forge', Number(i)); G.forgePick = false; sfx.buff(); render(); break;
    case 'event': G.eventResult = applyEventChoice(G.run, G.event.choices[Number(i)].fx); sfx.click(); render(); break;
    case 'continue': sfx.click(); nextFloor(); break;
  }
});

addEventListener('keydown', (ev) => {
  ensureAudio();
  const k = ev.key.toLowerCase();
  if (k === 'm') { toggleMute(); render(); return; }
  if (G.screen === 'title' && (k === 'enter' || k === ' ')) { startRun(); return; }
  if (G.screen !== 'battle' || G.busy) return;
  if (k >= '1' && k <= '9') doPlayCard(Number(k) - 1);
  else if (k === 'e') doEndTurn();
  else if (k === 'tab') {
    ev.preventDefault();
    const alive = G.battle.enemies.map((e, idx) => (e.hp > 0 ? idx : -1)).filter((x) => x >= 0);
    if (alive.length) {
      const pos = alive.indexOf(G.battle.target);
      G.battle.target = alive[(pos + 1) % alive.length];
      sfx.click(); render();
    }
  }
});
addEventListener('pointerdown', ensureAudio, { once: true });

// ---------- screenshot / demo states (?shot=battle|title|victory|defeat&seed=7) ----------
function setupShot(kind) {
  G.run = createRun(G.seed);
  const r = G.run;
  if (kind === 'battle') {
    r.floor = 4; r.hp = 57; r.maxHp = 72; r.gold = 87; r.score = 640;
    r.relics = ['metronome', 'lens'];
    r.potions = ['draught', 'tonic'];
    r.deck.push(mkCard('heavy'), mkCard('twin', true), mkCard('focus'), mkCard('inferno'));
    G.battle = startBattle(r, 'battle');
    const b = G.battle;
    // stage a readable mid-fight: golem + imp, statuses up, combo built
    b.enemies = b.enemies.slice(0, 2);
    while (b.enemies.length < 2) b.enemies.push({ ...b.enemies[0] });
    b.enemies[0] = { ...b.enemies[0], name: 'Forge Golem', art: 'golem', hue: 32, hp: 41, maxHp: 62,
      ward: 0, might: 1, scorched: 3, exposed: 2, feeble: 0, elite: false,
      intent: { kind: 'attack', dmg: 12, hits: 1, label: 'Slam' }, dmgBonus: 1 };
    b.enemies[1] = { ...b.enemies[1], name: 'Cinder Imp', art: 'imp', hue: 18, hp: 19, maxHp: 30,
      ward: 0, might: 0, scorched: 0, exposed: 0, feeble: 1, elite: false,
      intent: { kind: 'attack', dmg: 4, hits: 2, label: 'Double Scratch' }, dmgBonus: 1 };
    b.hand = [mkCard('execution'), mkCard('twin', true), mkCard('brace'), mkCard('dart'), mkCard('focus')];
    b.energy = 3; b.combo = 3; b.ward = 6; b.might = 1; b.turn = 3; b.target = 0;
    G.log = ['Played Ember Strike.', 'Forge Golem: Harden.', '— Turn 3 —'];
    G.screen = 'battle';
  } else if (kind === 'victory' || kind === 'defeat') {
    r.floor = kind === 'victory' ? 9 : 6;
    r.hp = kind === 'victory' ? 31 : 0;
    r.gold = 214; r.score = kind === 'victory' ? 2840 : 1175;
    r.kills = kind === 'victory' ? 17 : 9;
    r.cardsPlayed = kind === 'victory' ? 96 : 54;
    r.relics = ['phoenix', 'heart', 'metronome'];
    r.potions = ['salve'];
    for (let i = 0; i < 9; i++) r.deck.push(mkCard('strike'));
    G.screen = kind;
  } else {
    G.screen = 'title';
  }
  render();
}

if (shot) setupShot(shot);
else render();
