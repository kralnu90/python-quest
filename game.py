# Ember Crown: the bonus mini JRPG at the end of Python Quest.
# All the rules run here, in Python, on the KIT that harness.pq_build put
# together: the player's own finished quest code, with reference pieces only
# where theirs is missing. If one of their pieces misbehaves mid-game, that call
# quietly falls back to the reference version and the game carries on.
import json
import os
import random
import tempfile

GAME_DIR = tempfile.mkdtemp(prefix="ember_")

G = {}
FALLBACKS = set()

DUNGEON = {
    "Gate": {"exits": ["Mossy Hall"]},
    "Mossy Hall": {"exits": ["Gate", "Bat Cave", "Crypt"]},
    "Bat Cave": {"exits": ["Mossy Hall"]},
    "Crypt": {"exits": ["Mossy Hall", "Save Shrine"]},
    "Save Shrine": {"exits": ["Crypt", "Treasury", "Throne Room"]},
    "Treasury": {"exits": ["Save Shrine"]},
    "Throne Room": {"exits": ["Save Shrine"]},
}
ENCOUNTERS = {
    "Mossy Hall": [("Slime", 46, 11, 3, 5), ("Slime", 46, 11, 3, 5)],
    "Bat Cave": [("Bat", 30, 12, 2, 14), ("Bat", 30, 12, 2, 14), ("Bat", 30, 12, 2, 14)],
    "Crypt": [("Skeleton", 70, 14, 7, 6), ("Skeleton", 70, 14, 7, 6)],
    "Treasury": [("Mimic", 110, 16, 9, 4)],
    "Throne Room": "boss",
}
CHESTS = {
    "Bat Cave": {"Potion": 1},
    "Crypt": {"Potion": 1, "Ether": 1},
    "Treasury": {"Elixir": 1, "Potion": 2},
}
GEAR = {
    "Crypt": [("Bone Club", 4, 30)],
    "Treasury": [("Ember Blade", 9, 400), ("Mage Ring", 6, 250), ("Shadow Dagger", 6, 200)],
}
STEAL = {"Slime": "Potion", "Bat": "Potion", "Skeleton": "Ether", "Mimic": "Elixir", "Glitch King": "Elixir"}


def _kit(name):
    from harness import KIT
    return KIT.get(name)


def _ref(name):
    from harness import REF
    return REF.get(name)


def call(name, *args):
    """Call the player's version of a function, falling back to the reference."""
    fn = _kit(name)
    if fn is not None and name not in FALLBACKS:
        try:
            return fn(*args)
        except Exception:
            FALLBACKS.add(name)
    return _ref(name)(*args)


def method(obj, cls_name, meth, *args, passthrough=()):
    """Call a method on the player's object; if it breaks, use the reference method."""
    key = cls_name + "." + meth
    if key not in FALLBACKS:
        try:
            return getattr(obj, meth)(*args)
        except passthrough:
            raise
        except Exception:
            FALLBACKS.add(key)
    return getattr(_ref(cls_name), meth)(obj, *args)


def make(cls_name, *args):
    if cls_name not in FALLBACKS:
        try:
            return _kit(cls_name)(*args)
        except Exception:
            FALLBACKS.add(cls_name)
    return _ref(cls_name)(*args)


def log(msg):
    G["log"].append(msg)


def hp(c):
    try:
        return int(c.hp)
    except Exception:
        return int(getattr(c, "_hp", 0))


def alive(c):
    try:
        return bool(c.is_alive)
    except Exception:
        return hp(c) > 0


def fighter(c, side, i):
    return {"name": c.name, "job": type(c).__name__, "hp": hp(c), "max_hp": c.max_hp, "mp": getattr(c, "mp", 0),
            "max_mp": getattr(c, "max_mp", 0), "alive": alive(c), "side": side, "i": i,
            "phase": getattr(c, "phase", None)}


def state():
    b = G.get("battle")
    return json.dumps({
        "room": G["room"], "cleared": sorted(G["cleared"]), "looted": sorted(G["looted"]),
        "party": [fighter(c, "hero", i) for i, c in enumerate(G["party"])],
        "enemies": [fighter(c, "enemy", i) for i, c in enumerate(b["enemies"])] if b else [],
        "bag": [list(x) for x in method(G["bag"], "Bag", "contents")],
        "gear": [{"name": g.name, "power": g.power, "value": g.value} for g in call("best_gear", G["gear"])] if G["gear"] else [],
        "map": G["map"], "turn": b["turn"] if b else None, "mode": G["mode"],
        "log": G["log"][-8:], "logn": len(G["log"]), "fallbacks": sorted(FALLBACKS), "save": G.get("save_json"),
    })


def new_game(seed=1):
    G.clear()
    G.update(rng=random.Random(seed), room="Gate", cleared=set(), looted=set(), log=[], gear=[], mode="explore", battle=None)
    G["party"] = [make("Warrior", "Aria"), make("Mage", "Nyx"), make("Thief", "Rook")]
    G["bag"] = make("Bag")
    method(G["bag"], "Bag", "add", "Potion", 3)
    method(G["bag"], "Bag", "add", "Ether", 1)
    G["map"] = call("explore", "Gate", DUNGEON)
    log("The party stands before the dungeon gate.")
    return state()


def move(room):
    if G["mode"] != "explore" or room not in DUNGEON[G["room"]]["exits"]:
        return state()
    G["room"] = room
    log(f"The party enters the {room}.")
    if room == "Save Shrine":
        for c in G["party"]:
            method(c, "Character", "heal", c.max_hp)
            c.mp = c.max_mp
        log("A warm light restores everyone. Tap Save to keep your progress.")
    if room in ENCOUNTERS and room not in G["cleared"]:
        start_battle(room)
    elif room in CHESTS and room not in G["looted"]:
        open_chest(room)
    return state()


def start_battle(room):
    enc = ENCOUNTERS[room]
    if enc == "boss":
        enemies = [make("GlitchKing")]
        log("The Glitch King flickers into view!")
    else:
        enemies = []
        for k, (name, mhp, atk, dfn, spd) in enumerate(enc):
            label = name if len(enc) == 1 else f"{name} {'ABC'[k]}"
            enemies.append(make("Character", label, mhp, atk, dfn, spd))
        log(f"{len(enemies)} monster{'s' if len(enemies) > 1 else ''} attack!")
    G["mode"] = "battle"
    G["battle"] = {"enemies": enemies, "queue": [], "turn": None, "round": 0, "storm": 0}
    advance()


def everyone():
    b = G["battle"]
    return G["party"] + b["enemies"]


def advance():
    """Run monster turns until it's a hero's turn or the battle ends."""
    b = G["battle"]
    while True:
        if not any(alive(e) for e in b["enemies"]):
            return win()
        if not any(alive(h) for h in G["party"]):
            G["mode"] = "defeat"
            b["turn"] = None
            log("The party has fallen...")
            return
        if not b["queue"]:
            b["round"] += 1
            b["queue"] = list(call("turn_order", everyone()))
        f = b["queue"].pop(0)
        if not alive(f):
            continue
        if f in G["party"]:
            b["turn"] = G["party"].index(f)
            return
        monster_turn(f)


def monster_turn(m):
    b = G["battle"]
    rng = G["rng"]
    targets = [h for h in G["party"] if alive(h)]
    if getattr(m, "phase", None) is not None:
        b["storm"] += 1
        if b["storm"] % 3 == 0:
            log("The Glitch King casts Glitch Storm!")
            for h in targets:
                dealt = method(h, "Character", "take_damage", max(1, call("damage", m, h, rng) * 2 // 3))
                log(f"  {h.name} takes {dealt}.")
            return
    t = rng.choice(targets)
    dealt = method(t, "Character", "take_damage", call("damage", m, t, rng))
    log(f"{m.name} hits {t.name} for {dealt}.")
    if not alive(t):
        log(f"{t.name} is knocked out!")


def act(action, target=0, item=None):
    b = G.get("battle")
    if G["mode"] != "battle" or b["turn"] is None:
        return state()
    hero = G["party"][b["turn"]]
    rng = G["rng"]
    foes = b["enemies"]
    job = type(hero).__name__
    if action in ("attack", "skill") and not (0 <= target < len(foes) and alive(foes[target])):
        live = [i for i, e in enumerate(foes) if alive(e)]
        target = live[0]
    if action == "attack":
        t = foes[target]
        before_phase = getattr(t, "phase", None)
        dealt = method(t, type(t).__name__ if before_phase else "Character", "take_damage", call("damage", hero, t, rng))
        log(f"{hero.name} attacks {t.name} for {dealt}.")
        after(t, before_phase)
    elif action == "skill" and job == "Warrior":
        t = foes[target]
        before_phase = getattr(t, "phase", None)
        dealt = method(t, type(t).__name__ if before_phase else "Character", "take_damage", call("damage", hero, t, rng) * 3 // 2 + 2)
        log(f"{hero.name} uses Power Strike on {t.name} for {dealt}!")
        after(t, before_phase)
    elif action == "skill" and job == "Mage":
        t = foes[target]
        before_phase = getattr(t, "phase", None)
        err = _kit("NotEnoughMP") or _ref("NotEnoughMP")
        try:
            dealt = method(hero, "Mage", "cast", t, rng, passthrough=(err, _ref("NotEnoughMP")))
        except Exception as problem:
            log(f"Can't cast: {problem}")
            return state()  # still Nyx's turn
        log(f"{hero.name} casts Fire on {t.name} for {dealt}!")
        after(t, before_phase)
    elif action == "skill" and job == "Thief":
        t = foes[target]
        prize = STEAL.get(t.name.split(" ")[0] if t.name != "Glitch King" else t.name, "Potion")
        if rng.random() < 0.5:
            method(G["bag"], "Bag", "add", prize, 1)
            log(f"{hero.name} steals a {prize} from {t.name}!")
        else:
            log(f"{hero.name} tries to steal, but {t.name} is too quick.")
    elif action == "item":
        ally = G["party"][target] if 0 <= target < len(G["party"]) else hero
        err = _kit("ItemMissing") or _ref("ItemMissing")
        try:
            method(G["bag"], "Bag", "use", item, passthrough=(err, _ref("ItemMissing")))
        except Exception:
            log(f"No {item} left!")
            return state()
        if item == "Potion":
            log(f"{ally.name} recovers {method(ally, 'Character', 'heal', 50)} HP.")
        elif item == "Elixir":
            method(ally, "Character", "heal", ally.max_hp)
            ally.mp = ally.max_mp
            log(f"{ally.name} is fully restored!")
        elif item == "Ether":
            gained = min(ally.max_mp - ally.mp, 15)
            ally.mp = ally.mp + gained
            log(f"{ally.name} recovers {gained} MP.")
    else:
        return state()
    b["turn"] = None
    advance()
    return state()


def after(t, before_phase):
    if before_phase == 1 and getattr(t, "phase", None) == 2:
        log("The Glitch King roars and glitches harder! (phase 2)")
    if not alive(t):
        log(f"{t.name} is defeated!")


def open_chest(room):
    loot = call("combine_loot", [CHESTS[room]])
    for item, count in loot.items():
        method(G["bag"], "Bag", "add", item, count)
    G["looted"].add(room)
    found = ", ".join(f"{n} x{c}" for item_ in [loot] for n, c in item_.items())
    log(f"Found a chest: {found}.")
    for name, power, value in GEAR.get(room, []):
        G["gear"].append(make("Item", name, power, value))
        log(f"Found the {name}!")
    if GEAR.get(room) and G["gear"]:
        best = call("best_gear", G["gear"])[0]
        log(f"Best gear so far: {best.name} (power {best.power}).")


def win():
    b = G["battle"]
    room = G["room"]
    G["cleared"].add(room)
    G["battle"] = None
    if ENCOUNTERS.get(room) == "boss":
        G["mode"] = "won"
        log("The Glitch King breaks apart into harmless pixels. The Ember Crown is yours!")
        return
    G["mode"] = "explore"
    log("Victory!")
    for h in G["party"]:
        if not alive(h):
            h.hp = 1
    if room in CHESTS and room not in G["looted"]:
        open_chest(room)


def save():
    if G["room"] != "Save Shrine" or G["mode"] != "explore":
        log("You can only save at the Save Shrine.")
        return state()
    path = os.path.join(GAME_DIR, "ember_crown_save.json")
    call("save_game", G["party"], G["bag"], path)
    with open(path) as f:
        G["save_json"] = json.dumps({"kit": json.load(f), "room": G["room"], "cleared": sorted(G["cleared"]),
                                     "looted": sorted(G["looted"]),
                                     "gear": [[g.name, g.power, g.value] for g in G["gear"]]})
    log("Game saved.")
    return state()


def load(save_json):
    data = json.loads(save_json)
    new_game(2)
    path = os.path.join(GAME_DIR, "ember_crown_save.json")
    with open(path, "w") as f:
        json.dump(data["kit"], f)
    party, bag = call("load_game", path)
    G["party"], G["bag"] = list(party), bag
    G["room"] = data["room"]
    G["cleared"] = set(data["cleared"])
    G["looted"] = set(data["looted"])
    G["gear"] = [make("Item", *g) for g in data["gear"]]
    G["log"] = ["Save loaded. Welcome back."]
    return state()


def pq_game(op, args_json="{}"):
    args = json.loads(args_json or "{}")
    try:
        if op == "new":
            FALLBACKS.clear()
            return new_game(args.get("seed", 1))
        if op == "move":
            return move(args["room"])
        if op == "act":
            return act(args["action"], args.get("target", 0), args.get("item"))
        if op == "save":
            return save()
        if op == "load":
            return load(args["save"])
        return state()
    except Exception as e:  # never let the game itself crash the page
        G.setdefault("log", []).append(f"(Something went wrong: {type(e).__name__}: {e})")
        return state() if "party" in G else json.dumps({"error": str(e)})
