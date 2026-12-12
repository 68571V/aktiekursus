"use strict";
// ---------- Lager (gemmes kun på enheden) ----------
const NOEGLE = "aktiekursus-v1";
let data;
try { data = JSON.parse(localStorage.getItem(NOEGLE)) || {}; } catch (e) { data = {}; }
data.done = data.done || {};      // { "00": {score:"4/5", dato} }
data.svar = data.svar || {};      // { "00/stop/0": {svar, ok, dato} }
data.tekst = data.tekst || {};    // åbne svar
data.beregner = data.beregner || {};
function gem() { try { localStorage.setItem(NOEGLE, JSON.stringify(data)); } catch (e) {} }

const $app = document.getElementById("app");
const MESTRING = 0.8;
const idag = () => new Date().toLocaleDateString("da-DK");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- Tal-tolkning ("27.000 kr.", "12,5", "−750", "25 mio") ----------
function findTal(s) {
  s = String(s).toLowerCase().replace(/[−–]/g, "-").replace(/÷/g, "-");
  const ud = [];
  const re = /-?\d{1,3}(?:[. ]\d{3})+(?:,\d+)?|-?\d+,\d+|-?\d+\.\d{1,2}(?!\d)|-?\d+/g;
  for (const t of s.match(re) || []) {
    let x = /^-?\d{1,3}(?:[. ]\d{3})+(?:,\d+)?$/.test(t) ? t.replace(/[. ]/g, "").replace(",", ".") : t.replace(",", ".");
    const v = parseFloat(x);
    if (!isNaN(v)) ud.push(v);
  }
  if (/mio|million/.test(s)) ud.push(...ud.map(v => v * 1e6));
  return ud;
}
function retNum(q, svar) {
  const tol = q.tol ?? 0.005;
  const tal = findTal(svar);
  const taet = v => Math.abs(v - q.svar) <= Math.max(Math.abs(q.svar) * tol, 0.01);
  if (tal.some(taet)) return { ok: true };
  if (q.svar < 0 && tal.some(v => Math.abs(v + q.svar) <= Math.max(Math.abs(q.svar) * tol, 0.01)))
    return { ok: false, note: "Tallet er rigtigt – men husk minus, det er et tab." };
  if (!tal.length) return { ok: false, note: "Skriv et tal." };
  return { ok: false };
}
const fmt = v => v.toLocaleString("da-DK");

// Sætter tusindtalspunktum, mens man skriver: 40000 → 40.000, 12,5 forbliver 12,5
function formaterTal(el, e) {
  let v = el.value, c = el.selectionStart ?? v.length;
  if (e && e.data === ".") v = v.slice(0, c - 1) + "," + v.slice(c); // et indtastet punktum er et decimalkomma
  const foerCaret = v.slice(0, c).replace(/[^\d,\-−]/g, "").length;
  const neg = /^\s*[-−]/.test(v);
  const [hel = "", ...dec] = v.replace(/[^\d,]/g, "").split(",");
  const gruppe = hel.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const ny = (neg ? "-" : "") + gruppe + (dec.length ? "," + dec.join("") : "");
  el.value = ny;
  let n = 0, p = 0;
  while (p < ny.length && n < foerCaret) { if (/[\d,-]/.test(ny[p])) n++; p++; }
  try { el.setSelectionRange(p, p); } catch (_) {}
}
// ---------- Indbygget lommeregner ----------
// Regner sikkert uden eval: + − × ÷ ^ %, parenteser, decimalkomma.
function regn(udtryk) {
  const t = udtryk.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, ".").replace(/\s/g, "");
  let i = 0;
  const kig = () => t[i];
  function tal() {
    const m = /^\d*\.?\d+|^\d+\.?/.exec(t.slice(i));
    if (!m) throw 0;
    i += m[0].length; return parseFloat(m[0]);
  }
  function primaer() {
    if (kig() === "(") { i++; const v = sum(); if (kig() === ")") i++; return v; }
    return tal();
  }
  function postfix() { let v = primaer(); while (kig() === "%") { i++; v /= 100; } return v; }
  function unaer() { if (kig() === "-") { i++; return -unaer(); } if (kig() === "+") { i++; return unaer(); } return postfix(); }
  function potens() { const v = unaer(); if (kig() === "^") { i++; return Math.pow(v, potens()); } return v; }
  function produkt() {
    let v = potens();
    while (kig() === "*" || kig() === "/" || kig() === "(") {
      if (kig() === "(") { v *= potens(); continue; }          // 2(3+4) = 2 × 7
      const op = t[i++], h = potens(); v = op === "*" ? v * h : v / h;
    }
    return v;
  }
  function sum() { let v = produkt(); while (kig() === "+" || kig() === "-") { const op = t[i++], h = produkt(); v = op === "+" ? v + h : v - h; } return v; }
  if (!t) return null;
  const v = sum();
  if (i < t.length || !isFinite(v)) throw 0;
  return parseFloat(v.toPrecision(12));
}
const visTal = v => v.toLocaleString("da-DK", { maximumFractionDigits: 4 });
// Viser tal i udtrykket med tusindtalspunktum: 75000-40000 → 75.000 − 40.000
const visUdtryk = u => u.replace(/\d+(?:,\d*)?/g, n => { const [h, d] = n.split(","); return h.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (d !== undefined ? "," + d : ""); })
  .replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");

let lommeUdtryk = "";
function aabnLommeregner(input) {
  document.querySelector(".lomme")?.remove();
  if (input) input.blur();
  const ark = document.createElement("div");
  ark.className = "lomme";
  const taster = ["C", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "(", "0", ",", ")", "^", "="];
  ark.innerHTML = `<div class="lommeBg"></div><div class="lommeArk" role="dialog" aria-label="Lommeregner">
    <div class="lommeTop"><b>🧮 Lommeregner</b><button class="lommeLuk" aria-label="Luk lommeregner">✕</button></div>
    <div class="lommeDisplay"><div class="lommeU" aria-live="polite"></div><div class="lommeR"></div></div>
    <div class="lommeTaster">${taster.map(k => `<button class="tast ${/[÷×−+^%]/.test(k) ? "op" : ""} ${k === "=" ? "lig" : ""} ${k === "C" || k === "⌫" ? "fn" : ""}" data-k="${k}">${k}</button>`).join("")}
      ${input ? `<button class="tast brug">Brug svar ↓</button>` : ""}</div>
    <p class="lommeTip">Tip: renters rente skrives fx 50000 × 1,065 ^ 20</p></div>`;
  document.body.appendChild(ark);
  const $u = ark.querySelector(".lommeU"), $r = ark.querySelector(".lommeR");
  let sidste = null;
  const opdater = (lig) => {
    $u.textContent = visUdtryk(lommeUdtryk) || "0";
    let v = null, fejl = false;
    try { v = regn(lommeUdtryk); } catch (_) { fejl = true; }
    if (v !== null && !fejl) sidste = v;
    $r.textContent = fejl ? (lig ? "Ugyldigt regnestykke" : "") : v === null ? "" : "= " + visTal(v);
    $r.classList.toggle("fejl", fejl && !!lig);
  };
  const luk = () => ark.remove();
  ark.querySelector(".lommeBg").onclick = luk;
  ark.querySelector(".lommeLuk").onclick = luk;
  ark.querySelectorAll(".tast[data-k]").forEach(b => b.onclick = () => {
    const k = b.dataset.k, map = { "÷": "/", "×": "*", "−": "-" };
    if (k === "C") lommeUdtryk = "";
    else if (k === "⌫") lommeUdtryk = lommeUdtryk.slice(0, -1);
    else if (k === "=") {
      let v; try { v = regn(lommeUdtryk); } catch (_) { return opdater(true); }
      if (v !== null) lommeUdtryk = String(v).replace(".", ",");
    }
    else lommeUdtryk += map[k] || k;
    opdater(k === "=");
    if (navigator.vibrate) navigator.vibrate(8);
  });
  const brug = ark.querySelector(".brug");
  if (brug) brug.onclick = () => {
    let v; try { v = regn(lommeUdtryk); } catch (_) { return opdater(true); }
    if (v === null) return;
    input.value = String(Math.round(v * 100) / 100).replace(".", ",");
    formaterTal(input);
    luk();
  };
  opdater(false);
}

function talFelt(el) { el.addEventListener("input", e => formaterTal(el, e)); if (el.value) formaterTal(el); }

// ---------- Hjælpere ----------
const lekById = id => KURSUS.find(l => l.id === id);
const erLaast = i => i > 0 && !data.done[KURSUS[i - 1].id];
function alleTjekSpm(foer) {
  const ud = [];
  for (const l of KURSUS) {
    if (foer && l.id >= foer) break;
    if (Array.isArray(l.tjek)) l.tjek.forEach((q, i) => { if (q.type !== "open") ud.push({ ...q, kilde: l.id, nøgle: `${l.id}/tjek/${i}` }); });
  }
  return ud;
}
function bland(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- Husk hvor man er midt i en lektion ----------
const FORLOEB_NOEGLE = "aktiekursus-forloeb";
function gemForloeb() {
  try { localStorage.setItem(FORLOEB_NOEGLE, JSON.stringify({ id: lek.id, forloeb, pos, tjekRes, tid: Date.now() })); } catch (e) {}
}
function hentForloeb() {
  try {
    const f = JSON.parse(localStorage.getItem(FORLOEB_NOEGLE));
    if (f && lekById(f.id) && Array.isArray(f.forloeb) && f.pos > 0 && f.pos < f.forloeb.length - 1
        && f.forloeb.every(s => s && typeof s.type === "string")) return f;
  } catch (e) {}
  return null;
}
function sletForloeb() { try { localStorage.removeItem(FORLOEB_NOEGLE); } catch (e) {} }
function fortsaet(f) {
  lek = lekById(f.id); forloeb = f.forloeb; pos = f.pos;
  tjekRes = f.tjekRes || { rigtige: 0, i_alt: 0 };
  visSkaerm();
}
function visFortsaetValg(i, f) {
  const l = KURSUS[i];
  $app.innerHTML = `<header class="lekTop"><button class="luk" id="luk" aria-label="Tilbage">‹</button><b>Lektion ${l.id}</b></header>
    <main class="skaerm"><h2>${l.ikon} ${esc(l.titel)}</h2>
    <div class="kort"><p>Du er midt i denne lektion: <b>trin ${f.pos + 1} af ${f.forloeb.length}</b> (${esc(f.forloeb[f.pos].fase)}).</p></div>
    <button class="prim" id="fort">▶ Fortsæt hvor du slap</button>
    <p></p><button class="sek" id="forfra">↺ Start forfra</button></main>`;
  document.getElementById("luk").onclick = visForside;
  document.getElementById("fort").onclick = () => fortsaet(f);
  document.getElementById("forfra").onclick = () => { sletForloeb(); startLektion(i); };
}

// ---------- Forsiden ----------
const APP_VERSION = "8";
let paaForside = true;
function visForside() {
  paaForside = true;
  document.querySelector(".lomme")?.remove();
  const igang = hentForloeb();
  const antalDone = KURSUS.filter(l => data.done[l.id]).length;
  const pct = Math.round(antalDone / KURSUS.length * 100);
  $app.innerHTML = `
  <header class="top">
    <h1>Aktier fra bunden</h1>
    <p class="sub">Lær at investere – ét trin ad gangen</p>
    <div class="fremdrift"><div style="width:${pct}%"></div></div>
    <p class="sub">${antalDone} af ${KURSUS.length} lektioner bestået</p>
  </header>
  <main class="liste">
    ${igang ? `<button class="fortsaet" id="fortsaet">
      <span class="ikon">▶</span>
      <span class="tekst"><b>Fortsæt lektion ${igang.id} · ${esc(lekById(igang.id).titel)}</b>
      <small>Trin ${igang.pos + 1} af ${igang.forloeb.length} · ${esc(igang.forloeb[igang.pos].fase)}</small></span>
      <span class="pil">›</span></button>` : ""}
    ${KURSUS.map((l, i) => {
      const laast = erLaast(i), d = data.done[l.id];
      return `<button class="lek ${laast ? "laast" : ""} ${d ? "done" : ""}" data-i="${i}" ${laast ? "disabled" : ""}>
        <span class="ikon">${laast ? "🔒" : l.ikon}</span>
        <span class="tekst"><b>${l.id} · ${esc(l.titel)}</b><small>${d ? "✅ Bestået " + esc(d.score) : laast ? "Bestå forrige lektion først" : "ca. " + l.tid + " min"}</small></span>
        <span class="pil">›</span></button>`;
    }).join("")}
    <div class="ekstra">
      <button class="sek" id="eksport">📤 Send mine svar til Claude</button>
      <button class="sek" id="ordliste">📖 Ordliste og metode</button>
    </div>
    <p class="fod">Undervisning – ikke investeringsrådgivning. Skattetal: 2026. Dine svar gemmes kun på denne enhed.<br>Version ${APP_VERSION}</p>
  </main>`;
  $app.querySelectorAll(".lek").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (igang && igang.id === KURSUS[i].id) visFortsaetValg(i, igang); else startLektion(i);
  });
  if (igang) document.getElementById("fortsaet").onclick = () => fortsaet(igang);
  document.getElementById("eksport").onclick = eksporter;
  document.getElementById("ordliste").onclick = visOrdliste;
  window.scrollTo(0, 0);
}

// ---------- Lektionsforløb ----------
// Et forløb er en liste af "skærme". Hver skærm har en fase (til fremdriftsbjælken).
let forloeb, pos, lek, tjekRes;

function startLektion(i) {
  lek = KURSUS[i];
  forloeb = [];
  tjekRes = { rigtige: 0, i_alt: 0 };
  forloeb.push({ fase: "Mål", type: "maal" });
  // Repetition: 2 tilfældige Tjek-spørgsmål fra tidligere lektioner
  const tidl = alleTjekSpm(lek.id);
  if (tidl.length && !lek.slut) bland(tidl).slice(0, 2).forEach(q => forloeb.push({ fase: "Repetition", type: "spm", q, nøgle: "rep", rep: true }));
  lek.vis.forEach((v, j) => forloeb.push({ fase: "Jeg viser", type: "vis", v, j }));
  lek.stop.forEach((q, j) => forloeb.push({ fase: "Stop og tjek", type: "spm", q, nøgle: `${lek.id}/stop/${j}`, retry: true }));
  lek.sammen.forEach((q, j) => forloeb.push({ fase: "Vi gør det sammen", type: "spm", q, nøgle: `${lek.id}/sammen/${j}`, hint: true, retry: true }));
  if (lek.plan) forloeb.push({ fase: "Din plan", type: "plan" });
  else lek.selv.forEach((q, j) => forloeb.push({ fase: "Du gør det selv", type: q.type === "beregner" ? "beregner" : "spm", q, nøgle: `${lek.id}/selv/${j}` }));
  let tjek = lek.tjek === "ALLE" ? bland(alleTjekSpm()).slice(0, 20) : lek.tjek.map((q, j) => ({ ...q, nøgle: `${lek.id}/tjek/${j}` }));
  if (tjek.length) {
    forloeb.push({ fase: "Tjek", type: "tjekstart", antal: tjek.length });
    tjek.forEach(q => forloeb.push({ fase: "Tjek", type: "spm", q, nøgle: q.nøgle, tjek: true }));
  }
  forloeb.push({ fase: "Resultat", type: "resultat" });
  pos = 0;
  visSkaerm();
}

const FASER = ["Mål", "Repetition", "Jeg viser", "Stop og tjek", "Vi gør det sammen", "Du gør det selv", "Din plan", "Tjek", "Resultat"];
function ramme(indhold, knapTekst = "Videre", knapAktiv = true) {
  const s = forloeb[pos];
  const faserHer = FASER.filter(f => forloeb.some(x => x.fase === f));
  const pct = Math.round(pos / (forloeb.length - 1) * 100);
  $app.innerHTML = `
  <header class="lekTop">
    <button class="luk" id="luk" aria-label="Luk">✕</button>
    <div class="fremdrift"><div style="width:${pct}%"></div></div>
    <button class="topLomme" id="topLomme" aria-label="Lommeregner">🧮</button>
  </header>
  <div class="faser">${faserHer.map(f => `<span class="${f === s.fase ? "aktiv" : ""}">${f}</span>`).join("")}</div>
  <main class="skaerm">${indhold}</main>
  <footer class="bund"><button class="prim" id="videre" ${knapAktiv ? "" : "disabled"}>${knapTekst}</button></footer>`;
  document.getElementById("luk").onclick = visForside; // svar gemmes løbende
  document.getElementById("topLomme").onclick = () => aabnLommeregner(document.querySelector(".input input:not([disabled])"));
  paaForside = false;
  const aktiv = $app.querySelector(".faser .aktiv");
  if (aktiv) aktiv.parentNode.scrollLeft = aktiv.offsetLeft - 16;
  window.scrollTo(0, 0);
  return document.getElementById("videre");
}
function naeste() { pos++; visSkaerm(); }

function visSkaerm() {
  document.querySelector(".lomme")?.remove();
  const s = forloeb[pos];
  if (s.type === "resultat") sletForloeb(); else gemForloeb();
  ({ maal: skMaal, vis: skVis, spm: skSpm, tjekstart: skTjekStart, beregner: skBeregner, plan: skPlan, resultat: skResultat })[s.type](s);
}

function skMaal() {
  const b = ramme(`<p class="label">Lektion ${lek.id}</p><h2>${lek.ikon} ${esc(lek.titel)}</h2>
    <div class="kort"><h3>🎯 Når du er færdig, kan du:</h3><ul>${lek.maal.map(m => `<li>${esc(m)}</li>`).join("")}</ul></div>
    <p class="note">Sådan virker det: Først viser jeg dig, hvordan man gør. Så øver vi sammen. Så prøver du selv. Til sidst et Tjek – du skal have 80 % for at gå videre.</p>`, "Start");
  b.onclick = naeste;
}

function skVis(s) {
  const v = s.v, trin = v.trin || [];
  let vist = 0;
  const tegn = () => {
    const b = ramme(`<p class="label">👀 Jeg viser · ${s.j + 1}/${lek.vis.length}</p><h2>${esc(v.titel)}</h2>
      <div class="kort laer">${v.html}${trin.length ? `<ol class="trin">${trin.slice(0, vist).map(t => `<li class="ind">${t}</li>`).join("")}</ol>` : ""}</div>`,
      vist < trin.length ? (vist === 0 ? "Vis udregningen" : "Næste trin") : "Forstået");
    b.onclick = () => { if (vist < trin.length) { vist++; tegn(); } else naeste(); };
  };
  tegn();
}

function skTjekStart(s) {
  const b = ramme(`<p class="label">✅ Tjek</p><h2>Nu skal du vise, hvad du kan</h2>
    <div class="kort"><p>${s.antal} spørgsmål. Ingen hints.</p><p>Du skal have mindst <b>${Math.ceil(s.antal * MESTRING)} rigtige</b> for at bestå.</p></div>`, "Start Tjek");
  b.onclick = naeste;
}

function skSpm(s) {
  const q = s.q;
  const fasetekst = s.rep ? "🔁 Repetition fra lektion " + q.kilde : s.tjek ? "✅ Tjek" : s.hint ? "🤝 Vi gør det sammen" : forloeb[pos].fase === "Stop og tjek" ? "⏸️ Stop og tjek" : "✍️ Du gør det selv";
  const gemt = data.tekst[s.nøgle] || "";
  let felt;
  if (q.type === "num") felt = `<div class="input"><button class="pm" id="pm" type="button" aria-label="Skift fortegn (plus/minus)">±</button><input id="svar" inputmode="decimal" autocomplete="off" placeholder="Dit svar">${q.enhed ? `<span>${esc(q.enhed)}</span>` : ""}</div>`;
  else if (q.type === "mc") felt = `<div class="valg">${q.valg.map((v, i) => `<button class="vbtn" data-i="${i}">${esc(v)}</button>`).join("")}</div>`;
  else felt = `<textarea id="svar" rows="${q.felt === "lang" ? 7 : 3}" placeholder="Skriv her…">${esc(gemt)}</textarea>`;
  const b = ramme(`<p class="label">${fasetekst}</p><h2 class="spm">${esc(q.q)}</h2>${felt}
    <div class="hjaelp">${q.type === "num" ? `<button class="hintknap lommeknap" id="lomme">🧮 Lommeregner</button>` : ""}
    ${s.hint && q.hint ? `<button class="hintknap" id="hint">💡 Vis hint</button>` : ""}</div>
    ${s.hint && q.hint ? `<div id="hinttekst" class="hint" hidden>${esc(q.hint)}</div>` : ""}
    <div id="fb"></div>`, q.type === "open" ? "Gem og videre" : "Tjek svar", q.type !== "mc");
  const h = document.getElementById("hint");
  if (h) h.onclick = () => { document.getElementById("hinttekst").hidden = false; h.remove(); };
  let valgt = null;
  if (q.type === "mc") $app.querySelectorAll(".vbtn").forEach(v => v.onclick = () => {
    $app.querySelectorAll(".vbtn").forEach(x => x.classList.remove("valgt"));
    v.classList.add("valgt"); valgt = +v.dataset.i; b.disabled = false;
  });
  const inp = document.getElementById("svar");
  if (inp && q.type === "num") {
    talFelt(inp); inp.focus();
    lommeUdtryk = "";   // ny opgave = tom lommeregner
    document.getElementById("lomme").onclick = () => { if (!inp.disabled) aabnLommeregner(inp); };
    inp.onkeydown = e => { if (e.key === "Enter") b.click(); };
    document.getElementById("pm").onclick = () => {
      if (inp.disabled) return;
      inp.value = inp.value.startsWith("-") ? inp.value.slice(1) : "-" + inp.value;
      formaterTal(inp); inp.focus();
    };
  }

  let besvaret = false;
  b.onclick = () => {
    if (besvaret) return naeste();
    if (q.type === "open") {
      data.tekst[s.nøgle] = inp.value; gem(); return naeste();
    }
    let ok, note, svarTekst;
    if (q.type === "num") {
      if (!inp.value.trim()) return;
      svarTekst = inp.value; ({ ok, note } = retNum(q, inp.value));
    } else { svarTekst = q.valg[valgt]; ok = valgt === q.ret; }
    besvaret = true;
    if (s.nøgle !== "rep") { data.svar[s.nøgle] = { svar: svarTekst, ok, dato: idag() }; gem(); }
    if (s.tjek && !s.forsøg2) { tjekRes.i_alt++; if (ok) tjekRes.rigtige++; }
    if (inp) inp.disabled = true;
    if (q.type === "mc") $app.querySelectorAll(".vbtn").forEach((x, i) => { x.disabled = true; if (i === q.ret) x.classList.add("rigtig"); else if (i === valgt) x.classList.add("forkert"); });
    const facit = q.type === "num" ? `${fmt(q.svar)}${q.enhed ? " " + q.enhed : ""}` : q.valg[q.ret];
    document.getElementById("fb").innerHTML = ok
      ? `<div class="fb ok"><b>✅ Rigtigt!</b><p>${esc(q.forkl || "")}</p></div>`
      : `<div class="fb nej"><b>❌ Ikke helt.</b>${note ? `<p>${esc(note)}</p>` : ""}<p>Facit: <b>${esc(facit)}</b></p><p>${esc(q.forkl || "")}</p>${s.retry ? "<p class='note'>Du får spørgsmålet igen om lidt.</p>" : ""}</div>`;
    // Korrektion (direkte instruktion): forkerte svar i øvefaserne stilles igen senere
    if (!ok && s.retry && !s.forsøg2) {
      let slut = pos + 1;
      while (slut < forloeb.length && forloeb[slut].fase === s.fase) slut++;
      forloeb.splice(slut, 0, { ...s, forsøg2: true });
    }
    b.textContent = "Videre";
    b.disabled = false;
    document.getElementById("fb").scrollIntoView({ behavior: "smooth", block: "center" });
    if (navigator.vibrate) navigator.vibrate(ok ? 30 : [60, 40, 60]);
  };
}

function skBeregner() {
  const d = data.beregner;
  const b = ramme(`<p class="label">✍️ Du gør det selv</p><h2>Din egen situation</h2>
    <p class="note">Gemmes kun på din telefon.</p>
    <div class="form">
      <label>Faste udgifter pr. måned<input id="u" inputmode="decimal" value="${esc(d.u || "")}"></label>
      <label>Buffer i måneder (3–6)<input id="m" inputmode="decimal" value="${esc(d.m || "3")}"></label>
      <label>Gæld med rente over ca. 7 %<input id="g" inputmode="decimal" value="${esc(d.g || "0")}"></label>
      <label>Opsparing i alt<input id="o" inputmode="decimal" value="${esc(d.o || "")}"></label>
      <label>Kan investere pr. måned<input id="mdr" inputmode="decimal" value="${esc(d.mdr || "")}"></label>
    </div><div id="res"></div>`, "Gem og videre");
  const v = id => (findTal(document.getElementById(id).value)[0] || 0);
  const opd = () => {
    const buf = v("u") * v("m"), kan = v("o") - buf - v("g");
    document.getElementById("res").innerHTML = v("u") && v("o") ? `<div class="fb ${kan >= 0 ? "ok" : "nej"}">
      <p>Buffer: <b>${fmt(buf)} kr.</b></p><p>Kan investeres nu: <b>${fmt(kan)} kr.</b></p>
      <p>${kan >= 0 ? "Du har plads til at investere – hvis pengene kan stå i mindst 5 år." : "Byg bufferen op (og betal dyr gæld af), før du investerer."}</p></div>` : "";
  };
  $app.querySelectorAll(".form input").forEach(i => { talFelt(i); i.addEventListener("input", opd); }); opd();
  b.onclick = () => { ["u", "m", "g", "o", "mdr"].forEach(id => d[id] = document.getElementById(id).value); gem(); naeste(); };
}

function skPlan() {
  const b = ramme(`<p class="label">📋 Din plan</p><h2>Udfyld din investeringsplan</h2>
    <p class="note">Brug det, du har lært i lektion 00–08. Planen gemmes på din telefon, og du kan rette den når som helst.</p>
    <div class="form">${lek.selv.map(q => `<label>${esc(q.q)}<textarea data-id="${q.id}" rows="${q.felt === "lang" ? 4 : 2}">${esc(data.tekst["plan/" + q.id] || "")}</textarea></label>`).join("")}</div>`, "Gem planen");
  b.onclick = () => { $app.querySelectorAll("textarea").forEach(t => data.tekst["plan/" + t.dataset.id] = t.value); gem(); naeste(); };
}

function skResultat() {
  let bestaaet, titel, tekst, score;
  if (lek.plan) {
    const tomme = lek.selv.filter(q => !(data.tekst["plan/" + q.id] || "").trim()).length;
    bestaaet = tomme === 0; score = bestaaet ? "plan færdig" : "";
    titel = bestaaet ? "🎉 Din plan er færdig!" : "📝 Næsten";
    tekst = bestaaet ? "Send planen til Claude (knappen på forsiden) for en gennemgang." : `Du mangler ${tomme} punkt(er). Udfyld dem, så er lektionen bestået.`;
  } else {
    const { rigtige, i_alt } = tjekRes;
    bestaaet = i_alt > 0 && rigtige / i_alt >= MESTRING; score = `${rigtige}/${i_alt}`;
    titel = bestaaet ? "🎉 Bestået!" : "🔁 Ikke helt endnu";
    tekst = bestaaet ? `Du fik <b>${rigtige} af ${i_alt}</b> rigtige. ${lek.slut ? "Du har gennemført hele kurset! Følg din plan, og gennemgå den en gang om året." : "Næste lektion er låst op."}` : `Du fik <b>${rigtige} af ${i_alt}</b>. Du skal have ${Math.ceil(i_alt * MESTRING)}. Gennemgå "Jeg viser" igen – det tager kun et par minutter.`;
  }
  if (bestaaet) { data.done[lek.id] = { score, dato: idag() }; gem(); }
  const i = KURSUS.indexOf(lek), næste = KURSUS[i + 1];
  const b = ramme(`<div class="resultat ${bestaaet ? "ok" : ""}"><h2>${titel}</h2><p>${tekst}</p></div>
    ${bestaaet ? "" : `<button class="sek" id="igen">↺ Tag lektionen igen</button>`}`,
    bestaaet && næste ? `Videre til lektion ${næste.id}` : "Til forsiden");
  const igen = document.getElementById("igen");
  if (igen) igen.onclick = () => startLektion(i);
  b.onclick = () => bestaaet && næste ? startLektion(i + 1) : visForside();
}

// ---------- Eksport til Claude ----------
function eksportTekst() {
  const L = ["Mine svar fra Aktier fra bunden – giv mig gerne feedback:", ""];
  for (const l of KURSUS) {
    const linjer = [];
    ["stop", "sammen", "selv"].forEach(f => (l[f] || []).forEach((q, j) => {
      const k = `${l.id}/${f}/${j}`;
      if (data.svar[k]) linjer.push(`- ${q.q} → ${data.svar[k].svar} ${data.svar[k].ok ? "✅" : "❌"}`);
      if (data.tekst[k]) linjer.push(`- ${q.q} → ${data.tekst[k]}`);
    }));
    if (Array.isArray(l.tjek)) l.tjek.forEach((q, j) => { const k = `${l.id}/tjek/${j}`; if (data.svar[k]) linjer.push(`- [Tjek] ${q.q} → ${data.svar[k].svar} ${data.svar[k].ok ? "✅" : "❌"}`); });
    if (l.plan) l.selv.forEach(q => { const t = data.tekst["plan/" + q.id]; if (t) linjer.push(`- ${q.q}: ${t}`); });
    if (l.id === "00" && data.beregner.u) { const d = data.beregner; linjer.push(`- Min situation: udgifter ${d.u}/md, buffer ${d.m} mdr, dyr gæld ${d.g}, opsparing ${d.o}, kan investere ${d.mdr}/md`); }
    if (linjer.length) L.push(`## Lektion ${l.id} – ${l.titel}${data.done[l.id] ? " (bestået " + data.done[l.id].score + ")" : ""}`, ...linjer, "");
  }
  return L.join("\n");
}
async function eksporter() {
  const t = eksportTekst();
  if (navigator.share) { try { await navigator.share({ title: "Mine svar", text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
  let kopieret = false;
  try { await navigator.clipboard.writeText(t); kopieret = true; } catch (e) {}
  $app.innerHTML = `<header class="lekTop"><button class="luk" id="luk">‹</button><b>Send mine svar til Claude</b></header>
    <main class="skaerm">${kopieret ? `<div class="fb ok"><b>✅ Kopieret!</b><p>Indsæt teksten i din chat med Claude og skriv fx "giv mig feedback".</p></div>` : `<p class="note">Markér teksten, kopiér den, og indsæt den i din chat med Claude.</p>`}
    <textarea rows="16" readonly>${esc(t)}</textarea></main>`;
  document.getElementById("luk").onclick = visForside;
}

// ---------- Ordliste ----------
const ORD = [["Aktie", "En lille ejerandel af et selskab."], ["Aktiesparekonto", "Konto med 17 % skat af afkastet. Loft 174.200 kr. i 2026."], ["Aktieindkomst", "Gevinst og udbytte i frit depot. 27 % op til 79.400 kr., 42 % over (2026)."], ["Depot", "Hvor dine værdipapirer opbevares."], ["ETF", "Fond, der handles på børsen som en aktie."], ["Indeksfond", "Fond, der køber alle aktier i et indeks."], ["ISIN", "Unik 12-tegns kode for et værdipapir."], ["Kurtage", "Gebyr pr. handel."], ["Lagerbeskatning", "Skat af årets stigning, selvom du ikke sælger."], ["Limitordre", "Ordre med en maks./min. pris."], ["Markedsværdi", "Kurs × antal aktier."], ["P/E", "Kurs ÷ overskud pr. aktie."], ["Positivlisten", "Skattestyrelsens liste over udenlandske fonde/ETF'er beskattet som aktieindkomst."], ["Realisationsbeskatning", "Skat først ved salg."], ["Renters rente", "Afkast på afkastet."], ["Spredning", "At fordele pengene på mange selskaber."], ["Udbytte", "Del af overskuddet, der udbetales til ejerne."], ["ÅOP", "Årlige omkostninger i procent."]];
function visOrdliste() {
  $app.innerHTML = `<header class="lekTop"><button class="luk" id="luk">‹</button><b>Ordliste og metode</b></header>
  <main class="skaerm"><div class="kort"><h3>Metoden: direkte instruktion</h3><ol><li><b>Jeg viser</b> – forklaring og gennemregnet eksempel</li><li><b>Stop og tjek</b> – hurtige spørgsmål</li><li><b>Vi gør det sammen</b> – øvelse med hint</li><li><b>Du gør det selv</b> – uden hjælp</li><li><b>Tjek</b> – 80 % for at gå videre</li></ol><p>Svarer du forkert under øvelserne, får du forklaringen og spørgsmålet igen. Hver lektion starter med repetition fra de tidligere.</p></div>
  <dl class="ord">${ORD.map(([o, b]) => `<dt>${o}</dt><dd>${b}</dd>`).join("")}</dl>
  <button class="sek" id="nulstil">Nulstil al fremdrift</button></main>`;
  document.getElementById("luk").onclick = visForside;
  const n = document.getElementById("nulstil");
  n.onclick = () => {
    if (n.dataset.sikker) { try { localStorage.removeItem(NOEGLE); } catch (e) {} sletForloeb(); data = { done: {}, svar: {}, tekst: {}, beregner: {} }; visForside(); }
    else { n.dataset.sikker = "1"; n.textContent = "Tryk igen for at slette alle svar og fremdrift"; n.style.color = "var(--nej)"; }
  };
}

// ---------- Start ----------
visForside();
if ("serviceWorker" in navigator) {
  const harGammel = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => {
    r.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") r.update().catch(() => {}); });
  }).catch(() => {});
  // Ny version installeret: genindlæs, når man står på forsiden (midt i en lektion huskes stedet alligevel)
  let genindlaest = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!harGammel || genindlaest) return;
    const genindlaes = () => { genindlaest = true; location.reload(); };
    if (paaForside) genindlaes();
    else { const t = setInterval(() => { if (paaForside) { clearInterval(t); genindlaes(); } }, 1000); }
  });
}
