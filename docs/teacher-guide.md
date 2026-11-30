# Teacher Guide

## Classroom rules

- Students may mine only the block types assigned to their job. If unsure, they should ask.
- Students may pick up items dropped by other players or mobs.
- Stock mined resources in the named chests; students may use materials from those chests.
- Students may craft and use tools from available materials and place blocks where they choose.
- Intentional griefing results in five minutes in jail. A second incident results in permanent jail and a grade of zero.
- Students must build the village described below by the end of day two.

## Village challenge

Build the village near **(500, 68, -100)**. Keep the structures reasonably close together.

| Points | Requirement |
| ---: | --- |
| 15 | An enclosed structure with enough beds for every player |
| 15 | An enclosed structure with a furnace, blast furnace, grindstone, anvil, and smithing table |
| 15 | An enclosed structure with an enchanting table and five bookshelves |
| 15 | A fenced area with at least two cows and two chickens |
| 10 | A wheat field at least 5 by 5 blocks |
| 20 | An explored map of the area displayed on a wall |
| 10 | An iron golem protecting the village |

Enclosed structures need a door, floor, and ceiling and cannot be made of dirt.

## Job roles

| Role | Tag | Share | Student permission |
| --- | --- | ---: | --- |
| Logger | `job_logger` | 25% | Mine wood, bamboo, and saplings |
| Quarryman | `job_quarryman` | 10% | Mine stone, sand, gravel, and clay |
| Prospector | `job_prospector` | 25% | Mine stone and coal, iron, and copper |
| Deep Miner | `job_deepminer` | 10% | Mine deepslate, gold, diamonds, redstone, lapis lazuli, and obsidian |
| Farmer | `job_farmer` | 15% | Harvest wheat, potatoes, beets, carrots, pumpkins, sugar cane, and sea plants |
| Herder | `job_herder` | 15% | Harvest animal products, including meat, fish, leather, wool, and eggs |

The behavior pack blocks unauthorized mining and animal interactions. It can only report animal kills after they happen, so distribute weapons carefully and supervise students.

## World setup

Use the provided world template or configure a world with these settings:

- Seed: `6223418552518514283`
- Default game mode: Adventure
- Difficulty: Easy
- Friendly fire: Off
- Show coordinates: On
- Fire spreads: Off
- TNT explodes: Off
- Players needed to skip the night: 25%
- Mob griefing: Off
- Allow commands: On

Stand at the intended spawn point and run:

```text
/setworldspawn
/gamemode c
/wb
```

Build the bank and place deny blocks beneath it. Place an NPC near spawn and configure the job buttons to remove a player's previous job tags, add the selected tag, switch the player to Survival, and explain the role. Give teachers the `teacher` tag with `/tag <teacher> add teacher`.

Give teachers the `teacher` tag and keep them in Creative or Spectator mode. The `teacher`, `admin`, and `op` tags bypass the behavior-pack restrictions.

## Jail and teacher actions

The original setup guide places the sky jail near **(436, 101, -20)**, on deny blocks so students can still observe the world. The current behavior pack does not teleport or jail players automatically. Teachers can manually send a player to jail with:

```text
/tp <player> 436 101 -20
```

Release a player at the village spawn with:

```text
/tp <player> 500 68 -100
```

The behavior pack logs unauthorized animal kills but does not enforce the classroom's jail or grading penalties.

## Helpful reminders

- At least 25% of players need to sleep to skip the night.
- A crafting table is needed for complex items.
- Bone meal speeds up crop growth. Crops need tilled soil and water.
- Cows follow wheat; chickens follow wheat seeds.
- Furnaces need fuel such as coal or wood.
- Smelting cobblestone produces stone; smelting stone produces smooth stone.
- Divide and conquer: students can help with construction and exploration regardless of job.
