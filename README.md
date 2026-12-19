# Kitchen Frenzy

An Overcooked-style cooking game that runs in the browser on phones and computers. Grab ingredients, chop and cook them, plate the dish and serve the order before its timer runs out.

## Modes

- **Solo**: one chef runs the kitchen.
- **Co-op (same phone)**: two players share one phone and one score.
- **Versus (same phone)**: two mirrored kitchens race to fill the same orders.
- **Online room**: one player taps **Create room** and shares the 5-character code or invite link. Up to 3 friends join from their own phones or computers. The host picks Co-op or Versus and the kitchen, then starts the round.

## Kitchens

Burger Diner, Sushi Bar, Taqueria, Pizzeria, Noodle House and Curry House: 33 recipes cooked on grills, pans, pots, fryers, pizza ovens and steamers.

## Controls

- **Phone**: play in landscape (if your phone is held upright, the game turns itself sideways). Drag on the left to move, and tap **Grab** to pick up, drop, chop and serve. In same-phone 2-player games, Blue uses the left half of the screen and Pink uses the right.
- **Keyboard**: WASD + Space for Blue, arrow keys + Enter for Pink. P pauses.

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
