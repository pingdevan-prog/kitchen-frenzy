# Kitchen Frenzy

An Overcooked-style cooking game that runs in the browser on phones and computers. Grab ingredients, chop and cook them, plate the dish and serve the order before its timer runs out.

## Modes

- **Solo**: one chef runs the kitchen.
- **Co-op (same phone)**: two players share one phone and one score.
- **Versus (same phone)**: two mirrored kitchens race to fill the same orders.
- **Online room**: one player taps **Create room** and shares the 5-character code or invite link. Up to 3 friends join from their own phones or computers. The host picks Co-op or Versus and the kitchen, then starts the round.

## Kitchens

Burger Diner, Sushi Bar, Taqueria, Pizzeria, Noodle House, Curry House, Paris Bistro, Seoul BBQ and Greek Taverna: 49 recipes cooked on grills, pans, pots, fryers, ovens and steamers.

## Controls

- **Phone**: play in landscape (if your phone is held upright, the game turns itself sideways). Drag on the left to move, and tap **Grab** to pick up, drop, chop and serve. In same-phone 2-player games, Blue uses the left half of the screen and Pink uses the right.
- **Keyboard**: Blue uses WASD to move, Space to grab, F to chop or throw, Q to dash. Pink uses the arrow keys, Enter, / and right Shift. P pauses.

## How online play works

The game is a static site, with no server of its own. Rooms use [PeerJS](https://peerjs.com/) (included in `lib/`) to connect players' browsers directly over WebRTC. The free PeerJS cloud server is used only to introduce players to each other. The host's browser runs the game and sends updates to everyone else, so:

- The host should keep the game open in the foreground. If the host leaves, the room closes.
- Some strict school or work networks block direct connections. If joining fails on one network, try mobile data.

## Hosting on GitHub Pages

1. Make the repository public: **Settings → General → Danger zone → Change visibility**.
2. Turn on Pages: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
3. After a minute the game is live at `https://<your-username>.github.io/kitchen-frenzy/`.

## Files

- `index.html`: screens and menus
- `style.css`: menu styling
- `game.js`: game logic, drawing, controls and online rooms
- `lib/peerjs.min.js`: PeerJS 1.5.4 (MIT license, see `lib/peerjs-LICENSE`)
- `lib/mqtt.min.js`: MQTT.js 5.10.4 (MIT license, see `lib/mqtt-LICENSE.md`)

## Kitchen rules

- **Grab** picks things up and puts them down: ingredients, plates, pots and pans, dirty plates and the fire extinguisher.
- **Chop**: tap it once per chop (6 chops per ingredient) or once per scrub at the sink. Holding food, it **throws** the food; a teammate with empty hands catches it, and pots, boards and counters it hits catch it too. Holding the extinguisher, it **sprays**.
- **Dash** gives a short burst of speed.
- Pots, pans and steamers can be carried off the stove to pour food onto a plate.
- Served plates come back dirty after a few seconds. Wash them at the sink to refill the plate rack.
- Food left on the heat burns, and burnt food left on the heat catches fire. Fire spreads to nearby counters until you put it out.
- Serving orders in the order they arrived builds a tip streak, up to x4.

## Online connection

Players connect directly when their networks allow it. If that fails within a few seconds (common on mobile data and school Wi-Fi), the game automatically falls back to a free public MQTT relay (EMQX, with HiveMQ as a backup) over secure websockets. Relay traffic is not private, so don't put anything personal in your chef name. Add `?relay=1` to the URL to force the relay for testing.
