/* Python Quest engine worker.
   Loads Pyodide (real CPython compiled to WebAssembly) off the main thread, so a
   runaway loop can never freeze the page: the page simply ends this worker and
   starts a fresh one. harness.py runs quest code and builds the bonus game's kit,
   and game.py runs the bonus game's rules on that kit.
   Same Pyodide version as Python Kitchen and Garage Code, so all three games share
   one saved copy. */
const PYODIDE_VERSION = "0.26.4";
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let harness = null, game = null;

const ready = (async () => {
  importScripts(PYODIDE_BASE + "pyodide.js");
  const pyodide = await loadPyodide({ indexURL: PYODIDE_BASE });
  pyodide.FS.mkdirTree("/home/pyodide/pq");
  for (const name of ["harness.py", "game.py"]) {
    const res = await fetch(name, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Couldn't load ${name} (${res.status})`);
    pyodide.FS.writeFile("/home/pyodide/pq/" + name, await res.text());
  }
  pyodide.runPython("import sys\nsys.path.insert(0, '/home/pyodide/pq')\nimport harness, game");
  harness = pyodide.pyimport("harness");
  game = pyodide.pyimport("game");
  const version = pyodide.runPython("sys.version.split()[0]");
  postMessage({ type: "ready", version: String(version) });
})().catch((err) => {
  postMessage({ type: "fail", msg: String((err && err.message) || err) });
});

/* Sends output to the page while the code is still running. The first few hundred
   pieces go straight away; after that they're bundled every 25ms, so a loop that
   prints thousands of lines doesn't flood the page. */
function streamer(id) {
  let sent = 0, last = 0, bundle = "";
  return (s) => {
    bundle += s;
    const now = performance.now();
    if (++sent > 400 && now - last < 25) return;
    postMessage({ type: "part", id, s: bundle });
    bundle = ""; last = now;
  };
}

onmessage = async (e) => {
  const m = e.data || {};
  try {
    await ready;
    let res;
    if (m.kind === "build") res = harness.pq_build(m.blocks, m.pieces);
    else if (m.kind === "game") res = game.pq_game(m.op, m.args || "{}");
    else res = harness.pq_run(String(m.code), String(m.setup || ""), String(m.after || ""), streamer(m.id));
    postMessage({ type: "result", id: m.id, res: String(res) });
  } catch (err) {
    postMessage({
      type: "result", id: m.id,
      res: JSON.stringify({ out: "", used: [], error: { type: "EngineError", msg: String((err && err.message) || err), line: null, stack: [] } }),
    });
  }
};
