/* FFVL Flashcards – statistiques facultatives, sans identifiant de visiteur. */
(() => {
  "use strict";
  const code = document.currentScript?.dataset.goatcounter || "";
  const defaultOn = document.currentScript?.dataset.statsDefault === "on";
  const endpoint = /^[a-z0-9][a-z0-9-]*$/.test(code)
    ? "https://" + code + ".goatcounter.com/count" : null;
  const PREF = "ffvl.stats.optin.v1";
  const QUEUE = "ffvl.stats.queue.v1";
  const LIMIT = 500;
  const TTL = 7 * 24 * 60 * 60 * 1000;
  const valid = name => name === "/ffvl-flashcards/" || name === "session-terminee" ||
    /^carte-corrigee-(vert|bleu|marron|vert-bleu|vert-marron|bleu-marron|vert-bleu-marron)$/.test(name);
  const production = location.protocol === "https:" &&
    location.hostname === "freddbox-hub.github.io" &&
    location.pathname.startsWith("/ffvl-flashcards/") && window.top === window;
  let sending = false, visitQueued = false, activeRequest = null, refusedInPage = false;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  };
  const clearQueue = () => { try { localStorage.removeItem(QUEUE); } catch {} };
  // Conserver les choix explicites de la version précédente, y compris les refus.
  const preference = () => !refusedInPage && (read(PREF) === "yes" || (read(PREF) === null && defaultOn));
  const allowed = () => Boolean(endpoint && production &&
    navigator.doNotTrack !== "1" && window.doNotTrack !== "1" &&
    navigator.globalPrivacyControl !== true && !navigator.webdriver &&
    preference());
  function pending() {
    try {
      const items = JSON.parse(read(QUEUE) || "[]");
      return Array.isArray(items) ? items.filter(x => x && valid(x.name) &&
        typeof x.id === "string" && Number.isFinite(x.at) &&
        x.at <= Date.now() && Date.now() - x.at < TTL).slice(-LIMIT) : [];
    } catch { return []; }
  }
  function save(items) {
    if (!items.length) { clearQueue(); return true; }
    return write(QUEUE, JSON.stringify(items.slice(-LIMIT)));
  }
  function enqueue(name) {
    if (!allowed() || !valid(name)) return false;
    const items = pending();
    // ID local uniquement pour retirer exactement l'entrée transmise.
    items.push({ name, at: Date.now(), id: Math.random().toString(36).slice(2) + "-" + Date.now() });
    if (!save(items)) return false;
    void flush();
    return true;
  }
  async function transmit(item) {
    const url = new URL(endpoint);
    url.searchParams.set("p", item.name);
    url.searchParams.set("rnd", Math.random().toString(36).slice(2));
    if (!item.name.startsWith("/")) {
      url.searchParams.set("e", "1");
      // GoatCounter count.js : no_session => ns. Chaque événement est compté.
      url.searchParams.set("ns", "1");
    }
    const controller = new AbortController();
    activeRequest = controller;
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      // Aucun cookie, referrer, paramètres de navigation, score ou code de question.
      // Réponse opaque : livraison au mieux, sans garantie de comptage côté serveur.
      await fetch(url.href, { method: "GET", mode: "no-cors", credentials: "omit",
        referrerPolicy: "no-referrer", cache: "no-store", signal: controller.signal });
    } finally { clearTimeout(timer); activeRequest = null; }
  }
  async function drain() {
    while (allowed() && navigator.onLine !== false) {
      const items = pending();
      if (!items.length) { clearQueue(); break; }
      const item = items[0];
      try { await transmit(item); } catch { break; }
      if (!allowed()) break;
      // Relire pour ne pas effacer de nouveaux événements ajoutés pendant l'envoi.
      if (!save(pending().filter(x => x.id !== item.id))) break;
    }
  }
  async function flush() {
    if (!allowed() || navigator.onLine === false || sending) return;
    sending = true;
    try {
      if (navigator.locks?.request) {
        await navigator.locks.request("ffvl.stats.flush", drain);
      } else {
        await drain();
      }
    } catch {} finally { sending = false; }
  }
  function visit() {
    if (document.visibilityState === "visible" && !visitQueued && allowed()) {
      visitQueued = enqueue("/ffvl-flashcards/");
    }
  }
  function stop() {
    activeRequest?.abort();
    clearQueue();
  }
  window.ffvlStats = Object.freeze({
    card(levels) {
      try {
        if (!Array.isArray(levels)) return;
        const names = [["V", "vert"], ["B", "bleu"], ["M", "marron"]]
          .filter(([level]) => levels.includes(level)).map(([, name]) => name);
        if (names.length) enqueue("carte-corrigee-" + names.join("-"));
      } catch {}
    },
    finish() { try { enqueue("session-terminee"); } catch {} }
  });
  function init() {
    const panel = document.getElementById("stats-privacy");
    const checkbox = document.getElementById("stats-choice");
    const status = document.getElementById("stats-status");
    const summary = document.getElementById("stats-summary");
    if (!endpoint || !production || !panel || !checkbox || !status) return;
    panel.hidden = false;
    const refresh = () => {
      checkbox.checked = preference();
      checkbox.disabled = navigator.doNotTrack === "1" || window.doNotTrack === "1" ||
        navigator.globalPrivacyControl === true || navigator.webdriver;
      if (checkbox.disabled) {
        checkbox.checked = false;
        status.textContent = "Les préférences de confidentialité du navigateur sont respectées.";
      } else {
        status.textContent = checkbox.checked ? "Statistiques activées." : "Statistiques désactivées.";
      }
      if (summary) summary.textContent = checkbox.checked ? "Statistiques d’utilisation : activées – réglages" : "Statistiques d’utilisation : désactivées – réglages";
    };
    refresh();
    checkbox.addEventListener("change", () => {
      const choice = checkbox.checked;
      if (!write(PREF, choice ? "yes" : "no")) {
        if (!choice) { refusedInPage = true; stop(); }
        refresh();
        status.textContent = "Impossible d’enregistrer ce choix sur cet appareil.";
        return;
      }
      refusedInPage = false;
      refresh();
      if (allowed()) { visit(); void flush(); } else stop();
    });
    window.addEventListener("storage", event => {
      if (event.key === PREF || event.key === null) {
        refresh();
        if (allowed()) { visit(); void flush(); } else stop();
      }
    });
    const resume = () => { if (allowed()) { save(pending()); visit(); void flush(); } else stop(); };
    window.addEventListener("online", resume);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") resume();
    });
    setInterval(() => { if (allowed()) void flush(); }, 60000);
    resume();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
