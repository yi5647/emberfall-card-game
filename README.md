# Emberfall — a roguelike card climb

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/yi5647/emberfall-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/yi5647/emberfall-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original single-player deck-building card game that runs offline in a
desktop browser. You are **Wren the Ashwalker**, climbing a burning tower
of nine floors. Each floor offers a choice of paths — battles, an elite
guarding a relic, a campfire, a strange door — and the ninth floor holds
**The Pyre Lord**.

Every card, creature, name and sound is original and generated in code:
no image or audio assets, no libraries, no network requests. The whole
game is plain static files (HTML + ES modules) with a dependency-free
Node server for local play.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Requires Node.js 22.18+ only for the local server (`PORT` env var changes
the port); the game itself lives under `game/` and works from any static
HTTP server.

## How to play

- **Goal:** survive 9 floors and defeat the Pyre Lord. If your HP hits 0,
  the run ends (unless a Phoenix Feather saves you once).
- **Battles:** you have 3 Energy per turn and draw 5 cards. Click a card
  to play it; click an enemy to choose your target (Tab cycles targets).
  Enemy intent — what each foe will do next — is telegraphed above it,
  so plan your Ward and your kills around it.
- **Combo (Momentum):** every card you play this turn builds Combo, and
  your attacks deal +1 damage per 2 Combo. Cheap cards first, haymaker
  last. Combo resets when your turn ends.
- **Keywords:** *Ward* blocks damage for one turn. *Scorched* burns at
  the start of the victim's turn. *Exposed* takes +50% attack damage.
  *Feeble* deals 25% less damage. *Might* adds damage to every attack
  hit. *Thorns* hurts attackers back.
- **Potions:** carry up to 3. Click one in the top bar during battle to
  drink it — area damage, instant Ward, card draw, or healing. Elites
  always drop one; regular battles sometimes do.
- **Deck building:** after each victory, draft 1 of 3 cards (common /
  uncommon / rare) or skip. Elites drop relics with permanent effects.
- **Campfires:** rest (heal 30%), train (+6 Max HP), or **forge** —
  upgrade one card in your deck into its stronger `+` form.
- **Strange doors:** event rooms with risk/reward choices — a shrine
  that trades a relic for a curse card, an ember gambler, an abandoned
  forge, a cinder well. Curse cards (Ashen Burden) can't be played and
  bite you if they're still in hand at end of turn.
- **Keys:** 1–9 play cards, E ends the turn, Tab switches target,
  M mutes. Sound is synthesized with WebAudio; click once to enable it.
- Add `?seed=123` to the URL for a reproducible run.

## What's inside

- 28 distinct cards across attack / guard / skill / power / curse,
  three draft rarities, every card upgradeable at a campfire forge
- 6 enemy types with telegraphed intent decks, 4 elites, and a boss
  with a five-move cycle including a telegraphed Judgement
- 7 relics, 4 potions, 4 event rooms, gold, score, and full
  draw / discard / exhaust pile management
- Animated card fan with hover lift, floating damage numbers, particle
  bursts, screen shake, drifting embers, synthesized sound effects, and
  a complete title → map → battle → reward → victory/defeat loop

## Files

- `game/index.html` — page shell and all styling
- `game/src/main.js` — rendering, input, animation, screenshot states
- `game/src/engine.js` — pure game logic (run, battle, rewards, events);
  no DOM, unit-testable under Node
- `game/src/data.js` — card / enemy / relic / potion / event definitions
- `game/src/audio.js` — synthesized WebAudio sound engine
- `serve.ts` — tiny local static server for play-testing
- `screenshots/` — real renders of the game (battle, title, victory, defeat)

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rdrr5ejs&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
