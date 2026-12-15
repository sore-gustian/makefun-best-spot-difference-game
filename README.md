# Twin Postcards

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sore-gustian/makefun-best-spot-difference-game/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sore-gustian/makefun-best-spot-difference-game/reward.svg)

A spot-the-difference game built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Four pairs of twin postcards — Harbor Dawn, Village Lane, Forest Camp and
Night Market — each painted entirely in code on a canvas, then repainted
with a handful of quiet changes: a missing flag, a recoloured roof, an owl
that is not there, a lantern gone from the string. The hunt grows from 7
differences to 8, 9 and finally 10. Click a difference in either picture
and a gold ring marks it on both, with a burst of sparks and a chime that
climbs as your streak grows. Wrong clicks cost points and count as
mistakes; three hints per postcard pulse around something still hidden.
The HUD always shows how many you have found and how many are left, each
postcard earns up to three stars, and finishing all four gives a final
score, accuracy and grade.

Because every scene is one painter asked twice — once plain, once with
its list of changes switched on — the twins can never drift apart
anywhere the game did not intend. Animated water, chimney smoke, a
flickering campfire, fireflies and swaying laundry run identically in
both pictures. Synthesized WebAudio only: no images, no libraries, no
network requests.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
npx serve game
```

- **Click either picture** — ring a difference on both postcards
- **H** — hint (three per postcard)
- **Arrow keys / WASD + Enter** — move the ring cursor and mark
- **Tab** — switch the cursor to the other picture
- **R** — restart the postcard, **P** — pause, **M** — mute

## Layout

- `game/` — the playable static game (`index.html` + `src/`: `main.js`
  for state, HUD and input, `scenes.js` for the four postcards and their
  differences, `paint.js` for shared drawing primitives, `audio.js` for
  synthesized sound)
- `screenshots/` — real renders of the game, one per postcard, each
  mid-hunt with rings on found differences and several still hidden
- `main.ts` — entry program that hands the game and dossier to the grader
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

MIT licensed.
