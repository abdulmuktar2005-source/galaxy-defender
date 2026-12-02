# Galaxy Defender presentation notes

I chose a 2D space shooter because the player can learn to move and fire in seconds. The format gave me room to increase difficulty through enemy formations, incoming shots, and asteroid placement.

I selected Kenney's Space Shooter Remastered for its consistent style and distinct ship, obstacle, and projectile silhouettes. The art fits fast arcade play. Kenney released it under Creative Commons CC0 1.0, which permits reuse and modification. The asset credits list the sound sources as well.

The Phaser core and Arcade Physics skills guided scene transitions, hitboxes, overlap callbacks, and projectile pooling. The input systems, game AI, game UI/UX, audio design, game feel, create game assets, and performance optimization skills guided the controls, enemy patterns, HUD, feedback, licensing records, and limits on transient objects.

Movement accelerates toward a target velocity. Diagonal input is normalized, so a ship moves at the same top speed in any direction. Space and the left mouse button share a firing cooldown. Enemy behavior depends on type. Scouts descend, fast ships weave, shooters aim at the player, and heavy ships trade speed for armor.

The first wave introduces scouts. The second adds fast ships and asteroids. The third introduces return fire. The fourth combines threats at a faster spawn rate. The Dreadnought in the fifth wave alternates between a broad fan and an aimed burst and fires more often below half health.

I kept collisions close to the visible sprites and gave the player recovery time after a hit so overlapping hazards could not take multiple lives at once. The final kill clears hostile fire so the destruction sequence can finish before the victory screen.

I built the project with Vite and tested it in headless Microsoft Edge. I used real keyboard and mouse events for movement, firing, pause, and mute. I used a local test harness to set up collisions, collect all three pickups, check life loss and restart, advance all five waves, observe both boss attacks, and land the final shot. The harness shortened wave clearing and set up the final hit, so this was a targeted functional check.
