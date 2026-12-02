# 3D Online Tag Game

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](package.json)

**A fast-paced multiplayer tag game in a 3D-styled browser world.**

[Play Live](https://rafaelcastrocouto.github.io/3D-Online-Tag-Game/) · [Report a Bug](https://github.com/rafaelcastrocouto/3D-Online-Tag-Game/issues)

</div>

---

## About

Run from the chaser and catch other players when it is your turn. The game combines a lightweight canvas-rendered client with real-time Socket.IO multiplayer updates, and includes an AI player that keeps the chase going when needed.

## Features

- Real-time multiplayer movement
- Rotatable 3D-styled camera
- Automatic tag switching on collision
- Built-in AI opponent
- Automatic tag assignment when no player is "it"
- Responsive keyboard and mouse controls

## Controls

| Action | Keys |
| --- | --- |
| Move up | `W` or `Arrow Up` |
| Move down | `S` or `Arrow Down` |
| Move left | `A` or `Arrow Left` |
| Move right | `D` or `Arrow Right` |
| Rotate camera | Hold left mouse button and drag |

## How to Play

1. Open the game in a browser.
2. Move around the arena using WASD or the arrow keys.
3. If you are tagged, another player becomes "it".
4. If you are "it", catch another player to pass the tag.

## Tech Stack

- **Server:** Node.js and Express
- **Real-time networking:** Socket.IO
- **Frontend:** HTML5 Canvas, CSS, and vanilla JavaScript

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/rafaelcastrocouto/3D-Online-Tag-Game.git
cd 3D-Online-Tag-Game
npm install
```

### Run locally

Set a port and start the server:

```bash
PORT=3000 node index.js
```

Then open `http://localhost:3000` in your browser.

### Run as a static P2P game

The browser can host the game simulation itself and connect players through the
4web PeerJS/Revolt signaling library. Publish the repository as a static site
and open `client/index.html`. Connected peers elect one browser to host the
simulation; that browser tab must remain open while others play. If the elected
host changes, the simulation starts again. Players need the same 4web bot token
and channel ID. The page asks for them once per browser session, or they can be
supplied by the hosting page as `window.NET4WEB_CONFIG = { token, channelId }`.
The 4web adapter is vendored at `client/4web.js` from
[P2P-Web-Game-Tutorial](https://github.com/rafaelcastrocouto/P2P-Web-Game-Tutorial/blob/gh-pages/lib/4web.js);
it loads its dependencies from their configured CDNs.

These credentials are used by browser code and are visible to players. Do not
use a bot token with permissions or access to anything sensitive. If using the
Socket.IO server on a non-local host instead, append `?transport=socketio` to the
page URL. Localhost uses Socket.IO by default.

## Project Structure

```text
.
├── client/
│   ├── camera.js
│   ├── client.js
│   ├── 4web.js
│   ├── index.css
│   ├── index.html
│   ├── keyboard.js
│   ├── mouse.js
│   └── utils.js
├── server/
│   ├── ai.js
│   ├── events.js
│   ├── map.js
│   └── player.js
├── index.js
└── package.json
```

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a pull request.

## License

This project is licensed under the **ISC License**.
