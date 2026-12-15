/* Le Comptoir : la carte, façon jeu vidéo.
   Utilise les données et fonctions de la page (S, P, pnom, etatEmail, editFour, editClient, proj, esc, emailsOf, copyText…). */
(function(){
"use strict";
const K = window.CARTE = Object.assign(window.CARTE || {}, {vb:null, qui:"tous", prod:"", etat:"", sel:null, liste:null});
const W = 1000, H = 520, VB0 = [0, -10, W, H + 20];
const BOX = {monde:[-30, -36, 85, 62], europe:[-12, 28, 38, 55], france:[-5.5, 41.2, 9.8, 51.3], tunisie:[7.3, 30.2, 11.8, 37.6], maroc:[-13.5, 27.5, -0.8, 36], madagascar:[42.5, -26, 51, -11.5]};
const ZOOMS = {}; Object.entries(BOX).forEach(([k, [lo1, la1, lo2, la2]]) => { const [x1, y1] = proj(lo1, la2), [x2, y2] = proj(lo2, la1); ZOOMS[k] = [x1, y1, x2 - x1, y2 - y1]; });
const ETAT_C = {gris:"#9AA4B2", ciel:"#4CC9F0", bleu:"#5B7CFA", orange:"#FFA62B", vert:"#4ADE80", rouge:"#F7567C"};
const ETAT_L = {gris:"Pas lancé", ciel:"Dans la file", bleu:"Attend une réponse", orange:"À toi de jouer", vert:"A répondu", rouge:"Stop"};
const ETAT_RANG = {gris:"Commun", ciel:"En route", bleu:"En attente", orange:"Quête", vert:"Rare", rouge:"Hors jeu"};

/* ---------- Les dessins des produits (40 x 40) ---------- */
const ICO = {
  "huile-olive": `<path d="M17 4h6v5h-6z" fill="#8B5A2B"/><path d="M16.5 9h7v4c4 2 5.5 5 5.5 9v12a3 3 0 01-3 3H14a3 3 0 01-3-3V22c0-4 1.5-7 5.5-9z" fill="#2F6B2A"/><path d="M14 13.5c-1.6 2-2 4.6-2 8.5v11" stroke="#7FC36B" stroke-width="1.6" fill="none" opacity=".7"/><rect x="12.5" y="21" width="15" height="9" rx="1.5" fill="#F3D27A"/><ellipse cx="20" cy="25.5" rx="3.2" ry="2.4" fill="#556B2F"/><path d="M20 23.1v-1.6" stroke="#556B2F" stroke-width="1"/>`,
  "dattes": `<ellipse cx="13" cy="25" rx="5" ry="9" transform="rotate(-25 13 25)" fill="#7A3E12"/><ellipse cx="21" cy="22" rx="5" ry="10" fill="#9A4F17"/><ellipse cx="28.5" cy="25" rx="5" ry="9" transform="rotate(25 28.5 25)" fill="#6B3510"/><path d="M19 15c1-2 3-2 4 0M11 19c1-1.5 2.5-1.5 3.5 0" stroke="#E0A45E" stroke-width="1.4" fill="none" opacity=".8"/><path d="M21 12V6M21 8l-4-3M21 8l4-3" stroke="#6E8B3D" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  "figue-barbarie": `<ellipse cx="20" cy="27" rx="10" ry="11" fill="#3E9B4F"/><ellipse cx="17" cy="25" rx="4" ry="6" fill="#62C06F" opacity=".6"/><g fill="#E8F5C8"><circle cx="15" cy="22" r=".9"/><circle cx="22" cy="20" r=".9"/><circle cx="25" cy="27" r=".9"/><circle cx="18" cy="31" r=".9"/><circle cx="23" cy="34" r=".9"/></g><ellipse cx="13" cy="12" rx="4" ry="5" fill="#E83F7A"/><ellipse cx="22" cy="9" rx="4" ry="5" fill="#F06292"/><ellipse cx="29" cy="14" rx="3.6" ry="4.6" fill="#D81B60"/><path d="M12 9.5l1 1M21 6.5l1 1M28 11.5l1 1" stroke="#FFD1E1" stroke-width="1"/>`,
  "vanille": `<path d="M9 35C14 24 20 13 30 5" stroke="#3B2314" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M14 35C18 25 24 15 33 9" stroke="#5A3520" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(26 26)"><path d="M0-8C3-8 4-3 0 0C-4-3-3-8 0-8z" fill="#FFF6CF"/><path d="M0 8C3 8 4 3 0 0C-4 3-3 8 0 8z" fill="#FFF6CF"/><path d="M-8 0C-8-3-3-4 0 0C-3 4-8 3-8 0z" fill="#FFF0B3"/><path d="M8 0C8-3 3-4 0 0C3 4 8 3 8 0z" fill="#FFF0B3"/><circle r="2.2" fill="#F2C230"/></g>`,
  "safran": `<path d="M20 38V22" stroke="#4E8C3A" stroke-width="2"/><path d="M20 24C11 22 9 13 13 7c3 4 5 8 7 12 2-4 4-8 7-12 4 6 2 15-7 17z" fill="#8E5BD8"/><path d="M20 24c-3-5-3-11 0-17 3 6 3 12 0 17z" fill="#B48CF0"/><path d="M20 20l-4-9M20 20V9M20 20l4-9" stroke="#E2231A" stroke-width="1.8" stroke-linecap="round"/>`,
  "perles": `<path d="M5 30c0-9 7-14 15-14s15 5 15 14z" fill="#C9B79C"/><path d="M5 30c4 5 26 5 30 0" stroke="#A8916E" stroke-width="2" fill="none"/><circle cx="20" cy="21" r="8" fill="#F5F2EC"/><circle cx="20" cy="21" r="8" fill="url(#cPerle)"/><circle cx="17" cy="18" r="2.4" fill="#fff"/>`,
  "tapis": `<rect x="7" y="7" width="26" height="26" rx="1.5" fill="#B3262E"/><rect x="10" y="10" width="20" height="20" fill="none" stroke="#F2D39B" stroke-width="1.4"/><path d="M20 12l6 8-6 8-6-8z" fill="#1F3F75"/><path d="M20 16l3 4-3 4-3-4z" fill="#F2D39B"/><path d="M7 7v-3M11 7v-3M15 7v-3M19 7v-3M23 7v-3M27 7v-3M31 7v-3M7 33v3M11 33v3M15 33v3M19 33v3M23 33v3M27 33v3M31 33v3" stroke="#F4E6C6" stroke-width="1.2"/>`,
  "fouta": `<path d="M8 9h24v22H8z" fill="#F7F3EA"/><path d="M8 12h24M8 16h24M8 24h24M8 28h24" stroke="#2C7DA0" stroke-width="2.2"/><path d="M8 20h24" stroke="#E07A5F" stroke-width="2.2"/><path d="M10 31v4M14 31v4M18 31v4M22 31v4M26 31v4M30 31v4" stroke="#C9BFA9" stroke-width="1.2"/>`,
  "argent-bali": `<ellipse cx="20" cy="24" rx="12" ry="10" fill="none" stroke="#C9D3DE" stroke-width="4"/><ellipse cx="20" cy="24" rx="12" ry="10" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/><path d="M14 13l6-7 6 7-6 3z" fill="#5FD3C6"/><path d="M14 13l6 3 6-3" stroke="#2A9D8F" stroke-width="1" fill="none"/>`,
  "or-turquie": `<path d="M6 30l4-7h12l4 7z" fill="#E0A526"/><path d="M18 30l4-7h12l4 7z" fill="#D4961A" transform="translate(-4 0)"/><path d="M12 22l4-7h12l4 7z" fill="#F5C542"/><path d="M15 17h12" stroke="#FFF1B8" stroke-width="1.4"/><path d="M8 28h12" stroke="#FFE08A" stroke-width="1.2"/>`,
  "saphir": `<path d="M8 15l6-7h12l6 7-12 18z" fill="#1E4FD8"/><path d="M8 15h24L20 33z" fill="#2D6BFF"/><path d="M14 8l-2 7 8 18M26 8l2 7-8 18M12 15l8-7 8 7" stroke="#9EC1FF" stroke-width="1" fill="none" opacity=".8"/><path d="M14 11l3-2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
  "autre": `<rect x="7" y="11" width="26" height="22" rx="2" fill="#A0703D"/><path d="M7 18h26M7 26h26M14 11v22M26 11v22" stroke="#6E4A24" stroke-width="1.6"/><path d="M5 11h30l-3-5H8z" fill="#C28A4E"/>`
};
const ico = id => ICO[id] ? id : "autre";

/* ---------- Où est chaque contact ---------- */
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^st /, "saint ").replace(/^ste /, "sainte ");
const DOM = {"la reunion":"RE", "reunion":"RE", "martinique":"MQ", "guadeloupe":"GP", "guyane":"GF", "mayotte":"YT", "nouvelle caledonie":"NC", "polynesie":"PF", "tahiti":"PF", "corse":"FR"};
const CAP2 = {RE:[-21.1, 55.5], MQ:[14.64, -61.02], GP:[16.25, -61.55], GF:[4.93, -52.33], YT:[-12.78, 45.23], NC:[-22.27, 166.45], PF:[-17.53, -149.57]};
function villes(cc){
  K.idx = K.idx || {};
  if (!K.idx[cc]){ const m = new Map(); String((window.GEO_VILLES || {})[cc] || "").split(";").forEach(x => { const [n, a, b] = x.split("|"); if (n) m.set(n, [+a, +b]); }); K.idx[cc] = m; }
  return K.idx[cc];
}
const codePays = p => { const n = norm(p); if (!n) return ""; const N = window.GEO_NOMS || {}; return N[n] || N[n.replace(/^(la|le|les|l) /, "")] || ""; };
function lieu(o){
  let cc = codePays(o.pays), v = String(o.ville || ""), approx = false;
  const par = v.match(/\(([^)]*)\)/); if (par){ const d = DOM[norm(par[1])] || codePays(par[1]); if (d) cc = d; v = v.replace(/\([^)]*\)/, ""); }
  if (!cc) cc = "FR";
  const m = villes(cc), n = norm(v);
  const essais = [n, n.replace(/ \d+(e|er|eme)?$/, ""), n.replace(/ (cedex|centre|ville)\b.*$/, ""), norm(v.split(/,| - |\//)[0]), n.split(" ")[0]];
  let ll = null; for (const e of essais){ if (e && m.has(e)){ ll = m.get(e); break; } }
  if (!ll && DOM[n]){ cc = DOM[n]; ll = CAP2[cc]; }
  if (!ll){ ll = CAP2[cc] || (window.GEO_CAP || {})[cc]; approx = true; if (!ll) return null; }
  const [x, y] = proj(ll[1], ll[0]);
  if (approx){ let h = 7; for (const ch of String(o.id || o.nom || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const a = (h % 360) * Math.PI / 180, r = 1.2 + (h % 7) * 0.35; return {x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, cc, approx}; }
  return {x, y, cc, approx};
}

/* ---------- Les données ---------- */
function points(){
  const pts = [];
  [["fournisseurs", "f"], ["clients", "c"]].forEach(([col, t]) => S[col].forEach(o => {
    const key = o.id + "|" + (o.ville || "") + "|" + (o.pays || "");
    K.cache = K.cache || {};
    if (!(key in K.cache)) K.cache[key] = lieu(o);
    const g = K.cache[key], e = etatEmail(o);
    pts.push({o, t, col, g, prod: ico(o.produitId), etat: e[1], txt: e[0]});
  }));
  return pts;
}
const visible = p => (K.qui === "tous" || K.qui === p.t) && (!K.prod || p.prod === K.prod || (K.prod === "autre" && p.prod === "autre")) && (!K.etat || p.etat === K.etat);

/* ---------- Le dessin ---------- */
function defs(){
  return `<defs>
    <pattern id="cGrid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#2A4A6B" stroke-width=".25" opacity=".55"/></pattern>
    <radialGradient id="cSea" cx="55%" cy="35%" r="80%"><stop offset="0" stop-color="#16395A"/><stop offset="1" stop-color="#081626"/></radialGradient>
    <radialGradient id="cPerle" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#D9CBB8" stop-opacity=".9"/></radialGradient>
    <radialGradient id="cGlow"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
    <filter id="cShadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#000" flood-opacity=".55"/></filter>
    ${Object.entries(ICO).map(([k, v]) => `<symbol id="ci-${k}" viewBox="0 0 40 40">${v}</symbol>`).join("")}
  </defs>`;
}
function fond(pays){
  const actifs = new Set(); (K.pts || points()).forEach(p => p.g && actifs.add(p.g.cc));
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#cSea)"/><rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#cGrid)"/>
    <g class="c-land">${(window.GEO_PAYS || []).map(c => `<path d="${c.d}" class="${actifs.has(c.c) ? "on" : ""}"><title>${esc(c.n)}</title></path>`).join("")}</g>`;
}
function vb(){ return K.vb || (K.vb = ZOOMS.monde.slice()); }
function echelle(){ const svg = document.querySelector("#cSvg"); if (!svg) return 1; const r = svg.getBoundingClientRect(); return Math.min((r.width || 900) / vb()[2], (r.height || 500) / vb()[3]); }

function placer(){
  const svg = document.querySelector("#cSvg"); if (!svg) return;
  const [x, y, w, h] = vb(); svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  const s = echelle(), u = 1 / s, cell = 34 * u;
  const pts = (K.pts || (K.pts = points())).filter(p => p.g && visible(p));
  const groupes = new Map();
  pts.forEach(p => { const k = Math.round(p.g.x / cell) + ":" + Math.round(p.g.y / cell); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(p); });
  let out = "";
  groupes.forEach((g, k) => {
    const cx = g.reduce((a, p) => a + p.g.x, 0) / g.length, cy = g.reduce((a, p) => a + p.g.y, 0) / g.length;
    if (g.length === 1){ const p = g[0]; out += jeton(p, p.g.x, p.g.y, u); return; }
    const parE = {}, parP = {}; g.forEach(p => { parE[p.etat] = (parE[p.etat] || 0) + 1; parP[p.prod] = (parP[p.prod] || 0) + 1; });
    const top = Object.entries(parP).sort((a, b) => b[1] - a[1])[0][0];
    const urgent = parE.orange ? "orange" : parE.vert ? "vert" : Object.entries(parE).sort((a, b) => b[1] - a[1])[0][0];
    const r = 15 * u, tot = g.length; let a0 = -Math.PI / 2, arcs = "";
    ["vert", "orange", "bleu", "ciel", "gris", "rouge"].forEach(e => { const n = parE[e]; if (!n) return; const a1 = a0 + n / tot * 2 * Math.PI;
      if (n === tot) arcs += `<circle r="${r}" fill="none" stroke="${ETAT_C[e]}" stroke-width="${3.2 * u}"/>`;
      else arcs += `<path d="M${Math.cos(a0) * r},${Math.sin(a0) * r}A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${Math.cos(a1) * r},${Math.sin(a1) * r}" fill="none" stroke="${ETAT_C[e]}" stroke-width="${3.2 * u}"/>`; a0 = a1; });
    const ids = g.map(p => p.t + ":" + p.o.id).join(",");
    out += `<g class="c-grp${urgent === "orange" ? " pulse" : ""}" transform="translate(${cx} ${cy})" data-cgrp="${esc(ids)}" tabindex="0" role="button" aria-label="${tot} contacts ici">
      <circle r="${r + 2 * u}" fill="#000" opacity=".35"/><circle r="${r}" fill="#0E2238"/>${arcs}
      <use href="#ci-${top}" x="${-10 * u}" y="${-10 * u}" width="${20 * u}" height="${20 * u}"/>
      <g transform="translate(${11 * u} ${-11 * u})"><circle r="${8 * u}" fill="${ETAT_C[urgent]}" stroke="#0E2238" stroke-width="${1.5 * u}"/><text text-anchor="middle" dy="${3.4 * u}" style="font-size:${(tot > 99 ? 7.5 : 9.5) * u}px">${tot}</text></g></g>`;
  });
  document.querySelector("#cPins").innerHTML = out;
  const sel = K.sel && pts.find(p => p.t + ":" + p.o.id === K.sel);
  document.querySelector("#cSel").innerHTML = sel ? `<circle cx="${sel.g.x}" cy="${sel.g.y}" r="${22 * u}" fill="none" stroke="#FFE08A" stroke-width="${2 * u}" stroke-dasharray="${4 * u} ${3 * u}" class="c-spin" style="transform-origin:${sel.g.x}px ${sel.g.y}px"/>` : "";
  const z = document.querySelector("#cZoomTxt"); if (z) z.textContent = "x" + fmtN(Math.round(VB0[2] / w * 10) / 10);
}
function jeton(p, x, y, u){
  const c = ETAT_C[p.etat], r = 12 * u, f = p.t === "f";
  const forme = f ? `<path d="${[0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return (i ? "L" : "M") + (Math.cos(a) * r * 1.08).toFixed(3) + "," + (Math.sin(a) * r * 1.08).toFixed(3); }).join("")}Z"` : `<circle r="${r}"`;
  return `<g class="c-tok${p.etat === "orange" ? " pulse" : ""}" transform="translate(${x} ${y})" data-ctok="${p.t}:${esc(p.o.id)}" tabindex="0" role="button" aria-label="${esc(p.o.nom)}">
    <title>${esc(p.o.nom)} · ${esc(p.txt)}</title>
    ${forme} fill="#0E2238" stroke="${c}" stroke-width="${2.6 * u}"/>
    <use href="#ci-${p.prod}" x="${-9 * u}" y="${-9 * u}" width="${18 * u}" height="${18 * u}"/>${p.o.gros === "oui" ? `<path transform="translate(${9 * u} ${-10 * u}) scale(${u})" d="M0-6l1.8 3.8 4.2.5-3.1 2.9.8 4.1L0 3.3-3.7 5.3l.8-4.1-3.1-2.9 4.2-.5z" fill="#FFD25A" stroke="#0E2238" stroke-width="1"/>` : ""}</g>`;
}

/* ---------- La fiche ---------- */
function fiche(id){
  const [t, oid] = id.split(":"), o = S[t === "f" ? "fournisseurs" : "clients"].find(x => x.id === oid); if (!o) return "";
  const e = etatEmail(o), c = ETAT_C[e[1]], pr = P(o.produitId), g = (K.cache || {})[o.id + "|" + (o.ville || "") + "|" + (o.pays || "")];
  const etapes = t === "f" ? STATUTS_FOUR.slice(0, -1) : ETAPES_CLIENT.slice(0, -1), et = (t === "f" ? o.statut : o.etape) || "À contacter";
  const i = Math.max(0, etapes.indexOf(et)), perdu = /Perdu|Écarté/.test(et), niv = perdu ? 0 : i + 1;
  const em = emailsOf(o)[0] || "";
  const stat = (l, v) => v ? `<div class="c-st"><span>${l}</span><b>${v}</b></div>` : "";
  return `<div class="c-card" style="--rc:${c}" role="dialog" aria-label="Fiche de ${esc(o.nom)}">
    <button class="c-x" type="button" data-cclose aria-label="Fermer">✕</button>
    <div class="c-rang">${ETAT_RANG[e[1]]} · ${t === "f" ? "Fournisseur" : "Client"}${o.gros === "oui" ? " · ★ Gros acheteur" : ""}</div>
    <div class="c-score" title="${esc(score(o).why.join(", "))}"><b>⚡ ${score(o).n}</b><span>/100 potentiel</span><small>${esc(score(o).why.slice(0, 4).join(" · "))}</small></div>
    <div class="c-art"><div class="c-halo"></div><svg viewBox="0 0 40 40"><use href="#ci-${ico(o.produitId)}"/></svg></div>
    <h2>${esc(o.nom)}</h2>
    <div class="c-sub">${esc(pr ? pnom(pr) : "Produit à choisir")} · ${esc([o.ville, o.pays].filter(Boolean).join(", ") || "Lieu inconnu")}${g && g.approx ? " <i>(position approximative)</i>" : ""}</div>
    <div class="c-lvl"><span>Niveau ${niv} / ${etapes.length}</span><span>${esc(perdu ? et : etapes[i])}</span></div>
    <div class="c-xp"><i style="width:${perdu ? 100 : Math.round(niv / etapes.length * 100)}%;${perdu ? "background:#F7567C" : ""}"></i></div>
    <div class="c-quest"><span>Mission</span>${esc(e[0])}</div>
    <div class="c-stats">
      ${stat("Email", em ? esc(em) : "<em>à trouver</em>")}
      ${stat("Téléphone", esc(o.tel || o.telephone || ""))}
      ${stat("Site", o.site ? linkOut(o.site) : "")}
      ${stat("Activité", esc(o.activite || o.type || ""))}
      ${stat("Dernier contact", o.dernierContact ? esc(fmtD(o.dernierContact)) : "")}
      ${stat("Relances", num(o.nbRelances) ? String(num(o.nbRelances)) : "")}
    </div>
    ${o.notes ? `<p class="c-note">${esc(String(o.notes).slice(0, 240))}</p>` : ""}
    <div class="c-acts">${em ? `<button class="c-btn" type="button" data-ccopy="${esc(em)}">Copier l'email</button>` : ""}<button class="c-btn gold" type="button" data-cedit="${esc(id)}">Ouvrir la fiche complète</button></div>
  </div>`;
}
function liste(ids){
  const items = ids.split(",").map(id => { const [t, oid] = id.split(":"); const o = S[t === "f" ? "fournisseurs" : "clients"].find(x => x.id === oid); return o && {id, t, o, e: etatEmail(o)}; }).filter(Boolean);
  const lieuTxt = [...new Set(items.map(x => x.o.ville).filter(Boolean))].slice(0, 3).join(", ");
  return `<div class="c-card c-list" style="--rc:#FFE08A" role="dialog" aria-label="Contacts ici">
    <button class="c-x" type="button" data-cclose aria-label="Fermer">✕</button>
    <div class="c-rang">${items.length} contacts · ${esc(lieuTxt)}</div>
    <div class="c-rows">${items.sort((a, b) => scoreN(b.o) - scoreN(a.o)).map(x => `<button type="button" class="c-row" data-cpick="${esc(x.id)}"><svg viewBox="0 0 40 40"><use href="#ci-${ico(x.o.produitId)}"/></svg><span><b>⚡${scoreN(x.o)} ${esc(x.o.nom)}</b><small>${x.t === "f" ? "Fournisseur" : "Client"} · ${esc(x.o.ville || "")}</small></span><i style="background:${ETAT_C[x.e[1]]}" title="${esc(x.e[0])}"></i></button>`).join("")}</div>
  </div>`;
}
function panneau(){ const el = document.querySelector("#cPanel"); if (!el) return; el.innerHTML = K.sel ? fiche(K.sel) : K.liste ? liste(K.liste) : ""; el.hidden = !(K.sel || K.liste); }

/* ---------- La page ---------- */
K.html = function(){
  if (!window.GEO_PAYS || !window.GEO_VILLES) return `<div class="c-load">Chargement de la carte…</div>`;
  const pts = K.pts = points(), tot = pts.filter(p => (K.qui === "tous" || K.qui === p.t));
  const nonPlaces = tot.filter(p => !p.g).length;
  const parE = {}; tot.forEach(p => parE[p.etat] = (parE[p.etat] || 0) + 1);
  const parP = {}; tot.forEach(p => parP[p.prod] = (parP[p.prod] || 0) + 1);
  const prods = Object.keys(parP).sort((a, b) => parP[b] - parP[a]);
  const nomP = id => id === "autre" ? "Autres" : pnom(P(id));
  const qui = (v, l, n) => `<button type="button" class="${K.qui === v ? "on" : ""}" data-cqui="${v}">${l} <b>${n}</b></button>`;
  return `<div class="c-wrap">
    <div class="c-top">
      <div class="c-qui">${qui("tous", "Tous", pts.length)}${qui("f", "⬢ Fournisseurs", pts.filter(p => p.t === "f").length)}${qui("c", "● Clients", pts.filter(p => p.t === "c").length)}</div>
      <div class="c-res">${["orange","vert","bleu","ciel","gris","rouge"].map(e => `<button type="button" class="c-gem${K.etat === e ? " on" : ""}${K.etat && K.etat !== e ? " off" : ""}" data-cetat="${e}" title="${ETAT_L[e]}"><i style="background:${ETAT_C[e]}"></i><b>${parE[e] || 0}</b><span>${ETAT_L[e]}</span></button>`).join("")}</div>
    </div>
    <div class="c-map">
      <svg id="cSvg" viewBox="${vb().join(" ")}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Carte des fournisseurs et clients">${defs()}${fond()}<g id="cSel"></g><g id="cPins"></g></svg>
      <div class="c-tools">
        <button type="button" data-czoom="in" aria-label="Zoomer">+</button><button type="button" data-czoom="out" aria-label="Dézoomer">−</button><span id="cZoomTxt"></span>
      </div>
      <div class="c-go">${[["monde","Monde"],["europe","Méditerranée"],["france","France"],["tunisie","Tunisie"],["maroc","Maroc"],["madagascar","Madagascar"]].map(([k, l]) => `<button type="button" data-cgo="${k}">${l}</button>`).join("")}</div>
      <div id="cPanel" class="c-panel" hidden></div>
      ${nonPlaces ? `<div class="c-warn">${nonPlaces} sans ville connue, pas sur la carte</div>` : ""}
    </div>
    <div class="c-inv">${prods.map(id => `<button type="button" class="c-slot${K.prod === id ? " on" : ""}${K.prod && K.prod !== id ? " off" : ""}" data-cprod="${id}" title="${esc(nomP(id))}"><svg viewBox="0 0 40 40"><use href="#ci-${id}"/></svg><b>${parP[id]}</b><span>${esc(nomP(id))}</span></button>`).join("")}</div>
    <div class="c-leg"><span>⬢ fournisseur</span><span>● client</span><span>Le contour donne l'état des emails. Clique sur un jeton pour voir sa fiche, sur un groupe pour voir qui est dedans. Molette ou pincement pour zoomer, glisser pour bouger.</span></div>
  </div>`;
};

/* ---------- Bouger, zoomer, cliquer ---------- */
function zoomA(f, px, py){
  const svg = document.querySelector("#cSvg"); const r = svg.getBoundingClientRect(); const [x, y, w, h] = vb();
  const nw = Math.min(VB0[2] * 1.2, Math.max(2.5, w / f)), k = nw / w, nh = h * k;
  const fx = px == null ? .5 : (px - r.left) / r.width, fy = py == null ? .5 : (py - r.top) / r.height;
  K.vb = [x + (w - nw) * fx, y + (h - nh) * fy, nw, nh]; planifier();
}
function aller(b){ // b = [x, y, w, h] : on garde les proportions de l'écran
  const svg = document.querySelector("#cSvg"); const r = svg.getBoundingClientRect(); const ar = r.width / Math.max(1, r.height);
  let [x, y, w, h] = b; if (w / h < ar){ const nw = h * ar; x -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y -= (nh - h) / 2; h = nh; }
  K.vb = [x, y, w, h]; planifier();
}
function planifier(){ if (K.raf) return; K.raf = requestAnimationFrame(() => { K.raf = 0; placer(); }); }
function centrer(id){
  const p = (K.pts || points()).find(p => p.t + ":" + p.o.id === id); if (!p || !p.g) return;
  const [, , w, h] = vb(); if (w > 60) aller([p.g.x - 20, p.g.y - 13, 40, 26]); else { K.vb = [p.g.x - w * .4, p.g.y - h / 2, w, h]; planifier(); }
}

K.mount = function(){
  const wrap = document.querySelector(".c-wrap"); if (!wrap) return;
  const svg = document.querySelector("#cSvg");
  if (!K.vbSet){ K.vbSet = true; aller(ZOOMS.monde); } else placer();
  panneau();
  const ptr = new Map(); let drag = null, moved = false;
  svg.addEventListener("wheel", e => { e.preventDefault(); zoomA(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), e.clientX, e.clientY); }, {passive:false});
  svg.addEventListener("pointerdown", e => { if (e.button > 0) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = false;
    if (ptr.size === 1) drag = {x:e.clientX, y:e.clientY, vb:vb().slice()}; else if (ptr.size === 2){ const [a, b] = [...ptr.values()]; drag = {pinch:Math.hypot(a[0] - b[0], a[1] - b[1]), vb:vb().slice(), cx:(a[0] + b[0]) / 2, cy:(a[1] + b[1]) / 2}; } });
  const mv = e => { if (!ptr.has(e.pointerId) || !drag) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); const r = svg.getBoundingClientRect();
    if (ptr.size === 2 && drag.pinch){ const [a, b] = [...ptr.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); K.vb = drag.vb.slice(); zoomA(d / drag.pinch, drag.cx, drag.cy); moved = true; return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    if (moved){ const s = drag.vb[2] / r.width; K.vb = [drag.vb[0] - dx * s, drag.vb[1] - dy * s, drag.vb[2], drag.vb[3]]; planifier(); } };
  const fin = e => { ptr.delete(e.pointerId); if (ptr.size === 0) drag = null; else if (ptr.size === 1){ const [p] = [...ptr.values()]; drag = {x:p[0], y:p[1], vb:vb().slice()}; } };
  if (K.off) K.off();
  window.addEventListener("pointermove", mv); window.addEventListener("pointerup", fin); window.addEventListener("pointercancel", fin);
  K.off = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", fin); window.removeEventListener("pointercancel", fin); };
  svg.addEventListener("click", e => { if (moved){ e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  wrap.addEventListener("click", async e => {
    e.stopPropagation();
    const t = e.target;
    if (t.closest("a[target=_blank]")){ return; }
    const tok = t.closest("[data-ctok]"); if (tok){ if (moved) return; K.sel = tok.dataset.ctok; K.liste = null; panneau(); placer(); return; }
    const grp = t.closest("[data-cgrp]"); if (grp){ if (moved) return; const ids = grp.dataset.cgrp.split(","); const ps = (K.pts || points()).filter(p => ids.includes(p.t + ":" + p.o.id) && p.g);
      const xs = ps.map(p => p.g.x), ys = ps.map(p => p.g.y), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
      const cw = Math.max(bw * 1.6, 5), ch = Math.max(bh * 1.6, 3.2);
      if ((bw > 1.2 || bh > 1.2) && vb()[2] > cw * 1.3) aller([(Math.min(...xs) + Math.max(...xs) - cw) / 2, (Math.min(...ys) + Math.max(...ys) - ch) / 2, cw, ch]);
      else { K.liste = grp.dataset.cgrp; K.sel = null; panneau(); placer(); } return; }
    const pick = t.closest("[data-cpick]"); if (pick){ K.retour = K.liste; K.sel = pick.dataset.cpick; K.liste = null; panneau(); placer(); centrer(K.sel); return; }
    if (t.closest("[data-cclose]")){ if (K.sel && K.retour){ K.liste = K.retour; K.retour = null; K.sel = null; } else { K.sel = null; K.liste = null; K.retour = null; } panneau(); placer(); return; }
    const cp = t.closest("[data-ccopy]"); if (cp){ copyText(cp.dataset.ccopy); return; }
    const ed = t.closest("[data-cedit]"); if (ed){ const [k, id] = ed.dataset.cedit.split(":"); if (k === "f") editFour(S.fournisseurs.find(x => x.id === id)); else editClient(C(id)); return; }
    const z = t.closest("[data-czoom]"); if (z){ zoomA(z.dataset.czoom === "in" ? 1.8 : 1 / 1.8); return; }
    const go = t.closest("[data-cgo]"); if (go){ aller(ZOOMS[go.dataset.cgo].slice()); return; }
    const q = t.closest("[data-cqui]"); if (q){ K.qui = q.dataset.cqui; render(); return; }
    const et = t.closest("[data-cetat]"); if (et){ K.etat = K.etat === et.dataset.cetat ? "" : et.dataset.cetat; render(); return; }
    const pr = t.closest("[data-cprod]"); if (pr){ const id = pr.dataset.cprod; K.prod = K.prod === id ? "" : id; render(); if (K.prod && id !== "autre") K.produit(id); return; }
  });
  wrap.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ const g = e.target.closest("[data-ctok],[data-cgrp]"); if (g){ e.preventDefault(); g.dispatchEvent(new MouseEvent("click", {bubbles:true})); } }
    if (e.key === "Escape" && (K.sel || K.liste)){ K.sel = null; K.liste = null; panneau(); placer(); } });
  if (!K.ro){ K.ro = new ResizeObserver(() => { if (document.querySelector("#cSvg")) planifier(); }); }
  K.ro.disconnect(); K.ro.observe(svg);
};

/* ---------- La fiche produit : fournisseurs classés par prix, clients, marge ---------- */
function sprite(){
  if (document.getElementById("cSprite")) return;
  const d = document.createElement("div"); d.id = "cSprite"; d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs><radialGradient id="cPerle2" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#D9CBB8" stop-opacity=".9"/></radialGradient>${Object.entries(ICO).map(([k, v]) => `<symbol id="cs-${k}" viewBox="0 0 40 40">${v.replace(/cPerle/g, "cPerle2")}</symbol>`).join("")}</defs></svg>`;
  document.body.appendChild(d);
}
const icoUse = (id, cls) => `<svg class="${cls || ""}" viewBox="0 0 40 40" aria-hidden="true"><use href="#cs-${ico(id)}"/></svg>`;
const eur = v => fmtE(v, 2);
function lignesPrix(pid){
  const out = [];
  S.fournisseurs.filter(f => f.produitId === pid).forEach(f => (Array.isArray(f.prix) ? f.prix : []).forEach((l, i) => { const v = num(l.prix); if (v > 0) out.push({f, l, i, v}); }));
  return out.sort((a, b) => a.v - b.v);
}
function produitHTML(pid){
  const p = P(pid); if (!p) return "";
  const u = p.unite || "kg", lp = lignesPrix(pid), best = lp[0];
  const four = S.fournisseurs.filter(f => f.produitId === pid), cli = S.clients.filter(c => c.produitId === pid);
  const achat = best ? best.v : num(p.achat), trans = num(p.transport), frais = num(p.frais), dou = achat * num(p.douane) / 100;
  const cout = achat + trans + frais + dou, vente = num(p.prixPro), marge = vente - cout, taux = vente ? marge / vente : NaN;
  const t = u === "kg" ? 1000 : 0;
  const max = lp.length ? lp[lp.length - 1].v : 1;
  const avecPrix = new Set(lp.map(x => x.f.id));
  const attente = four.filter(f => !avecPrix.has(f.id));
  const ordreE = ["orange","vert","bleu","ciel","gris","rouge"];
  const parE = {}; cli.forEach(c => { const e = etatEmail(c)[1]; parE[e] = (parE[e] || 0) + 1; });
  const parEF = {}; four.forEach(f => { const e = etatEmail(f)[1]; parEF[e] = (parEF[e] || 0) + 1; });
  const gems = m => ordreE.filter(e => m[e]).map(e => `<span class="pf-gem"><i style="background:${ETAT_C[e]}"></i><b>${m[e]}</b> ${ETAT_L[e]}</span>`).join("");
  const devis = attente.filter(f => f.derniereReponse || /devis/i.test(f.autoStatut || "") || f.statut === "Devis reçu");
  const tuile = (l, v, s, cls) => `<div class="pf-kpi ${cls || ""}"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const champ = (k, l) => `<label class="pf-in"><span>${l}</span><input type="number" step="0.05" min="0" value="${num(p[k])}" data-pfset="${k}" inputmode="decimal"> €/${esc(u)}</label>`;
  return `<div class="pf-box" style="--pc:${esc(accent(p))}" role="dialog" aria-label="Fiche ${esc(pnom(p))}">
    <button class="c-x" type="button" data-pfclose aria-label="Fermer">✕</button>
    <header class="pf-head"><div class="c-art pf-art"><div class="c-halo"></div>${icoUse(pid)}</div>
      <div><div class="c-rang">Fiche produit · ${esc(p.origine?.pays || "")}</div><h2>${esc(pnom(p))}</h2><div class="c-sub">${four.length} fournisseurs · ${cli.length} clients · prix de vente pro ${eur(vente)} HT / ${esc(u)}</div></div></header>

    <div class="pf-kpis">
      ${tuile("Meilleur prix d'achat", best ? eur(best.v) + " / " + esc(u) : "pas encore", best ? esc(best.f.nom) + (best.l.conditions ? " · " + esc(best.l.conditions) : "") : "aucun devis reçu", "gold")}
      ${tuile("Ton prix de vente pro", eur(vente) + " / " + esc(u), "HT, aux épiceries")}
      ${tuile("Marge par " + esc(u), eur(marge), isFinite(taux) ? pct(taux) + " du prix de vente" : "", marge >= 0 ? "good" : "bad")}
      ${t ? tuile("Bénéfice sur 1 tonne", eur(marge * t), `achat ${eur(achat * t)} · vente ${eur(vente * t)}`, marge >= 0 ? "good" : "bad") : ""}
    </div>

    <div class="pf-calc">
      <div class="pf-row"><span>Achat (${best ? "meilleur devis" : "estimation"})</span><b>${eur(achat)}</b></div>
      <div class="pf-row"><span>+ Transport jusqu'en France</span><b>${eur(trans)}</b></div>
      <div class="pf-row"><span>+ Emballage, étiquettes, contrôle</span><b>${eur(frais)}</b></div>
      <div class="pf-row"><span>+ Douane (${fmtN(num(p.douane))} %)</span><b>${eur(dou)}</b></div>
      <div class="pf-row tot"><span>= Ce que ça te coûte</span><b>${eur(cout)} / ${esc(u)}</b></div>
      <div class="pf-row tot ${marge >= 0 ? "pos" : "neg"}"><span>Tu vends ${eur(vente)}, il te reste</span><b>${eur(marge)} / ${esc(u)}</b></div>
      <div class="pf-ins">${champ("transport", "Transport")}${champ("frais", "Emballage")}${champ("prixPro", "Prix de vente")}</div>
      ${best && /fob/i.test(best.l.conditions || "") ? `<p class="pf-warn">FOB veut dire : prix au port en Tunisie. Le bateau, la douane et la livraison sont en plus. Mets ton vrai coût de transport ci-dessus dès que tu as un devis.</p>` : ""}
    </div>

    <section><div class="pf-h"><h3>Classement des fournisseurs</h3>${canWrite ? `<button class="c-btn gold sm" type="button" data-pfadd="">+ Ajouter un prix</button>` : ""}</div>
      ${lp.length ? `<div class="pf-rank">${lp.map((x, k) => `<button type="button" class="pf-line${k === 0 ? " best" : ""}" data-pfedit="${esc(x.f.id)}">
          <span class="pf-pos">${k === 0 ? "👑" : k + 1}</span>
          <span class="pf-who"><b>${esc(x.f.nom)}</b><small>${esc(x.l.format || "")}${x.l.conditions ? " · " + esc(x.l.conditions) : ""}</small></span>
          <span class="pf-bar"><i style="width:${Math.max(8, x.v / max * 100)}%"></i></span>
          <span class="pf-val">${eur(x.v)}<small>/${esc(x.l.unite || u)}</small></span></button>`).join("")}</div>`
      : `<div class="pf-empty">Aucun prix pour l'instant. Dès qu'un fournisseur répond avec ses prix, ajoute-les avec « + Ajouter un prix ».</div>`}
      ${devis.length ? `<div class="pf-devis"><b>Réponses reçues, prix à saisir :</b>${devis.map(f => `<div class="pf-dv"><span><b>${esc(f.nom)}</b><small>${esc(String(f.derniereReponse || "A répondu : ses prix sont dans Gmail").slice(0, 180))}</small></span>${f.lienGmail ? `<a class="c-btn sm" href="${esc(f.lienGmail)}" target="_blank" rel="noopener">Lire</a>` : ""}<button class="c-btn gold sm" type="button" data-pfadd="${esc(f.id)}">Saisir</button></div>`).join("")}</div>` : ""}
      <div class="pf-sub">${attente.length} fournisseur(s) sans prix : ${gems(Object.fromEntries(Object.entries(parEF)))}</div>
    </section>

    <section><div class="pf-h"><h3>Tes clients pour ce produit</h3><button class="c-btn sm" type="button" data-pfmap="${esc(pid)}">Voir sur la carte</button></div>
      <div class="pf-gems">${gems(parE) || "Aucun client pour ce produit."}</div>
      <div class="pf-cli">${cli.sort((a, b) => scoreN(b) - scoreN(a) || COLL.compare(a.nom || "", b.nom || "")).slice(0, 60).map(c => { const e = etatEmail(c); return `<button type="button" class="pf-c" data-pfcli="${esc(c.id)}"><i style="background:${ETAT_C[e[1]]}"></i><span><b>⚡${scoreN(c)} ${c.gros === "oui" ? "★ " : ""}${esc(c.nom)}</b><small>${esc([c.ville, c.activite].filter(Boolean).join(" · "))}</small></span><em>${esc(e[0])}</em></button>`; }).join("")}${cli.length > 60 ? `<div class="pf-sub">… et ${cli.length - 60} autres, dans l'onglet Clients.</div>` : ""}</div>
    </section>
    <div class="c-acts"><a class="c-btn gold" href="#produit/${encodeURIComponent(pid)}" data-pfclose>Ouvrir la page complète</a><button class="c-btn" type="button" data-pfprod="${esc(pid)}">Modifier le produit</button></div>
  </div>`;
}
function prixForm(pid, fid){
  const four = S.fournisseurs.filter(f => f.produitId === pid).sort((a, b) => COLL.compare(a.nom || "", b.nom || ""));
  const f = four.find(x => x.id === fid) || four[0]; if (!f) return `<div class="pf-box sm"><button class="c-x" type="button" data-pfback>✕</button><p>Ajoute d'abord un fournisseur pour ce produit.</p></div>`;
  const lignes = (Array.isArray(f.prix) && f.prix.length ? f.prix : [{format:"", prix:"", unite:P(pid)?.unite || "kg", conditions:""}]);
  const ln = l => `<div class="pf-fl"><input placeholder="Format (ex. carton 5 kg)" value="${esc(l.format || "")}" data-k="format"><input type="number" step="0.01" min="0" placeholder="Prix" value="${esc(l.prix ?? "")}" data-k="prix" inputmode="decimal"><select data-k="unite">${["kg","litre","pièce","flacon","bouteille","m²"].map(x => `<option${(l.unite || "kg") === x ? " selected" : ""}>${x}</option>`).join("")}</select><input placeholder="FOB, livré…" value="${esc(l.conditions || "")}" data-k="conditions"><button type="button" class="pf-del" data-pfdel aria-label="Supprimer la ligne">✕</button></div>`;
  return `<div class="pf-box sm" role="dialog" aria-label="Prix du fournisseur">
    <button class="c-x" type="button" data-pfback aria-label="Retour">✕</button>
    <div class="c-rang">Prix du fournisseur</div>
    <label class="pf-sel"><span>Fournisseur</span><select id="pfF">${four.map(x => `<option value="${esc(x.id)}"${x.id === f.id ? " selected" : ""}>${esc(x.nom)}${Array.isArray(x.prix) && x.prix.length ? " (" + x.prix.length + " prix)" : ""}</option>`).join("")}</select></label>
    <div class="pf-fh"><span>Format</span><span>Prix en €</span><span>Par</span><span>Conditions</span><span></span></div>
    <div id="pfL">${lignes.map(ln).join("")}</div>
    <button type="button" class="c-btn sm" data-pfline>+ Une ligne</button>
    <div class="c-acts"><button class="c-btn" type="button" data-pfback>Annuler</button><button class="c-btn gold" type="button" data-pfsave="${esc(f.id)}">Enregistrer</button></div>
    <template id="pfT">${ln({})}</template>
  </div>`;
}
function pfRender(){
  const el = document.getElementById("pf"); if (!el || !K.pf) return;
  const keep = el.querySelector(".pf-box")?.scrollTop || 0;
  el.innerHTML = K.pf.form != null ? prixForm(K.pf.pid, K.pf.form) : produitHTML(K.pf.pid);
  const b = el.querySelector(".pf-box"); if (b && K.pf.form == null) b.scrollTop = keep;
}
K.pfRender = () => { if (K.pf && K.pf.form == null && !document.activeElement?.matches?.("#pf input")) pfRender(); };
K.produit = function(pid){
  sprite();
  let el = document.getElementById("pf");
  if (!el){ el = document.createElement("div"); el.id = "pf"; document.body.appendChild(el);
    el.addEventListener("click", async e => {
      e.stopPropagation(); const t = e.target;
      if (t === el || t.closest("[data-pfclose]")){ K.pf = null; el.hidden = true; el.innerHTML = ""; if (typeof current !== "undefined" && current === "produit") render(); return; }
      if (t.closest("a[target=_blank]")) return;
      if (t.closest("[data-pfback]")){ K.pf.form = null; pfRender(); return; }
      const ad = t.closest("[data-pfadd]"); if (ad){ K.pf.form = ad.dataset.pfadd; pfRender(); return; }
      const ed = t.closest("[data-pfedit]"); if (ed){ K.pf.form = ed.dataset.pfedit; pfRender(); return; }
      if (t.closest("[data-pfline]")){ document.getElementById("pfL").insertAdjacentHTML("beforeend", document.getElementById("pfT").innerHTML); return; }
      if (t.closest("[data-pfdel]")){ t.closest(".pf-fl").remove(); return; }
      const sv = t.closest("[data-pfsave]"); if (sv){
        const f = S.fournisseurs.find(x => x.id === document.getElementById("pfF").value); if (!f) return;
        const prix = [...el.querySelectorAll(".pf-fl")].map(r => { const o = {}; r.querySelectorAll("[data-k]").forEach(i => o[i.dataset.k] = i.value.trim()); return o; })
          .filter(o => o.format || o.prix).map(o => ({format:o.format, prix:num(o.prix), unite:o.unite || "kg", conditions:o.conditions, date:today()}));
        sv.disabled = true;
        const neuf = {...f, prix}; if (prix.length && ["À contacter", "Contacté", ""].includes(f.statut || "")) neuf.statut = "Devis reçu";
        if (await save("fournisseurs", neuf)){ Object.assign(f, neuf); toast(prix.length + " prix enregistré(s) pour " + f.nom); K.pf.form = null; pfRender(); } else sv.disabled = false;
        return; }
      const mp = t.closest("[data-pfmap]"); if (mp){ K.prod = ico(mp.dataset.pfmap); K.pf = null; el.hidden = true; if (location.hash === "#carte") render(); else location.hash = "carte"; return; }
      const cl = t.closest("[data-pfcli]"); if (cl){ editClient(C(cl.dataset.pfcli)); return; }
      const pr = t.closest("[data-pfprod]"); if (pr){ K.pf = null; el.hidden = true; el.innerHTML = ""; K.ppEdit = "hero"; K.ppEditPid = pr.dataset.pfprod; location.hash = "produit/" + encodeURIComponent(pr.dataset.pfprod); return; }
    });
    el.addEventListener("change", async e => {
      const i = e.target;
      if (i.id === "pfF"){ K.pf.form = i.value; pfRender(); return; }
      if (i.dataset.pfset){ const p = P(K.pf.pid); if (!p) return; const v = num(i.value); if (await save("produits", {...p, [i.dataset.pfset]: v})){ p[i.dataset.pfset] = v; i.blur(); pfRender(); } }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && K.pf && document.getElementById("modal").hidden){ K.pf = null; el.hidden = true; el.innerHTML = ""; } });
  }
  K.pf = {pid, form:null}; el.hidden = false; pfRender();
  el.querySelector(".pf-box")?.focus?.();
};

/* ---------- Suivi des mails : chaque envoi, chaque réponse, par produit ---------- */
const SV = K.sv = K.sv || {vue:"atraiter", prod:"", qui:"", etat:"", lim:80};
const CAMP2P = {"olive":"huile-olive", "huile":"huile-olive", "dattes":"dattes", "figue":"figue-barbarie", "vanille":"vanille", "tapis":"tapis", "fouta":"fouta", "safran":"safran", "perles":"perles", "argent":"argent-bali", "or":"or-turquie", "saphir":"saphir"};
const ETAPE = {file:["Dans la file", "#4CC9F0"], envoye:["Envoyé", "#5B7CFA"], relance:["Relancé", "#9B7BFF"], repondu:["A répondu", "#4ADE80"], sans:["Sans réponse", "#FFA62B"], stop:["Stop", "#F7567C"]};
const CAT = {DEVIS:["Prix reçus", "#D4961A"], INTERESSE:["Intéressé", "#2FA567"], COMMANDE:["Commande", "#1F8A4C"], AUTRE:["À toi de répondre", "#E8871E"], PAS_INTERESSE:["Pas intéressé", "#D94867"], STOP:["Stop", "#B8324F"]};
function trouve(email){
  K.svIdx = K.svIdx && K.svIdx.n === S.fournisseurs.length + S.clients.length ? K.svIdx : (() => { const m = {n:S.fournisseurs.length + S.clients.length}; [["fournisseurs","f"],["clients","c"]].forEach(([col, t]) => S[col].forEach(o => emailsOf(o).forEach(e => m[e] = {o, t}))); return m; })();
  return K.svIdx[lc(email)] || null;
}
function prodDe(email, campagne, produit){
  const x = trouve(email); if (x && x.o.produitId) return x.o.produitId;
  const c = lc(campagne + " " + (produit || "")); for (const [k, v] of Object.entries(CAMP2P)) if (c.includes(k)) return v;
  return "autre";
}
function etapeDe(c){
  const s = lc(c.statut);
  if (!s) return "file";
  if (/stop|pas int|invalide/.test(s)) return "stop";
  if (/sans r/.test(s)) return "sans";
  if (/discussion|devis|toi de|commande|répond|repond/.test(s)) return "repondu";
  if (/envoy/.test(s)) return c.relances > 0 ? "relance" : "envoye";
  return "file";
}
const hFR = d => d ? d.toLocaleDateString("fr-FR", {day:"numeric", month:"short"}) + " " + d.toLocaleTimeString("fr-FR", {hour:"2-digit", minute:"2-digit"}) : "";
K.suiviHTML = function(){
  sprite();
  if (!LIVE.lu) return `<div class="c-load">${LIVE.err ? "Impossible de lire le Google Sheet (" + esc(LIVE.err) + "). Vérifie le lien sur le tableau de bord." : "Lecture du Google Sheet…"}</div>`;
  const mails = (LIVE.contacts || []).map(c => { const x = trouve(c.email); return {...c, x, qui: x ? x.t : (/fourn/i.test(c.campagne) ? "f" : "c"), prod: ico(prodDe(c.email, c.campagne, c.produit)), etape: etapeDe(c)}; });
  const reps = (LIVE.reponses || []).map(r => { const x = trouve(r.email); return {...r, x, qui: x ? x.t : (/fourn/i.test(r.campagne) ? "f" : "c"), prod: ico(prodDe(r.email, r.campagne))}; }).sort((a, b) => (b.t || 0) - (a.t || 0));
  const okQ = o => !SV.qui || o.qui === SV.qui, okP = o => !SV.prod || o.prod === SV.prod;
  const mq = mails.filter(okQ), rq = reps.filter(okQ);
  const cnt = list => { const n = {file:0, envoye:0, relance:0, repondu:0, sans:0, stop:0}; list.forEach(m => n[m.etape]++); return n; };
  const tot = cnt(mq.filter(okP));
  const k = (e, sub) => `<button type="button" class="sv-k${SV.etat === e ? " on" : ""}" style="--k:${ETAPE[e][1]}" data-svetat="${e}"><span>${ETAPE[e][0]}</span><b>${fmtN(tot[e])}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
  const partis = tot.envoye + tot.relance + tot.repondu + tot.sans + tot.stop;
  const taux = partis ? Math.round((tot.repondu + tot.stop) / partis * 100) : 0;
  const prods = [...new Set(mq.map(m => m.prod).concat(rq.map(r => r.prod)))].sort((a, b) => mq.filter(m => m.prod === b).length - mq.filter(m => m.prod === a).length);
  const nomP = id => id === "autre" ? "Autres" : pnom(P(id));
  const carte = id => { const ms = mq.filter(m => m.prod === id), n = cnt(ms), rr = rq.filter(r => r.prod === id), pt = ms.length - n.file;
    return `<button type="button" class="sv-p${SV.prod === id ? " on" : ""}" data-svprod="${id}"><svg viewBox="0 0 40 40"><use href="#cs-${id}"/></svg><h4>${esc(nomP(id))}</h4>
      <div class="nb"><b>${pt}</b> envoyés · <b>${rr.length}</b> réponses${rr.filter(r => r.cat === "DEVIS").length ? ` · <b>${rr.filter(r => r.cat === "DEVIS").length}</b> prix` : ""}</div>
      <div class="sv-bar">${Object.keys(ETAPE).map(e => n[e] ? `<i style="width:${n[e] / Math.max(1, ms.length) * 100}%;background:${ETAPE[e][1]}" title="${ETAPE[e][0]} : ${n[e]}"></i>` : "").join("")}</div></button>`; };
  const atr = rq.filter(okP).filter(aTraiter);
  const tabs = `<div class="sv-tabs">${seg2("vue", [["atraiter", `À traiter (${atr.length})`], ["reponses", `Réponses (${rq.filter(okP).length})`], ["mails", `Tous les emails (${mq.filter(okP).length})`]])}${seg2("qui", [["", "Tous"], ["f", "Fournisseurs"], ["c", "Clients"]])}${SV.prod || SV.etat ? `<button class="btn small" type="button" data-svclear>Tout voir ✕</button>` : ""}</div>`;
  let corps;
  if (SV.vue === "reponses" || SV.vue === "atraiter"){
    const l = SV.vue === "atraiter" ? atr : rq.filter(okP);
    corps = l.length ? `<div class="sv-list">${l.map(r => { const c = CAT[r.cat] || CAT.AUTRE; const fid = r.x && r.x.t === "f" && /DEVIS|AUTRE|INTERESSE/.test(r.cat) && r.cat !== "PAS_INTERESSE" ? r.x.o.id : "";
      return `<div class="sv-r" style="--k:${c[1]}"><svg viewBox="0 0 40 40"><use href="#cs-${r.prod}"/></svg>
        <div><div class="who lnk" data-svconv="${esc(r.email)}">${esc(r.x ? r.x.o.nom : r.entreprise)} 💬</div>
          <div class="meta"><span class="sv-cat" style="--k:${c[1]}">${c[0]}</span>${r.qui === "f" ? "Fournisseur" : "Client"} · ${esc(nomP(r.prod))} · ${esc(hFR(r.t))}</div>
          <div class="txt">${esc(r.resume || r.message.slice(0, 260))}</div>
          ${r.infos ? `<div class="px"><b>Prix et conditions :</b> ${esc(r.infos)}</div>` : ""}
          <div class="meta">${esc(r.etat)}</div>
          ${r.message ? `<details><summary>Lire son message</summary>${esc(r.message)}</details>` : ""}${liensHTML(r)}</div>
        <div class="acts"><button class="btn small" type="button" data-svconv="${esc(r.email)}">💬 Conversation</button>${aTraiter(r) ? `<button class="btn small primary" type="button" data-svrep="${r.ri}">Répondre</button><button class="btn small" type="button" data-svfait="${r.ri}">J'ai déjà répondu</button>` : /à envoyer/i.test(r.envoi) ? `<span class="pill sky">Part dans 5 min max</span>` : /envoy/i.test(r.envoi) ? `<span class="pill good">Réponse ${esc(r.envoi)}</span>` : /tu as répondu|réponse envoyée/i.test(r.etat) ? `<span class="pill good">Réponse faite</span>` : ""}${/^https:\/\//.test(r.lien) ? `<a class="btn small" href="${esc(r.lien)}" target="_blank" rel="noopener">Ouvrir dans Gmail ↗</a>` : ""}${fid ? `<button class="btn small gold" type="button" data-svprix="${esc(fid)}">Saisir ses prix</button>` : ""}${r.x ? `<button class="btn small" type="button" data-svfiche="${r.x.t}:${esc(r.x.o.id)}">Fiche</button>` : ""}</div></div>`; }).join("")}</div>`
      : `<div class="empty"><b>${SV.vue === "atraiter" ? "Rien à traiter" : "Pas encore de réponse ici"}</b>${SV.vue === "atraiter" ? "Toutes les réponses ont été traitées." : "Le script lit Gmail toutes les heures et les ajoute ici."}</div>`;
  } else {
    const ordre = ["repondu","sans","relance","envoye","file","stop"];
    const l = mq.filter(okP).filter(m => !SV.etat || m.etape === SV.etat).sort((a, b) => ordre.indexOf(a.etape) - ordre.indexOf(b.etape) || (b.derniere || b.envoye || 0) - (a.derniere || a.envoye || 0));
    corps = `<div class="sv-tab"><div class="sv-e sv-eh"><span></span><span>Contact</span><span>État</span><span class="c4">Envoyé le</span><span class="c5">Relances</span><span class="c6">Dernière action</span></div>${l.slice(0, SV.lim).map(m => `<div class="sv-e" data-svconv="${esc(m.email)}" style="--k:${ETAPE[m.etape][1]}"><svg viewBox="0 0 40 40"><use href="#cs-${m.prod}"/></svg><span><b>${esc(m.x ? m.x.o.nom : m.entreprise || m.email)}</b><small>${m.qui === "f" ? "Fournisseur" : "Client"} · ${esc(m.email)}</small></span><span class="st"><i></i>${ETAPE[m.etape][0]}</span><span class="c4">${m.envoye ? esc(m.envoye.toLocaleDateString("fr-FR", {day:"numeric", month:"short"})) : "–"}</span><span class="c5">${m.relances || "–"}</span><span class="c6">${m.derniere ? esc(m.derniere.toLocaleDateString("fr-FR", {day:"numeric", month:"short"})) : "–"}</span></div>`).join("")}</div>${l.length > SV.lim ? `<div class="more"><button class="btn" type="button" data-svmore>Voir 80 de plus (${l.length - SV.lim} restants)</button></div>` : ""}`;
  }
  return `<div class="sv">
    <div class="sv-kpis">${k("file")}${k("envoye")}${k("relance")}${k("repondu", taux + " % de réponses")}${k("sans")}${k("stop")}</div>
    <div class="sv-prods">${prods.map(carte).join("")}</div>
    ${tabs}${corps}</div>`;
};
function seg2(key, items){ return `<div class="seg" role="tablist">${items.map(([v, l]) => `<button type="button" role="tab" aria-selected="${SV[key] === v}" class="${SV[key] === v ? "on" : ""}" data-svseg="${key}:${v}">${l}</button>`).join("")}</div>`; }
K.suiviMount = function(){
  const el = document.querySelector(".sv"); if (!el || el.dataset.on) return; el.dataset.on = 1;
  el.addEventListener("click", e => {
    const t = e.target; if (t.closest("a[target=_blank]") || t.closest("summary")) return;
    e.stopPropagation();
    const sg = t.closest("[data-svseg]"); if (sg){ const [k, v] = sg.dataset.svseg.split(":"); SV[k] = v; SV.lim = 80; render(); return; }
    const pr = t.closest("[data-svprod]"); if (pr){ SV.prod = SV.prod === pr.dataset.svprod ? "" : pr.dataset.svprod; render(); return; }
    const et = t.closest("[data-svetat]"); if (et){ SV.etat = SV.etat === et.dataset.svetat ? "" : et.dataset.svetat; SV.vue = "mails"; render(); return; }
    if (t.closest("[data-svclear]")){ SV.prod = ""; SV.etat = ""; render(); return; }
    if (t.closest("[data-svmore]")){ SV.lim += 80; render(); return; }
    const px = t.closest("[data-svprix]"); if (px){ const f = S.fournisseurs.find(x => x.id === px.dataset.svprix); if (f){ K.produit(f.produitId); K.pf.form = f.id; pfRender(); } return; }
    const rp = t.closest("[data-svrep]"); if (rp){ repondre(+rp.dataset.svrep); return; }
    const ak = t.closest("[data-svask]"); if (ak){ const [a, b] = ak.dataset.svask.split(":").map(Number); const rr = (LIVE.reponses || []).find(x => x.ri === a); if (rr && etatDemande(rr.email).etat !== "libre"){ toast("Déjà demandé à ce contact : on ne renvoie pas le même mail."); return; } repondre(a, texteDemandeFournisseur(a, b)); return; }
    const of = t.closest("[data-svoffre]"); if (of){ const ri = +of.dataset.svoffre; repondre(ri, texteOffre(ri)); return; }
    const cl = t.closest("[data-svcli]"); if (cl){ const [a, b] = cl.dataset.svcli.split(":").map(Number); repondre(a, texteReponseClient(a)); return; }
    const fa = t.closest("[data-svfait]"); if (fa){ dejaRepondu(+fa.dataset.svfait, fa); return; }
    const cv = t.closest("[data-svconv]"); if (cv){ convo(cv.dataset.svconv); return; }
    const fi = t.closest("[data-svfiche]"); if (fi){ const [k, id] = fi.dataset.svfiche.split(":"); if (k === "f") editFour(S.fournisseurs.find(x => x.id === id)); else editClient(C(id)); return; }
  });
};

/* ---------- Répondre depuis Le Comptoir ---------- */
function aTraiter(r){
  if (!/À TOI|à étudier/i.test(r.etat) || /envoy|à envoyer/i.test(r.envoi)) return false;
  const c = (LIVE.contacts || []).find(x => x.email === r.email);
  return !c || !/discussion|stop|pas int|sans r/i.test(c.statut);
}
async function ecrireSheet(range, values){
  const id = await idSheet(); if (!id) throw new Error("Google Sheet introuvable");
  await AUTO.mcp.callTool("Google Sheets", "update_values", {spreadsheetId: id, range, values}, {cache:false});
}
async function dejaRepondu(ri, btn){
  const r = (LIVE.reponses || []).find(x => x.ri === ri); if (!r) return;
  btn.disabled = true;
  try {
    const note = "tu as répondu (noté dans Le Comptoir le " + new Date().toLocaleDateString("fr-FR") + ")";
    await ecrireSheet(`Réponses!F${ri}`, [[note]]); r.etat = note;
    const c = (LIVE.contacts || []).find(x => x.email === r.email);
    if (c && /toi de|devis|commande/i.test(c.statut)){ await ecrireSheet(`Contacts!${LIVE.colStatut || "I"}${c.ri}`, [["en discussion"]]); c.statut = "en discussion"; }
    toast("Noté : " + (r.x ? r.x.o.nom : r.entreprise) + " sort de « à traiter »"); render();
  } catch(e){ btn.disabled = false; toast("Impossible d'écrire dans le Google Sheet. Réessaie."); }
}
function brouillonLocal(r){
  const o = r.x ? r.x.o : {}, p = P(o.produitId || (r.prod !== "autre" ? r.prod : "")), regl = LIVE.regl || {};
  const nom = String(regl["Ton nom (signature)"] || "").trim(), tel = String(regl["Ton téléphone (signature)"] || "").trim();
  const sign = `\n\nBien cordialement,\n${nom ? nom + "\n" : ""}L'équipe Comptoir d'Or${tel ? "\n" + tel : ""}`;
  if (r.qui === "f"){
    const dem = demandeClients(p?.id || r.prod)[0];
    const q1 = dem ? dem.q.txt : (p?.qte1 || "une première petite quantité"), q2 = dem ? (p?.qte2 && p.qte2 !== dem.q.txt ? p.qte2 : "davantage ensuite") : (p?.qte2 || "une quantité plus importante ensuite");
    return `Bonjour,\n\nMerci pour votre réponse et pour ces informations.\n\nPour démarrer, nous visons une première commande de ${q1}, puis ${q2} si l'essai est concluant. Pourriez-vous nous indiquer :\n- votre prix pour ${q1} et pour ${q2} ;\n- votre minimum de commande ;\n- les formats disponibles ;\n- les conditions de livraison (départ Tunisie ou livré en France) et le délai.${sign}`;
  }
  const prix = p ? `${fmtE(num(p.prixPro), 2)} HT par ${p.unite || "unité"}` : "";
  return `Bonjour,\n\nMerci pour votre réponse.\n\n${prix ? `Notre prix professionnel est de ${prix}. ` : ""}Nous prenons les commandes en précommande, avec un acompte de 30 % à la commande et le solde à la livraison.\n\nQuelle quantité souhaiteriez-vous ? Je vous prépare votre commande dès votre retour.${sign}`;
}
async function proposerClaude(r, ta, btn, orient){
  const sample = await claude.use("sample"); if (!sample){ toast("La rédaction par Claude n'est pas disponible ici."); return; }
  const o = r.x ? r.x.o : {}, p = P(o.produitId || (r.prod !== "autre" ? r.prod : "")), regl = LIVE.regl || {};
  const infoP = p ? `Produit : ${pnom(p)}. Prix de vente pro : ${num(p.prixPro)} € HT par ${p.unite}. Offres : ${(p.marque?.offres || []).map(x => x.nom + " " + x.prix).join(" ; ")}. Quantité de départ à annoncer aux fournisseurs : ${p.qte1 || "?"}, puis ${p.qte2 || "?"}.` : "";
  const consigne = `Tu écris la réponse email de Comptoir d'Or, une jeune entreprise française qui importe des produits de Tunisie et de Madagascar et les vend aux professionnels en France.
Règles : en français, vouvoiement, court (moins de 140 mots), simple et poli. Ne jamais proposer d'échantillon gratuit. Ne rien inventer (aucune certification, aucun prix, aucun délai, aucun nom de société qui ne serait pas donné ici). Pas de crochets à remplir.
${r.qui === "f" ? "Le contact est un FOURNISSEUR. Réponds à ses questions avec les infos données. S'il demande une quantité, annonce la quantité de départ puis le palier suivant, et demande son prix pour les deux paliers et son minimum de commande. Ne donne pas de numéro de TVA ni de SIRET (pas encore créés) : dis que nos coordonnées complètes suivront avec la commande." : "Le contact est un CLIENT professionnel (magasin, grossiste). Les ventes se font en précommande avec un acompte de 30 %. Donne le prix pro si utile et demande la quantité souhaitée."}
${infoP}
Signe exactement ainsi :
Bien cordialement,
${String(regl["Ton nom (signature)"] || "").trim()}
L'équipe Comptoir d'Or
${String(regl["Ton téléphone (signature)"] || "").trim()}

Son message (${r.x ? r.x.o.nom : r.entreprise}) :
"""${(r.message || r.resume).slice(0, 2500)}"""

Écris uniquement le texte de l'email, sans objet.${orient ? `

Voici le brouillon actuel :
"""${ta.value.slice(0, 2500)}"""
Refais-le en suivant cette consigne de Tsuna (elle passe avant tout, sauf les règles ci-dessus) : ${orient}` : ""}`;
  btn.disabled = true; btn.textContent = "Claude écrit…"; ta.readOnly = true;
  try { const res = await sample(consigne, {modelTier:"default", onText: ({text}) => { ta.value = text; }}); ta.value = String(res.text || ta.value).trim(); }
  catch(e){ toast(e?.code === "not_granted" ? "Claude n'est pas autorisé sur cette page." : e?.code === "rate_limited" ? "Trop de demandes, réessaie dans une minute." : "Claude n'a pas pu écrire. Garde le texte proposé ou modifie-le."); }
  finally { btn.disabled = false; btn.textContent = btn.dataset.lbl || "✨ Réécrire avec Claude"; ta.readOnly = false; }
}
function repondre(ri, preset){
  const r = (LIVE.reponses || []).find(x => x.ri === ri); if (!r) return;
  const tr = (LIVE.reponses || []).filter(x => x.ri === ri).map(x => x)[0];
  const x = trouve(r.email); r.x = x; r.qui = x ? x.t : (/fourn/i.test(r.campagne) ? "f" : "c"); r.prod = ico(prodDe(r.email, r.campagne));
  let el = document.getElementById("rp");
  if (!el){ el = document.createElement("div"); el.id = "rp"; document.body.appendChild(el); el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-rpclose]")){ el.hidden = true; el.innerHTML = ""; } }); }
  const p = P(x?.o.produitId || ""), c = CAT[r.cat] || CAT.AUTRE;
  el.innerHTML = `<div class="pf-box sm rp-box" role="dialog" aria-label="Répondre" style="--pc:${c[1]}">
    <button class="c-x" type="button" data-rpclose aria-label="Fermer">✕</button>
    <div class="c-rang">Répondre · ${r.qui === "f" ? "Fournisseur" : "Client"}${p ? " · " + esc(pnom(p)) : ""}</div>
    <h2 class="rp-h">${esc(x ? x.o.nom : r.entreprise)}</h2>
    <div class="c-sub" style="text-align:left">À : ${esc(r.email)}</div>
    <details class="rp-msg"><summary>Son message</summary><p>${esc(r.message || r.resume)}</p></details>
    ${r.qui === "f" && p && (p.qte1 || p.qte2) ? `<div class="rp-q">Quantité conseillée : <b>${esc(p.qte1 || "")}</b>, puis <b>${esc(p.qte2 || "")}</b>. Tu peux la changer dans le texte.</div>` : ""}
    <label class="rp-l" for="rpT">Ta réponse (tu peux tout modifier)</label>
    <textarea id="rpT" rows="13">${esc(preset || brouillonLocal(r))}</textarea>
    <div class="c-acts"><button class="c-btn" type="button" id="rpAI">✨ Réécrire avec Claude</button><button class="c-btn gold" type="button" id="rpGo">Envoyer</button></div>
    <p class="rp-note">Rien ne part tant que tu n'as pas cliqué sur Envoyer. Ensuite, le script l'envoie dans le fil Gmail de ce contact sous 5 minutes.</p>
  </div>`;
  el.hidden = false;
  const ta = el.querySelector("#rpT"), go = el.querySelector("#rpGo"), ai = el.querySelector("#rpAI");
  ai.onclick = () => proposerClaude(r, ta, ai);
  go.onclick = async () => {
    const texte = ta.value.trim(); if (texte.length < 10){ toast("Écris d'abord ta réponse."); return; }
    if (/\[[^\]]*\]/.test(texte)){ toast("Il reste des [crochets] à remplir."); return; }
    if (!go.dataset.ok){ go.dataset.ok = 1; go.textContent = "Confirmer l'envoi"; setTimeout(() => { if (go.isConnected){ delete go.dataset.ok; go.textContent = "Envoyer"; } }, 6000); return; }
    go.disabled = true; go.textContent = "Envoi…";
    try { await ecrireSheet(`Réponses!K${ri}:L${ri}`, [[texte, "à envoyer"]]); r.k = texte; r.envoi = "à envoyer"; toast("C'est validé : le mail part dans 5 minutes maximum"); el.hidden = true; el.innerHTML = ""; render(); }
    catch(e){ go.disabled = false; go.textContent = "Envoyer"; toast("Impossible d'écrire dans le Google Sheet. Réessaie."); }
  };
  ta.focus();
}

/* ---------- Les liens clients ↔ fournisseurs ---------- */
function quantite(t){
  const m = String(t || "").replace(/(\d),(\d)/g, "$1.$2").match(/(\d+(?:\.\d+)?)\s*(litres?|l\b|kg|kilos?|tonnes?|t\b|flacons?|bouteilles?|cartons?|palettes?)/i);
  if (!m) return null;
  const n = +m[1], u = m[2].toLowerCase(), unite = /^l/.test(u) ? "L" : /^k/.test(u) ? "kg" : /^t/.test(u) ? "tonne" : u.replace(/s$/, "");
  return {n, unite, txt: `${fmtN(n)} ${unite === "L" ? (n > 1 ? "litres" : "litre") : unite === "tonne" ? (n > 1 ? "tonnes" : "tonne") : unite}`};
}
const repDe = r => { const x = trouve(r.email); return {...r, x, qui: x ? x.t : (/fourn/i.test(r.campagne) ? "f" : "c"), prod: ico(prodDe(r.email, r.campagne))}; };
function demandeClients(pid){
  return (LIVE.reponses || []).map(repDe).filter(r => r.qui === "c" && r.prod === pid && !/STOP|PAS_INT/.test(r.cat))
    .map(r => ({r, q: quantite(r.infos + " " + r.message)})).filter(x => x.q).sort((a, b) => (b.r.t || 0) - (a.r.t || 0));
}
function liensHTML(r){
  if (!r.prod || r.prod === "autre" || /STOP|PAS_INT/.test(r.cat)) return "";
  const pid = r.prod, p = P(pid), reps = (LIVE.reponses || []).map(repDe);
  if (r.qui === "c"){
    const q = quantite(r.infos + " " + r.message), lp = lignesPrix(pid), best = lp[0];
    const sups = {}; reps.filter(x => x.qui === "f" && x.prod === pid).forEach(x => { if (!sups[x.email] || (x.t || 0) > (sups[x.email].t || 0)) sups[x.email] = x; });
    const liste = Object.values(sups);
    const nbF = S.fournisseurs.filter(f => f.produitId === pid).length;
    const lignes = liste.map(x => { const f = x.x?.o, pr = lignesPrix(pid).filter(l => l.f === f)[0];
      return `<div class="lk-row"><span><b>${esc(f ? f.nom : x.entreprise)}</b><small>${esc((x.infos || x.resume || "").slice(0, 150))}</small></span>${pr ? `<em class="ok">${eur(pr.v)} / ${esc(pr.l.unite || "")}</em>` : `<em class="no">pas de prix</em>`}${etatDemande(x.email).etat === "libre" ? `<button class="btn small gold" type="button" data-svask="${x.ri}:${r.ri}">Lui demander${q ? " le prix pour " + esc(q.txt) : " son prix"}</button>` : boutonDemande(x, r.ri)}</div>`; }).join("");
    return `<div class="lk"><div class="lk-t">🔗 Qui peut le servir ${q ? `· il veut <b>${esc(q.txt)}</b>` : ""}</div>
      ${liste.length ? lignes : `<div class="lk-row"><span>Aucun fournisseur de ce produit n'a encore répondu (${nbF} contactés).</span></div>`}
      <div class="lk-sum">${best ? `Meilleur prix reçu : <b>${eur(best.v)} / ${esc(best.l.unite || "")}</b> (${esc(best.f.nom)})${p && (best.l.unite || "") === (p.unite || "") ? ` · tu vends ${eur(num(p.prixPro))} · marge ${eur(num(p.prixPro) - best.v)} / ${esc(p.unite)}` : ""}` : "Aucun prix reçu pour ce produit : <b>demande d'abord le prix aux fournisseurs</b>, puis réponds au client."}</div>
      ${offreHTML(r, q, best, p)}
      <div class="lk-acts"><button class="btn small" type="button" data-svcli="${r.ri}:0">Lui répondre en attendant</button></div></div>`;
  }
  const dem = demandeClients(pid);
  if (!dem.length) return "";
  return `<div class="lk"><div class="lk-t">🔗 Clients qui attendent ce produit</div>${dem.slice(0, 5).map(d => `<div class="lk-row"><span><b>${esc(d.r.x ? d.r.x.o.nom : d.r.entreprise)}</b><small>veut ${esc(d.q.txt)} · ${esc(hFR(d.r.t))}</small></span><button class="btn small" type="button" data-svcli="${d.r.ri}:${r.ri}">Répondre au client</button></div>`).join("")}
    <div class="lk-acts">${etatDemande(r.email).etat === "libre" ? `<button class="btn small gold" type="button" data-svask="${r.ri}:${dem[0].r.ri}">Demander le prix pour ${esc(dem[0].q.txt)}</button>` : boutonDemande(r, dem[0].r.ri)}</div></div>`;
}
const signature = () => { const g = LIVE.regl || {}, nom = String(g["Ton nom (signature)"] || "").trim(), tel = String(g["Ton téléphone (signature)"] || "").trim(); return `\n\nBien cordialement,\n${nom ? nom + "\n" : ""}L'équipe Comptoir d'Or${tel ? "\n" + tel : ""}`; };
function texteDemandeFournisseur(supRi, cliRi){
  const sup = repDe((LIVE.reponses || []).find(x => x.ri === supRi) || {}), cli = cliRi ? repDe((LIVE.reponses || []).find(x => x.ri === cliRi) || {}) : null;
  const p = P(sup.prod), q = cli ? quantite(cli.infos + " " + cli.message) : null, q2 = p?.qte2;
  const ficheDemandee = cli && /fiche technique|fiche produit|coa|analyse/i.test(cli.message);
  const bio = cli && /\bbio\b/i.test(cli.message);
  return `Bonjour,\n\nMerci pour votre réponse et pour ces informations.\n\nNous avons une demande d'un client professionnel en France pour ${q ? q.txt : (p?.qte1 || "une première quantité")}${p ? " de " + pnom(p).toLowerCase() : ""}${bio ? " bio" : ""}. Pourriez-vous nous indiquer :\n- votre prix pour ${q ? q.txt : (p?.qte1 || "cette quantité")}${q2 ? ", et pour " + q2 : ""} ;\n- les formats que vous proposeriez pour cette quantité ;\n- votre délai et les conditions de livraison (départ Tunisie ou livré en France)${" ;\n- votre fiche technique et un certificat d'analyse (COA) du lot"}${bio ? " ;\n- votre certificat bio" : ""}.${signature()}`;
}
function texteReponseClient(cliRi){
  const cli = repDe((LIVE.reponses || []).find(x => x.ri === cliRi) || {}), p = P(cli.prod), q = quantite(cli.infos + " " + cli.message);
  const fiche = /fiche technique|fiche produit/i.test(cli.message);
  return `Bonjour,\n\nMerci pour votre retour et pour votre intérêt.\n\n${q ? `Nous préparons notre meilleure offre pour ${q.txt}${p ? " de " + pnom(p).toLowerCase() : ""}${/\bbio\b/i.test(cli.message) ? " bio" : ""}` : "Nous préparons notre offre"} auprès de notre producteur${fiche && !(p && p.ficheTech) ? ", ainsi que la fiche technique" : ""}.${fiche ? (p && p.ficheTech ? "\n\nVoici la fiche technique : " + p.ficheTech : "") : ""} Nous revenons vers vous sous 48 heures.\n\nPour information, nos ventes se font sur précommande, avec un acompte de 30 % à la commande et le solde à la livraison.${signature()}`;
}

/* ---------- Envoyer notre prix au client quand la marge est suffisante ---------- */
const MARGE_MIN = 0.30;
function offre(r){
  const p = P(r.prod), best = lignesPrix(r.prod)[0]; if (!best) return null;
  const q = quantite(r.infos + " " + r.message);
  const memeUnite = p && lc(best.l.unite || "") === lc(p.unite || "");
  const cout = best.v + (memeUnite ? num(p.transport) + num(p.frais) + best.v * num(p.douane) / 100 : 0);
  let prix = memeUnite ? num(p.prixPro) : 0, conseil = false;
  if (!prix || (prix - cout) / prix < MARGE_MIN){ prix = Math.ceil(cout / (1 - 0.40) * 10) / 10; conseil = true; }
  const marge = (prix - cout) / prix;
  return {p, best, q, cout, prix, marge, conseil, unite: best.l.unite || p?.unite || "", total: q && (q.unite === "L" ? /^l|litre/i.test(best.l.unite || "") : q.unite === lc(best.l.unite || "")) ? q.n * prix : 0};
}
function offreHTML(r){
  const o = offre(r); if (!o) return "";
  const ok = o.marge >= MARGE_MIN;
  return `<div class="lk-offre ${ok ? "ok" : "no"}"><span>${ok ? "✅ Marge suffisante" : "⚠️ Marge trop faible"} : achat ${eur(o.best.v)} → ${o.conseil ? "prix conseillé" : "ton prix"} <b>${eur(o.prix)} / ${esc(o.unite)}</b> = marge <b>${pct(o.marge)}</b>${o.total ? ` · ${esc(o.q.txt)} = <b>${eur(o.total)} HT</b>` : ""}${o.conseil ? " (calculé pour 40 % de marge, hors transport)" : ""}</span>${ok ? `<button class="btn small primary" type="button" data-svoffre="${r.ri}">Envoyer notre prix au client</button>` : ""}</div>`;
}
function texteOffre(ri){
  const r = repDe((LIVE.reponses || []).find(x => x.ri === ri) || {}), o = offre(r); if (!o) return texteReponseClient(ri);
  const nomP = o.p ? pnom(o.p).toLowerCase() : "notre produit", bio = /\bbio\b/i.test(r.message) ? " bio" : "";
  return `Bonjour,\n\nMerci pour votre demande.\n\nVoici notre offre pour ${o.q ? o.q.txt + " de " : "l'"}${nomP}${bio} :\n- prix : ${fmtE(o.prix, 2)} HT par ${o.unite}${o.total ? `\n- total pour ${o.q.txt} : ${fmtE(o.total, 2)} HT` : ""}\n- paiement : acompte de 30 % à la commande, solde à la livraison\n- livraison en France, délai confirmé à la commande${o.p && o.p.ficheTech ? "\n\nFiche technique : " + o.p.ficheTech : /fiche technique/i.test(r.message) ? "\n\nNous vous transmettons la fiche technique dès réception de notre producteur." : ""}\n\nSouhaitez-vous que nous réservions cette quantité pour vous ?${signature()}`;
}

/* ================= LA PAGE PRODUIT COMPLÈTE ================= */
const UNI = u => lc(u).replace(/s$/, "");
function conversion(p, lu){ // combien d'« unités d'achat » dans 1 unité de vente
  if (num(p.conversion) > 0) return num(p.conversion);
  const a = UNI(lu || ""), v = lc(p.unite || "");
  if (!a || a === UNI(v)) return 1;
  const ml = v.match(/(\d+(?:[.,]\d+)?)\s*ml/), cl = v.match(/(\d+(?:[.,]\d+)?)\s*cl/), g = v.match(/(\d+(?:[.,]\d+)?)\s*g\b/), kg = v.match(/(\d+(?:[.,]\d+)?)\s*kg/), l = v.match(/(\d+(?:[.,]\d+)?)\s*l\b/);
  const n = m => +String(m[1]).replace(",", ".");
  if (/^l|litre/.test(a)){ if (ml) return n(ml) / 1000; if (cl) return n(cl) / 100; if (l) return n(l); }
  if (/^kg|kilo/.test(a)){ if (g) return n(g) / 1000; if (kg) return n(kg); if (cl) return n(cl) / 100 * 0.916; if (ml) return n(ml) / 1000 * 0.916; }
  return 1;
}
function certifsDe(txt){ const out = []; const t = String(txt || ""); [["Bio", /\bbio\b|organic|ecocert|usda|nop\b/i], ["COSMOS", /cosmos/i], ["ISO 22000", /iso\s*22000|fssc/i], ["ISO 9001", /iso\s*9001/i], ["HACCP", /haccp/i], ["IFS/BRC", /\bifs\b|\bbrc\b/i], ["ISO 22716", /22716/i], ["Analyse/COA", /\bcoa\b|sgs|analyse/i]].forEach(([n, re]) => { if (re.test(t)) out.push(n); }); return out; }
function calc(p){
  const lp = lignesPrix(p.id), choix = p.achatChoix || "best";
  let ligne = choix === "best" ? lp[0] : lp.find(x => x.f.id + "|" + x.i === choix);
  if (choix === "manuel") ligne = null;
  const conv = ligne ? conversion(p, ligne.l.unite) : 1;
  const achat = choix === "manuel" || !ligne ? num(p.achat) : ligne.v * conv;
  const trans = num(p.transport), frais = num(p.frais), dou = achat * num(p.douane) / 100;
  const cout = achat + trans + frais + dou, vente = num(p.prixPro), marge = vente - cout, taux = vente ? marge / vente : NaN;
  const q = num(p.qteSimu) || num(p.moq) || 100, fixes = num(p.fraisFixes);
  const coutTot = cout * q + fixes, ca = vente * q, benef = ca - coutTot;
  const cible = num(p.margeCible) || 35, conseil = cout / (1 - cible / 100);
  const detHT = num(p.prixDetail) / (1 + num(p.tva) / 100);
  return {lp, ligne, conv, achat, trans, frais, dou, cout, vente, marge, taux, q, fixes, coutTot, ca, benef, tauxTot: ca ? benef / ca : NaN, cible, conseil, detHT, acompte: ca * .3, aPayer: achat * q, besoin: Math.max(0, achat * q + fixes - ca * .3)};
}
const BLOCS = {
  hero: [{k:"nom", label:"Nom du produit"}, {k:"etiquette", label:"Nom court"}, {k:"statut", label:"Où j'en suis", type:"select", options:STATUTS_PROD}, {k:"categorie", label:"Catégorie"}, {k:"unite", label:"Unité de vente", ph:"kg, flacon 15 ml…"}, {k:"pays", path:"origine.pays", label:"Pays d'origine"}, {k:"lieu", path:"origine.lieu", label:"Région"}, {k:"slogan", path:"marque.slogan", label:"Phrase d'accroche", full:true}, {k:"mnom", path:"marque.nom", label:"Nom de la marque"}, {k:"macc", path:"marque.couleurs.accent", label:"Couleur", type:"color"}],
  infos: [{k:"moq", label:"Minimum de commande", type:"number", suf:""}, {k:"tva", label:"TVA en France", type:"number", suf:"%"}, {k:"qte1", label:"1re quantité à annoncer"}, {k:"qte2", label:"2e quantité à annoncer"}, {k:"resume", label:"Résumé", type:"textarea"}, {k:"acheteurs", label:"Qui achète", type:"textarea"}, {k:"pieges", label:"Pièges", type:"textarea"}, {k:"notes", label:"Mes notes", type:"textarea"}, {k:"sources", label:"Sources des prix", type:"textarea"}]
};
const crayon = b => canWrite ? `<button class="pp-pen" type="button" data-ppedit="${b}" aria-label="Modifier" title="Modifier">✏</button>` : "";
function editBloc(p, b, fields, titre){
  const fld = f => { const v = getPath(p, f.path || f.k) ?? "", id = "ppe-" + f.k;
    const ctl = f.type === "select" ? `<select id="${id}" data-pe="${f.path || f.k}">${f.options.map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`
      : f.type === "textarea" ? `<textarea id="${id}" data-pe="${f.path || f.k}" rows="3">${esc(v)}</textarea>`
      : `<input id="${id}" data-pe="${f.path || f.k}" type="${f.type === "number" ? "number" : f.type === "color" ? "color" : "text"}"${f.type === "number" ? ' step="any" inputmode="decimal"' : ""} value="${esc(f.type === "color" && !v ? "#b8932f" : v)}" placeholder="${esc(f.ph || "")}">`;
    return `<label class="${f.type === "textarea" || f.full ? "full" : ""}" for="${id}"><span>${esc(f.label)}</span>${ctl}</label>`; };
  return `<section class="pp-sec pp-editing" data-ppbloc="${b}"><h2>✏ ${esc(titre)}</h2><div class="pp-eg">${fields.map(fld).join("")}</div>
    <div class="pp-acts"><button class="btn primary" type="button" data-ppsave="${b}">Enregistrer</button><button class="btn" type="button" data-ppcancel>Annuler</button></div></section>`;
}
K.pageProduit = function(pid){
  if (K.ppEditPid !== pid){ K.ppEditPid = pid; K.ppEdit = ""; }
  sprite();
  const p = P(pid); if (!p) return `<div class="empty"><b>Produit introuvable</b><a href="#import">Retour aux produits</a></div>`;
  const c = calc(p), u = p.unite || "unité", col = accent(p);
  const four = S.fournisseurs.filter(f => f.produitId === pid).map(f => ({f, s: scoreN(f)})).sort((a, b) => b.s - a.s);
  const cli = S.clients.filter(x => x.produitId === pid).map(x => ({c: x, s: scoreN(x)})).sort((a, b) => b.s - a.s);
  const reps = (LIVE.reponses || []).map(repDe).filter(r => r.prod === ico(pid)).sort((a, b) => (b.t || 0) - (a.t || 0));
  const mails = (LIVE.contacts || []).filter(m => ico(prodDe(m.email, m.campagne, m.produit)) === ico(pid));
  const nEnv = mails.filter(m => m.statut).length, nRep = reps.length;
  const dem = demandeClients(ico(pid)), qDem = dem.reduce((a, d) => a + d.q.n, 0);
  const repF = {}; reps.filter(r => r.qui === "f").forEach(r => { if (!repF[r.email]) repF[r.email] = r; });
  const repC = {}; reps.filter(r => r.qui === "c").forEach(r => { if (!repC[r.email]) repC[r.email] = r; });
  const kpi = (l, v, sub, cls) => `<div class="pp-k ${cls || ""}"><span>${l}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const inp = (k, l, suf, step) => `<label class="pp-in"><span>${l}</span><span class="pp-f"><input type="number" step="${step || 0.01}" min="0" value="${num(p[k]) || ""}" data-ppset="${k}" inputmode="decimal" placeholder="0"><em>${suf}</em></span></label>`;
  const ln = (l, v, cls) => `<div class="pp-l ${cls || ""}"><span>${l}</span><b>${v}</b></div>`;
  const choixOpts = `<option value="best"${(p.achatChoix || "best") === "best" ? " selected" : ""}>Meilleur prix reçu${c.lp[0] ? " (" + esc(c.lp[0].f.nom) + ")" : ""}</option>${c.lp.map(x => `<option value="${esc(x.f.id + "|" + x.i)}"${p.achatChoix === x.f.id + "|" + x.i ? " selected" : ""}>${esc(x.f.nom)} · ${esc(x.l.format || "")} · ${eur(x.v)}/${esc(x.l.unite || "")}</option>`).join("")}<option value="manuel"${p.achatChoix === "manuel" ? " selected" : ""}>Prix saisi à la main</option>`;
  const etat = o => { const e = etatEmail(o); return `<span class="pp-st" style="--k:${ETAT_C[e[1]]}"><i></i>${esc(e[0])}</span>`; };
  const sc = n => `<span class="pp-sc ${n >= 60 ? "hi" : n >= 35 ? "mid" : ""}">⚡${n}</span>`;
  const formats = Array.isArray(p.formats) && p.formats.length ? p.formats : (p.marque?.offres || []).map(o => { const m = String(o.nom).match(/(\d+(?:[.,]\d+)?)\s*(kg|g|l|cl|ml)\b/i); let q = 1; if (m){ const n = +m[1].replace(",", "."); const un = m[2].toLowerCase(); q = un === "g" ? n / 1000 : un === "ml" ? n / 1000 : un === "cl" ? n / 100 : n; } const pr = num(String(o.prix).replace(/[^\d,.]/g, "").replace(",", ".")); return {nom: o.nom, qte: /kg|g|l|cl|ml/i.test(String(o.nom)) && !/flacon|bouteille/i.test(u) ? q : 1, prix: /HT/i.test(o.prix) ? pr : Math.round(pr / (1 + num(p.tva) / 100) * 100) / 100, emb: 0}; });
  const coutBase = c.cout; // coût d'une unité de vente
  return `<div class="pp" style="--pc:${esc(col)}">
  <a class="pp-back" href="#import">← Tous les produits</a>
  ${K.ppEdit === "hero" ? editBloc(p, "hero", BLOCS.hero, "Le produit") : `<header class="pp-hero">
    <div class="c-art pp-art"><div class="c-halo"></div>${icoUse(pid)}</div>
    <div class="pp-ht"><div class="c-rang">${esc(p.categorie || "Produit")} · ${esc(p.origine?.pays || "")}${p.origine?.lieu ? ", " + esc(p.origine.lieu) : ""} · ${esc(p.statut || "À l'étude")} · vendu au ${esc(p.unite || "—")}</div><h1>${esc(pnom(p))} ${crayon("hero")}</h1><p>${esc(p.marque?.slogan || p.resume || "")}</p></div>
    <div class="pp-ha"><button class="c-btn gold" type="button" data-pfadd="">+ Prix fournisseur</button><button class="c-btn" type="button" data-ppmap>Carte</button></div>
  </header>`}

  <div class="pp-kpis">
    ${kpi("Meilleur prix d'achat", c.lp[0] ? eur(c.lp[0].v) + "/" + esc(c.lp[0].l.unite || u) : "—", c.lp[0] ? esc(c.lp[0].f.nom) + (c.lp[0].l.conditions ? " · " + esc(c.lp[0].l.conditions) : "") : "aucun devis", "gold")}
    ${kpi("Coût rendu", eur(c.cout), "par " + esc(u))}
    ${kpi("Prix de vente pro", eur(c.vente), "HT par " + esc(u))}
    ${kpi("Marge", isFinite(c.taux) ? pct(c.taux) : "—", eur(c.marge) + " par " + esc(u), c.taux >= .3 ? "good" : c.taux >= .15 ? "mid" : "bad")}
    ${kpi("Bénéfice sur la commande", eur(c.benef), fmtN(c.q) + " " + esc(u) + " · CA " + eur(c.ca), c.benef >= 0 ? "good" : "bad")}
    ${kpi("Demande clients", qDem ? fmtN(qDem) + " " + esc(dem[0].q.unite) : "—", dem.length + " client(s) ont donné une quantité")}
    ${kpi("Mails", nEnv, nRep + " réponse(s) · " + (nEnv ? Math.round(nRep / nEnv * 100) : 0) + " %")}
    ${kpi("Fournisseurs", four.length, c.lp.length ? new Set(c.lp.map(x => x.f.id)).size + " avec prix" : "aucun prix")}
  </div>

  <section class="pp-sec"><h2>💰 Gestion financière</h2>
    <div class="pp-fin">
      <div class="pp-col">
        <h3>1. Combien je l'achète</h3>
        <label class="pp-in wide"><span>Prix d'achat utilisé</span><select data-ppset="achatChoix">${choixOpts}</select></label>
        ${p.achatChoix === "manuel" || !c.lp.length ? inp("achat", "Prix d'achat à la main", "€/" + esc(u)) : ""}
        ${c.ligne && c.conv !== 1 ? `<div class="pp-hint">Le fournisseur vend au ${esc(c.ligne.l.unite)} : 1 ${esc(u)} = ${fmtN(c.conv)} ${esc(c.ligne.l.unite)} → ${eur(c.ligne.v)} × ${fmtN(c.conv)} = <b>${eur(c.achat)}</b> ${inp("conversion", "Corriger", esc(c.ligne.l.unite) + " par " + esc(u), 0.001)}</div>` : ""}
        <h3>2. Ce que ça coûte en plus</h3>
        ${inp("transport", "Transport jusqu'en France", "€/" + esc(u))}
        ${inp("frais", "Emballage, étiquettes, contrôle", "€/" + esc(u))}
        ${inp("douane", "Douane", "%", 0.1)}
        ${inp("fraisFixes", "Frais fixes par commande (transitaire, analyses)", "€")}
        <h3>3. Combien je le vends</h3>
        ${inp("prixPro", "Prix de vente pro", "€ HT/" + esc(u))}
        ${inp("prixDetail", "Prix public conseillé", "€ TTC")}
        ${inp("margeCible", "Marge visée", "%", 1)}
        ${inp("qteSimu", "Quantité de la commande", esc(u), 1)}
      </div>
      <div class="pp-col res">
        <h3>Pour 1 ${esc(u)}</h3>
        ${ln("Achat", eur(c.achat))}${ln("+ Transport", eur(c.trans))}${ln("+ Emballage et frais", eur(c.frais))}${ln("+ Douane (" + fmtN(num(p.douane)) + " %)", eur(c.dou))}
        ${ln("= Coût rendu", eur(c.cout), "tot")}${ln("Prix de vente pro", eur(c.vente))}
        ${ln("Il te reste", eur(c.marge) + " · " + (isFinite(c.taux) ? pct(c.taux) : "—"), c.marge >= 0 ? "tot pos" : "tot neg")}
        ${ln("Prix conseillé pour " + fmtN(c.cible) + " % de marge", eur(c.conseil) + " HT", "hint")}
        ${c.detHT ? ln("Prix public " + eur(num(p.prixDetail)) + " TTC → coefficient", "× " + fmtN(Math.round(num(p.prixDetail) / (c.cout || 1) * 10) / 10)) : ""}
        <h3>Pour une commande de ${fmtN(c.q)} ${esc(u)}</h3>
        ${ln("Achat fournisseur", eur(c.aPayer))}${ln("Transport + frais + douane", eur((c.trans + c.frais + c.dou) * c.q))}${ln("Frais fixes", eur(c.fixes))}
        ${ln("Coût total", eur(c.coutTot), "tot")}${ln("Chiffre d'affaires", eur(c.ca))}
        ${ln("Bénéfice", eur(c.benef) + " · " + (isFinite(c.tauxTot) ? pct(c.tauxTot) : "—"), c.benef >= 0 ? "tot pos big" : "tot neg big")}
        <div class="pp-cash"><b>Trésorerie :</b> acomptes clients de 30 % = ${eur(c.acompte)}. Il faut payer le fournisseur ${eur(c.aPayer)}${c.fixes ? " + " + eur(c.fixes) + " de frais" : ""}. ${c.besoin > 0 ? `Il te manque <b>${eur(c.besoin)}</b> à avancer.` : "Les acomptes suffisent."}</div>
        ${c.lp[0] && /fob|exw|départ/i.test(c.lp[0].l.conditions || "") ? `<p class="pf-warn">Prix ${esc(c.lp[0].l.conditions)} : le transport n'est pas compris. Mets ton vrai coût de transport à gauche.</p>` : ""}
      </div>
    </div>
  </section>

  <section class="pp-sec"><h2>📦 Formats de vente</h2>
    <div class="pp-tab"><div class="pp-tr th"><span>Format</span><span>Contenu (${esc(u)})</span><span>Prix HT</span><span>Emballage</span><span>Coût</span><span>Marge</span><span></span></div>
    ${formats.map((f, i) => { const cf = coutBase * num(f.qte) + num(f.emb), m = num(f.prix) - cf, t = num(f.prix) ? m / num(f.prix) : NaN;
      return `<div class="pp-tr" data-fmt="${i}"><input value="${esc(f.nom)}" data-fk="nom"><input type="number" step="0.001" value="${num(f.qte)}" data-fk="qte"><input type="number" step="0.01" value="${num(f.prix)}" data-fk="prix"><input type="number" step="0.01" value="${num(f.emb)}" data-fk="emb"><span>${eur(cf)}</span><span class="${t >= .3 ? "pos" : t >= .15 ? "mid" : "neg"}">${eur(m)} · ${isFinite(t) ? pct(t) : "—"}</span><button type="button" class="pf-del" data-fdel="${i}" aria-label="Supprimer">✕</button></div>`; }).join("")}
    </div>
    <div class="pp-acts"><button class="btn small" type="button" data-fadd>+ Un format</button><button class="btn small primary" type="button" data-fsave>Enregistrer les formats</button><span class="small muted">Coût d'un format = coût rendu × contenu + emballage du format.</span></div>
  </section>

  <section class="pp-sec"><h2>🏭 Fournisseurs <small>${four.length}, les meilleurs en haut</small></h2>
    <div class="pp-tab four"><div class="pp-tr th"><span>Score</span><span>Fournisseur</span><span>Meilleur prix</span><span>Formats, minimum</span><span>Certificats</span><span>Qualité</span><span>Mails</span></div>
    ${four.map(({f, s}) => { const pr = c.lp.filter(x => x.f === f)[0], r = repF[emailsOf(f)[0]], certs = certifsDe([f.notes, f.derniereReponse, r?.infos, r?.message].join(" "));
      return `<div class="pp-tr"><span>${sc(s)}</span><span><b class="lnk" data-ppf="${esc(f.id)}">${esc(f.nom)}</b><small>${esc([f.ville, f.pays].filter(Boolean).join(", "))}</small>${etat(f)}</span>
        <span>${pr ? `<b class="pos">${eur(pr.v)}</b><small>/${esc(pr.l.unite || "")} · ${esc(pr.l.conditions || "")}</small>` : `<small>—</small>`}</span>
        <span><small>${esc((r?.infos || (Array.isArray(f.prix) ? f.prix.map(l => l.format).join(", ") : "")).slice(0, 140)) || "—"}</small></span>
        <span>${certs.map(x => `<em class="pp-cert">${x}</em>`).join("") || "<small>—</small>"}</span>
        <span class="pp-stars" data-ppq="${esc(f.id)}">${[1,2,3,4,5].map(n => `<button type="button" data-q="${n}" class="${num(f.qualite) >= n ? "on" : ""}" aria-label="${n} sur 5">★</button>`).join("")}</span>
        <span class="pp-ma">${r && aTraiter(r) ? `<button class="btn small primary" type="button" data-svrep="${r.ri}">Répondre</button>` : r ? `<small>a répondu</small>` : ""}<button class="btn small" type="button" data-pfadd="${esc(f.id)}">Prix</button></span></div>`; }).join("") || `<div class="pp-tr"><span>Aucun fournisseur.</span></div>`}
    </div>
  </section>

  <section class="pp-sec"><h2>🛒 Clients <small>${cli.length}, les meilleurs en haut</small></h2>
    <div class="pp-tab cli"><div class="pp-tr th"><span>Score</span><span>Client</span><span>État</span><span>Demande</span><span>Mails</span></div>
    ${cli.slice(0, 80).map(({c: o, s}) => { const r = repC[emailsOf(o)[0]], q = r ? quantite(r.infos + " " + r.message) : null, of = r ? offre(r) : null;
      return `<div class="pp-tr"><span>${sc(s)}</span><span><b class="lnk" data-ppc="${esc(o.id)}">${o.gros === "oui" ? "★ " : ""}${esc(o.nom)}</b><small>${esc([o.ville, o.activite].filter(Boolean).join(" · "))}</small></span><span>${etat(o)}</span>
        <span>${q ? `<b>${esc(q.txt)}</b>` : r ? `<small>${esc((r.resume || "").slice(0, 90))}</small>` : "<small>—</small>"}</span>
        <span class="pp-ma">${r && aTraiter(r) ? `<button class="btn small primary" type="button" data-svrep="${r.ri}">Répondre</button>` : ""}${r && of && of.marge >= MARGE_MIN ? `<button class="btn small gold" type="button" data-svoffre="${r.ri}">Envoyer notre prix</button>` : ""}</span></div>`; }).join("")}
    ${cli.length > 80 ? `<div class="pp-tr"><span class="small muted">… et ${cli.length - 80} autres dans l'onglet Clients.</span></div>` : ""}</div>
  </section>

  <section class="pp-sec"><h2>✉️ Mails reçus pour ce produit <small>${nEnv} envoyés · ${nRep} réponses</small></h2>
    ${reps.length ? `<div class="pp-mails">${reps.map(r => { const k = CAT[r.cat] || CAT.AUTRE; return `<div class="pp-m" style="--k:${k[1]}"><span class="sv-cat" style="--k:${k[1]}">${k[0]}</span><b>${esc(r.x ? r.x.o.nom : r.entreprise)}</b> <small>${r.qui === "f" ? "fournisseur" : "client"} · ${esc(hFR(r.t))}</small><p>${esc(r.resume || r.message.slice(0, 200))}</p>${r.infos ? `<p class="px">${esc(r.infos)}</p>` : ""}<div class="pp-ma">${aTraiter(r) ? `<button class="btn small primary" type="button" data-svrep="${r.ri}">Répondre</button>` : /envoy/i.test(r.envoi) ? `<span class="pill good">Réponse ${esc(r.envoi)}</span>` : ""}${/^https:\/\//.test(r.lien) ? `<a class="btn small" href="${esc(r.lien)}" target="_blank" rel="noopener">Gmail ↗</a>` : ""}</div></div>`; }).join("")}</div>` : `<div class="empty"><b>Aucune réponse pour l'instant</b>Elles arrivent ici dès que le script les lit.</div>`}
  </section>

  ${K.ppEdit === "infos" ? editBloc(p, "infos", BLOCS.infos, "📋 Infos du produit") : `<section class="pp-sec"><h2>📋 Infos du produit ${crayon("infos")}</h2>
    <div class="pp-info">${BLOCS.infos.map(f => { const v = getPath(p, f.path || f.k); return `<div class="${f.type === "textarea" ? "full" : ""}"><span>${esc(f.label)}</span><b>${v === undefined || v === null || v === "" ? "<em>à remplir</em>" : esc(String(v)) + (f.suf ? " " + esc(f.suf) : "")}</b></div>`; }).join("")}</div>
  </section>`}

  <section class="pp-sec"><h2>📄 Fiche technique</h2>
    <div class="pp-ft ${p.ficheTech ? "ok" : ""}">${p.ficheTech ? `<a class="c-btn gold" href="${esc(p.ficheTech)}" target="_blank" rel="noopener">Ouvrir la fiche technique</a>` : `<b>Pas encore de fiche technique.</b> Le fournisseur la donne : tous les mails de demande de prix la réclament déjà.`}
      <label class="pp-in wide"><span>Lien de la fiche (Google Drive, PDF du fournisseur…)</span><input type="url" value="${esc(p.ficheTech || "")}" data-ppurl="ficheTech" placeholder="https://…"></label>
      <p class="pp-hint">Dès qu'un lien est mis ici, il est ajouté tout seul aux réponses aux clients qui demandent la fiche.</p>
      <div class="pp-ma">${four.filter(x => emailsOf(x.f)[0]).slice(0, 6).map(({f}) => `<button class="btn small" type="button" data-ppdft="${esc(f.id)}">Demander à ${esc(f.nom)}</button>`).join("")}</div></div>
  </section>

  <section class="pp-sec"><h2>✅ Qualité et documents</h2>
    <div class="pp-docs">${(p.docs && p.docs.length ? p.docs : ["Fiche technique", "Certificat d'analyse (COA) du lot", "Certificat bio", "Certificat d'origine EUR.1", "Étiquetage en français", "Échantillon payant validé"].map(n => ({n, ok:false}))).map((d, i) => `<label class="pp-doc"><input type="checkbox" data-doc="${i}"${d.ok ? " checked" : ""}> ${esc(d.n)}</label>`).join("")}</div>
    ${p.pieges ? `<p class="pp-hint">⚠️ ${esc(p.pieges)}</p>` : ""}
  </section>
</div>`;
};
K.ppMount = function(pid){
  const el = document.querySelector(".pp"); if (!el || el.dataset.on) return; el.dataset.on = 1;
  const p = () => P(pid);
  el.addEventListener("change", async e => {
    const i = e.target;
    if (i.dataset.ppset){ const k = i.dataset.ppset, v = k === "achatChoix" ? i.value : num(i.value); const o = p(); if (!o) return; if (await save("produits", {...o, [k]: v})){ o[k] = v; i.blur(); render(); } return; }
    if (i.dataset.ppurl){ const o = p(); if (!o) return; const v = i.value.trim(); if (v && !/^https?:\/\//i.test(v)){ toast("Mets un lien qui commence par https://"); return; } if (await save("produits", {...o, ficheTech: v})){ o.ficheTech = v; toast(v ? "Fiche technique enregistrée" : "Lien retiré"); render(); } return; }
    if (i.dataset.doc !== undefined){ const o = p(); const docs = (o.docs && o.docs.length ? o.docs : [...el.querySelectorAll("[data-doc]")].map(x => ({n: x.parentElement.textContent.trim(), ok:false}))).map((d, j) => j === +i.dataset.doc ? {...d, ok: i.checked} : d); if (await save("produits", {...o, docs})) o.docs = docs; return; }
  });
  el.addEventListener("click", async e => {
    const t = e.target; if (t.closest("a")) return;
    e.stopPropagation();
    const st = t.closest(".pp-stars [data-q]"); if (st){ const fid = st.parentElement.dataset.ppq, f = S.fournisseurs.find(x => x.id === fid); if (f && await save("fournisseurs", {...f, qualite: +st.dataset.q})){ f.qualite = +st.dataset.q; render(); } return; }
    const ad = t.closest("[data-pfadd]"); if (ad){ K.produit(pid); K.pf.form = ad.dataset.pfadd; pfRender(); return; }
    if (t.closest("[data-ppmap]")){ K.prod = ico(pid); location.hash = "carte"; return; }
    const pe = t.closest("[data-ppedit]"); if (pe){ K.ppEdit = pe.dataset.ppedit; render(); setTimeout(() => document.querySelector(".pp-editing input, .pp-editing select, .pp-editing textarea")?.focus(), 30); return; }
    if (t.closest("[data-ppcancel]")){ K.ppEdit = ""; render(); return; }
    const sv = t.closest("[data-ppsave]"); if (sv){ const o = p(); if (!o) return; const out = JSON.parse(JSON.stringify(o)); const fields = BLOCS[sv.dataset.ppsave];
      for (const f of fields){ const x = el.querySelector(`[data-pe="${f.path || f.k}"]`); if (!x) continue; let v = x.value; if (f.type === "number") v = v === "" ? null : num(v); else v = v.trim(); setPath(out, f.path || f.k, v); }
      if (!String(out.nom || "").trim()){ toast("Le nom ne peut pas être vide"); return; }
      sv.disabled = true; if (await save("produits", out)){ Object.assign(o, out); K.ppEdit = ""; toast("Enregistré"); render(); } else sv.disabled = false; return; }
    const ff = t.closest("[data-ppf]"); if (ff){ editFour(S.fournisseurs.find(x => x.id === ff.dataset.ppf)); return; }
    const cc = t.closest("[data-ppc]"); if (cc){ editClient(C(cc.dataset.ppc)); return; }
    const df = t.closest("[data-ppdft]"); if (df){ const f = S.fournisseurs.find(x => x.id === df.dataset.ppdft), o = p(); const to = f && emailsOf(f)[0]; if (to){ const txt = `Bonjour,\n\nPour préparer nos commandes de ${pnom(o).toLowerCase()}, pourriez-vous nous envoyer :\n- votre fiche technique ;\n- un certificat d'analyse (COA) d'un lot récent ;\n- vos certificats (bio, ISO, HACCP…) s'il y en a.\n\nMerci d'avance.${signature()}`; copyText(txt); window.open("mailto:" + encodeURIComponent(to) + "?subject=" + encodeURIComponent("Fiche technique - " + pnom(o)) + "&body=" + encodeURIComponent(txt), "_blank"); toast("Mail préparé (texte copié aussi)"); } return; }
    const rp = t.closest("[data-svrep]"); if (rp){ repondre(+rp.dataset.svrep); return; }
    const of = t.closest("[data-svoffre]"); if (of){ repondre(+of.dataset.svoffre, texteOffre(+of.dataset.svoffre)); return; }
    const lire = () => [...el.querySelectorAll("[data-fmt]")].map(r => { const o = {}; r.querySelectorAll("[data-fk]").forEach(x => o[x.dataset.fk] = x.dataset.fk === "nom" ? x.value.trim() : num(x.value)); return o; }).filter(o => o.nom);
    if (t.closest("[data-fadd]")){ const o = p(); o.formats = [...lire(), {nom:"Nouveau format", qte:1, prix:0, emb:0}]; render(); return; }
    const fd = t.closest("[data-fdel]"); if (fd){ const o = p(); const l = lire(); l.splice(+fd.dataset.fdel, 1); o.formats = l; render(); return; }
    if (t.closest("[data-fsave]")){ const o = p(); const formats = lire(); if (await save("produits", {...o, formats})){ o.formats = formats; toast("Formats enregistrés"); render(); } return; }
  });
};

/* ---------- Conversation façon SMS ---------- */
const domaineDe = e => { const d = lc(String(e || "").split("@")[1] || ""); return /^(gmail|yahoo|hotmail|outlook|live|icloud|orange|free|sfr|laposte|wanadoo|gmx|aol|proton)\./.test(d) ? "" : d; };
function convo(email){
  email = lc(email); const dom = domaineDe(email);
  const m = (LIVE.contacts || []).find(c => c.email === email) || {email, entreprise: "", relances: 0};
  const reps = (LIVE.reponses || []).filter(r => lc(r.email) === email || (dom && domaineDe(r.email) === dom) || (m.entreprise && lc(r.entreprise) === lc(m.entreprise))).map(repDe).sort((a, b) => (+a.t || 0) - (+b.t || 0));
  const x = trouve(email), nom = x ? x.o.nom : (m.entreprise || reps[0]?.entreprise || email);
  const der = reps[reps.length - 1];
  const bulles = [];
  if (m.envoye) bulles.push({moi: true, t: m.envoye, txt: `📤 Premier email${m.objet ? " : « " + m.objet + " »" : ""}`, info: "envoyé"});
  for (let i = 1; i <= (m.relances || 0); i++) bulles.push({moi: true, t: i === m.relances ? m.derniere : null, txt: `🔁 Relance ${i}`, info: "relance automatique", ordre: (+m.envoye || 0) + i});
  reps.forEach(r => { bulles.push({moi: false, t: r.t, txt: r.message || r.resume, cat: r.cat, qui: r.email});
    if (r.k) bulles.push({moi: true, t: null, ordre: (+r.t || 0) + 1, txt: r.k, info: /envoy/i.test(r.envoi) ? r.envoi : "en attente d'envoi (part sous 5 min)"}); });
  bulles.sort((a, b) => (+(a.t || 0) || a.ordre || 0) - (+(b.t || 0) || b.ordre || 0));
  const sugg = der ? suggestions(der) : [];
  let el = document.getElementById("rp");
  if (!el){ el = document.createElement("div"); el.id = "rp"; document.body.appendChild(el); el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-rpclose]")){ el.hidden = true; el.innerHTML = ""; } }); }
  const k = der ? (CAT[der.cat] || CAT.AUTRE) : ["", "#5B7CFA"];
  el.innerHTML = `<div class="pf-box cv-box" role="dialog" aria-label="Conversation" style="--pc:${k[1]}">
    <header class="cv-h"><button class="c-x" type="button" data-rpclose aria-label="Fermer">✕</button>
      <div class="cv-av">${esc(nom.slice(0, 1).toUpperCase())}</div><div><b>${esc(nom)}</b><small>${esc(email)}${x ? " · " + (x.t === "f" ? "fournisseur" : "client") : ""}${der && k[0] ? " · " + esc(k[0]) : ""}</small></div>
      ${x ? `<button class="btn small" type="button" data-cvfiche="${x.t}:${esc(x.o.id)}">Fiche</button>` : ""}</header>
    <div class="cv-fil">${bulles.map(b => `<div class="cv-b ${b.moi ? "moi" : "lui"}"><p>${esc(b.txt)}</p><small>${b.t ? esc(hFR(b.t instanceof Date ? b.t : new Date(b.t))) : ""}${b.info ? (b.t ? " · " : "") + esc(b.info) : ""}</small></div>`).join("") || `<p class="cv-vide">Aucun échange pour l'instant.</p>`}</div>
    ${der ? `<div class="cv-zone">
      ${sugg.length ? `<div class="cv-sug">${sugg.map((g, i) => `<button type="button" class="cv-chip" data-cvsug="${i}">${esc(g.l)}</button>`).join("")}</div>` : ""}
      <textarea id="cvT" rows="6" placeholder="Choisis une suggestion ou écris ta réponse…">${esc(sugg[0]?.t || "")}</textarea>
      <div class="cv-or"><input id="cvO" type="text" placeholder="Orienter la réponse : plus court, propose 20 L, demande l'échantillon payant…"><button class="btn" type="button" id="cvR" data-lbl="↻ Refaire">↻ Refaire</button></div>
      <div class="cv-go"><span>Rien ne part sans ton clic. Le script l'envoie dans le fil Gmail sous 5 min.</span><button class="btn primary" type="button" id="cvGo">Envoyer</button></div>
    </div>` : `<p class="cv-vide">Il n'a pas encore répondu : tu pourras lui répondre ici dès qu'il écrit.</p>`}
  </div>`;
  el.hidden = false;
  const fil = el.querySelector(".cv-fil"); fil.scrollTop = fil.scrollHeight;
  el.querySelector("[data-cvfiche]")?.addEventListener("click", e => { const [t, id] = e.currentTarget.dataset.cvfiche.split(":"); el.hidden = true; el.innerHTML = ""; if (t === "f") editFour(S.fournisseurs.find(o => o.id === id)); else editClient(C(id)); });
  if (!der) return;
  const ta = el.querySelector("#cvT"), go = el.querySelector("#cvGo"), rf = el.querySelector("#cvR"), or = el.querySelector("#cvO");
  el.querySelectorAll("[data-cvsug]").forEach(b => b.onclick = () => { ta.value = sugg[+b.dataset.cvsug].t; el.querySelectorAll(".cv-chip").forEach(c => c.classList.toggle("on", c === b)); ta.focus(); });
  el.querySelector(".cv-chip")?.classList.add("on");
  rf.onclick = () => { const o = or.value.trim(); proposerClaude(der, ta, rf, o || "Propose une meilleure version, plus naturelle."); };
  or.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); rf.click(); } };
  go.onclick = async () => {
    const texte = ta.value.trim(); if (texte.length < 10){ toast("Écris d'abord ta réponse."); return; }
    if (/\[[^\]]*\]/.test(texte)){ toast("Il reste des [crochets] à remplir."); return; }
    if (!go.dataset.ok){ go.dataset.ok = 1; go.textContent = "Confirmer l'envoi"; setTimeout(() => { if (go.isConnected){ delete go.dataset.ok; go.textContent = "Envoyer"; } }, 6000); return; }
    go.disabled = true; go.textContent = "Envoi…";
    try { await ecrireSheet(`Réponses!K${der.ri}:L${der.ri}`, [[texte, "à envoyer"]]); const r0 = (LIVE.reponses || []).find(r => r.ri === der.ri); if (r0){ r0.k = texte; r0.envoi = "à envoyer"; } toast("C'est validé : le mail part dans 5 minutes maximum"); convo(email); render(); }
    catch(e){ go.disabled = false; go.textContent = "Envoyer"; toast("Impossible d'écrire dans le Google Sheet. Réessaie."); }
  };
}
function suggestions(r){
  const out = [], add = (l, f) => { try { const t = f(); if (t && !out.some(o => o.t === t)) out.push({l, t}); } catch(e){} };
  if (r.qui === "c"){
    const o = offre(r); if (o && o.marge >= MARGE_MIN) add("💶 Envoyer notre prix", () => texteOffre(r.ri));
    add("⏳ On prépare l'offre", () => texteReponseClient(r.ri));
  } else {
    const cli = demandeClients(r.prod)[0];
    add("💬 Demander prix et minimum", () => texteDemandeFournisseur(r.ri, cli ? cli.r.ri : 0));
    add("🧪 Échantillon payant", () => `Bonjour,\n\nMerci pour votre réponse.\n\nAvant une première commande, nous aimerions recevoir un échantillon payant de votre produit, avec sa fiche technique et un certificat d'analyse (COA). Pouvez-vous nous indiquer son prix et les frais d'envoi vers la France ?${signature()}`);
  }
  add("✍️ Réponse proposée", () => brouillonLocal(r));
  add("🙏 Merci, on revient vers vous", () => `Bonjour,\n\nMerci beaucoup pour votre retour. Nous étudions votre message et revenons vers vous très vite.${signature()}`);
  return out;
}
K.convo = convo;


/* Où en est notre demande à ce contact : jamais deux fois le même mail à quelqu'un qui a déjà répondu */
function etatDemande(email){
  const e = lc(email || ""), rows = (LIVE.reponses || []).filter(r => lc(r.email) === e).sort((a, b) => (a.t || 0) - (b.t || 0));
  const iAsk = rows.map(r => /envoy/i.test(String(r.envoi || ""))).lastIndexOf(true);
  if (iAsk < 0) return {etat: "libre"};
  const ask = rows[iAsk], apres = rows.slice(iAsk + 1);
  if (apres.length) return {etat: "repondu", r: apres[apres.length - 1]};
  return {etat: /^envoy/i.test(String(ask.envoi)) ? "envoye" : "attente", r: ask};
}
function boutonDemande(x, cliRi){
  const n = esc(x.x ? x.x.o.nom : x.entreprise), d = etatDemande(x.email);
  if (d.etat === "repondu") return `<button class="btn pr-done" type="button" data-svconv="${esc(x.email)}">✓ ${n} a répondu : voir</button>`;
  if (d.etat === "envoye") return `<span class="btn pr-done" aria-disabled="true">✓ Prix demandé à ${n}, en attente de sa réponse</span>`;
  if (d.etat === "attente") return `<span class="btn pr-wait" aria-disabled="true">⏳ ${n} : demande prête, part dès que le script tourne</span>`;
  return `<button class="btn gold" type="button" data-svask="${x.ri}:${cliRi}">Demander le prix à ${n}</button>`;
}
/* ---------- Bloc Priorité : le produit le plus avancé en haut, et ce qu'il faut faire maintenant ---------- */
const ETAPES_P = ["Demande client", "Prix fournisseur", "Offre envoyée", "Précommande"];
function avancement(id){
  const reps = (LIVE.reponses || []).map(repDe).filter(r => r.prod === id);
  const dem = demandeClients(id), lp = lignesPrix(id);
  const offres = reps.filter(r => r.qui === "c" && /^envoy/i.test(r.envoi || ""));
  const pcs = (S.precommandes || []).filter(x => x.produitId === id && x.statut !== "Annulée");
  const fait = [dem.length > 0, lp.length > 0, offres.length > 0, pcs.length > 0];
  const niveau = fait.lastIndexOf(true) + 1;
  const supsM = {}; reps.filter(r => r.qui === "f" && !/STOP|PAS_INT/.test(r.cat)).forEach(r => { if (!supsM[r.email] || (r.t || 0) > (supsM[r.email].t || 0)) supsM[r.email] = r; });
  const sups = Object.values(supsM).sort((a, b) => (/biovalley/i.test(b.email) - /biovalley/i.test(a.email)) || (b.t || 0) - (a.t || 0)), sup = sups[0];
  // la prochaine action, la plus urgente d'abord
  let action = null;
  const d0 = dem.find(d => !offres.some(o => o.ri === d.r.ri));
  const nomC = d => d.r.x ? d.r.x.o.nom : d.r.entreprise;
  if (d0 && !lp.length) action = {urg: 3, txt: `🔥 <b>${esc(nomC(d0))}</b> veut <b>${esc(d0.q.txt)}</b> : il faut un prix fournisseur pour lui donner un tarif`,
    btn: sups.length ? sups.slice(0, 4).map(x => boutonDemande(x, d0.r.ri)).join("") : `<a class="btn gold" href="#produit/${esc(id)}">Voir les fournisseurs</a>`,
    btn2: `<button class="btn" type="button" data-svconv="${esc(d0.r.email)}">Voir la conversation</button>`};
  else if (d0) { const o = offre(d0.r); action = {urg: 3, txt: `💶 <b>${esc(nomC(d0))}</b> veut <b>${esc(d0.q.txt)}</b> et tu as un prix (${eur(lp[0].v)} / ${esc(lp[0].l.unite || "")})${o ? ` · marge ${pct(o.marge)}` : ""} : envoie-lui ton offre`,
    btn: `<button class="btn primary" type="button" data-svoffre="${d0.r.ri}">Préparer l'offre</button>`, btn2: `<button class="btn" type="button" data-svconv="${esc(d0.r.email)}">Voir la conversation</button>`}; }
  else if (offres.length && !pcs.length) action = {urg: 2, txt: `⏳ Offre envoyée à ${offres.length} client${offres.length > 1 ? "s" : ""} : relance pour obtenir la précommande`, btn: `<button class="btn" type="button" data-svconv="${esc(offres[0].email)}">Voir la conversation</button>`};
  else if (lp.length && !dem.length) action = {urg: 1, txt: `📣 Tu as un prix fournisseur (${eur(lp[0].v)} / ${esc(lp[0].l.unite || "")}) mais aucun client n'a encore demandé de quantité`, btn: `<a class="btn" href="#produit/${esc(id)}">Ouvrir le produit</a>`};
  return {id, niveau, fait, action, dem: dem.length, nlp: lp.length, pcs: pcs.length};
}
K.prioriteHTML = function(){
  sprite();
  const ids = [...new Set((S.produits || []).map(p => ico(p.id)).filter(id => id !== "autre"))];
  const L = ids.map(avancement).filter(a => a.niveau > 0 || a.action)
    .sort((a, b) => (b.action?.urg || 0) - (a.action?.urg || 0) || b.niveau - a.niveau || b.dem - a.dem);
  if (!L.length) return "";
  const nomP = id => pnom(P(id));
  const carte = (a, i) => `<div class="pr-c${i === 0 ? " top" : ""}">
    <div class="pr-h"><svg viewBox="0 0 40 40"><use href="#cs-${a.id}"/></svg><a href="#produit/${esc(a.id)}"><b>${esc(nomP(a.id))}</b></a>${i === 0 ? `<span class="pill bad">PRIORITÉ</span>` : ""}</div>
    <div class="pr-steps">${ETAPES_P.map((e, k) => `<span class="${a.fait[k] ? "on" : ""}${k === a.niveau - 1 ? " cur" : ""}">${a.fait[k] ? "✓ " : ""}${e}</span>`).join("")}</div>
    ${a.action ? `<div class="pr-a">${a.action.txt}</div><div class="pr-b">${a.action.btn || ""}${a.action.btn2 || ""}</div>` : `<div class="pr-a muted">Rien d'urgent.</div>`}
  </div>`;
  return `<div class="panel prio"><h2>🚨 Priorité <small>le plus avancé en haut</small></h2><div class="pr-l">${L.map(carte).join("")}</div></div>`;
};
K.prioMount = function(){
  const el = document.querySelector(".prio"); if (!el || el.dataset.on) return; el.dataset.on = 1;
  el.addEventListener("click", e => {
    const t = e.target;
    const ak = t.closest("[data-svask]"); if (ak){ e.preventDefault(); const [a, b] = ak.dataset.svask.split(":").map(Number); const rr = (LIVE.reponses || []).find(x => x.ri === a); if (rr && etatDemande(rr.email).etat !== "libre"){ toast("Déjà demandé à ce contact : on ne renvoie pas le même mail."); return; } repondre(a, texteDemandeFournisseur(a, b)); return; }
    const of = t.closest("[data-svoffre]"); if (of){ e.preventDefault(); const ri = +of.dataset.svoffre; repondre(ri, texteOffre(ri)); return; }
    const cv = t.closest("[data-svconv]"); if (cv){ e.preventDefault(); convo(cv.dataset.svconv); return; }
  });
};
})();
