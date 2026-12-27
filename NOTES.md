# Python Quest: handover notes

## Player feedback fixes (27 Dec 2026, build 2026.12.27)

A player's feedback on Python Kitchen led to the same checks here. Every point was reproduced first, then fixed.

- **Resume:** the game reopens on the first quest that isn't done, not the one just finished.
- **Hints** (`renderHints()`): listed under the button, stay there, and stop charging once all of them are used.
- **Bit's verdict** (`tell()`): shown in the console as well as the speech bubble, which is off the top of the screen while you're coding.
- **Finishing a quest** scrolls up to the scene, with the "complete" panel and the Next button right under it. The quest rail now slides sideways only (`slideTo()`); `scrollIntoView` used to drag the page up and leave the Next button far below.
- **Reset code** can be undone (`state.kept`). Code is stored on every keystroke, so switching quests quickly doesn't lose the last few characters.
- **Long runs** (`runLive()`): live output, a timer and a Stop button after 0.4s. Output printed before a stop or time limit is kept. `printOut()` never spends more than about a second printing.
- **Python loads late or fails first time:** the target output fills in once the engine starts (`targetMissing`).
- Links to the other games are full addresses, so they work on itch.io.
- **Ember Crown:** Escape and the phone's Back button close it (`syncBack()`). Leaving keeps the game in progress, with Carry on on the title screen (`inPlay()`). It lives in the engine, so it ends if the engine restarts or the page closes; the Save Shrine save is still the lasting one.

itch.io copy: zip `index.html`, `quests.js`, `kit.py`, `game.py`, `pq-worker.js`, `harness.py`, `sw.js`, `version.json`, `manifest.webmanifest`, `LICENSE` and the `icons` folder, with `index.html` at the top level.

AIs that have worked on this project: Claude.

## Known gaps

- No main menu, Settings, Credits screen, What's New, Review button or Support button yet (Kralnu Standard).
- A player's own progress has no backup code, unlike Python Kitchen.
