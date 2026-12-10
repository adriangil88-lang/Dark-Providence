'use strict';
(function () {
  const E = DPEngine, D = E.D, CITIES = E.CITIES, defOf = E.defOf;
  const $ = id => document.getElementById(id);
  const PCOL = { red: 0xd33, blue: 0x38e, green: 0x3b4, yellow: 0xeb3, purple: 0xa5d };
  const PCSS = { red: '#e44', blue: '#49f', green: '#4c5', yellow: '#fc4', purple: '#b6e' };
  let A = null, LV = null, g = null, human = 0, pol = null, rng = Math.random, REC = [], GOPTS = null, replaying = false;
  const FAST = /[?&]fast/.test(location.search);
  const MAINTOK = { Monday: 32, Tuesday: 28, Wednesday: 30, Thursday: 29, Friday: 31 };
  const respond = r => { if (!replaying) REC.push(r); g.respond(r); };
  const BW = 29.1, BH = 29.0, BPX = 1100;
  fetch('assets.json').then(r => r.json()).then(j => A = j);
  fetch('levels.json').then(r => r.json()).then(j => LV = j);

  /* ---------- 3D ---------- */
  const cv = $('cv'), renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0d0c);
  const cam = new THREE.PerspectiveCamera(45, 1, 0.5, 300);
  scene.add(new THREE.AmbientLight(0xffffff, 0.85)); const dl = new THREE.DirectionalLight(0xffffff, 0.6); dl.position.set(-10, 30, 20); scene.add(dl);
  const tl = new THREE.TextureLoader(); const texCache = {};
  function tex(path) { if (!texCache[path]) { const t = tl.load(path); t.anisotropy = 8; texCache[path] = t; } return texCache[path]; }
  const view = { x: 0, z: 2, h: 40, tilt: 0.35 };
  function placeCam() { cam.position.set(view.x, view.h, view.z + view.h * Math.sin(view.tilt)); cam.lookAt(view.x, 0, view.z); }
  function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); fit(); }
  function fit() { const t = Math.tan(cam.fov * Math.PI / 360); const wide = cam.aspect > 1.2; const needW = (wide ? 44 : 30) / 2 / (t * cam.aspect), needH = 31 / 2 / t; view.h = Math.min(90, Math.max(needW, needH) * 1.02); view.x = wide ? 4 : 0; view.z = 1; placeCam(); }
  addEventListener('resize', resize);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: tex('img/board.jpg') })); board.rotation.x = -Math.PI / 2; scene.add(board);
  const TW = 2008 / 6849 * BH; const trk = new THREE.Mesh(new THREE.PlaneGeometry(TW, BH), new THREE.MeshBasicMaterial({ map: tex('img/track.jpg') })); trk.rotation.x = -Math.PI / 2; trk.position.set(BW / 2 + TW / 2 + 0.2, 0, 0); scene.add(trk);
  const dyn = new THREE.Group(); scene.add(dyn);
  const XS = [38, 305, 570, 840], YS = [15, 380, 745];
  function pix(px, py) { return [(px / BPX - 0.5) * BW, (py / BPX - 0.5) * BH]; }
  function cityPos(i, what) { const c = D.board.cities[i]; const xs = XS[c.col], ys = YS[c.row]; return what === 'deck' ? pix(xs + 82, ys + 100) : what === 'space' ? pix(xs + 120, ys + 275) : pix(xs + 82, ys + 100); }
  function trackPos(kind, idx) { const u = (kind === 'invest' ? 258 : 370) / 500, y = 1245 - 80 * idx; return [BW / 2 + 0.2 + u * TW - TW / 2 + TW / 2 - TW / 2 + 0, 0, (y / 1704 - 0.5) * BH].map((v, k) => k === 0 ? BW / 2 + 0.2 + u * TW : v); }
  function cardMesh(c, w, h, faceDown) {
    let path = null;
    if (!faceDown && c) path = A.cards[c.k] && A.cards[c.k][c.g];
    if (!path) path = A.backs[c ? c.k : 'primary'];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(path) })); m.rotation.x = -Math.PI / 2; return m;
  }
  function box(col, w, h, d) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: col })); }
  const hits = [];
  function rebuild() {
    while (dyn.children.length) { const o = dyn.children.pop(); o.traverse(x => { if (x.geometry) x.geometry.dispose(); }); }
    hits.length = 0; const s = g.s;
    for (let i = 0; i < CITIES.length; i++) {
      const st = s.cities[i]; const [dx, dz] = cityPos(i, 'deck');
      const top = g.primaryAt(i);
      if (top) { const m = cardMesh(top, 4.3, 5.5); m.position.set(dx, 0.06, dz); dyn.add(m); m.userData.city = i; hits.push(m); }
      if (st.plock) { const l = box(0x222222, 1.2, 0.3, 0.6); l.position.set(dx, 0.3, dz + 2.6); dyn.add(l); }
      const [sx, sz] = cityPos(i, 'space'); const m2 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })); m2.rotation.x = -Math.PI / 2; m2.position.set(sx, 0.05, sz); m2.userData.city = i; dyn.add(m2); hits.push(m2);
      let k = 0;
      for (const pid of Object.keys(st.cubes)) for (let n = 0; n < st.cubes[pid]; n++, k++) { const b = box(PCOL[s.players[pid] ? s.players[pid].color : 'red'] || 0xccc, 0.55, 0.45, 0.55); b.position.set(sx - 1.8 + (k % 7) * 0.6, 0.3 + Math.floor(k / 7) * 0.5, sz - 0.5 + Math.floor(k / 7) * 0.1); dyn.add(b); }
      k = 0; for (const pid of Object.keys(st.pcubes)) for (let n = 0; n < st.pcubes[pid]; n++, k++) { const b = box(PCOL[s.players[pid] ? s.players[pid].color : 'red'] || 0xccc, 0.5, 0.4, 0.5); b.position.set(dx - 1.7 + (k % 6) * 0.65, 0.4, dz + 0.5); dyn.add(b); }
      if (st.gate.st !== null) { const gm = box(0x7a3fb0, 0.9, 0.2, 0.9); const c = D.board.cities[i]; const q = pix(XS[c.col] + 207, YS[c.row] + 303); gm.position.set(q[0], 0.2, q[1]); dyn.add(gm); }
      if (st.ctl !== null && st.ctl !== undefined) { const c = D.board.cities[i]; const q = pix(XS[c.col] + 2, YS[c.row] + 222); const cm = box(PCOL[s.players[st.ctl].color], 1.2, 0.25, 1.2); cm.position.set(q[0], 0.25, q[1]); dyn.add(cm); }
    }
    // Agentes: fichas del mod (cara normal / Revenant), en pie sobre una base del color del jugador
    const cnt = {};
    for (const p of s.players) for (const a of p.agents) { if (a.city < 0) continue; const [sx, sz] = cityPos(a.city, 'space'); const n = cnt[a.city] = (cnt[a.city] || 0) + 1;
      const ti = a.t === 'main' ? MAINTOK[p.wd] : a.t === 'migo' ? 3 : (D.agentTokens[a.g] || {}).token; const tk = A.tokens[ti];
      const grp = new THREE.Group(); const w = 1.5, h = 2.1;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), new THREE.MeshLambertMaterial({ color: PCOL[p.color] })); grp.add(base);
      if (tk) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(a.rev ? tk.b : tk.f), transparent: true, side: THREE.DoubleSide })); m.rotation.x = -1.0; m.position.set(0, 0.9, -0.5); m.scale.set(1.4, 1.4, 1); grp.add(m); }
      grp.position.set(sx - 1.9 + (n - 1) * 1.3, 0.1, sz + 1.3); dyn.add(grp); }
    // Cthulhu
    if (s.cthulhu >= 0) { const [sx, sz] = cityPos(s.cthulhu, 'space'); const c = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.6, 8), new THREE.MeshLambertMaterial({ color: 0x1b6b3a })); c.position.set(sx + 1.5, 1.4, sz - 0.5); dyn.add(c); }
    // Mythos
    s.row.forEach((r, i) => { const m = cardMesh(r.card, 3, 4.2); const z = -BH / 2 + 3 + i * 4.5; m.position.set(BW / 2 + TW + 3.4, 0.06, z - 3 + 0); m.position.z = -11 + i * 4.5; dyn.add(m); m.userData.myth = i; hits.push(m); let k = 0; for (const pid of Object.keys(r.cubes)) for (let n = 0; n < r.cubes[pid]; n++, k++) { const b = box(PCOL[s.players[pid].color], 0.5, 0.4, 0.5); b.position.set(m.position.x - 1.2 + k * 0.5, 0.4, m.position.z + 1.6); dyn.add(b); } });
    // marcadores de pistas
    for (const [kind, v] of [['ritual', s.ritual], ['invest', s.invest]]) { const [x, , z] = trackPos(kind, Math.min(15, v)); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16), new THREE.MeshLambertMaterial({ color: kind === 'ritual' ? 0x2c2 : 0xe28 })); t.position.set(x, 0.3, z); dyn.add(t); }
  }
  /* cámara: arrastrar / pellizcar / rueda */
  const ptrs = new Map(); let lastD = 0, moved = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; });
  cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const o = ptrs.get(e.pointerId); const nx = [e.clientX, e.clientY]; if (ptrs.size === 1) { const k = view.h * 0.0016; view.x -= (nx[0] - o[0]) * k * 1.6; view.z -= (nx[1] - o[1]) * k * 2; moved += Math.abs(nx[0] - o[0]) + Math.abs(nx[1] - o[1]); } ptrs.set(e.pointerId, nx); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (lastD) { view.h = Math.max(12, Math.min(95, view.h * lastD / d)); } lastD = d; moved += 5; } placeCam(); });
  cv.addEventListener('pointerup', e => { const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); lastD = 0; if (was && moved < 6 && g) tap(e.clientX, e.clientY); });
  cv.addEventListener('wheel', e => { view.h = Math.max(12, Math.min(95, view.h * (1 + e.deltaY * 0.001))); placeCam(); e.preventDefault(); }, { passive: false });
  const ray = new THREE.Raycaster();
  let mapPrompt = null;
  function locOf(o) { const v = o.v; return v && (v.t === 'city' || v.t === 'prim' || v.t === 'myth') ? v : null; }
  function mapPick(u) {
    if (!mapPrompt || !g.pending || g.pending !== mapPrompt) return false;
    const pr = mapPrompt; const idx = [];
    pr.opts.forEach((o, i) => { const l = locOf(o); if (!l) return; if (u.city !== undefined && (l.t === 'city' || l.t === 'prim') && l.c === u.city) idx.push(i); if (u.myth !== undefined && l.t === 'myth' && l.i === u.myth) idx.push(i); });
    if (!idx.length) return false;
    if (idx.length === 1) { mapPrompt = null; $('mapbar').style.display = 'none'; done(idx[0]); return true; }
    let h = '<button class="x" id="stx">✕</button><h3>Elige una opción</h3>';
    idx.forEach(i => { const o = pr.opts[i]; const l = locOf(o); const c = l.t === 'prim' ? g.primaryAt(l.c) : l.t === 'myth' ? g.s.row[l.i].card : null; h += '<div class="opt">' + (c ? '<img src="' + cardImg(c) + '">' : '') + '<span style="flex:1">' + o.label + '</span><button data-i="' + i + '">Elegir</button></div>'; });
    const st = $('stack'); st.innerHTML = '<div class="sbox">' + h + '</div>'; st.style.display = 'flex';
    st.onclick = e => e.stopPropagation(); st.onpointerdown = e => e.stopPropagation();
    $('stx').onclick = () => st.style.display = 'none';
    st.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { st.style.display = 'none'; mapPrompt = null; $('mapbar').style.display = 'none'; done(+b.dataset.i); });
    return true;
  }
  function tap(x, y) {
    ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: -(y / innerHeight) * 2 + 1 }, cam);
    const h = ray.intersectObjects(hits, false); if (!h.length) return;
    const u = h[0].object.userData; if (mapPick(u)) return; if (u.city !== undefined) showCity(u.city); else if (u.myth !== undefined) showCard(g.s.row[u.myth].card);
  }
  function loop() { dyn.children.forEach(o => { if (o.userData.tilt) o.rotation.y = Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z); }); renderer.render(scene, cam); requestAnimationFrame(loop); } resize(); loop();

  /* ---------- UI ---------- */
  function cardImg(c) { const p = A.cards[c.k] && A.cards[c.k][c.g]; return p || A.backs[c.k] || ''; }
  function showCard(c) { const b = $('big'); b.innerHTML = '<img src="' + cardImg(c) + '">'; b.style.display = 'flex'; b.onclick = () => b.style.display = 'none'; }
  function showCity(i) {
    const st = g.s.cities[i], c = CITIES[i]; let h = '<button class="x" onclick="document.getElementById(\'modal\').style.display=\'none\'">✕</button><h3>' + c.name + '</h3>';
    const cu = Object.keys(st.cubes).map(p => g.pname(g.s.players[p]) + ': ' + st.cubes[p]).join(', ') || 'ninguno';
    h += '<p>Cubos en el Espacio: ' + cu + '<br>Control: ' + (st.ctl !== null ? g.pname(g.s.players[st.ctl]) : '—') + (st.lock ? ' · bloqueado' : '') + '<br>Cartas en el mazo: ' + st.deck.length + '</p>';
    if (st.deck.length) { h += '<div style="display:flex;gap:6px;overflow:auto">'; h += '<img data-i="0" style="height:150px;border-radius:6px" src="' + cardImg(st.deck[0]) + '">'; h += '</div>'; }
    $('box').innerHTML = h; $('modal').style.display = 'flex'; const im = $('box').querySelector('img'); if (im) im.onclick = () => showCard(st.deck[0]);
    modalIsInfoOnly = true;
  }
  let modalIsInfoOnly = false;
  function bar() {
    const s = g.s, me = s.players[human];
    const vp = s.players.map(p => '<span style="color:' + PCSS[p.color] + '">' + g.pname(p) + ' ' + p.vp + 'PV</span>').join(' · ');
    $('bar').innerHTML = '<span>Ronda <b>' + s.round + '</b></span><span>Ritual <b>' + s.ritual + '</b>/15</span><span>Invest. <b>' + s.invest + '</b>/15</span><span>' + vp + '</span>' + (me ? '<span>Lealtad: <b>' + me.alleg + '</b></span><span>Cordura: ' + me.sanity.filter(x => x === 'I').length + ' locura</span>' : '') + '<button onclick="DPUI.log()">Registro</button>';
    $('hand').innerHTML = me ? me.hand.map(c => '<img src="' + cardImg(c) + '" data-u="' + c.u + '">').join('') : '';
    $('hand').querySelectorAll('img').forEach(im => im.onclick = () => { const c = me.hand.find(x => x.u == im.dataset.u); showCard(c); });
    $('log').innerHTML = s.log.slice(-60).map(t => '<div>' + t + '</div>').join('');
  }
  let rpTimer = null, rpSpeed = 1, rpPaused = false, rec = null;
  function replay(speed, record) {
    $('modal').style.display = 'none'; replaying = true; rpSpeed = speed || 1; rpPaused = false; g = new E.Game(GOPTS); let i = 0, chunks = [];
    const ctl = $('mapbar'); ctl.style.display = 'block';
    const setCtl = () => { ctl.innerHTML = 'Repetición ' + i + '/' + REC.length + ' <button id="rp1">' + (rpPaused ? '▶' : '⏸') + '</button> <button id="rp2">×' + rpSpeed + '</button> <button id="rp3">Salir</button>'; $('rp1').onclick = () => { rpPaused = !rpPaused; setCtl(); }; $('rp2').onclick = () => { rpSpeed = rpSpeed >= 8 ? 1 : rpSpeed * 2; setCtl(); }; $('rp3').onclick = stop; };
    function stop() { clearTimeout(rpTimer); replaying = false; ctl.style.display = 'none'; if (rec && rec.state !== 'inactive') rec.stop(); end(); }
    if (record && window.MediaRecorder) { try { const st = cv.captureStream(30); rec = new MediaRecorder(st, { mimeType: 'video/webm' }); rec.ondataavailable = e => chunks.push(e.data); rec.onstop = () => { const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })); const b = $('box'); b.innerHTML += '<p><a style="color:#9fd" download="dark-providence-repeticion.webm" href="' + url + '">Descargar vídeo de la repetición (WebM)</a></p>'; }; rec.start(); } catch (e) { rec = null; } }
    const step = () => {
      if (rpPaused) { rpTimer = setTimeout(step, 200); return; }
      bar(); rebuild(); setCtl();
      if (!g.pending || i >= REC.length) { stop(); return; }
      const pr = g.pending; let wait = 30; if (pr.k === 'menu') { const o = pr.opts[REC[i]]; if (o) toast(g.pname(g.P[pr.p]) + ': ' + o.label); wait = FAST ? 5 : 900 / rpSpeed; }
      g.respond(REC[i++]); rpTimer = setTimeout(step, wait);
    };
    step();
  }
  window.DPUI = { replay, log() { const l = $('log'); l.style.display = l.style.display === 'block' ? 'none' : 'block'; l.scrollTop = 1e9; } };

  function findCard(pr, u) { const pl = g.P[pr.p] || g.P[0]; return pl.hand.concat(pl.played || [], pl.discard || []).find(c => c.u === u); }
  function optCards(pr, o) { const out = []; if (o.cards) for (const u of o.cards) { const c = findCard(pr, u); if (c) out.push(c); } else if (o.v && o.v.card && o.v.card.g !== undefined) out.push(o.v.card); else if (o.v && o.v.g !== undefined && o.v.k) out.push(o.v); return out; }
  function tableHtml(t) { if (!t) return ''; if (typeof t === 'string') return '<div>' + t + '</div>'; if (Array.isArray(t)) return '<table>' + t.map((r, i) => '<tr>' + (Array.isArray(r) ? r : [r]).map(c => '<' + (i ? 'td' : 'th') + '>' + c + '</' + (i ? 'td' : 'th') + '>').join('') + '</tr>').join('') + '</table>'; return ''; }
  function ask(pr) {
    modalIsInfoOnly = false; const box = $('box'); let h = '<h3>' + pr.text + '</h3>' + tableHtml(pr.table);
    const sel = new Set();
    if (pr.k === 'info') { h += '<button class="opt" id="ok">OK</button>'; box.innerHTML = h; $('modal').style.display = 'flex'; $('ok').onclick = () => done(0); return; }
    pr.opts.forEach((o, i) => { const cs = optCards(pr, o); h += '<button class="opt" data-i="' + i + '">' + cs.slice(0, 3).map(c => '<img src="' + cardImg(c) + '">').join('') + '<span>' + (pr.multi ? '☐ ' : '') + o.label + '</span></button>'; });
    if (pr.multi) h += '<button id="conf" style="margin-top:8px;width:100%;background:#47624f">Confirmar (' + (pr.min || 0) + '–' + (pr.max || '∞') + ')</button>';
    if (!pr.multi && pr.opts.some(locOf)) h += '<button id="onmap" style="margin-top:8px;width:100%">Elegir tocando el mapa</button>';
    box.innerHTML = h; $('modal').style.display = 'flex';
    const om = $('onmap'); if (om) om.onclick = () => { $('modal').style.display = 'none'; mapPrompt = pr; $('mapbar').innerHTML = pr.text + ' <button id="bk">Lista</button>'; $('mapbar').style.display = 'block'; $('bk').onclick = () => { mapPrompt = null; $('mapbar').style.display = 'none'; $('stack').style.display = 'none'; ask(pr); }; };
    box.querySelectorAll('.opt').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (!pr.multi) return done(i); if (sel.has(i)) { sel.delete(i); b.style.background = ''; } else if (sel.size < (pr.max || 99)) { sel.add(i); b.style.background = '#47624f'; } });
    if (pr.multi) $('conf').onclick = () => { if (sel.size < (pr.min || 0)) return; done([...sel].sort((a, b) => a - b)); };
  }
  function done(r) { $('modal').style.display = 'none'; respond(r); pump(); }
  function toast(t) { if (FAST) return; const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:110px;background:#000c;border:1px solid #8aa;border-radius:8px;padding:6px 12px;z-index:9;font-size:13px;pointer-events:none'; document.body.appendChild(d); setTimeout(() => d.remove(), 1600); }
  let busy = false;
  function pump() {
    if (busy) return; busy = true;
    const tick = () => {
      bar(); rebuild();
      if (!g.pending) { busy = false; end(); return; }
      const pr = g.pending, mine = pr.p === human;
      if (mine) { busy = false; ask(pr); return; }
      if (pr.k === 'info') { respond(0); return setTimeout(tick, 0); }
      let n = 0; // IA: varias decisiones por fotograma
      const out = pol.decide(g, pr, rng);
      if (pr.k === 'menu') { /* anti-bucle */ const sig = g.s.turn + ':' + g.s.round + ':' + g.s.tm.actions + ':' + g.s.tm.acted + ':' + g.cur().hand.length; if (sig === pump.sig) pump.np++; else { pump.np = 0; pump.sig = sig; } if (pump.np > 25) { out.resp = pr.opts.findIndex(o => o.v.t === 'pass'); pump.np = 0; } }
      if (pr.k === 'menu' && pr.opts[out.resp]) toast(g.pname(g.P[pr.p]) + ': ' + pr.opts[out.resp].label); respond(out.resp); setTimeout(tick, FAST ? 0 : pr.k === 'menu' ? 900 : 60);
    };
    tick();
  }
  function end() {
    const r = g.s.result; let h = '<h3>Fin de la partida</h3>';
    if (r) { h += '<table><tr><th>Jugador</th><th>Lealtad</th><th>Total</th></tr>' + r.players.map(p => '<tr><td>' + g.pname(g.s.players[p.id]) + '</td><td>' + g.s.players[p.id].alleg + '</td><td>' + p.total + '</td></tr>').join('') + '</table>'; h += '<p>' + (r.winners.length ? 'Ganador: ' + r.winners.map(w => g.pname(g.s.players[w])).join(', ') : 'Sin ganador (victoria del Elder One)') + '</p>'; }
    h += '<button onclick="DPUI.replay(1)">Ver repetición</button> <button onclick="DPUI.replay(1,true)">Repetición + grabar vídeo</button> <button onclick="location.reload()">Nueva partida</button>'; $('box').innerHTML = h; $('modal').style.display = 'flex';
  }
  $('go').onclick = () => {
    if (!A || !LV) { alert('Cargando recursos…'); return; }
    const n = +$('sN').value, lvl = LV[$('sD').value];
    pol = new DPAI.Policy(lvl.w, lvl.temp);
    GOPTS = { n, solo: n === 1, seed: +$('sS').value || 1, humans: [0], randomStart: $('sR').checked }; REC = []; g = new E.Game(GOPTS);
    $('setup').style.display = 'none'; pump.np = 0; pump();
  };
})();
