# 심연의 동행자 — v30-dev.1
Base: v28.0 (4ba5e2ef). This is a development branch; not a release.

## Implemented foundation
- New runs start in a surface village reusing the existing safe-zone map and facility controls; tutorial, purpose and name; 250G round trip from a safe zone.
- Existing guild, ecology, dialogue, quests, equipment and spell systems remain in place rather than duplicated.
- Independent rival summaries with game-day progression and missing status, rank F–S.
- Spell research UI and actual research damage modifier; schools currently stored as selection only.
- Five chapter milestones and a final choice dialog with five endings. Narrative is preliminary.
- Separate permanent local world storage: deduplicated completed/failed expeditions; legend summaries from actual records; memorial selection/20-slot replacement; settlement max five houses with explicit replacement and preserved archive.
- Abstract adult relationship state, eligible companion selection, retirement candidate list; settlement registration after a married protagonist clears the game.
- Local world backup and recovery, 1×/1.5×/2× combat pacing, combat log and melee motion.

## Not yet complete
Full v29 dialogue expansion (1,000 target), original monochrome guide portrait, all weapon-specific projectiles/status effects/sound/idle motions, full tutorial progression, return combat, original interior art; full v30 ecosystem and independent parties, rescue quests, lore discoveries and deep chapter writing, research schools and inscriptions/decryption/unique abilities, housing residents as animated sprites, interactive graveyard tiles and library shelves, NPC relationship autonomy, wedding and home life, accessibility, boss training and challenges, audio and visual polish, synchronization of permanent records across devices.
The 20 memorial slot limit is an initial proposal, not a user-confirmed cap. Storage is local to the browser and browser quota still applies. No existing save key was changed.
 
## Verification
Node regression27, regression28, frontier, impact28 and world30 passed locally. UI test authored for 768×1024 but Chromium executable unavailable here; real browser/physical iPad and production deployment not verified. Keep main on v28 until integration completes and passes playtesting.
