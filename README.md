# Minecraft Economy Rules

A Minecraft Bedrock/Education project for a classroom economy simulation. The behavior pack applies job-based mining rules, limits animal interactions to the Herder role, and blocks players from starting fires with flint and steel or fire charges.

## Repository contents

- `behavior_pack/` — editable behavior-pack source.
- `dist/economy.mcpack` — installable package built from that source.
- `worlds/finance-world-template.mcworld` — provided world template.
- `docs/teacher-guide.md` — classroom rules, setup, role permissions, and project scoring.

## Install

1. Import `dist/economy.mcpack` into Minecraft.
2. Open the target world settings and enable **Economy Rules Pack** under Behavior Packs.
3. Confirm scripting is enabled for the world and test the pack before students join.

The manifest targets Minecraft 1.21.0 or later and depends on `@minecraft/server` 1.11.0.

## Assign jobs

Assign one of these tags to each student. The pack checks tags when a player breaks a restricted block:

| Tag | Permission |
| --- | --- |
| `job_logger` | Logs, wood, bamboo, and saplings |
| `job_quarryman` | Stone, sand, gravel, and clay |
| `job_prospector` | Stone and coal, iron, and copper ores |
| `job_deepminer` | Deepslate, gold, diamond, redstone, lapis, and obsidian |
| `job_farmer` | Crops and listed plants |
| `job_herder` | Interact with protected animals |

Players with the `admin`, `op`, or `teacher` tag bypass pack restrictions. See the [teacher guide](docs/teacher-guide.md) for the full setup and role descriptions.

## Important behavior notes

- Unauthorized animal kills are detected **after** the animal dies and logged in chat; this pack does not prevent the kill. Minecraft Education does not provide a reliable pre-damage hook for this behavior.
- Fire-starter items are blocked when used on blocks by players without a bypass tag. This also prevents those players from using the items to light portals, TNT, or campfires.
- The pack does not automatically jail players. The teacher guide describes manual teacher actions.

## Rebuild the `.mcpack`

Create a ZIP archive whose root contains the contents of `behavior_pack/` (not the `behavior_pack` directory itself), then change the `.zip` extension to `.mcpack`. Keep the `manifest.json` and `scripts/` paths at the archive root.

## License

No license has been specified for this project.
