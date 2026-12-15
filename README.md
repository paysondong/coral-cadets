# CoralCadets

**A coral-themed match-3 game, started in seventh grade and still growing.**

<p align="center">
  <a href="https://paysondong.github.io/coral-cadets/"><img src="docs/play-now.svg" width="196" alt="Play Now"></a>
</p>

<p align="center">Play in your browser on a phone or computer. Your progress stays on this device.</p>

Match three pieces to grow your first seagrass. Over nine dives, turn this stretch of bare sand into a home for butterflyfish, a green turtle and a manta ray.

| At the start | After four dives | After nine dives |
| :---: | :---: | :---: |
| ![Sunlight over sand and bare rocks](docs/seabed.jpg) | ![Butterflyfish above new staghorn and table corals](docs/coral.jpg) | ![A green turtle and manta ray swimming over the restored reef](docs/lagoon.jpg) |

## It started with an actual coral

In seventh grade, I joined a coral adoption program while visiting the St. Regis in the Maldives. I got to place my adopted coral underwater myself. After the trip, the nonprofit involved in the program sent regular updates, so I could keep following what happened to it.

It is surprisingly easy to get attached to something that does not text you back.

That experience got me interested in coral reefs, and I made a very simple game that same year. As I learned more about ecology, I kept wanting to improve it. Eventually, that little game grew into this repository.

## Why a game?

I'm Payson, and I'm now in tenth grade. I've loved art and nature since I was little, and I love math too. Architecture has become another way for me to explore how those interests fit together: shapes, patterns, living things, and the spaces around them.

CoralCadets is one place where I can play with those connections. What if a chain reaction followed the numbers 3, 5, and 8? What if matching a pattern made the reef behind the board grow? I like seeing what happens when a slightly odd idea becomes something you can actually click.

I want the game to be fun first. The math shows up in patterns and visual effects, and the reef gives it a world to belong to. The coral growth on screen is imaginary; this is a game inspired by my interest in reefs, not a model of how real reefs recover.

## What's in the game?

[![Play CoralCadets. Level seven shows a starfish-shaped board and the growing reef.](docs/play.jpg)](https://paysondong.github.io/coral-cadets/)

**My reef** starts with bare sand and rock. Matches grow seagrass, staghorn coral and other habitats. Complete a level to welcome its permanent addition to the lagoon. In the final dives a green turtle finds the first meadow, and a manta ray crosses the channel.

Open **My reef** at any time to compare the original seabed with the current lagoon. Pick a species in the journal to revisit its arrival. The eye button hides the controls for an unobstructed view. These visits preserve the current board.

Matches and chains contribute energy even on retries. Your best collection count for the current stage also contributes to growth. Replaying earlier levels adds energy, while finishing the current level completes that stage. Both the board and the reef are saved on this device.

Living Reef keeps the original nine board shapes, sound effects, and match patterns. To open the classic game on a local build, visit `/?classic`.

- **Match 3:** make a regular match.
- **Match 4:** trigger `PULSE` to clear neighboring cells.
- **Match 5 or more:** trigger `φ BLOOM` for a larger local burst.
- **Make a cross or T:** trigger `SYMMETRY WAVE`.
- **Reach a chain depth of 3, 5, or 8:** activate `FIBONACCI FLOW`.
- **Fill the Bloom meter:** trigger `REEF BLOOM` for extra points and background coral growth.
- **Choose a reef skin:** change the visual theme.

Swipe or tap two neighbors. You can also focus a piece with the keyboard, navigate with the arrows, and press Shift plus an arrow to swap. Invalid swaps are free. If the board has no available moves, `CURRENT SHIFT` deals a fresh board.

Collect both targets to unlock the next reef. Save moves and complete the optional pattern challenge to earn extra stars. Choose **Reef map** to replay unlocked levels. Your current board, stars and skin are saved in the browser. Starting another level replaces the current board.

## A growing project

The original game began in seventh grade. This repository is where I'm continuing to develop it as my interests and understanding grow.

I use AI tools to help develop the project. The code includes AI-assisted work, so it should not be read as code I wrote entirely on my own. The coral adoption experience and the interests behind the project are mine. As I keep working on it, I want to get better at understanding the code, testing changes, and explaining why a design works—or why it doesn't.

My next questions are about the experience of playing: do the patterns make sense to someone seeing them for the first time? Do the effects help players follow a chain reaction? How can the reef feel more alive without making the board harder to read?

## Run locally

Recommended: Node.js 18 or newer.

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser. Desktop and mobile use the same responsive game entry point.

Run `npm run standalone` to package the game, including fonts, music and artwork, in `build/CoralCadets-Reef.html`. Open it directly in a browser to play offline. Local file saves and the web version use separate storage.

To create a production build:

```bash
npm run build
```

## Publishing the game

[Publish CoralCadets](https://github.com/paysondong/coral-cadets/actions/workflows/pages.yml) tests and builds game updates pushed to `main`, then publishes the build to GitHub Pages. Changes limited to documentation and screenshots skip deployment. You can also run the workflow manually from `main`.

## Find your way around the code

```text
src/game/
├── reef/                 # Responsive game, turn logic and shared board shapes
├── Game.tsx              # Classic game entry screen
├── SceneLevel.ts         # HUD, visual effects, win/loss screens, and Bloom
├── Level.ts              # Level structure, color combinations, and goals
├── LevelUtils.ts         # Tile swapping and falling logic
├── PatternEngine.ts      # Match patterns and available-move checks
├── Layout.ts             # Shared portrait layout for mobile and desktop
├── theme/                # Reef skins and locally saved theme preference
├── Level1.ts ... Level9.ts
└── menu/                 # Game menu
```

The original image and audio assets remain in `public/images` and `public/audio`. The [new artwork](docs/reef-art.md) and font licenses are in `public/reef`. See the [loading and test notes](docs/living-reef.md) for the browser build.

## Published version

**v0.2.0 — Reef Skins (Stage 1)** adds lightweight, player-selectable visual themes while preserving the existing gameplay and assets. See [release notes](RELEASE_NOTES_v0.2.0.md) and the [roadmap](STAGE_ROADMAP.md).
