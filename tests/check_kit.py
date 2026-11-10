import json, os, re, subprocess
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def kit_and_pieces(broken=()):
    out,name,buf=[],None,[]
    for line in open(os.path.join(ROOT,"kit.py")).read().split("\n"):
        m=re.match(r"# ==== BLOCK: (\w+)",line)
        if m:
            if name: out.append([name,"\n".join(buf).strip()+"\n"])
            name,buf=m.group(1),[]
        else: buf.append(line)
    out.append([name,"\n".join(buf).strip()+"\n"])
    kd=dict(out)
    qs=json.loads(subprocess.check_output(["node","-e","process.stdout.write(JSON.stringify(require(process.argv[1])))",os.path.join(ROOT,"quests.js")]))
    pieces={}
    for q in qs:
        if q.get("provides"):
            pieces[q["provides"]["block"]]={"quest":q["id"],"code":q["solution"],"setup":"\n".join(kd[b] for b in q["kit"])+"\n"+q["tests"][0]["data"],"exports":q["provides"]["exports"]}
    return out,pieces
