/* Python Quest: the third game in the Kralnu Games Python trilogy.
   Python Kitchen teaches you to write code. Garage Code teaches you to fix it.
   Python Quest teaches you to build something real with it: every quest fixes or
   builds one piece of a small JRPG, and the pieces you finish power the bonus game.

   kit:      the game pieces from kit.py that are already built for this quest
   tests:    each "save file" the code runs against. data sets up the test values.
             expect "catch" means the learner's tests must catch a planted bug.
   provides: the kit block this quest's code replaces in the bonus game.
   The answer key is never typed out: it's worked out by running the solution.
   tests/check.py proves every solution works and every starter is broken. */
(function (root) {
const PARTY = 'aria = Warrior("Aria")\nnyx = Mage("Nyx")\nrook = Thief("Rook")\n';
const QUESTS = [
/* ================= Act 1 · The party ================= */
{id:'q1',act:1,title:'A hero is born',xp:60,gil:40,
 intro:"Oh! A player! This game was never finished, and it's full of holes. I'm Bit, I live in here. Let's start at the very beginning: the heroes don't exist yet.",
 manual:{title:'Classes, a quick refresher',body:'A <code>class</code> is a blueprint and <code>__init__</code> runs whenever a new object is made from it. Everything the object needs to remember goes on <code>self</code>, which means "this one".',example:'class Slime:\n    def __init__(self, colour):\n        self.colour = colour\n\nblob = Slime("green")\nprint(blob.colour)'},
 brief:'Finish <code>__init__</code> so every Character stores its <code>name</code>, <code>max_hp</code> and <code>attack</code>, and starts with <code>hp</code> full.',
 teaches:['classes','__init__','self'],kit:[],
 starter:`class Character:
    def __init__(self, name, max_hp, attack):
        # Store name, max_hp and attack on self.
        # A new hero starts with hp equal to max_hp.
        pass

    def describe(self):
        return f"{self.name} HP {self.hp}/{self.max_hp}"

hero = Character(name, max_hp, attack)
print(hero.describe())
print(f"Attack: {hero.attack}")
`,
 solution:`class Character:
    def __init__(self, name, max_hp, attack):
        self.name = name
        self.max_hp = max_hp
        self.hp = max_hp
        self.attack = attack

    def describe(self):
        return f"{self.name} HP {self.hp}/{self.max_hp}"

hero = Character(name, max_hp, attack)
print(hero.describe())
print(f"Attack: {hero.attack}")`,
 tests:[{data:'name = "Aria"\nmax_hp = 120\nattack = 14',label:'Aria'},{data:'name = "Nyx"\nmax_hp = 70\nattack = 6',label:'Nyx'}],
 hints:["The error says Character has no attribute. Nothing is being stored yet.","Swap pass for lines like self.name = name.","Don't forget self.hp = max_hp, so heroes start at full health."],
 diag:'Nothing was stored on self, so the hero had no name or HP to show. __init__ is where an object gets everything it needs to remember.'},

{id:'q2',act:1,title:'Taking hits',xp:70,gil:45,
 intro:"Our hero can be hurt now. A little too hurt: she's going below zero HP, and the battle screen can't report the damage.",
 manual:{title:'Methods that report back',body:'A method can change the object <i>and</i> hand back a useful answer with <code>return</code>. Here, <code>take_damage</code> should knock HP down (but never below 0) and return how much damage was really taken. <code>max(0, x)</code> gives you <code>x</code>, unless it\'s below zero.',example:'print(max(0, 25))    # 25\nprint(max(0, -10))   # 0'},
 brief:'Make <code>take_damage</code> stop at 0 HP and return the damage actually taken. A hero on 20 HP hit for 60 only takes 20.',
 teaches:['methods','return','max()'],kit:[],
 starter:`class Character:
    def __init__(self, name, max_hp, attack):
        self.name = name
        self.max_hp = max_hp
        self.hp = max_hp
        self.attack = attack

    def take_damage(self, amount):
        self.hp = self.hp - amount

    def describe(self):
        return f"{self.name} HP {self.hp}/{self.max_hp}"

hero = Character(name, max_hp, 14)
for hit in hits:
    taken = hero.take_damage(hit)
    print(f"{hero.name} takes {taken} damage")
print(hero.describe())
`,
 solution:`class Character:
    def __init__(self, name, max_hp, attack):
        self.name = name
        self.max_hp = max_hp
        self.hp = max_hp
        self.attack = attack

    def take_damage(self, amount):
        before = self.hp
        self.hp = max(0, self.hp - amount)
        return before - self.hp

    def describe(self):
        return f"{self.name} HP {self.hp}/{self.max_hp}"

hero = Character(name, max_hp, 14)
for hit in hits:
    taken = hero.take_damage(hit)
    print(f"{hero.name} takes {taken} damage")
print(hero.describe())`,
 tests:[{data:'name = "Aria"\nmax_hp = 120\nhits = [30, 50]',label:'two light hits'},{data:'name = "Rook"\nmax_hp = 85\nhits = [70, 60]',label:'overkill'}],
 hints:["The readout says 'takes None damage'. take_damage isn't handing anything back.","Remember the HP before the hit, so you can work out how much was really taken.","before = self.hp, then self.hp = max(0, self.hp - amount), then return before - self.hp"],
 diag:"take_damage didn't return anything, so the battle screen got None. And without max(0, ...) HP could go negative, which is how you get heroes on -45 HP."},

{id:'q3',act:1,title:'The health bar',xp:80,gil:50,
 intro:"Someone tried to make HP stay between 0 and max automatically. Good idea! But now the game crashes the moment a hero is made.",
 manual:{title:'@property',body:'A <b>property</b> looks like a plain attribute but runs code. <code>@property</code> runs when you read <code>hero.hp</code>, and <code>@hp.setter</code> runs when you set it, so the setter can keep the value in range. Store the real number under a different name, like <code>self._hp</code>. If the setter sets <code>self.hp</code>, it calls itself forever.',example:'@property\ndef hp(self):\n    return self._hp\n\n@hp.setter\ndef hp(self, value):\n    self._hp = max(0, min(self.max_hp, value))'},
 brief:'Fix the HP property so HP always stays between 0 and <code>max_hp</code>. Then the hero can be hit, healed and checked.',
 teaches:['@property','setters','RecursionError'],kit:[],
 provides:{block:'character',exports:['Character']},
 starter:`class Character:
    def __init__(self, name, max_hp, attack, defence, speed, max_mp=0):
        self.name = name
        self.max_hp = max_hp
        self.hp = max_hp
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
        self.hp = max(0, min(self.max_hp, value))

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

hero = Character("Aria", 100, 14, 8, 6)
hero.take_damage(hit)
print(hero.describe())
hero.heal(potion)
print(hero.describe())
print("Still standing" if hero.is_alive else "Knocked out")
`,
 solution:`class Character:
    def __init__(self, name, max_hp, attack, defence, speed, max_mp=0):
        self.name = name
        self.max_hp = max_hp
        self.hp = max_hp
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

hero = Character("Aria", 100, 14, 8, 6)
hero.take_damage(hit)
print(hero.describe())
hero.heal(potion)
print(hero.describe())
print("Still standing" if hero.is_alive else "Knocked out")`,
 tests:[{data:'hit = 30\npotion = 50',label:'hit 30 · potion 50'},{data:'hit = 150\npotion = 0',label:'hit 150 · no potion'},{data:'hit = 10\npotion = 25',label:'hit 10 · potion 25'}],
 require:[['@property','Keep hp as a property. The game relies on it never going out of range.']],
 hints:["Read the error: maximum recursion depth. Something is calling itself over and over.","Inside the setter, self.hp = ... runs the setter again, which runs it again...","Store the real value as self._hp inside the setter."],
 diag:'The setter set self.hp, which ran the setter, which set self.hp, forever. The property is the front door. The real value lives in self._hp.'},

{id:'q4',act:1,title:'Job classes',xp:80,gil:50,
 intro:"Every JRPG needs jobs! Someone started a Warrior class, but she falls over the moment she's asked how she's doing.",
 manual:{title:'Inheritance and super()',body:'<code>class Warrior(Character)</code> means a Warrior <i>is a</i> Character: it gets every method for free. If Warrior has its own <code>__init__</code>, it must call <code>super().__init__(...)</code> so the Character part gets set up too. Otherwise HP and everything else never get made.',example:'class Slime(Character):\n    def __init__(self):\n        super().__init__("Slime", 40, 9, 2, 5)'},
 brief:'A Warrior has 120 HP, attack 14, defence 8 and speed 6. Make <code>Warrior(name)</code> set all of that up through Character.',
 teaches:['inheritance','super()'],kit:['errors','character'],
 provides:{block:'warrior',exports:['Warrior']},
 starter:`class Warrior(Character):
    def __init__(self, name):
        self.name = name

hero = Warrior(name)
print(hero.describe())
print(f"Attack {hero.attack}, defence {hero.defence}, speed {hero.speed}")
`,
 solution:`class Warrior(Character):
    def __init__(self, name):
        super().__init__(name, 120, 14, 8, 6)

hero = Warrior(name)
print(hero.describe())
print(f"Attack {hero.attack}, defence {hero.defence}, speed {hero.speed}")`,
 tests:[{data:'name = "Aria"',label:'Aria'},{data:'name = "Brannoc"',label:'Brannoc'}],
 require:[['call:super','Build the Warrior through super().__init__(...), so the Character part is set up properly.']],
 hints:["The error says Warrior has no attribute _hp. Character's __init__ never ran.","Warrior's own __init__ replaces Character's, unless it calls it.","super().__init__(name, 120, 14, 8, 6)"],
 diag:"Warrior's __init__ replaced Character's without calling it, so HP and the rest were never made. super().__init__() runs the parent's setup."},

{id:'q5',act:1,title:'Mage robes',xp:85,gil:55,
 intro:"Mages show their MP as well as HP. Somebody overrode describe() and lost the HP bit entirely.",
 manual:{title:'Overriding a method',body:'A child class can <b>override</b> a method by defining one with the same name. To add to the parent\'s version instead of replacing it, call <code>super().describe()</code> and build on what it hands back.',example:'def describe(self):\n    return super().describe() + " (glowing)"'},
 brief:'A Mage\'s description is the normal one with MP on the end, like <code>Nyx HP 70/70 MP 30/30</code>.',
 teaches:['overriding','super()'],kit:['errors','character'],
 starter:`class Mage(Character):
    def __init__(self, name):
        super().__init__(name, 70, 6, 4, 8, max_mp=30)

    def describe(self):
        return f" MP {self.mp}/{self.max_mp}"

mage = Mage(name)
mage.mp = mage.mp - spent
mage.take_damage(hit)
print(mage.describe())
`,
 solution:`class Mage(Character):
    def __init__(self, name):
        super().__init__(name, 70, 6, 4, 8, max_mp=30)

    def describe(self):
        return super().describe() + f" MP {self.mp}/{self.max_mp}"

mage = Mage(name)
mage.mp = mage.mp - spent
mage.take_damage(hit)
print(mage.describe())`,
 tests:[{data:'name = "Nyx"\nspent = 0\nhit = 0',label:'fresh'},{data:'name = "Nyx"\nspent = 16\nhit = 25',label:'after a fight'}],
 require:[['call:super',"Build on Character's describe() with super().describe(), rather than writing the HP part out again."]],
 hints:["The readout starts with ' MP'. Where's the name and HP?","Character's describe() already makes the HP part.","return super().describe() + f\" MP {self.mp}/{self.max_mp}\""],
 diag:"The override replaced Character's description instead of adding to it. super().describe() fetches the parent's version so you can build on it."},

/* ================= Act 2 · The battle system ================= */
{id:'q6',act:2,title:'Roll the dice',xp:90,gil:60,
 intro:"Battle time! The damage formula's here, but every replay gives different numbers, and weak hits sometimes heal the enemy. Very broken.",
 manual:{title:'random, with a seed',body:'<code>import random</code> gives you dice rolls. <code>random.Random(seed)</code> makes your own dice that roll the <i>same</i> numbers every time for the same seed, which is how games make replays and fair tests. Use that <code>rng</code> object, not the shared <code>random</code> module.',example:'import random\nrng = random.Random(42)\nprint(rng.randint(0, 3))   # same every run'},
 brief:'Damage is <code>attack × 2 − defence</code>, plus a roll of 0 to 3 from <code>rng</code>. Every hit does at least 1.',
 teaches:['import random','seeds','max()'],kit:['errors','character','warrior','mage','thief'],
 provides:{block:'damage',exports:['damage']},
 starter:`import random

def damage(attacker, defender, rng):
    return attacker.attack * 2 - defender.defence + random.randint(0, 3)

rng = random.Random(seed)
for attacker, defender in fights:
    print(f"{attacker.name} hits {defender.name} for {damage(attacker, defender, rng)}")
`,
 solution:`import random

def damage(attacker, defender, rng):
    return max(1, attacker.attack * 2 - defender.defence + rng.randint(0, 3))

rng = random.Random(seed)
for attacker, defender in fights:
    print(f"{attacker.name} hits {defender.name} for {damage(attacker, defender, rng)}")`,
 tests:[{data:PARTY+'golem = Character("Golem", 200, 3, 20, 1)\nseed = 7\nfights = [(aria, rook), (rook, nyx), (nyx, golem)]',label:'seed 7'},
        {data:PARTY+'golem = Character("Golem", 200, 3, 20, 1)\nseed = 99\nfights = [(nyx, aria), (aria, golem), (rook, aria), (nyx, golem)]',label:'seed 99'}],
 hints:["The numbers change every run. The function rolls with random instead of the rng it was given.","Swap random.randint for rng.randint.","Nyx hitting the Golem does negative damage. Wrap the sum in max(1, ...)."],
 diag:'It rolled with the shared random module instead of the seeded rng, so no two runs matched. And with no max(1, ...), weak hits did negative damage, which heals.'},

{id:'q7',act:2,title:'Who goes first?',xp:90,gil:60,
 intro:"Turn order's all backwards. The slowest go first, knocked-out heroes still get turns, and ties are random.",
 manual:{title:'Sorting with a key',body:'<code>sorted(items, key=...)</code> sorts by whatever the key returns. Return a <b>tuple</b> to sort by one thing, then break ties with another. A minus sign flips numbers so the biggest come first.',example:'sorted(fighters, key=lambda f: (-f.speed, f.name))\n# fastest first; same speed? alphabetical'},
 brief:'Fastest first. Same speed? Alphabetical by name. Anyone with 0 HP is left out.',
 teaches:['sorted()','tuple keys','filtering'],kit:['errors','character','warrior','mage','thief'],
 provides:{block:'turn_order',exports:['turn_order']},
 starter:`def turn_order(fighters):
    return sorted(fighters, key=lambda f: f.speed)

for f in turn_order(fighters):
    print(f"{f.name} (speed {f.speed})")
`,
 solution:`def turn_order(fighters):
    alive = [f for f in fighters if f.is_alive]
    return sorted(alive, key=lambda f: (-f.speed, f.name))

for f in turn_order(fighters):
    print(f"{f.name} (speed {f.speed})")`,
 tests:[{data:PARTY+'bat = Character("Bat", 30, 10, 1, 14)\nfighters = [aria, nyx, rook, bat]',label:'party vs bat'},
        {data:PARTY+'imp = Character("Imp", 20, 7, 1, 8)\nslime = Character("Slime", 40, 9, 2, 5)\nslime.take_damage(99)\nfighters = [nyx, slime, imp, aria]',label:'a tie and a KO'}],
 hints:["The order's upside down. Flip it so the fastest go first.","Use a tuple key: (-f.speed, f.name) sorts by speed, then name.","Leave out anyone who isn't is_alive before sorting."],
 diag:'It sorted slowest first, kept knocked-out fighters in the queue and let ties fall however they liked. A tuple key with -speed then name fixes the order, and a filter drops the fallen.'},

{id:'q8',act:2,title:'Out of MP',xp:100,gil:65,
 intro:"Nyx keeps casting Fire with no MP left, and it does nothing at all. A spell that can't be cast should say so loudly.",
 manual:{title:'Raising your own errors',body:'You can make your own kind of error by subclassing <code>Exception</code>, then <code>raise</code> it when something can\'t happen. Whoever called the code catches it with <code>try</code> / <code>except</code>. That beats quietly returning 0 and hoping someone notices.',example:'class NotEnoughMP(Exception):\n    pass\n\nraise NotEnoughMP("Nyx needs 8 MP but has 3")'},
 brief:'Fire costs 8 MP. When the Mage hasn\'t got enough, <code>cast</code> raises <code>NotEnoughMP</code> with a message like <code>Nyx needs 8 MP but has 6</code>.',
 teaches:['custom exceptions','raise','try / except'],kit:['character'],
 provides:{block:'mage',exports:['Mage','NotEnoughMP']},
 starter:`import random

class NotEnoughMP(Exception):
    pass

class Mage(Character):
    def __init__(self, name):
        super().__init__(name, 70, 6, 4, 8, max_mp=30)

    def describe(self):
        return super().describe() + f" MP {self.mp}/{self.max_mp}"

    def cast(self, target, rng):
        if self.mp < 8:
            return 0
        self.mp = self.mp - 8
        return target.take_damage(20 + rng.randint(0, 6))

nyx = Mage("Nyx")
nyx.mp = mp
target = Character("Slime", 200, 9, 2, 5)
rng = random.Random(4)
for turn in range(casts):
    try:
        print(f"Fire hits for {nyx.cast(target, rng)}")
    except NotEnoughMP as problem:
        print(f"Can't cast: {problem}")
        break
print(nyx.describe())
`,
 solution:`import random

class NotEnoughMP(Exception):
    pass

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

nyx = Mage("Nyx")
nyx.mp = mp
target = Character("Slime", 200, 9, 2, 5)
rng = random.Random(4)
for turn in range(casts):
    try:
        print(f"Fire hits for {nyx.cast(target, rng)}")
    except NotEnoughMP as problem:
        print(f"Can't cast: {problem}")
        break
print(nyx.describe())`,
 tests:[{data:'mp = 22\ncasts = 4',label:'22 MP · 4 casts'},{data:'mp = 30\ncasts = 3',label:'30 MP · 3 casts'},{data:'mp = 5\ncasts = 2',label:'5 MP · 2 casts'}],
 require:[['Raise','cast should raise NotEnoughMP when there isn\'t enough MP, not quietly hand back a number.']],
 hints:["'Fire hits for 0' means cast quietly gave up. It should complain instead.","Swap return 0 for raise NotEnoughMP(...).","raise NotEnoughMP(f\"{self.name} needs 8 MP but has {self.mp}\")"],
 diag:'Returning 0 hid the problem, so the spell fizzled silently. Raising NotEnoughMP lets the battle code catch it and tell the player what went wrong.'},

{id:'q9',act:2,title:'The battle loop',xp:110,gil:70,
 intro:"Here's the whole battle. Our heroes keep swinging at a Slime that's already gone, and fallen monsters somehow still attack.",
 manual:{title:'Loops inside loops',body:'A battle is a loop of rounds, and each round is a loop of turns. Things change <i>during</i> a round: someone can fall halfway through. Check at the start of each turn whether the fighter is still standing, and only pick a target who is too.',example:'for f in order:\n    if not f.is_alive:\n        continue        # skip this turn\n    foes = [x for x in enemies if x.is_alive]'},
 brief:'Each turn, fallen fighters are skipped, and attackers hit the first foe still standing. The battle ends when one side is wiped out.',
 teaches:['nested loops','continue / break'],kit:['errors','character','warrior','mage','thief','damage','turn_order'],
 starter:`import random

rng = random.Random(seed)
heroes = [Warrior("Aria"), Thief("Rook")]
enemies = [Character("Slime", 40, 9, 2, 5), Character("Bat", 30, 10, 1, 14)]
rnd = 1
while any(h.is_alive for h in heroes) and any(e.is_alive for e in enemies):
    for f in turn_order(heroes + enemies):
        foes = enemies if f in heroes else heroes
        target = foes[0]
        dealt = target.take_damage(damage(f, target, rng))
        print(f"R{rnd}: {f.name} hits {target.name} for {dealt}")
    rnd = rnd + 1
winner = "Heroes" if any(h.is_alive for h in heroes) else "Monsters"
print(f"{winner} win in {rnd - 1} rounds")
`,
 solution:`import random

rng = random.Random(seed)
heroes = [Warrior("Aria"), Thief("Rook")]
enemies = [Character("Slime", 40, 9, 2, 5), Character("Bat", 30, 10, 1, 14)]
rnd = 1
while any(h.is_alive for h in heroes) and any(e.is_alive for e in enemies):
    for f in turn_order(heroes + enemies):
        if not f.is_alive:
            continue
        foes = [x for x in (enemies if f in heroes else heroes) if x.is_alive]
        if not foes:
            break
        target = foes[0]
        dealt = target.take_damage(damage(f, target, rng))
        print(f"R{rnd}: {f.name} hits {target.name} for {dealt}")
    rnd = rnd + 1
winner = "Heroes" if any(h.is_alive for h in heroes) else "Monsters"
print(f"{winner} win in {rnd - 1} rounds")`,
 tests:[{data:'seed = 3',label:'seed 3'},{data:'seed = 11',label:'seed 11'}],
 hints:["Look for 'hits Slime for 0'. Heroes are still hitting a Slime that's down.","Make the list of foes only include the ones still standing.","At the start of each turn: if not f.is_alive: continue"],
 diag:"The turn order is worked out at the start of the round, so anyone who fell mid-round still got a turn, and foes[0] kept pointing at the dead Slime. Checking is_alive each turn fixes both."},

{id:'q10',act:2,title:'A bug three levels deep',xp:110,gil:70,
 intro:"The critical hit system crashes. The error pops up miles away from where the real mistake is. Follow the trail back.",
 manual:{title:'Reading the call chain',body:'When one function calls another that calls another, an error deep down travels all the way back up. The readout shows the <b>chain</b>: which line called which. The crash happens at the bottom, but the fix might be anywhere along the way. Read it from the bottom up.',example:'line 12 in <module>  calls attack_report\nline 9 in attack_report  calls crit_roll\nline 6 in crit_roll  calls crit_chance\nline 3 in crit_chance  -> AttributeError'},
 brief:'Each hero\'s crit chance comes from the <code>STATS</code> table, looked up by their job\'s class name. Print each hero\'s attack.',
 teaches:['tracebacks','call chains','type()'],kit:['errors','character','warrior','mage','thief'],
 starter:`import random

STATS = {"Warrior": {"crit": 10}, "Mage": {"crit": 5}, "Thief": {"crit": 25}}

def crit_chance(hero):
    return STATS[hero.job]["crit"]

def crit_roll(hero, rng):
    return rng.randint(1, 100) <= crit_chance(hero)

def attack_report(hero, rng):
    crit = crit_roll(hero, rng)
    return f"{hero.name}: {'CRITICAL HIT!' if crit else 'hit'}"

rng = random.Random(seed)
for hero in party:
    print(attack_report(hero, rng))
`,
 solution:`import random

STATS = {"Warrior": {"crit": 10}, "Mage": {"crit": 5}, "Thief": {"crit": 25}}

def crit_chance(hero):
    return STATS[type(hero).__name__]["crit"]

def crit_roll(hero, rng):
    return rng.randint(1, 100) <= crit_chance(hero)

def attack_report(hero, rng):
    crit = crit_roll(hero, rng)
    return f"{hero.name}: {'CRITICAL HIT!' if crit else 'hit'}"

rng = random.Random(seed)
for hero in party:
    print(attack_report(hero, rng))`,
 tests:[{data:PARTY+'party = [aria, nyx, rook, rook, rook]\nseed = 2',label:'seed 2'},{data:PARTY+'party = [rook, aria, rook, nyx]\nseed = 8',label:'seed 8'}],
 hints:["Read the chain from the bottom. Which line actually crashed?","Characters don't have a .job. But you can ask what class they are.","type(hero).__name__ gives 'Warrior', 'Mage' or 'Thief'."],
 diag:"The crash surfaced three calls deep in crit_chance: characters have no .job attribute. type(hero).__name__ gives the class name the STATS table is keyed by."},

/* ================= Act 3 · Loot and saves ================= */
{id:'q11',act:3,title:'The item bag',xp:110,gil:70,
 intro:"Picking things up crashes the game. The bag's meant to count items, but it panics at anything it hasn't seen before.",
 manual:{title:'dict.get()',body:'<code>bag[item]</code> crashes with a <code>KeyError</code> if the key isn\'t there yet. <code>bag.get(item, 0)</code> hands back the value, or 0 if it\'s missing. Perfect for counting.',example:'bag = {}\nbag["Potion"] = bag.get("Potion", 0) + 1\nprint(bag)   # {\'Potion\': 1}'},
 brief:'Count everything in <code>found</code> and print each item with how many, in alphabetical order. Use <code>.get()</code>.',
 teaches:['dict.get()','KeyError','counting'],kit:[],
 starter:`bag = {}
for item in found:
    bag[item] = bag[item] + 1

for item in sorted(bag):
    print(f"{item} x{bag[item]}")
`,
 solution:`bag = {}
for item in found:
    bag[item] = bag.get(item, 0) + 1

for item in sorted(bag):
    print(f"{item} x{bag[item]}")`,
 tests:[{data:'found = ["Potion", "Ether", "Potion", "Phoenix Down", "Potion"]',label:'5 pickups'},{data:'found = ["Elixir"]',label:'1 pickup'}],
 require:[['call:.get','It works, but Bit asked for .get(). It\'s the tidy way to count with a dictionary.']],
 hints:["KeyError: the first time an item turns up, it isn't in the bag yet.","bag.get(item, 0) gives 0 for anything new.","bag[item] = bag.get(item, 0) + 1"],
 diag:"bag[item] crashed the first time each item turned up, because the key didn't exist yet. .get(item, 0) gives a safe starting value."},

{id:'q12',act:3,title:'Treasure chests',xp:115,gil:75,
 intro:"Open three chests, end up with only the last chest's loot. Someone's tipping the bag out every time.",
 manual:{title:'collections.Counter',body:'A <code>Counter</code> is a dictionary built for counting. <code>.update()</code> adds new counts on top of the old ones, and <code>.most_common()</code> lists everything from most to least.',example:'from collections import Counter\nloot = Counter({"Potion": 1})\nloot.update({"Potion": 2, "Ether": 1})\nprint(loot.most_common())   # [(\'Potion\', 3), (\'Ether\', 1)]'},
 brief:'Add up the loot from every chest, then print each item, most common first.',
 teaches:['Counter','update()','most_common()'],kit:[],
 provides:{block:'loot',exports:['combine_loot']},
 starter:`from collections import Counter

def combine_loot(chests):
    total = Counter()
    for chest in chests:
        total = Counter(chest)
    return total

for item, count in combine_loot(chests).most_common():
    print(f"{count} x {item}")
`,
 solution:`from collections import Counter

def combine_loot(chests):
    total = Counter()
    for chest in chests:
        total.update(chest)
    return total

for item, count in combine_loot(chests).most_common():
    print(f"{count} x {item}")`,
 tests:[{data:'chests = [{"Potion": 2}, {"Potion": 1, "Ether": 1}, {"Gold Ring": 1, "Potion": 1}]',label:'3 chests'},{data:'chests = [{"Ether": 3}, {"Elixir": 1}]',label:'2 chests'}],
 hints:["Only the last chest's loot shows up. total keeps getting replaced.","Each time round, total = Counter(chest) throws the old total away.","Add to it instead: total.update(chest)"],
 diag:'total = Counter(chest) replaced the running total with each new chest. .update() adds to it.'},

{id:'q13',act:3,title:'Use an item',xp:120,gil:80,
 intro:"You can drink potions you haven't got. The bag goes into negative numbers. That's a duplication glitch waiting to happen!",
 manual:{title:'Guarding against the impossible',body:'When asked to do something impossible, a method should refuse loudly by raising an error. Clean up too: when a count hits 0, <code>del</code> removes the item so it doesn\'t sit in the bag as "Potion x0".',example:'if self.items[item] <= 0:\n    raise ItemMissing(item)\nself.items[item] -= 1\nif self.items[item] == 0:\n    del self.items[item]'},
 brief:'<code>use</code> raises <code>ItemMissing</code> if there are none left, and removes an item completely when its count reaches 0.',
 teaches:['raise','del','classes'],kit:[],
 provides:{block:'bag',exports:['Bag','ItemMissing']},
 starter:`from collections import Counter

class ItemMissing(Exception):
    pass

class Bag:
    def __init__(self):
        self.items = Counter()

    def add(self, item, count=1):
        self.items[item] += count

    def use(self, item):
        self.items[item] -= 1

    def contents(self):
        return sorted(self.items.items())

bag = Bag()
for item, count in stock:
    bag.add(item, count)
for item in uses:
    try:
        bag.use(item)
        print(f"Used {item}")
    except ItemMissing:
        print(f"No {item} left!")
print(bag.contents())
`,
 solution:`from collections import Counter

class ItemMissing(Exception):
    pass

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

bag = Bag()
for item, count in stock:
    bag.add(item, count)
for item in uses:
    try:
        bag.use(item)
        print(f"Used {item}")
    except ItemMissing:
        print(f"No {item} left!")
print(bag.contents())`,
 tests:[{data:'stock = [("Potion", 2), ("Ether", 1)]\nuses = ["Potion", "Potion", "Potion", "Ether"]',label:'run out of potions'},{data:'stock = [("Elixir", 1)]\nuses = ["Elixir", "Phoenix Down"]',label:'use something missing'}],
 hints:["The bag ends up with -1 Potions. use needs to check first.","If there are none left, raise ItemMissing(item).","After taking one away, del the item when its count is 0."],
 diag:"use never checked there was anything to use, so counts went negative. Now it raises ItemMissing when the bag's empty and tidies away items that hit 0."},

{id:'q14',act:3,title:'Save point',xp:125,gil:85,
 intro:"Ahh, a save point! It crashes when you touch it. JSON only understands plain things like text, numbers, lists and dictionaries, not our heroes.",
 manual:{title:'json and files',body:'<code>json.dump(data, f)</code> writes data to a file as text. It understands dictionaries, lists, text, numbers, True/False and None, but not your own objects. Turn each object into a plain dictionary first.',example:'import json\nwith open("save.json", "w") as f:\n    json.dump({"name": "Aria", "hp": 90}, f)'},
 brief:'Save the party and bag to <code>save.json</code>. Each hero is saved as a dictionary with their job, name, HP and MP.',
 teaches:['json','files','to_dict'],kit:['errors','character','warrior','mage','thief','bag'],
 provides:{block:'save',exports:['save_game','to_dict']},
 starter:`import json

def to_dict(c):
    return {"job": type(c).__name__, "name": c.name, "hp": c.hp, "mp": c.mp}

def save_game(party, bag, path):
    data = {"party": party, "bag": dict(bag.items)}
    with open(path, "w") as f:
        json.dump(data, f)

save_game(party, bag, "save.json")
with open("save.json") as f:
    print(f.read())
`,
 solution:`import json

def to_dict(c):
    return {"job": type(c).__name__, "name": c.name, "hp": c.hp, "mp": c.mp}

def save_game(party, bag, path):
    data = {"party": [to_dict(c) for c in party], "bag": dict(bag.items)}
    with open(path, "w") as f:
        json.dump(data, f)

save_game(party, bag, "save.json")
with open("save.json") as f:
    print(f.read())`,
 tests:[{data:PARTY+'aria.take_damage(30)\nnyx.mp = 14\nparty = [aria, nyx, rook]\nbag = Bag()\nbag.add("Potion", 3)\nbag.add("Ether")',label:'mid-dungeon'},{data:PARTY+'party = [rook]\nbag = Bag()\nbag.add("Elixir")',label:'solo Rook'}],
 hints:["Read the error: a Warrior isn't JSON serializable.","to_dict already turns a hero into a plain dictionary. It just isn't being used.","\"party\": [to_dict(c) for c in party]"],
 diag:"json.dump can't write your own objects, so it fell over at the first hero. Converting each one with to_dict gives it plain dictionaries it understands."},

{id:'q15',act:3,title:'Continue?',xp:130,gil:90,
 intro:"Loading a save works... suspiciously well. Everyone comes back at full health. That's not a save system, that's a cheat code.",
 manual:{title:'Rebuilding objects',body:'<code>json.load(f)</code> reads the file back as dictionaries and lists. To get your heroes back, look up the right class by name, build a fresh one, then <b>put back</b> everything that was saved.',example:'JOBS = {"Warrior": Warrior}\ncls = JOBS[d["job"]]\nhero = cls(d["name"])\nhero.hp = d["hp"]'},
 brief:'Load <code>save.json</code> and rebuild the party and bag exactly as they were saved, HP and MP included.',
 teaches:['json.load','rebuilding objects'],kit:['errors','character','warrior','mage','thief','bag','save'],
 provides:{block:'load',exports:['load_game']},
 starter:`import json

JOBS = {"Warrior": Warrior, "Mage": Mage, "Thief": Thief}

def load_game(path):
    with open(path) as f:
        data = json.load(f)
    party = []
    for d in data["party"]:
        hero = JOBS[d["job"]](d["name"])
        party.append(hero)
    bag = Bag()
    for item, count in data["bag"].items():
        bag.add(item, count)
    return party, bag

party, bag = load_game("save.json")
for hero in party:
    print(hero.describe())
print(bag.contents())
`,
 solution:`import json

JOBS = {"Warrior": Warrior, "Mage": Mage, "Thief": Thief}

def load_game(path):
    with open(path) as f:
        data = json.load(f)
    party = []
    for d in data["party"]:
        hero = JOBS[d["job"]](d["name"])
        hero.hp = d["hp"]
        hero.mp = d["mp"]
        party.append(hero)
    bag = Bag()
    for item, count in data["bag"].items():
        bag.add(item, count)
    return party, bag

party, bag = load_game("save.json")
for hero in party:
    print(hero.describe())
print(bag.contents())`,
 tests:[{data:PARTY+'aria.take_damage(45)\nnyx.mp = 6\nrook.take_damage(80)\nbag = Bag()\nbag.add("Potion", 2)\nsave_game([aria, nyx, rook], bag, "save.json")',label:'battered party'},{data:PARTY+'nyx.take_damage(10)\nbag = Bag()\nbag.add("Ether", 4)\nsave_game([nyx, aria], bag, "save.json")',label:'two heroes'}],
 hints:["Everyone's on full HP. The saved HP is in the file, but it's never put back.","After building each hero, copy the saved values onto them.","hero.hp = d[\"hp\"] and hero.mp = d[\"mp\"]"],
 diag:'Building a fresh hero gives full HP and MP, and the saved values were never put back. Now they are, so a save is a real save.'},

/* ================= Act 4 · The dungeon ================= */
{id:'q16',act:4,title:'The dungeon map',xp:130,gil:90,
 intro:"The dungeon's stored as a big dictionary of rooms. Printing the map crashes in two different ways.",
 manual:{title:'Nested dictionaries',body:'Looping over a dictionary gives you its <b>keys</b> only. <code>.items()</code> gives key and value pairs. Data inside data is normal: each room is a dictionary of its own. If some rooms don\'t have a key, use <code>.get()</code> with a default.',example:'for name, room in dungeon.items():\n    print(name, room.get("monster", "nothing"))'},
 brief:'Print every room with its exits and what\'s inside it. Rooms with no <code>"monster"</code> key have nothing inside.',
 teaches:['.items()','nested data','.get()'],kit:[],
 starter:`for name, room in dungeon:
    exits = ", ".join(room["exits"])
    monster = room["monster"]
    print(f"{name}: exits to {exits}. Inside: {monster}")
`,
 solution:`for name, room in dungeon.items():
    exits = ", ".join(room["exits"])
    monster = room.get("monster", "nothing")
    print(f"{name}: exits to {exits}. Inside: {monster}")`,
 tests:[{data:'dungeon = {"Gate": {"exits": ["Hall"]}, "Hall": {"exits": ["Gate", "Crypt"], "monster": "Slime"}, "Crypt": {"exits": ["Hall"], "monster": "Skeleton"}}',label:'3 rooms'},
        {data:'dungeon = {"Shrine": {"exits": ["Vault", "Well"]}, "Vault": {"exits": ["Shrine"], "monster": "Mimic"}, "Well": {"exits": ["Shrine"]}}',label:'shrine and well'}],
 hints:["'too many values to unpack': looping over a dictionary only gives the keys.","Use dungeon.items() to get each name and room together.","The Gate has no monster key. room.get(\"monster\", \"nothing\")"],
 diag:"Looping straight over the dictionary only gives keys, so there was nothing to unpack into name and room. .items() gives both. Then .get() handles rooms with no monster."},

{id:'q17',act:4,title:'Explore every room',xp:140,gil:95,
 intro:"The auto-map explores the dungeon by itself... forever. Rooms connect back to each other, and it keeps going round in circles.",
 manual:{title:'Recursion',body:'A <b>recursive</b> function calls itself on a smaller part of the job. Exploring a room means exploring each room off it. It needs a <b>stopping point</b>, or it never ends: here, stop if you\'ve already seen the room.',example:'def explore(room, dungeon, seen):\n    if room in seen:\n        return seen       # been here, stop\n    seen.append(room)\n    for nxt in dungeon[room]["exits"]:\n        explore(nxt, dungeon, seen)\n    return seen'},
 brief:'Visit every room reachable from <code>start</code>, each once, in the order you first reach them.',
 teaches:['recursion','base cases'],kit:[],
 provides:{block:'explore',exports:['explore']},
 starter:`def explore(room, dungeon, seen=None):
    if seen is None:
        seen = []
    seen.append(room)
    for nxt in dungeon[room]["exits"]:
        explore(nxt, dungeon, seen)
    return seen

order = explore(start, dungeon)
print(" -> ".join(order))
print(f"{len(order)} rooms explored")
`,
 solution:`def explore(room, dungeon, seen=None):
    if seen is None:
        seen = []
    if room in seen:
        return seen
    seen.append(room)
    for nxt in dungeon[room]["exits"]:
        explore(nxt, dungeon, seen)
    return seen

order = explore(start, dungeon)
print(" -> ".join(order))
print(f"{len(order)} rooms explored")`,
 tests:[{data:'dungeon = {"Gate": {"exits": ["Hall"]}, "Hall": {"exits": ["Gate", "Crypt", "Library"]}, "Crypt": {"exits": ["Hall"]}, "Library": {"exits": ["Hall", "Vault"]}, "Vault": {"exits": []}}\nstart = "Gate"',label:'5 rooms'},
        {data:'dungeon = {"A": {"exits": ["B"]}, "B": {"exits": ["C"]}, "C": {"exits": ["A"]}, "D": {"exits": ["A"]}}\nstart = "A"',label:'a loop'}],
 require:[['FunctionDef','Keep explore as a function that calls itself.']],
 hints:["RecursionError: it's going round in circles. Gate leads to Hall, which leads back to Gate...","It needs a stopping point before it does anything else.","if room in seen: return seen"],
 diag:'Rooms link back to each other, so with no stopping point explore went round in circles until Python gave up. "Already seen it? Stop" is the base case every recursive function needs.'},

{id:'q18',act:4,title:'Bug-proof the battles',xp:150,gil:100,
 intro:"New job: instead of fixing bugs, catch them before they happen. Write tests for the damage formula. I'll plant bugs and see if your tests spot them.",
 manual:{title:'Testing with assert',body:'<code>assert</code> checks something is true, and crashes with an <code>AssertionError</code> if it isn\'t. A good test passes when the code is right and <b>fails</b> when it\'s wrong. Bit will run your tests against the real <code>damage()</code> and two broken copies.',example:'def test_adds_up():\n    assert 2 + 2 == 4\n\ntest_adds_up()   # silent if fine, crashes if not'},
 brief:'Finish both tests. Damage is always at least 1, and the same attack against a target with more defence always does less damage.',
 teaches:['assert','testing'],kit:['errors','character'],test_mode:true,
 starter:`import random

def test_never_below_one():
    weak = Character("Mouse", 10, 1, 0, 1)
    tank = Character("Golem", 200, 3, 50, 1)
    # Check damage(weak, tank, ...) is at least 1.
    pass

def test_defence_matters():
    hero = Character("Aria", 120, 14, 8, 6)
    soft = Character("Slime", 40, 9, 0, 5)
    hard = Character("Knight", 40, 9, 10, 5)
    # With the same seed, hitting soft should do more damage than hitting hard.
    pass

test_never_below_one()
test_defence_matters()
print("All tests passed")
`,
 solution:`import random

def test_never_below_one():
    weak = Character("Mouse", 10, 1, 0, 1)
    tank = Character("Golem", 200, 3, 50, 1)
    assert damage(weak, tank, random.Random(1)) >= 1

def test_defence_matters():
    hero = Character("Aria", 120, 14, 8, 6)
    soft = Character("Slime", 40, 9, 0, 5)
    hard = Character("Knight", 40, 9, 10, 5)
    assert damage(hero, soft, random.Random(5)) > damage(hero, hard, random.Random(5))

test_never_below_one()
test_defence_matters()
print("All tests passed")`,
 tests:[{data:'def damage(attacker, defender, rng):\n    return max(1, attacker.attack * 2 - defender.defence + rng.randint(0, 3))',label:'the real damage()',expect:'pass'},
        {data:'def damage(attacker, defender, rng):\n    return attacker.attack * 2 - defender.defence + rng.randint(0, 3)',label:'bug: can go below 1',expect:'catch'},
        {data:'def damage(attacker, defender, rng):\n    return max(1, attacker.attack * 2 + rng.randint(0, 3))',label:'bug: ignores defence',expect:'catch'}],
 require:[['Assert','Use assert to check each thing.']],
 hints:["Right now the tests check nothing, so they pass even when damage() is broken.","assert damage(weak, tank, random.Random(1)) >= 1","Give both damage calls the same seed, then assert soft takes more than hard."],
 diag:"Empty tests always pass, so they can't catch anything. Real asserts pass on the good damage() and crash on the broken ones, which is exactly the job of a test."},

{id:'q19',act:4,title:'The loot table',xp:150,gil:100,
 intro:"The treasure screen should show the best gear first. It's showing the rubbish first. Also, look how nicely dataclasses print!",
 manual:{title:'@dataclass',body:'<code>@dataclass</code> writes a class\'s <code>__init__</code> for you from a list of fields, and gives it a readable printout for free. Great for simple bundles of data like items.',example:'from dataclasses import dataclass\n\n@dataclass\nclass Item:\n    name: str\n    power: int\n\nprint(Item("Sword", 8))   # Item(name=\'Sword\', power=8)'},
 brief:'Show the three most powerful items, strongest first. Same power? Alphabetical.',
 teaches:['@dataclass','sorting objects'],kit:[],
 provides:{block:'item',exports:['Item','best_gear']},
 starter:`from dataclasses import dataclass

@dataclass
class Item:
    name: str
    power: int
    value: int

def best_gear(items):
    return sorted(items, key=lambda i: i.power)

loot = [Item(*row) for row in rows]
for item in best_gear(loot)[:3]:
    print(item)
`,
 solution:`from dataclasses import dataclass

@dataclass
class Item:
    name: str
    power: int
    value: int

def best_gear(items):
    return sorted(items, key=lambda i: (-i.power, i.name))

loot = [Item(*row) for row in rows]
for item in best_gear(loot)[:3]:
    print(item)`,
 tests:[{data:'rows = [("Rusty Sword", 3, 10), ("Iron Axe", 9, 80), ("Oak Staff", 5, 40), ("Silver Sword", 9, 120), ("Dagger", 4, 25)]',label:'5 items'},{data:'rows = [("Moon Bow", 12, 300), ("Pebble", 1, 1), ("Ember Blade", 15, 500), ("Frost Lance", 12, 280)]',label:'4 items'}],
 require:[['@dataclass','Keep Item as a dataclass.']],
 hints:["The weakest gear is at the top. Flip the order.","A tuple key lets you sort by power, then name.","key=lambda i: (-i.power, i.name)"],
 diag:'It sorted weakest first and left ties to chance. Sorting by (-power, name) puts the strongest first and settles ties alphabetically.'},

{id:'q20',act:4,title:'The Glitch King',xp:200,gil:150,boss:true,
 intro:"This is it. The final boss, the Glitch King. His code has three bugs in it. Fix them all, and the game is finally finished!",
 manual:{title:'A boss with phases',body:'Bosses often change halfway through. Here, <code>take_damage</code> is overridden: it does the normal damage through <code>super()</code>, then checks whether the boss should enter phase 2. Remember everything you\'ve learnt: check the edges, return what you promise, and set things up in the right order.',example:'def take_damage(self, amount):\n    taken = super().take_damage(amount)\n    # ...check for phase 2...\n    return taken'},
 brief:'The Glitch King has 300 HP, attack 16, defence 10 and speed 7. When his HP drops to half (150) or below, he enters phase 2 and his attack goes up by 6. Every hit reports the damage taken.',
 teaches:['everything together'],kit:['errors','character'],
 provides:{block:'boss',exports:['GlitchKing']},
 starter:`class GlitchKing(Character):
    def __init__(self):
        super().__init__("Glitch King", 300, 10, 16, 7)
        self.phase = 1

    def take_damage(self, amount):
        taken = super().take_damage(amount)
        if self.phase == 1 and self.hp < self.max_hp // 2:
            self.phase = 2
            self.attack = self.attack + 6

    def describe(self):
        return f"{self.name} (phase {self.phase}) HP {self.hp}/{self.max_hp}"

boss = GlitchKing()
for hit in hits:
    taken = boss.take_damage(hit)
    print(f"Hit for {taken}! {boss.describe()}")
print(f"Boss attack is now {boss.attack}")
`,
 solution:`class GlitchKing(Character):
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

boss = GlitchKing()
for hit in hits:
    taken = boss.take_damage(hit)
    print(f"Hit for {taken}! {boss.describe()}")
print(f"Boss attack is now {boss.attack}")`,
 tests:[{data:'hits = [100, 50]',label:'exactly half'},{data:'hits = [200, 150]',label:'big hits'},{data:'hits = [40, 40]',label:'chip damage'}],
 require:[['ClassDef','Keep the GlitchKing class. The fixes are inside it.']],
 hints:["First: 'Hit for None'. take_damage promises to report the damage, but never returns it.","Second: at exactly 150 HP he should be in phase 2. Check the comparison.","Third: his final attack is wrong. Look at the order of the numbers in super().__init__."],
 diag:'Three bugs: attack and defence were swapped in super().__init__, take_damage never returned the damage, and < missed the exact halfway point. Now the boss is ready for the real fight.'}
];
root.PQ_QUESTS = QUESTS;
if (typeof module !== 'undefined') module.exports = QUESTS;
})(typeof window !== 'undefined' ? window : globalThis);
