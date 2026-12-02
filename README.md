# Galaxy Defender

Defend the sector in a desktop arcade shooter built with Phaser 3.90, JavaScript and Vite.

## Play locally

Install Node.js 22 or newer, then run `npm ci` and `npm run dev`. Open the URL Vite prints with the `/galaxy-defender/` path. Run `npm run build` for production and `npm run preview` to serve that build.

| Action | Controls |
| --- | --- |
| Move | WASD or arrow keys |
| Fire continuously | Hold Space or the left mouse button on the playfield |
| Pause or resume | Esc or the Pause button |
| Toggle sound | M or the sound button |

You start with three lives and a full hull. Move into power-ups to absorb a hit, repair hull damage, or gain a temporary spread shot. Destroying ships and asteroids earns points. Survive the first four waves, then destroy the Dreadnought to win.

## GitHub Pages

Publish this directory as the root of a public `galaxy-defender` repository. In its Pages settings, select GitHub Actions as the source. The included workflow builds and deploys on pushes to `main` or on manual dispatch.

See [asset credits](ASSET_CREDITS.md) and [presentation notes](PRESENTATION.md).
