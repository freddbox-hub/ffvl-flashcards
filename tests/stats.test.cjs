// Exécuter : node --test tests/stats.test.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../stats.js"), "utf8");
const PREF = "ffvl.stats.optin.v1", QUEUE = "ffvl.stats.queue.v1";
const settle = () => new Promise(resolve => setImmediate(resolve));

function setup({ code = "test-stats", online = true, consent = false, defaultOn = true,
    host = "freddbox-hub.github.io", privacy = false, storage = new Map(), fail = false } = {}) {
  const events = {}, requests = [], el = new Map();
  for (const id of ["stats-privacy", "stats-choice", "stats-status", "stats-summary"]) {
    el.set(id, { hidden: true, checked: false, disabled: false,
      addEventListener(name, fn) { events[id + name] = fn; } });
  }
  if (consent) storage.set(PREF, "yes");
  const document = { readyState: "complete", visibilityState: "visible",
    currentScript: { dataset: { goatcounter: code, statsDefault: defaultOn ? "on" : "" } },
    getElementById(id) { return el.get(id); },
    addEventListener(name, fn) { events[name] = fn; } };
  const navigator = { onLine: online, globalPrivacyControl: privacy };
  const window = { addEventListener(name, fn) { events[name] = fn; } };
  window.top = window;
  vm.runInNewContext(source, {
    document, navigator, window, location: { protocol: "https:", hostname: host, pathname: "/ffvl-flashcards/" },
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k) },
    URL, AbortController, setTimeout, clearTimeout, setInterval() {},
    fetch: async (url, opts) => { requests.push({url: new URL(url),opts}); if (fail) throw new Error("offline"); return {}; }
  });
  return { requests, storage, el, events, navigator, stats: window.ffvlStats,
    choose(value) { el.get("stats-choice").checked = value; events["stats-choicechange"](); },
    reconnect() { fail = false; navigator.onLine = true; events.online(); }
  };
}
test("aucune transmission sans configuration, en développement, avec refus ou signal de confidentialité", async () => {
  for (const options of [{code:"",consent:true},{defaultOn:false},{storage:new Map([[PREF,"no"]])},{host:"localhost",consent:true},{privacy:true,consent:true}]) {
    const s = setup(options); s.stats.finish(); s.stats.card(["V"]); await settle();
    assert.equal(s.requests.length,0); assert.equal(s.storage.has(QUEUE),false);
  }
});
test("activation par défaut, visite, corrections répétées, niveaux combinés et fin de session", async () => {
  const s = setup(); assert.equal(s.el.get("stats-choice").checked,true);
  s.stats.card(["B","V","B"]); s.stats.card(["B","V"]); s.stats.finish(); s.stats.card(["invalid"]);
  await settle();
  assert.deepEqual(s.requests.map(x=>x.url.searchParams.get("p")),
    ["/ffvl-flashcards/","carte-corrigee-vert-bleu","carte-corrigee-vert-bleu","session-terminee"]);
  for (const {url,opts} of s.requests) {
    assert.equal(url.origin,"https://test-stats.goatcounter.com");
    assert.equal(url.searchParams.get("ns"),url.searchParams.get("p").startsWith("/") ? null : "1");
    assert.ok([...url.searchParams.keys()].every(k=>["p","e","ns","rnd"].includes(k)));
    assert.equal(opts.credentials,"omit"); assert.equal(opts.referrerPolicy,"no-referrer");
  }
  assert.equal(s.storage.has(QUEUE),false);
});
test("mise en attente hors connexion et reprise", async () => {
  const s = setup({online:false,consent:true});
  s.stats.card(["M"]); s.stats.finish(); await settle(); assert.equal(s.requests.length,0);
  assert.equal(JSON.parse(s.storage.get(QUEUE)).length,3);
  s.reconnect(); await settle(); assert.equal(s.requests.length,3); assert.equal(s.storage.has(QUEUE),false);
});
test("refus : effacement de la file sans affecter l’historique ni les favoris", async () => {
  const s = setup({online:false,consent:true});
  s.storage.set("ffvl.history","history"); s.storage.set("ffvl.favorites","favorites");
  s.stats.card(["V"]); s.choose(false); s.reconnect(); await settle();
  assert.equal(s.requests.length,0); assert.equal(s.storage.has(QUEUE),false);
  assert.equal(s.storage.get("ffvl.history"),"history"); assert.equal(s.storage.get("ffvl.favorites"),"favorites");
});
test("échec réseau conservé, reprise ultérieure", async () => {
  const s = setup({consent:true,fail:true}); await settle();
  assert.equal(JSON.parse(s.storage.get(QUEUE)).length,1);
  s.reconnect(); await settle(); assert.equal(s.requests.length,2); assert.equal(s.storage.has(QUEUE),false);
});
test("événements vieux de 7 jours et éléments illicites ignorés", async () => {
  const storage=new Map([[QUEUE,JSON.stringify([{name:"session-terminee",id:"a",at:Date.now()-8*86400000},{name:"code-question-personnel",id:"b",at:Date.now()}])]]);
  const s=setup({storage,consent:true}); await settle();
  assert.deepEqual(s.requests.map(x=>x.url.searchParams.get("p")),["/ffvl-flashcards/"]);
});

test("refus antérieur conservé et réactivation manuelle possible", async () => {
  const s = setup({storage:new Map([[PREF,"no"]])});
  await settle(); assert.equal(s.requests.length,0); assert.equal(s.el.get("stats-choice").checked,false);
  s.choose(true); await settle(); assert.equal(s.requests.length,1);
  s.choose(false); s.stats.finish(); await settle(); assert.equal(s.requests.length,1);
});
