# ==== BLOCK: errors
class NotEnoughMP(Exception):
    pass


class ItemMissing(Exception):
    pass

# ==== BLOCK: character
class Character:
    def __init__(self, name, max_hp, attack, defence, speed, max_mp=0):
        self.name = name
        self.max_hp = max_hp
        self._hp = max_hp
        self.attack = attack
        self.defence = defence
        self.speed = speed
        self.max_mp = max_mp
        self.mp = max_mp

    @property
    def hp(self):
        return self._hp

    @hp.setter
    def hp(self, value):
        self._hp = max(0, min(self.max_hp, value))

    @property
    def is_alive(self):
        return self.hp > 0

    def take_damage(self, amount):
        before = self.hp
        self.hp = self.hp - amount
        return before - self.hp

    def heal(self, amount):
        before = self.hp
        self.hp = self.hp + amount
        return self.hp - before

    def describe(self):
        return f"{self.name} HP {self.hp}/{self.max_hp}"

# ==== BLOCK: warrior
class Warrior(Character):
    def __init__(self, name):
        super().__init__(name, 120, 14, 8, 6)

# ==== BLOCK: mage
class Mage(Character):
    def __init__(self, name):
        super().__init__(name, 70, 6, 4, 8, max_mp=30)

    def describe(self):
        return super().describe() + f" MP {self.mp}/{self.max_mp}"

    def cast(self, target, rng):
        if self.mp < 8:
            raise NotEnoughMP(f"{self.name} needs 8 MP but has {self.mp}")
        self.mp = self.mp - 8
        return target.take_damage(20 + rng.randint(0, 6))

# ==== BLOCK: thief
class Thief(Character):
    def __init__(self, name):
        super().__init__(name, 85, 10, 5, 12)

# ==== BLOCK: damage
def damage(attacker, defender, rng):
    return max(1, attacker.attack * 2 - defender.defence + rng.randint(0, 3))

# ==== BLOCK: turn_order
def turn_order(fighters):
    alive = [f for f in fighters if f.is_alive]
    return sorted(alive, key=lambda f: (-f.speed, f.name))

# ==== BLOCK: loot
from collections import Counter


def combine_loot(chests):
    total = Counter()
    for chest in chests:
        total.update(chest)
    return total

# ==== BLOCK: bag
from collections import Counter


class Bag:
    def __init__(self):
        self.items = Counter()

    def add(self, item, count=1):
        self.items[item] += count

    def use(self, item):
        if self.items[item] <= 0:
            raise ItemMissing(item)
        self.items[item] -= 1
        if self.items[item] == 0:
            del self.items[item]

    def contents(self):
        return sorted(self.items.items())

# ==== BLOCK: save
import json


def to_dict(c):
    return {"job": type(c).__name__, "name": c.name, "hp": c.hp, "mp": c.mp}


def save_game(party, bag, path):
    data = {"party": [to_dict(c) for c in party], "bag": dict(bag.items)}
    with open(path, "w") as f:
        json.dump(data, f)

# ==== BLOCK: load
import json

JOBS = {"Warrior": Warrior, "Mage": Mage, "Thief": Thief}


def load_game(path):
    with open(path) as f:
        data = json.load(f)
    party = []
    for d in data["party"]:
        c = JOBS[d["job"]](d["name"])
        c.hp = d["hp"]
        c.mp = d["mp"]
        party.append(c)
    bag = Bag()
    for item, count in data["bag"].items():
        bag.add(item, count)
    return party, bag

# ==== BLOCK: explore
def explore(room, dungeon, seen=None):
    if seen is None:
        seen = []
    if room in seen:
        return seen
    seen.append(room)
    for nxt in dungeon[room]["exits"]:
        explore(nxt, dungeon, seen)
    return seen

# ==== BLOCK: item
from dataclasses import dataclass


@dataclass
class Item:
    name: str
    power: int
    value: int


def best_gear(items):
    return sorted(items, key=lambda i: (-i.power, i.name))

# ==== BLOCK: boss
class GlitchKing(Character):
    def __init__(self):
        super().__init__("Glitch King", 300, 16, 10, 7)
        self.phase = 1

    def take_damage(self, amount):
        taken = super().take_damage(amount)
        if self.phase == 1 and self.hp <= self.max_hp // 2:
            self.phase = 2
            self.attack = self.attack + 6
        return taken

    def describe(self):
        return f"{self.name} (phase {self.phase}) HP {self.hp}/{self.max_hp}"
