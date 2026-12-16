# Ten Minutes Later — The Impossible Dioramas

**24 dioramas · 288 impossible changes · 144 natural decoys · 12 taxonomy classes.** One change in three is innocent: marking it costs you.

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Cm11w/best-spot-the-difference-game-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Cm11w/best-spot-the-difference-game-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An original spot the difference game for the [Make the best spot the difference game bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

Every spot the difference game asks the same question: what changed? This one asks a harder one: **what changed that could not possibly have changed?** Each of **24 living dioramas** is shown twice, at its start minute and **ten minutes later**. Six changes per diorama are natural, because ten minutes really did pass: the sun or moon crosses the sky, shadows lengthen, the clock ticks, clouds and birds drift, water and weather shift, and window light warms. Those **144 natural changes are decoys**, and marking one costs points and earns an explanation of why it is innocent. Hidden among them are **12 impossible changes per diorama, 288 in all**, one from each of **12 taxonomy classes**: VANISHED, APPEARED, REPAINTED, MOVED, RESIZED, MIRRORED, RELABELLED, SWAPPED, PATTERNED, SHADOWED, LIT and ANIMATED. A lantern vanishes, a kite appears from nowhere, a door repaints itself, a sign is relabelled, a statue casts a shadow from no light at all, and the great wheel turns the wrong way round.

## The tools

- **Blink Comparator**: hold the button or the B key and the later panel flickers over the earlier one, astronomer style, so impossible changes leap out while natural ones merely drift. In Challenge mode its charge is limited, so when to spend it is a real decision.
- **Twin loupe**: the magnifier follows your mouse in both panels at once, at the same spot, so you compare like with like.
- **Hint beacon**: press H and one unfound impossibility pulses in both panels, for a small score cost.
- **Relaxed and Challenge modes**: no countdown, or four minutes with five seconds lost per mistake and limited Blink charge.
- Score, streaks, mistake penalties, a giant remaining counter, full keyboard play (arrows, Tab, Enter, H, hold B, M for mode), WebAudio chimes, campaign progress across all 24 dioramas with clickable scene chips, star-rated completion cards, and the Chrono Trophy for solving all 288.

## The 24 dioramas

Harbour at Dawn, Alpine Village, Desert Caravan, Jungle Temple, Neon Night Market, Arctic Station, Rice Terraces, Canal City, Lighthouse Storm, Sakura Garden, Crystal Mine, Circus at Dusk, Balloon Harbour, Fishing Village, Castle in the Fog, Oasis Palms, Steam Station, Sunflower Field, Glass Undersea City, Observatory Hill, Floating Market, Bamboo Panda Grove, Clocktower City and Kite Festival.

Each diorama is a fully illustrated, layered, animated scene painted on canvas, never a shelf of icons and never the same template recoloured: the framing flora rotates between round canopies, pines, palms and blossom clusters, the traveller is a different person with a different hat in every scene, the companion animal changes coat, and crates, sacks and barrels clutter a different spot on the ground line: gradient skies with sun, moon and stars, far silhouettes of mountains, skylines, dunes, forest, icebergs, terraces or coral, a middle ground of houses, temples, tents, towers, trains, boats, balloons or glass domes with lit windows and chimney smoke, textured ground or glittering water, a big foreground traveller with hat, coat, scarf and bag beside a companion animal, lantern strings, bunting, framing trees, and living weather: rain, snow, falling petals and leaves, fireflies, drifting birds and bobbing boats. The twelve impossible props are real objects of each scene, anchored with posts, strings, plinths and frames, spread across sky, backdrop, middle ground and foreground so the eye must travel the whole picture.

## Playing it

Open `game/index.html` in a desktop browser, or run `node serve.ts` and visit http://localhost:8080. Everything is static and offline: no network request, no library, no build step, system fonts only. Click a difference in either panel. Screenshot presets live at `?shot=1` to `?shot=4`.

## Layout

- `main.ts` hands the entry in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `game/src/scenes.js` is the data: 24 dioramas, 288 impossible differences, 144 natural decoys, 12 taxonomy classes, importable by Node for tests.
- `game/src/art.js` paints the layered dioramas and mutates exactly the props the data names.
- `game/src/main.js` is the game: modes, tools, scoring, keyboard, sound, campaign and trophy, plus a `window.__game` surface for automated play-testing.
- `vendor/makefun-game.ts` is the kit library, copied unchanged. MIT licensed; see `LICENSE`.
