# Python Quest

**Part three of the Kralnu Games Python trilogy.** [Python Kitchen](https://kralnugames.com/kitchen-coder/) teaches you to write code. [Garage Code](https://kralnugames.com/garage-code/) teaches you to fix it. **Python Quest** teaches you to build something real with it.

A half-finished JRPG is stuck inside an old cartridge, full of holes and bugs. Bit, the cartridge fairy, needs a programmer. Every quest fixes or builds one piece of the game: the heroes, the battle system, the item bag, the save point, the dungeon and the final boss. Finish all 20, and the game you built becomes **Ember Crown**, a real mini JRPG you can play, running on your own code.

Part of **Kralnu Games** · [kralnugames.com](https://kralnugames.com)

## Play

Open the game at [kralnugames.com/python-quest](https://kralnugames.com/python-quest/), or turn on GitHub Pages for this repo (Settings → Pages → Deploy from branch → `main`, root folder).

It runs real Python 3 in your browser. The first visit downloads Python (about 10MB). After that it's saved on your device and works offline, and it's the same saved copy Python Kitchen and Garage Code use. No install, no account, and progress saves on your device.

## The quests

| Act | Quest | What it teaches |
|---|---|---|
| 1 · The party | 01 A hero is born | classes, `__init__`, `self` |
| | 02 Taking hits | methods that change an object and `return` a result |
| | 03 The health bar | `@property` and setters (and a `RecursionError`) |
| | 04 Job classes | inheritance and `super().__init__()` |
| | 05 Mage robes | overriding methods, `super().describe()` |
| 2 · The battle system | 06 Roll the dice | `random.Random(seed)` for repeatable rolls |
| | 07 Who goes first? | `sorted()` with tuple keys, filtering |
| | 08 Out of MP | custom exceptions, `raise`, `try` / `except` |
| | 09 The battle loop | nested loops, `continue` and `break` |
| | 10 A bug three levels deep | reading a traceback through several functions |
| 3 · Loot and saves | 11 The item bag | `dict.get()` |
| | 12 Treasure chests | `collections.Counter` |
| | 13 Use an item | guarding methods with `raise`, `del` |
| | 14 Save point | `json` and files |
| | 15 Continue? | loading and rebuilding objects |
| 4 · The dungeon | 16 The dungeon map | nested dictionaries and `.items()` |
| | 17 Explore every room | recursion and base cases |
| | 18 Bug-proof the battles | writing tests with `assert` |
| | 19 The loot table | `@dataclass` and sorting objects |
| | 20 The Glitch King (boss) | three bugs in one class |

## The bonus: Ember Crown

When all 20 quests are done, Ember Crown unlocks: a party of three, a seven-room dungeon, battles, items, a save shrine and the Glitch King himself. It's built from the code you wrote: your Character class, your damage formula, your turn order, your bag, your save system and your boss. The title screen shows which pieces are yours. If one of your pieces won't load, or breaks mid-game, that piece quietly switches to a working backup so the game always plays.

## How it works

- **`index.html`** is the quest screen, Bit, the console and the bonus game's screen.
- **`quests.js`** holds the 20 quests. Each has a starter program (broken or unfinished), the working solution, and test saves. The expected output is worked out by running the solution, so the answer key can never drift.
- **`kit.py`** is the reference version of every game piece. Quests build on the pieces before them.
- **`pq-worker.js`** loads Pyodide (real CPython in WebAssembly) in a background worker, so a runaway loop can be stopped without freezing the page.
- **`harness.py`** runs quest code in a fresh folder, records output, reports errors with the call chain, and builds the bonus game from the player's finished pieces.
- **`game.py`** runs Ember Crown's rules in Python, on that kit.
- **`tests/check.py`** proves every solution works, every starter is broken and the bonus kit builds from the solutions. **`tests/play.py`** plays Ember Crown start to finish ten times. Run them with `python3 tests/check.py` and `python3 tests/play.py`.

## Updates

The game checks for a newer version when it opens and when you come back to it. If there is one, players see a small "A new version is ready" notice with an **Update** button, and there's a **Get the latest version** button at any time.

When pushing an update: change the game's version number and put the same value in `version.json`. Bump `CACHE` in `sw.js` if the list of files changes.

## Credits

Made by Kralnu Games. Ideas, design and testing by Kris. Built with Claude, an AI by Anthropic.

© 2026 kralnu90. All rights reserved.
