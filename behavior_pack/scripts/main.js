import { world, system } from "@minecraft/server";

// =============================================================================
// JOB CONFIGURATION
// Add new jobs here. The key is the tag players must have, the value is the
// list of blocks they are allowed to mine.
// =============================================================================
const restrictedBlocks = {
    "job_logger": [
        "minecraft:log", "minecraft:log2",
        "minecraft:oak_log", "minecraft:spruce_log", "minecraft:birch_log",
        "minecraft:jungle_log", "minecraft:acacia_log", "minecraft:dark_oak_log",
        "minecraft:mangrove_log", "minecraft:cherry_log",
        "minecraft:wood", "minecraft:oak_wood", "minecraft:spruce_wood",
        "minecraft:birch_wood", "minecraft:jungle_wood", "minecraft:acacia_wood",
        "minecraft:dark_oak_wood", "minecraft:mangrove_wood", "minecraft:cherry_wood",
        "minecraft:stripped_oak_log", "minecraft:stripped_spruce_log",
        "minecraft:stripped_birch_log", "minecraft:stripped_jungle_log",
        "minecraft:stripped_acacia_log", "minecraft:stripped_dark_oak_log",
        "minecraft:stripped_mangrove_log", "minecraft:stripped_cherry_log",
        "minecraft:stripped_wood", "minecraft:stripped_oak_wood",
        "minecraft:stripped_spruce_wood", "minecraft:stripped_birch_wood",
        "minecraft:stripped_jungle_wood", "minecraft:stripped_acacia_wood",
        "minecraft:stripped_dark_oak_wood", "minecraft:stripped_mangrove_wood",
        "minecraft:stripped_cherry_wood",
        "minecraft:bamboo", "minecraft:bamboo_block", "minecraft:stripped_bamboo_block",
        "minecraft:sapling", "minecraft:oak_sapling", "minecraft:spruce_sapling",
        "minecraft:birch_sapling", "minecraft:jungle_sapling", "minecraft:acacia_sapling",
        "minecraft:dark_oak_sapling", "minecraft:mangrove_propagule", "minecraft:cherry_sapling",
        "minecraft:bamboo_sapling"
    ],
    "job_quarryman": [
        "minecraft:stone", "minecraft:sand", "minecraft:red_sand", "minecraft:gravel", "minecraft:clay"
    ],
    "job_prospector": [
        "minecraft:stone", "minecraft:coal_ore", "minecraft:iron_ore", "minecraft:copper_ore",
        "minecraft:deepslate_coal_ore", "minecraft:deepslate_iron_ore", "minecraft:deepslate_copper_ore"
    ],
    "job_deepminer": [
        "minecraft:deepslate", "minecraft:gold_ore", "minecraft:diamond_ore", "minecraft:redstone_ore",
        "minecraft:lit_redstone_ore", "minecraft:lapis_ore", "minecraft:obsidian",
        "minecraft:deepslate_gold_ore", "minecraft:deepslate_diamond_ore",
        "minecraft:deepslate_redstone_ore", "minecraft:deepslate_lapis_ore"
    ],
    "job_farmer": [
        "minecraft:wheat", "minecraft:potatoes", "minecraft:carrots", "minecraft:beetroots",
        "minecraft:pumpkin", "minecraft:reeds", "minecraft:sugar_cane", "minecraft:kelp", "minecraft:seagrass"
    ]
};

// Animals that only the Herder (job_herder tag) may interact with or kill.
const herderAnimals = [
    "minecraft:cow", "minecraft:chicken", "minecraft:pig",
    "minecraft:sheep", "minecraft:rabbit", "minecraft:cod",
    "minecraft:salmon", "minecraft:pufferfish", "minecraft:tropicalfish"
];

// Tags that bypass ALL job restrictions (for teachers / admins).
const bypassTags = ["admin", "op", "teacher"];

// =============================================================================
// DERIVED LOOKUPS  (built once at startup for performance)
// Using Set.has() is O(1) vs Array.includes() which is O(n).
// =============================================================================

// Set of every block restricted by any job.
const allRestrictedBlocksSet = new Set(Object.values(restrictedBlocks).flat());

// Set of all protected animals.
const herderAnimalsSet = new Set(herderAnimals);

// Pre-build per-job Sets so we don't rebuild them on every block-break event.
const restrictedBlockSets = Object.fromEntries(
    Object.entries(restrictedBlocks).map(([tag, blocks]) => [tag, new Set(blocks)])
);

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Returns true if the player has any bypass tag (admin / teacher / op).
 * @param {import("@minecraft/server").Player} player
 */
function hasBypass(player) {
    return bypassTags.some(tag => player.hasTag(tag));
}

/**
 * Returns true if the player's job tags allow them to mine the given block.
 * Loops over all jobs automatically — no manual if-chain needed.
 * @param {import("@minecraft/server").Player} player
 * @param {string} blockId
 */
function canMineBlock(player, blockId) {
    return Object.entries(restrictedBlockSets).some(
        ([jobTag, blockSet]) => player.hasTag(jobTag) && blockSet.has(blockId)
    );
}

// =============================================================================
// BLOCK BREAKING
// =============================================================================
world.beforeEvents.playerBreakBlock.subscribe((event) => {
    const player = event.player;
    const blockId = event.block.typeId;

    // If the block isn't restricted at all, allow it immediately.
    if (!allRestrictedBlocksSet.has(blockId)) return;

    // Admins / teachers bypass all restrictions.
    if (hasBypass(player)) return;

    // Check if any of the player's job tags cover this block.
    if (!canMineBlock(player, blockId)) {
        event.cancel = true;
        system.run(() => {
            player.sendMessage("§cYou cannot mine this! Check your assigned job role.");
        });
    }
});

// =============================================================================
// FIRE PREVENTION
//
// Blocks flint & steel (and fire charges — the other item that ignites
// blocks the same way) from starting fires. Players can still craft, hold,
// carry, and trade these items; they simply do nothing when used against a
// block. This is deliberately separate from the dofiretick/"fire spreads"
// gamerule, so fire that already exists still spreads/burns/extinguishes
// normally and undead mobs still burn in sunlight.
//
// Admins/teachers (bypassTags) are exempt, so staff can still light nether
// portals, TNT, or campfires.
//
// WHY TWO EVENT HOOKS: itemUseOn fires for these items, but cancelling it
// alone does NOT reliably stop the vanilla ignite behavior — flint & steel's
// fire-starting happens through the block-interaction path, not the
// item-use path. playerInteractWithBlock is the hook that actually gates
// that path, so it's the one doing the real work here. itemUseOn is kept as
// a backup in case any client/version routes the interaction differently.
//
// DEBUG_FIRE_PREVENTION: set to true to broadcast a chat message every time
// EITHER handler fires (even though only non-bypassed players get blocked).
// Use this once to confirm the handlers are actually triggering, then set
// it back to false.
//
// TRADE-OFF: cancelling these events for these items blocks ALL of their
// block-target uses for non-bypassed players — not just "starting a fire on
// grass/wood", but also lighting nether portals, lighting TNT, and lighting
// campfires. If you want students to keep any of those abilities, replace
// the unconditional cancel with a check against event.block.typeId (e.g.
// only cancel on flammable blocks like leaves/planks/logs/wool/hay/grass/
// netherrack, and let obsidian/TNT/campfire through).
//
// KNOWN GAP: a dispenser loaded with flint & steel or a fire charge and
// triggered by redstone is NOT a player interaction, so it does not fire
// either of these events and can still ignite blocks. If that's a realistic
// griefing vector in your world, restrict student access to
// redstone/dispensers separately (e.g. a build-permission plugin or region
// protection).
// =============================================================================
const fireStarterItems = new Set([
    "minecraft:flint_and_steel",
    "minecraft:fire_charge"
]);

const DEBUG_FIRE_PREVENTION = false;

function blockFireStart(itemId, player, block, hookName) {
    if (!itemId || !fireStarterItems.has(itemId)) return;

    if (DEBUG_FIRE_PREVENTION) {
        system.run(() => {
            world.sendMessage(`§b[DEBUG] ${hookName} fired for ${player.name} using ${itemId} on ${block?.typeId ?? "?"}`);
        });
    }

    if (hasBypass(player)) return;

    system.run(() => {
        player.sendMessage("§cFire starting is disabled on this world.");
    });
    return true; // signal: cancel the event
}

world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
    if (blockFireStart(event.itemStack?.typeId, event.player, event.block, "playerInteractWithBlock")) {
        event.cancel = true;
    }
});

world.beforeEvents.itemUseOn.subscribe((event) => {
    if (blockFireStart(event.itemStack?.typeId, event.source, event.block, "itemUseOn")) {
        event.cancel = true;
    }
});

// =============================================================================
// HERDER: PROTECT ANIMALS FROM BEING KILLED
//
// NOTE: world.beforeEvents.entityHurt is unreliable / unsupported in
// Minecraft Education Edition. We use the afterEvents.entityDie callback
// instead to detect and log unauthorized kills. True pre-emptive kill
// prevention in EE requires a weapon-gating strategy (only distribute
// weapons to job_herder players) since the before-hurt event isn't available.
// =============================================================================
world.afterEvents.entityDie.subscribe((event) => {
    try {
        const dead = event.deadEntity;

        // Only care about protected animals.
        if (!herderAnimalsSet.has(dead.typeId)) return;

        const src = event.damageSource;
        if (!src || !src.damagingEntity) return;
        if (src.damagingEntity.typeId !== "minecraft:player") return;

        const player = src.damagingEntity;

        // Bypass tags are exempt.
        if (hasBypass(player)) return;

        if (!player.hasTag("job_herder")) {
            // The kill already happened — notify and log it.
            // To truly prevent kills, restrict weapon access to job_herder only.
            player.sendMessage(`§cOnly the Herder can harvest animals! This incident has been logged.`);
            world.sendMessage(`§e[Economy] §c${player.name} illegally killed a ${dead.typeId.replace("minecraft:", "")}!`);
        }
    } catch (e) {
        // Swallow errors from unusual damage sources to avoid crashing the pack.
    }
});

// =============================================================================
// HERDER: PROTECT SHEARING, MILKING & OTHER INTERACTIONS
// =============================================================================
world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
    try {
        const player = event.player;
        const target = event.target;

        if (!herderAnimalsSet.has(target.typeId)) return;

        if (hasBypass(player)) return;

        if (!player.hasTag("job_herder")) {
            event.cancel = true;
            system.run(() => {
                player.sendMessage("§cOnly the Herder can interact with these animals!");
            });
        }
    } catch (e) {
        // Swallow errors from unusual interaction types.
    }
});