# Saving Daemon

*The mission is an AI agent.*

A two-layer pixel-art puzzle adventure from Jolly Chubby Studio. Tensor Data Center has lost its external links. On the night shift, Josh gets a call to rescue someone named Damon. The voice that answers is coming from the network.

**English • 繁體中文**  |  One player  |  Six sectors  |  Keyboard, pointer and touch

## Play

Open `index.html` beside the source files in a modern browser. To make one portable file, run `node package.cjs` and open `Saving-Daemon.html`. Both editions run offline. No package install or account is required.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Walk | WASD or arrows | Pick a free floor tile |
| Operate a switch or UPS | E or Space from an adjacent tile | Pick the console to walk up and use it |
| Advance a call | Enter or Space | Next or tap the scene |
| Pause or resume | Esc or P | Pause button |
| See a route hint | H | Question mark |
| Change language | L | 繁中 or EN |
| Toggle audio | M | Speaker or pause menu |

Daemon moves by itself along bright cables. Switch a branch to send it through a wall to a door terminal. A dashed line is disconnected. A purple shield leads to a firewall. Once Daemon clears a junction, redirect the pursuing virus before it arrives. Later, an overloaded console forces Josh to run to a second relay. Lead both partners to the outlet.

在 Tensor 資料中心值夜班的喬許，接到一通要求他救出「戴蒙」的電話。沒想到，回答他的聲音竟來自網路。

點選控制台，喬許會走到旁邊操作。用鍵盤時，按方向鍵或 WASD 移動，按 E 或空白鍵切換線路。Daemon 會沿著發亮的線路前進，穿牆開門。趁病毒追上來之前，把它引向紫色盾牌。最後，帶喬許走到綠色出口。需要更多時間時，可在暫停選單中開啟輔助模式。

## The night shift

| Sector | New problem |
| --- | --- |
| 01 · Cold Start | Daemon can get through a locked room before Josh. |
| 02 · Dark Fiber | A failed UPS keeps the switches offline. |
| 03 · Hot Aisle | Fire closes a branch. A door terminal requires a round trip. |
| 04 · Hot Pursuit | A virus takes the rails behind Daemon. |
| 05 · Crosstalk | Two switches share a relay. The first one burns out. |
| 06 · Mainframe Core | Restore power, redirect two infections and bring the core back online. |

Collect the purple memory chip in each sector for an extra conversation. Revisit collected memories from Sector Select. Local storage keeps completed sectors, best times, memory chips and preferences when the browser permits it. Each retry resets the current sector. Assist doubles the time available for a shunt. The pause menu also offers reduced motion and independent music and effects switches.

## Implementation

Canvas 2D renders the room, signals, sprites and menus. The portrait layout transposes both coordinates and controls. The static environment is cached. Web Audio generates the score and effects locally. The title illustration and its creation notes are in [ART.md](ART.md).

- `sectors.js` defines the two connected maps for each room.
- `engine.js` handles navigation, circuit state, moving packets, collisions and sector results.
- `env.js`, `actors.js`, `portrait.js`, `draw.js`, `style.js` and `purge.js` draw the world and interface.
- `story.js` and `app.js` provide localized scenes, input, persistence and presentation.
- `sound.js` contains the original score and effects.

Run `node test.cjs` to check the simulation. See [QA.md](QA.md) for the review scope. This source checkpoint includes no deployment workflow.
