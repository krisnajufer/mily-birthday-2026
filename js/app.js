/* Logika aplikasi. Semua teks/jawaban diedit di config.js */
/* ===================== Utilitas ===================== */
const $ = s => document.querySelector(s), view = $("#view"), aud = $("#aud"), musicBtn = $("#music");
const STAR = '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"/>';
const HEART = '<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 5 6.4 5c2 0 3.5 1 5.6 3.2C14.1 6 15.6 5 17.6 5 21 5 23.1 8.3 21.6 11.7 19.5 16.4 12 21 12 21z"/>';
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim(), flat = s => norm(s).replace(/ /g, "");
const store = { get(){ try { return JSON.parse(localStorage.getItem(CONFIG.storageKey)); } catch(e){ return null; } },
  set(v){ try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(v)); } catch(e){} },
  del(){ try { localStorage.removeItem(CONFIG.storageKey); } catch(e){} } };
const COLORS = ["#E85D75","#FF9F68","#F59E0B","#FFC2CF","#FFD9A8"];
function burst(big){
  if (typeof confetti !== "function") return;
  try {
    if (!big) return confetti({ particleCount: 60, spread: 70, origin: { y: .7 }, colors: COLORS, disableForReducedMotion: true });
    [.2,.8].forEach(x => confetti({ particleCount: 90, spread: 80, angle: x < .5 ? 60 : 120, origin: { x, y: .75 }, colors: COLORS, disableForReducedMotion: true }));
    setTimeout(() => confetti({ particleCount: 120, spread: 120, startVelocity: 35, origin: { y: .4 }, colors: COLORS, disableForReducedMotion: true }), 300);
  } catch(e){}
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const svg = (p, cls="") => `<svg viewBox="0 0 24 24" class="${cls}">${p}</svg>`;

/* ===================== State ===================== */
let S = Object.assign({ stage: 0, qi: 0, lives: CONFIG.stage3.lives, done: false, seen: {} }, store.get() || {});
if (/[?&]reset=1/.test(location.search) || location.hash === "#reset") {
  store.del(); S = { stage: 0, qi: 0, lives: CONFIG.stage3.lives, done: false, seen: {} };
  try { history.replaceState(null, "", location.pathname); } catch(e){}
}
const save = () => store.set(S);
{ const n = CONFIG.stage3.questions.length; S.stage = Math.min(4, Math.max(0, S.stage | 0)); S.qi = Math.min(n - 1, Math.max(0, S.qi | 0)); S.lives = Math.min(CONFIG.stage3.lives, Math.max(0, S.lives | 0)); S.done = !!S.done; S.mute = !!S.mute; if (!S.seen || typeof S.seen !== "object") S.seen = {}; }
let timer = null, locked = false, wrongs = 0, pin = "";

function go(n){ clearInterval(timer); SND.rate = n === 3 ? 1.22 : n === 4 ? .92 : 1; S.stage = n; if (n === 3) { S.lives = CONFIG.stage3.lives; S.qi = 0; } save(); render(); window.scrollTo(0, 0); }
function drawProg(){
  $("#prog").innerHTML = [1,2,3,4].map(i => {
    const done = S.stage > i || (i === 4 && S.done), active = !done && S.stage === i;
    return svg(STAR, done ? "done" : active ? "active" : "");
  }).join("");
}
function showClue(c){
  const box = $("#cl"); if (wrongs < c.clueAfter) return;
  if (!box.firstChild) { box.innerHTML = '<button class="btn clue" id="cb" type="button">Minta Clue</button><div class="toast" id="cx" role="status"></div>'; $("#cb").onclick = () => { toast($("#cx"), c.clue, "info"); $("#cb").style.animation = "none"; }; }
  if (c.help && wrongs >= CONFIG.helpAfter && !$("#hb")) { box.insertAdjacentHTML("beforeend", '<button class="btn ghost" id="hb" type="button">Bantu aku, sayang</button>'); $("#hb").onclick = () => { toast($("#cx"), c.help, "info"); $("#hb").remove(); }; }
}
function toast(el, msg, kind){ el.className = "toast show " + kind; el.textContent = msg; }
function shake(el){ el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
function render(){
  document.body.classList.remove("kb"); drawProg(); cat(S.stage === 0 ? "wave" : null, 0); catEl.classList.toggle("star-on", S.stage === 4); speak(CONFIG.cat.say.stage[S.stage]);
  if (CONFIG.inter[S.stage] && !S.seen[S.stage]) return inter(S.stage);
  ({ 0: s0, 1: s1, 2: s2, 3: s3, 4: s4 })[S.stage]();
}

/* ===================== Stage 0 ===================== */
function s0(){
  const c = CONFIG.welcome, L = c.lines; let i = 0;
  view.innerHTML = `<section class="card"><span class="badge">${esc(c.badge)}</span><h1>${esc(c.title)}</h1><p id="ln">${esc(L[0])}</p><button class="btn mt" id="go">${esc(c.next)}</button></section>`;
  $("#go").onclick = () => {
    if (i < L.length - 1) { i++; $("#ln").textContent = L[i]; sfx("tap"); buzz(8); speak(c.say[i]); if (i === L.length - 1) $("#go").textContent = c.cta; return; }
    ac(); startMusic(); sfx("tap"); buzz(15); go(1);
  };
}
function constel(k){
  const P = [[30, 74], [75, 26], [120, 74], [75, 108]];
  let ln = ""; for (let i = 1; i < k; i++) ln += `<line x1="${P[i-1][0]}" y1="${P[i-1][1]}" x2="${P[i][0]}" y2="${P[i][1]}"/>`;
  if (k >= 4) ln += `<line x1="${P[3][0]}" y1="${P[3][1]}" x2="${P[0][0]}" y2="${P[0][1]}"/>`;
  return `<svg class="constel" viewBox="0 0 150 130" aria-hidden="true">${ln}${P.map((p, i) => `<g class="cs ${i < k ? "lit" : ""}" transform="translate(${p[0] - 18} ${p[1] - 18}) scale(1.5)">${STAR}</g>`).join("")}</svg>`;
}
function inter(n){
  const c = CONFIG.inter[n]; locked = false;
  view.innerHTML = `<section class="card center"><span class="badge">${esc(c.badge)}</span>${constel(n - 1)}<h2>${esc(c.title)}</h2><p>${esc(c.text)}</p><button class="btn mt" id="nx">${esc(c.cta)}</button></section>`;
  burst(false); sfx("ok"); cat("hop", 900, c.say);
  $("#nx").onclick = () => { sfx("tap"); buzz(10); if (n === 3) catchGame(); else done(n); };
}
function done(n){ S.seen[n] = true; save(); render(); window.scrollTo(0, 0); }
function catchGame(){
  const c = CONFIG.catch; let n = 0, left = c.seconds, over = false;
  view.innerHTML = `<section class="card center"><span class="badge">Bonus</span><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p><div class="hud" style="margin-top:12px"><span id="cn">0 / ${c.goal}</span><span id="ct">${left} dtk</span></div><div class="field" id="fld"></div></section>`;
  const fld = $("#fld");
  const sp = setInterval(() => {
    if (over) return; const b = document.createElement("button"); b.className = "fs"; b.setAttribute("aria-label", "Bintang"); b.innerHTML = svg(STAR);
    b.style.left = (4 + Math.random() * 78) + "%"; b.style.animationDuration = (2.2 + Math.random() * 1.4) + "s";
    b.onpointerdown = e => { e.preventDefault(); if (b.dataset.x) return; b.dataset.x = 1; n++; $("#cn").textContent = n + " / " + c.goal; sfx("tap", n); buzz(10); floaty(b, 2); b.remove(); };
    b.onanimationend = () => b.remove(); fld.appendChild(b);
  }, 520);
  timer = setInterval(() => { left--; $("#ct").textContent = left + " dtk"; if (left <= 0) finish(); }, 1000);
  function finish(){
    over = true; clearInterval(sp); clearInterval(timer); const hit = n >= c.goal;
    view.innerHTML = `<section class="card center"><h2>${esc(hit ? c.win : c.ok)}</h2><p>Kamu dapat ${n} bintang.</p><button class="btn mt" id="nx">${esc(c.cta)}</button></section>`;
    burst(false); sfx(hit ? "win" : "ok"); buzz([30, 40, 30]); cat("hop", 1000, hit ? "Keren!" : "Hampir!");
    $("#nx").onclick = () => { sfx("tap"); done(3); };
  }
}

/* ===================== Stage 1: PIN ===================== */
function s1(){
  const c = CONFIG.stage1; pin = ""; wrongs = 0; locked = false;
  const keys = [1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join("");
  view.innerHTML = `<section class="card" id="c"><span class="badge">${esc(c.badge)}</span><h2>${esc(c.title)}</h2><p>${esc(c.prompt)}</p>
    <div class="dots" id="dots">${'<i></i>'.repeat(c.pin.length)}</div>
    <div class="pad">${keys}<button class="fn" data-k="del">Hapus</button><button data-k="0">0</button><button class="go" data-k="ok" id="ok">OK</button></div>
    <div class="toast" id="t" role="status"></div><div id="cl"></div></section>`;
  view.querySelector(".pad").onclick = e => { const b = e.target.closest("button"); if (b) key(b.dataset.k); };
}
function paint(){ [...document.querySelectorAll("#dots i")].forEach((d, i) => d.classList.toggle("on", i < pin.length)); }
async function key(k){
  if (S.stage !== 1 || locked) return;
  const c = CONFIG.stage1, t = $("#t");
  if (k === "del") { pin = pin.slice(0, -1); sfx("tap", 0); buzz(8); paint(); return; }
  if (k === "ok") { if (pin.length < c.pin.length) { toast(t, c.short, "info"); shake($("#c")); return; } }
  else { if (pin.length >= c.pin.length) return; pin += k; sfx("tap", +k); buzz(8); paint(); if (pin.length < c.pin.length) return; }
  locked = true; const ok = $("#ok"); ok.textContent = "Cek dulu..."; await wait(180);
  if (pin === c.pin) { toast(t, c.right, "ok"); ok.textContent = "Terbuka"; burst(false); good(ok); await wait(1100); go(2); return; }
  wrongs++; toast(t, pick(c.wrong), "err"); shake($("#c")); bad(); pin = ""; paint(); ok.textContent = "OK"; locked = false;
  showClue(c);
}
document.addEventListener("keydown", e => {
  if (S.stage !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^\d$/.test(e.key)) key(e.key); else if (e.key === "Backspace") key("del"); else if (e.key === "Enter") { e.preventDefault(); key("ok"); }
});

/* ===================== Stage 2: Tebak memori ===================== */
function s2(){
  const c = CONFIG.stage2; wrongs = 0; locked = false;
  const img = c.imageUrl ? '<div class="photo" id="ph"></div>' : "";
  view.innerHTML = `<section class="card" id="c"><span class="badge">${esc(c.badge)}</span><h2>${esc(c.title)}</h2><p>${esc(c.prompt)}</p>${img}
    <form id="f" autocomplete="off"><input type="text" id="in" placeholder="${esc(c.placeholder)}" aria-label="Jawaban" enterkeyhint="send" autocapitalize="off"><button class="btn" id="sb" type="submit">Kirim Jawaban</button></form>
    <div class="toast" id="t" role="status"></div><div id="cl"></div></section>`;
  const ph = $("#ph"); if (ph) { const im = new Image(); im.alt = "Kenangan kita"; im.onerror = () => ph.remove(); im.src = c.imageUrl; ph.append(im); }
  const inp = $("#in");
  document.body.classList.add("kb");
  inp.onfocus = () => setTimeout(() => $("#sb").scrollIntoView({ block: "center", behavior: "smooth" }), 300);
  $("#f").onsubmit = async e => {
    e.preventDefault(); if (locked) return;
    const v = norm(inp.value), t = $("#t"), b = $("#sb");
    if (!v) { toast(t, c.empty, "info"); shake($("#c")); return; }
    locked = true; b.textContent = "Sebentar ya..."; await wait(450);
    if (c.answers.some(a => flat(a) === flat(v))) {
      toast(t, c.right, "ok"); good(b); b.textContent = "Benar!"; inp.blur(); if ($("#ph")) $("#ph").classList.add("clear"); burst(false);
      await wait(1500); go(3); return;
    }
    wrongs++; toast(t, pick(c.wrong), "err"); shake($("#c")); bad(); b.textContent = "Kirim Jawaban"; locked = false;
    showClue(c);
  };
}

/* ===================== Stage 3: Quiz ===================== */
function s3(){
  const c = CONFIG.stage3;
  if (S.lives <= 0) return fail();
  const q = c.questions[S.qi]; locked = false;
  const hearts = Array.from({ length: c.lives }, (_, i) => svg(HEART, i < S.lives ? "" : "lost")).join("");
  view.innerHTML = `<section class="card" id="c"><span class="badge">${esc(c.badge)}</span><div class="hud"><div class="hearts" aria-label="Nyawa ${S.lives}">${hearts}</div><span>Soal ${S.qi + 1}/${c.questions.length}</span></div>
    <div class="bar"><i id="bar"></i></div><h2 style="font-size:1.35rem">${esc(q.q)}</h2>
    <div id="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div><div class="toast" id="t" role="status"></div></section>`;
  $("#opts").onclick = e => { const b = e.target.closest(".opt"); if (b) answer(+b.dataset.i); };
  const end = Date.now() + c.seconds * 1000; let lastSec = 99; clearInterval(timer);
  timer = setInterval(() => {
    const left = Math.max(0, end - Date.now()); $("#bar").style.transform = `scaleX(${left / (c.seconds * 1000)})`; const sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== lastSec) { lastSec = sec; sfx("tick"); }
    if (left <= 0) { clearInterval(timer); answer(-1); }
  }, 100);
}
async function answer(i){
  if (locked) return; locked = true; clearInterval(timer);
  const c = CONFIG.stage3, q = c.questions[S.qi], t = $("#t"), btns = [...document.querySelectorAll(".opt")];
  btns.forEach(b => b.disabled = true);
  const timeout = i < 0, correct = !timeout && (q.winWin || i === q.answerIndex);
  if (correct) {
    btns[i].classList.add("good"); toast(t, (q.boss ? c.bossRight : q.winWin ? c.softRight : pick(c.right)) + (q.after ? " " + q.after : ""), "ok"); burst(false);
    if (q.boss) { sfx("win"); buzz([30, 40, 30, 40, 90]); cat("spin", 1200, pick(CONFIG.cat.say.boss)); floaty(btns[i]); } else good(btns[i]);
  }
  else if (timeout && q.winWin) { toast(t, c.bossTimeout, "info"); }
  else {
    S.lives--; save(); if (i >= 0) btns[i].classList.add("bad"); btns[q.answerIndex].classList.add("good");
    toast(t, (timeout ? c.timeout : pick(c.wrong)) + (q.after ? " " + q.after : ""), "err"); shake($("#c")); bad();
    document.querySelectorAll(".hearts svg").forEach((h, n) => h.classList.toggle("lost", n >= S.lives));
  }
  await wait(c.lockMs);
  if (S.lives <= 0) return fail();
  if (S.qi >= c.questions.length - 1) { go(4); return; }
  S.qi++; save(); s3();
}
function fail(){
  const c = CONFIG.stage3; clearInterval(timer); cat("oops", 1500, pick(CONFIG.cat.say.fail));
  view.innerHTML = `<section class="card"><span class="badge">${esc(c.badge)}</span><h2>Yah, nyawa habis</h2><p>${esc(c.fail)}</p><button class="btn mt" id="rt">${esc(c.retry)}</button></section>`;
  $("#rt").onclick = () => { S.lives = c.lives; S.qi = 0; save(); s3(); drawProg(); };
}

/* ===================== Stage 4: Surat & scratch ===================== */
function s4(){
  const c = CONFIG.stage4, n = c.letter.length; let k = S.done ? n : 0;
  view.innerHTML = `<section class="card letter"><h2 style="color:var(--rose)">${esc(c.title)}</h2>${c.letter.map(p => `<p class="lp">${esc(p)}</p>`).join("")}<button class="btn" id="lx">${esc(c.next)}</button>
    <div class="reward" id="rw" hidden><div class="scratch" id="sc"><div class="prize"><h3>${esc(c.prizeTitle)}</h3><p>${esc(c.prizeText)}</p></div>${S.done ? "" : '<canvas id="cv" aria-label="Gosok untuk membuka hadiah"></canvas>'}</div>
    <p class="note" id="nt" ${S.done ? "" : "hidden"}>${esc(c.closing)}</p><div id="fc" ${S.done ? "" : "hidden"}>${constel(4)}</div></div>
    <button class="again" id="ag">${esc(c.restart)}</button></section>`;
  const ps = [...view.querySelectorAll(".lp")], lx = $("#lx"), rw = $("#rw");
  $("#ag").onclick = () => { store.del(); S = { stage: 0, qi: 0, lives: CONFIG.stage3.lives, done: false, seen: {}, mute: S.mute }; render(); window.scrollTo(0, 0); };
  function reward(){ rw.hidden = false; rw.classList.add("show"); if (!S.done) setupScratch(); rw.scrollIntoView({ behavior: "smooth", block: "center" }); }
  function more(){ if (k >= n) return; ps[k].classList.add("show"); k++; sfx("tap", k); buzz(8); if (k === n) { lx.hidden = true; setTimeout(reward, 700); } }
  lx.onclick = more;
  if (S.done) { ps.forEach(p => p.classList.add("show")); lx.hidden = true; rw.hidden = false; }
  else { burst(true); sfx("win"); buzz([30, 50, 30, 50, 90]); cat("spin", 1200, pick(CONFIG.cat.say.win)); more(); }
}
function setupScratch(){
  const c = CONFIG.stage4, cv = $("#cv"), box = $("#sc"), ctx = cv.getContext("2d");
  const mini = document.createElement("canvas"); mini.width = 64; mini.height = 32; const mx = mini.getContext("2d", { willReadFrequently: true });
  let W = 0, H = 0, drawing = false, last = null, lastCheck = 0, finished = false;
  function paintCover(){
    const d = Math.min(window.devicePixelRatio || 1, 3); W = box.clientWidth; H = box.clientHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.globalCompositeOperation = "source-over";
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#F7C873"); g.addColorStop(.35, "#F59E0B"); g.addColorStop(.7, "#F4A0B2"); g.addColorStop(1, "#E85D75");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * .35})`; ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 17px 'Plus Jakarta Sans',sans-serif";
    ctx.shadowColor = "rgba(120,40,60,.45)"; ctx.shadowBlur = 6; ctx.fillText(c.cover, W / 2, H / 2); ctx.shadowBlur = 0;
  }
  paintCover();
  if (window.ResizeObserver) new ResizeObserver(() => { if (!finished && (Math.abs(box.clientWidth - W) > 2 || Math.abs(box.clientHeight - H) > 2)) paintCover(); }).observe(box);
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  function scratch(p){
    ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = 38;
    ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
  }
  function check(){
    if (finished) return; mx.clearRect(0, 0, 64, 32); mx.drawImage(cv, 0, 0, 64, 32);
    const a = mx.getImageData(0, 0, 64, 32).data; let clear = 0;
    for (let i = 3; i < a.length; i += 4) clear += (255 - a[i]) / 255;
    if (clear / 2048 >= c.threshold) reveal();
  }
  function reveal(){
    finished = true; cv.classList.add("gone"); S.done = true; save(); drawProg(); burst(true); sfx("win"); buzz([40, 60, 40, 60, 120]); cat("hop", 1200, pick(CONFIG.cat.say.reveal));
    $("#nt").hidden = false; $("#fc").hidden = false; setTimeout(() => { cv.style.display = "none"; }, 1000);
  }
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("pointerdown", e => { drawing = true; last = null; try { cv.setPointerCapture(e.pointerId); } catch(_){} scratch(pos(e)); e.preventDefault(); });
  cv.addEventListener("pointermove", e => { if (!drawing) return; scratch(pos(e)); const n = Date.now(); if (n - lastCheck > 300) { lastCheck = n; check(); } });
  const up = () => { if (!drawing) return; drawing = false; last = null; check(); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}

/* ===================== Audio, getar & maskot ===================== */
const SND = { ctx: null, rate: 1, step: 0, next: 0, tid: null, started: false };
let muted = S.mute;
const ICON_ON = '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"/></svg>';
const ICON_OFF = '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6m0-6-5 6"/></svg>';
const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
function buzz(p){ try { if (navigator.vibrate) navigator.vibrate(p); } catch(e){} }
function ac(){
  if (!SND.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    SND.ctx = new C(); SND.m = SND.ctx.createGain(); SND.m.gain.value = .9; SND.m.connect(SND.ctx.destination); }
  if (SND.ctx.state === "suspended") SND.ctx.resume(); return SND.ctx;
}
function tone(f, t, d, type, v, dest){
  const x = SND.ctx, o = x.createOscillator(), g = x.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(dest || SND.m); o.start(t); o.stop(t + d + .02);
}
function sfx(n, arg){
  if (muted || !ac()) return; const x = SND.ctx, t = x.currentTime;
  if (n === "tap") tone(520 + (arg || 0) * 30, t, .06, "square", .08);
  else if (n === "tick") tone(1200, t, .03, "square", .05);
  else if (n === "ok") [72, 76, 79, 84].forEach((m, i) => tone(mtof(m), t + i * .07, .12, "square", .1));
  else if (n === "bad") { tone(mtof(55), t, .18, "sawtooth", .1); tone(mtof(52), t + .16, .32, "sawtooth", .1); }
  else if (n === "win") [72, 72, 72, 76, 79, 76, 79, 84].forEach((m, i) => tone(mtof(m), t + i * .1, i > 6 ? .4 : .12, "square", .1));
  else if (n === "meow") {
    const o = x.createOscillator(), g = x.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(520, t);
    o.frequency.linearRampToValueAtTime(880, t + .12); o.frequency.linearRampToValueAtTime(460, t + .45);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
    o.connect(g); g.connect(SND.m); o.start(t); o.stop(t + .55);
  }
}
/* Lagu "Kucing Kabur": chiptune 4 bar C - Am - F - G, tempo naik di Stage 3 */
const MEL = [[72,0,76,79,76,0,72,0],[69,0,72,76,72,0,69,0],[72,0,77,81,77,0,72,0],[74,0,79,83,79,0,74,76]], BASS = [48, 45, 41, 43];
function hat(t){
  const x = SND.ctx; if (!SND.nb) { const b = x.createBuffer(1, x.sampleRate * .05, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; SND.nb = b; }
  const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = SND.nb; f.type = "highpass"; f.frequency.value = 7000;
  g.gain.setValueAtTime(.04, t); g.gain.exponentialRampToValueAtTime(.0001, t + .04); s.connect(f); f.connect(g); g.connect(SND.m); s.start(t);
}
function note(st, t){
  const b = st >> 3, i = st & 7, mel = MEL[b][i], bn = [0, null, 12, null, 0, null, 7, null][i];
  if (mel) tone(mtof(mel), t, .2, "square", .045); if (bn !== null) tone(mtof(BASS[b] + bn), t, .22, "triangle", .12); if (i & 1) hat(t);
}
function sched(){ const x = SND.ctx; while (SND.next < x.currentTime + .15) { note(SND.step, SND.next); SND.next += (60 / 128 / 2) / SND.rate; SND.step = (SND.step + 1) % 32; } }
function startMusic(){
  if (muted) return; SND.started = true;
  if (CONFIG.musicUrl) { if (!aud.getAttribute("src")) { aud.src = CONFIG.musicUrl; aud.volume = .5; } aud.play().catch(() => {}); }
  else if (ac() && !SND.tid) { SND.step = 0; SND.next = SND.ctx.currentTime + .05; SND.tid = setInterval(sched, 30); }
}
function stopMusic(){ aud.pause(); clearInterval(SND.tid); SND.tid = null; }
function applyMute(){ musicBtn.innerHTML = muted ? ICON_OFF : ICON_ON; musicBtn.setAttribute("aria-pressed", String(!muted)); if (muted) stopMusic(); else startMusic(); }
musicBtn.hidden = false; musicBtn.innerHTML = muted ? ICON_OFF : ICON_ON; musicBtn.setAttribute("aria-label", "Nyalakan atau matikan suara");
musicBtn.onclick = () => { muted = !muted; S.mute = muted; save(); applyMute(); };
document.addEventListener("pointerdown", () => { if (S.stage > 0 && !SND.started && !muted) startMusic(); }, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (SND.ctx) { if (document.hidden) SND.ctx.suspend(); else SND.ctx.resume(); }
  if (CONFIG.musicUrl && SND.started) { if (document.hidden || muted) aud.pause(); else aud.play().catch(() => {}); }
});
/* Maskot kucing */
const catEl = $("#cat"), bub = $("#bub"); let ctimer, btimer;
catEl.style.setProperty("--fur", CONFIG.cat.fur); catEl.style.setProperty("--belly", CONFIG.cat.belly);
function speak(t){ if (!t) return; bub.textContent = t; bub.classList.add("show"); clearTimeout(btimer); btimer = setTimeout(() => bub.classList.remove("show"), 1900); }
function cat(mood, ms, say){
  catEl.classList.remove("hop", "oops", "wave", "spin"); void catEl.getBoundingClientRect(); clearTimeout(ctimer);
  if (mood) { catEl.classList.add(mood); if (ms) ctimer = setTimeout(() => catEl.classList.remove(mood), ms); }
  if (say) speak(say);
}
function floaty(el, n){
  const r = el.getBoundingClientRect(); n = n || 6;
  for (let i = 0; i < n; i++) {
    const f = document.createElement("span"); f.className = "fl"; f.innerHTML = svg(i % 2 ? HEART : STAR);
    f.style.cssText = `left:${r.left + r.width * Math.random()}px;top:${r.top + r.height / 2}px;--dx:${(Math.random() - .5) * 60}px;animation-delay:${i * 60}ms;color:${i % 2 ? "var(--rose)" : "var(--gold)"}`;
    document.body.appendChild(f); setTimeout(() => f.remove(), 1500 + i * 60);
  }
}
function good(el){ sfx("ok"); buzz([30, 40, 30]); cat("hop", 1100, pick(CONFIG.cat.say.ok)); floaty(el); }
function bad(){ sfx("bad"); buzz([70, 50, 70]); cat("oops", 1100, pick(CONFIG.cat.say.bad)); }
catEl.onclick = () => { sfx("meow"); buzz(15); cat("hop", 900, pick(CONFIG.cat.say.tap)); floaty(catEl, 4); };

/* ===================== Init ===================== */
(function(){
  const box = $("#stars"), pos = [[6,12],[84,8],[18,46],[90,40],[10,78],[78,70],[50,92]];
  box.innerHTML = pos.map((p, i) => `<svg viewBox="0 0 24 24" style="left:${p[0]}%;top:${p[1]}%;width:${14 + (i % 3) * 6}px;height:${14 + (i % 3) * 6}px;animation-delay:${-i * 1.3}s">${STAR}</svg>`).join("");
  if (S.stage < 0 || S.stage > 4) S.stage = 0;
  render();
})();
