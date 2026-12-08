# Decodify: Decode December Online Preliminary Starter

Decodify is a 2D Phaser 3 + TypeScript platformer starter kit for the **Decode December: Online Preliminary Hackathon** (5 hours, top 50 teams qualify for the Onsite Final).

Two levels, three lives, coins, stompable enemies, springs, moving platforms, NPCs with dialogue, a level validator, and a live physics tuning panel already work out of the box. Every feature is either JSON data or a small module you can extend.

## Submission summary: Frostbyte Peaks

A second world, **Frostbyte Peaks**, built on the starter. The theme is a frozen, scrambled world whose exit gates are _encrypted_: you have to find cipher shards to decode them (a nod to the game's name).

### Added levels (world 2, all reachable from Level Select, `U` unlocks them)

| Level | Name          | Theme    | Idea                                                                                                                |
| ----- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| 2-1   | Snowdrift Run | `frost`  | Teaches shards, the encrypted gate and thin ice. 3 shards.                                                          |
| 2-2   | Icicle Hollow | `frost`  | Icicle corridor, glitch bats, a moving platform across a wide gap. 3 shards.                                        |
| 2-3   | Aurora Summit | `aurora` | Rising crumble stairs, a vertical moving platform, a glitch gauntlet, an icicle roof over a crumble leap. 4 shards. |

### Custom mechanics and entities

- **Cipher shards + encrypted gate** (`shard`, `src/entities/CipherShard.ts`, `Goal.lock/unlock`): the exit stays dim and locked until every shard in the level is collected. HUD shows `◆ n/total`, toasts tell you how many are left, and the gate flashes when decoded. Logic lives in `GameState` (`setShardTotal`, `addShard`, `gateOpen`) and is unit tested.
- **Thin ice** (`platform.crumble`, `src/entities/CrumblePlatform.ts`): shakes when you land, shatters after a short hold, and re-forms later so a mistake never softlocks. Optional `holdMs` and `respawnMs` in level JSON.
- **Icicles** (`hazard.icicle`, `src/entities/Icicle.ts`): tremble when you walk underneath, then fall to where you _were_, shatter, and grow back. Rewards moving, punishes lingering.
- **Glitch bat** (`enemy.glitch`, `src/entities/enemies/Glitch.ts`): floating, gravity-free enemy on a sine path. Stompable, worth 250. Optional `range` (tiles) and `amp` (px).
- **Frost / aurora themes** with snow-capped and frozen tiles, plus camera-fixed snowfall on both.
- **Two NPCs** (`npc.tinker`, `npc.wren`) that teach each mechanic in their dialogue.

### Polish and feedback

- Synthesised sound effects (jump, coin, stomp, hurt, spring, shard, gate unlock, crumble, shatter, locked gate, win) generated with WebAudio in `src/core/sfx.ts`. No audio files, so nothing to license and the game still runs if audio is unavailable.
- Screen flash on decoding the gate, particle bursts for shards, ice and icicles, and a rebuilt Level Select layout that fits two worlds.

### New controls

| Action                                            | Key |
| ------------------------------------------------- | --- |
| Mute / unmute sound (remembered between sessions) | `M` |

### Asset credits

All art is generated at runtime with the canvas API (original, in `src/core/textures.ts`) and all sound is synthesised with WebAudio. No third-party assets, fonts or audio are used.

### Offline AI behaviour

No runtime AI feature is used, so the game has no network dependency. It boots and completes with no `.env.local` and no AI server.

## Prerequisites and quickstart

Install **Node 22.12+ LTS** before the hackathon starts (`node -v` to verify).

```bash
npm install
npm run dev
```

On Windows PowerShell, if `npm` fails with a script execution policy error, run `npm.cmd` (or use Command Prompt or Git Bash). Open the printed URL, press Enter twice, and play.

## Play offline

The production build includes an installable web app and caches the game files for offline play. Open the deployed game once while online and wait for it to finish loading; after that, revisit it or launch the installed app without an internet connection. The first visit still needs internet, and game progress is stored in that browser on that device.

## Keep the name

The game must remain named **Decodify** across the title screen, browser tab (`index.html`), this README heading, and `package.json`. Change the levels, hero, story, mechanics, art, and audio, but keep the name so judging compares every team against the same baseline.

## Controls

| Action                           | Keys                          |
| :------------------------------- | :---------------------------- |
| Move                             | `A` / `D` or Left / Right     |
| Jump                             | `Space`, `W`, `Z`, or Up      |
| Pause                            | `Esc` or `P`                  |
| Restart level                    | `R`                           |
| Unlock all levels (Level Select) | `U`                           |
| Tuning panel                     | `~` (backtick)                |
| Erase saved progress             | `R` twice on the title screen |

Touch devices get on-screen controls automatically. The base game ships silent on purpose; adding sound and music is [Challenge 11](docs/CHALLENGES.md#challenge-11--give-it-a-voice).

## Hackathon rules and judging

- **Time and cutoff:** 5 hours. The top 50 teams qualify for the Onsite Final.
- **AI coding assistants:** Cursor, Copilot, Claude, Codex, and similar tools are allowed. Test and understand every change you submit.
- **Originality rule:** Copying tutorial examples from [docs/CHALLENGES.md](docs/CHALLENGES.md) (`Bouncer`, `Gem`, `npc.keeper`) unchanged only meets the minimum `R3`/`R4` baseline. High Creativity scores require original mechanics, enemies, level design, or visual identity.
- **Deliverables:** Your GitHub repository (or project folder), a **2 to 5 minute demo or explanatory video** showing your changes and gameplay, and a short change summary in your README (plus offline AI proof if you implement the AI track; a live URL is optional).

### Scoring rubric (100% Base + Up to 15% Bonus)

| Criterion                       |   Weight   | What judges look for                                                       |
| :------------------------------ | :--------: | :------------------------------------------------------------------------- |
| Gameplay and Fun                |    30%     | Playable, readable, fair progression, enjoyable for a first-time player    |
| Technical Execution             |    25%     | Clean data-driven code, zero console errors, passes `npm run check`        |
| Creativity and Identity         |    25%     | Original mechanics, enemies, level ideas, art, or theme                    |
| Craft and Polish                |    20%     | Controls, visual readability, juice, feedback, audio                       |
| AI Integration (Optional Bonus) | Up to +15% | Runtime AI feature (dialogue, levels, cast) with graceful offline fallback |

A strong non-AI game competes at full 100% weight. If you add AI, the game must still boot and finish with the AI gateway switched off.

## What is in the box

- **1-1 "First Steps"** and **1-2 "The Toolkit"**, plus `_template.json` for new levels.
- **Procedural canvas art** in `src/core/textures.ts`, plus ready-to-load PNG examples in `public/assets/`.
- **Live tuning panel** (`~`) to adjust gravity, jump height, and acceleration during play.
- **Level validator** (`npm run validate`) checking ragged maps, unknown legend characters, spawns inside walls, and missing goals.
- **Unit and E2E tests** via Vitest and Playwright (`tests/`).
- **Optional AI seam** in `src/ai/client.ts` (`ask`, `askJson`, `askLines`, `25 s` timeout) wired through Vite's `/llm` dev proxy for FreeLLMAPI or any OpenAI-compatible `/v1` endpoint. Read [docs/AI.md](docs/AI.md) before using it.

## Project map

```text
src/
  main.ts                 Phaser config + scene list
  types.ts                shared, Phaser-free data types
  ai/client.ts            optional OpenAI-compatible client (unused by default)
  config/                 game size, depth, physics tuning, themes
  core/                   event bus, entity registry, procedural art, animations
  content/                hero spec + custom entity registrations
  data/legend.ts          map character -> tile kind rules
  entities/               Player, Enemy, Walker, Coin, Npc, Goal, MovingPlatform
  levels/                 worlds.ts + world1/*.json
  scenes/                 Boot, Title, LevelSelect, Game, HUD, Pause, Result
  systems/                input, save, run state, level builder
  ui/                     Button, TuningPanel, TouchControls
  utils/                  math, level validation
public/
  assets/                 custom character PNGs
  audio/                  optional sound files (Challenge 11)
scripts/
  validate-levels.ts      level JSON validator
  verify-submission.ts    one-command pre-submission check (npm run check)
docs/                     CHALLENGES.md, CHARACTERS.md, AI.md, EXTENDING.md, LEVEL_FORMAT.md, TUNING.md, ASSETS.md, Decodify_Problem_Statement.pdf
```

## Common tasks

| I want to...              | Do this                                                                                |
| :------------------------ | :------------------------------------------------------------------------------------- |
| Draw a character          | Put art in `public/assets/`, load in `PreloadScene`, point a texture key at it         |
| Change the hero's look    | Draw a 256x32 sheet and point `PLAYER_SPEC.texture` at it                              |
| Change how the hero moves | Subclass `Player` and return it from `createPlayer`                                    |
| Add an NPC                | Add `"type": "npc.keeper"` in level JSON, or register a type in `src/content/index.ts` |
| Add an enemy              | Copy `Walker`, change `tick()`, register in `src/content/index.ts`                     |
| Add a level               | Copy `_template.json`, import and add it in `src/levels/worlds.ts`                     |
| Change physics feel       | Press `~` and tune live, then copy values into `src/config/physics.ts`                 |
| Add sound                 | Follow [CHALLENGES.md](docs/CHALLENGES.md#challenge-11--give-it-a-voice)               |
| Add runtime AI (Bonus)    | Follow [docs/AI.md](docs/AI.md)                                                        |

## Scripts and submission check

Run `npm run check` before submitting. It verifies that the `Decodify` name is intact, checks `src/` for hardcoded API keys, and runs `validate`, `typecheck`, `test`, and `build`.

| Command             | What it does                                                                           |
| :------------------ | :------------------------------------------------------------------------------------- |
| `npm run dev`       | Start Vite dev server with hot reload                                                  |
| `npm run check`     | Run Decodify identity check, secret scan, `validate`, `typecheck`, `test`, and `build` |
| `npm run build`     | Type-check and build static files into `dist/`                                         |
| `npm run preview`   | Serve the production build locally                                                     |
| `npm run typecheck` | Run `tsc --noEmit`                                                                     |
| `npm test`          | Run Vitest unit tests                                                                  |
| `npm run test:e2e`  | Run Playwright smoke test (`npx playwright install chromium` once)                     |
| `npm run validate`  | Validate every level JSON                                                              |
| `npm run format`    | Run Prettier across the project                                                        |

## Deploying (optional)

`vite.config.ts` sets `base: './'`, so `dist/` works on Vercel, Netlify, or GitHub Pages. Never commit `.env.local` or put real provider keys in `VITE_` variables.

## Note for organizers and judges

Read [docs/Decodify_Problem_Statement.pdf](docs/Decodify_Problem_Statement.pdf) and [docs/CHALLENGES.md](docs/CHALLENGES.md) before kickoff. On Level Select, press **`U`** to unlock every level in a team's build immediately so you can reach custom levels in seconds.
