"""Plays the bonus game start to finish with a simple party AI, on a kit built
from the quest solutions. Run: python3 tests/play.py"""
import json, os, sys, subprocess, re
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); sys.path.insert(0,ROOT)
import harness, game
from check_kit import kit_and_pieces
def play(seed):
    kit,pieces=kit_and_pieces()
    report=json.loads(harness.pq_build(json.dumps(kit),json.dumps(pieces)))
    s=json.loads(game.pq_game("new",json.dumps({"seed":seed})))
    route=["Mossy Hall","Bat Cave","Mossy Hall","Crypt","Save Shrine","Treasury","Save Shrine","Throne Room"]
    turns=0
    for room in route:
        s=json.loads(game.pq_game("move",json.dumps({"room":room})))
        if room=="Save Shrine": s=json.loads(game.pq_game("save"))
        while s["mode"]=="battle":
            turns+=1
            h=s["party"][s["turn"]]
            live=[e["i"] for e in s["enemies"] if e["alive"]]
            low=[p for p in s["party"] if p["alive"] and p["hp"]<p["max_hp"]*0.35]
            bag=dict(s["bag"])
            if low and bag.get("Potion"):
                s=json.loads(game.pq_game("act",json.dumps({"action":"item","item":"Potion","target":low[0]["i"]})))
            elif h["job"]=="Mage" and h["mp"]>=8:
                s=json.loads(game.pq_game("act",json.dumps({"action":"skill","target":live[0]})))
            elif h["job"]=="Warrior":
                s=json.loads(game.pq_game("act",json.dumps({"action":"skill","target":live[0]})))
            else:
                s=json.loads(game.pq_game("act",json.dumps({"action":"attack","target":live[0]})))
            if turns>400: raise SystemExit("battle never ends")
        if s["mode"]=="defeat":
            return seed,"defeat",room,turns,s
    return seed,s["mode"],s["room"],turns,s

for seed in range(1,11):
    seed,mode,room,turns,s=play(seed)
    print(seed,mode,room,turns,"fallbacks:",s["fallbacks"],"bag:",s["bag"])
# save and load round trip
kit,pieces=kit_and_pieces();harness.pq_build(json.dumps(kit),json.dumps(pieces))
game.pq_game("new",'{"seed":3}')
import game as g2
g2.G['room']='Save Shrine';g2.G['mode']='explore'
st=json.loads(game.pq_game("save"))
ld=json.loads(game.pq_game("load",json.dumps({"save":st["save"]})))
print("load:",ld["room"],[ (p["name"],p["hp"]) for p in ld["party"]],ld["log"][-1])
