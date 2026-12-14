/* Le Comptoir, version téléphone : remplace la base et les connecteurs de claude.ai
   par le serveur Google Apps Script (même serveur que Le Standard, clé à part). */
(function(){
  var EXEC = 'https://script.google.com/macros/s/AKfycbz33GeQlM6FcVr_Wdvzz9z3hvaNn_jWXokh_ausPb2GAlAZor8Dd7ZNGYigNkOfh7MW0Q/exec';
  var COLS = ["produits","fournisseurs","clients","precommandes","lots","mouvements","activite","reglages"];
  var q = new URLSearchParams(location.search);
  var KEY = q.get("k") || localStorage.getItem("cpt-k") || "";
  if (q.get("k")) localStorage.setItem("cpt-k", q.get("k"));
  window.__PONT = true;

  function lire(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
  function ecrire(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  var cache = lire("cpt-cache", null);          // {rev, cols:{col:[docs]}}
  var pending = lire("cpt-pending", []);        // [{op, col, id, data}]
  var listeners = {}, etat = "", busy = false, flushT = 0;

  /* ---------- petit bandeau d'état, gros et lisible ---------- */
  var css = document.createElement("style");
  css.textContent = "#pont{position:fixed;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top));z-index:9999;font:700 15px/1.3 Manrope,system-ui,sans-serif;padding:9px 16px;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.35);max-width:92vw;text-align:center}#pont.ok{background:#173d27;color:#7CF0A8}#pont.att{background:#3d3317;color:#FFD66B}#pont.err{background:#4a1717;color:#FFB1B1;border-radius:14px}#pont[hidden]{display:none}#pontk{position:fixed;inset:0;z-index:10000;background:#0F0E0C;color:#EDEAE2;display:grid;place-items:center;padding:28px;font:600 20px/1.5 Manrope,system-ui,sans-serif;text-align:center}#pontk b{color:#D3AE5E;font-size:28px;display:block;margin-bottom:12px}";
  document.head.appendChild(css);
  function bandeau(cls, txt, garder){
    var el = document.getElementById("pont");
    if (!el){ if (!document.body) return; el = document.createElement("div"); el.id = "pont"; document.body.appendChild(el); }
    el.className = cls; el.textContent = txt; el.hidden = false;
    clearTimeout(bandeau.t); if (!garder) bandeau.t = setTimeout(function(){ el.hidden = true; }, 2500);
  }
  function majEtat(){
    if (etat === "err-cle") return bandeau("err", "⚠️ Le serveur ne reconnaît pas l'app. Il faut recoller le script Google (étape PC), puis recharger.", true);
    if (etat === "err-reseau") return bandeau("err", pending.length ? "📵 Pas de réseau : " + pending.length + " modif(s) gardée(s), envoi dès le retour du réseau" : "📵 Pas de réseau : données du dernier chargement", true);
    if (pending.length) return bandeau("att", "⏳ " + pending.length + " modif(s) en cours d'envoi…", true);
    if (etat === "ok") bandeau("ok", "✅ Sauvegardé");
  }

  /* ---------- appel au serveur ---------- */
  function post(fn, args){
    return fetch(EXEC, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body: JSON.stringify({k: KEY, fn: fn, args: args || []})})
      .then(function(r){ return r.json(); })
      .then(function(d){ if (!d.ok){ var e = new Error(d.err); e.code = /clé invalide|fonction inconnue/.test(d.err) ? "cle" : "serveur"; throw e; } return d.r; });
  }
  function erreur(e){ etat = e && e.code === "cle" ? "err-cle" : "err-reseau"; majEtat(); }

  /* ---------- base locale ---------- */
  function appliquer(c, o){
    var l = c.cols[o.col] || (c.cols[o.col] = []);
    var i = -1; for (var j = 0; j < l.length; j++) if (l[j].id === o.id){ i = j; break; }
    if (o.op === "del"){ if (i >= 0) l.splice(i, 1); return; }
    var d = Object.assign({}, o.data, {id: o.id});
    if (i >= 0) l[i] = d; else l.push(d);
  }
  function emit(col){
    var docs = (cache && cache.cols[col]) || [];
    var snap = {docs: docs.map(function(d){ return {id: d.id, data: function(){ var x = Object.assign({}, d); delete x.id; return x; }}; })};
    (listeners[col] || []).forEach(function(f){ try { f(snap); } catch(e){ console.warn(e); } });
  }
  function emitAll(){ COLS.concat(Object.keys(listeners)).forEach(function(c, i, a){ if (a.indexOf(c) === i) emit(c); }); }
  function garder(){ ecrire("cpt-cache", cache); ecrire("cpt-pending", pending); }

  function charger(){
    if (!KEY) return;
    return post("cAll").then(function(r){
      cache = {rev: r.rev, cols: r.cols || {}};
      pending.forEach(function(o){ appliquer(cache, o); });
      garder(); emitAll(); etat = "ok"; majEtat();
      if (r.importe) bandeau("ok", "📥 " + r.importe.docs + " fiches récupérées de Claude");
      if (pending.length) envoyer();
    }).catch(erreur);
  }
  function envoyer(){
    if (busy || !pending.length) return;
    busy = true; var lot = pending.slice(0, 200);
    post("cBatch", [lot]).then(function(r){
      pending = pending.slice(lot.length); if (cache) cache.rev = r.rev;
      busy = false; etat = "ok"; garder(); majEtat(); if (pending.length) envoyer();
    }).catch(function(e){ busy = false; erreur(e); setTimeout(envoyer, 8000); });
  }
  function ajouter(o){
    if (!cache) cache = {rev: 0, cols: {}};
    pending.push(o); appliquer(cache, o); garder();
    setTimeout(function(){ emit(o.col); }, 0);
    clearTimeout(flushT); flushT = setTimeout(envoyer, 300); majEtat();
    return Promise.resolve();
  }
  // regarde toutes les 30 s si quelque chose a changé ailleurs (le script, Claude)
  setInterval(function(){
    if (!KEY || document.hidden || busy || pending.length) return;
    post("cRev").then(function(rev){ if (!cache || rev !== cache.rev) charger(); else if (etat !== "ok"){ etat = "ok"; majEtat(); } }).catch(erreur);
  }, 30000);
  window.addEventListener("online", function(){ envoyer(); charger(); });
  document.addEventListener("visibilitychange", function(){ if (!document.hidden && KEY && !pending.length) post("cRev").then(function(rev){ if (!cache || rev !== cache.rev) charger(); }).catch(function(){}); });

  /* ---------- ce que Le Comptoir attend de claude.ai ---------- */
  var db = {collection: function(col){ return {
    onSnapshot: function(cb){ (listeners[col] || (listeners[col] = [])).push(cb); if (cache) setTimeout(function(){ emit(col); }, 0); return function(){}; },
    doc: function(id){ return {
      set: function(data){ return ajouter({op:"set", col: col, id: String(id), data: JSON.parse(JSON.stringify(data || {}))}); },
      delete: function(){ return ajouter({op:"del", col: col, id: String(id)}); }
    }; }
  }; }};
  var user = {can: function(){ return Promise.resolve(true); }};
  var mcp = {
    callTool: function(server, tool, input){ return post("cMcp", [server, tool, input || {}]); },
    describeTool: function(){ return Promise.resolve({inputSchema:{properties:{}}}); }
  };
  window.__pontImport = function(){ return post("cImport").then(function(r){ return charger().then(function(){ return r; }); }); };
  window.claude = {use: function(n){ return Promise.resolve(n === "db" ? db : n === "user" ? user : n === "mcp" ? mcp : null); }};

  document.addEventListener("DOMContentLoaded", function(){
    if (!KEY){
      var d = document.createElement("div"); d.id = "pontk";
      d.innerHTML = "<div><b>Le Comptoir</b>Ouvre l'app avec ton lien personnel (celui qui finit par <i>?k=…</i>).<br><br>Il est dans ton fil Claude « Passer Le Comptoir en app mobile ».</div>";
      document.body.appendChild(d); return;
    }
    if (cache) majEtat();
    charger();
  });
})();
