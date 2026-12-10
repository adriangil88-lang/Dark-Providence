/* ===================== TURNO ===================== */
Game.prototype.main = function* () {
  yield* this.setup();
  const s = this.s;
  while (!s.over) {
    const p = this.cur();
    yield* this.playerTurn(p);
    if (s.over) break;
    if (s.solo) { yield* this.elderTurn(); if (s.over) break; }
    s.turn = (s.turn + 1) % s.n; if (s.turn === s.first) s.round++;
  }
  yield* this.finalScoring();
};

Game.prototype.resetTurn = function (p) {
  this.s.tm = { actions: 2, acted: 0, claimed: false, tesla: false, yogHand: false, disciples: false, offering: false, hoover: false, lilian: false, freeUsed: {} };
};

Game.prototype.playerTurn = function* (p) {
  const s = this.s; this.resetTurn(p);
  this.log(`— Turno de ${this.pname(p)} —`);
  while (!s.over && s.tm.actions > 0) {
    const menu = this.menu(p);
    const ch = yield* this.ask(p, 'menu', `${this.pname(p)}: elige una acción (${s.tm.actions} restantes).`, menu, { show: true });
    if (ch.t === 'pass') { this.log(`${this.pname(p)} pasa.`); break; }
    yield* this.runMenu(p, ch);
    yield* this.endCheck();
  }
  if (s.over) return;
  // 2. cartas jugadas ya están en descarte; 3. robar hasta tamaño de mano
  const lim = this.handLimit(p);
  while (p.hand.length < lim) { if (!this.draw(p, 1)) break; }
};

// Genera las opciones del menú principal
Game.prototype.menu = function (p) {
  const s = this.s, out = [];
  const act = s.tm.actions > 0;
  // free actions (no consumen acción)
  for (const c of p.hand) for (const a of cardActs(c, p)) if (a.t === 'F' && this.canAct(p, c, a)) out.push({ v: { t: 'free', card: c, act: a }, label: `GRATIS: ${defOf(c).name}`, cat: 'free' });
  for (const f of this.mythosFree(p)) out.push({ v: { t: 'mfree', f }, label: `GRATIS: ${f.label}`, cat: 'free' });
  if (act) {
    if (s.tm.acted === 0 && this.claimables(p).length) out.push({ v: { t: 'claim' }, label: 'Reclamar (1ª acción)', cat: 'claim' });
    if (this.canAddInf(p)) out.push({ v: { t: 'add' }, label: 'Añadir Influencia', cat: 'add' });
    if (this.canRetrieve(p)) out.push({ v: { t: 'retrieve' }, label: 'Recuperar Influencia', cat: 'retrieve' });
    if (this.canBuy(p)) out.push({ v: { t: 'buy' }, label: 'Comprar Influencia', cat: 'buy' });
    if (this.canTravel(p)) out.push({ v: { t: 'travel' }, label: 'Viajar', cat: 'travel' });
    if (this.canManip(p)) out.push({ v: { t: 'manip' }, label: 'Manipular Ritual/Investigación', cat: 'manip' });
    for (const c of p.hand) for (const a of cardActs(c, p)) if (a.t === 'A' && this.canAct(p, c, a)) out.push({ v: { t: 'cardact', card: c, act: a }, label: `ACCIÓN: ${defOf(c).name}`, cat: 'cardact' });
    for (const f of this.mythosActions(p)) out.push({ v: { t: 'mact', f }, label: `ACCIÓN: ${f.label}`, cat: 'cardact' });
    if (p.hand.length) out.push({ v: { t: 'discard' }, label: 'Descartar cartas', cat: 'discard' });
    if (this.canReveal(p)) out.push({ v: { t: 'reveal' }, label: 'Revelar Lealtad', cat: 'reveal' });
  }
  out.push({ v: { t: 'pass' }, label: 'Pasar / terminar turno', cat: 'pass' });
  return out;
};

Game.prototype.consume = function (p, n) { this.s.tm.actions -= (n === undefined ? 1 : n); this.s.tm.acted++; };

Game.prototype.runMenu = function* (p, ch) {
  const s = this.s;
  switch (ch.t) {
    case 'claim': { const ok = yield* this.claimAction(p); if (ok) { this.consume(p); } break; }
    case 'add': if (yield* this.addInfluence(p)) this.consume(p); break;
    case 'retrieve': if (yield* this.retrieveAction(p)) this.consume(p); break;
    case 'buy': if (yield* this.buyAction(p)) this.consume(p); break;
    case 'travel': if (yield* this.travelAction(p)) this.consume(p); break;
    case 'manip': if (yield* this.manipAction(p)) this.consume(p); break;
    case 'discard': if (yield* this.discardAction(p)) this.consume(p); break;
    case 'reveal': if (yield* this.revealAction(p)) { /* consume en cualquier caso */ } this.consume(p); break;
    case 'free': { yield* this.useCardAct(p, ch.card, ch.act, true); break; }
    case 'mfree': { yield* this.runMythosAct(p, ch.f, true); break; }
    case 'cardact': { if (yield* this.useCardAct(p, ch.card, ch.act, false)) this.consume(p); break; }
    case 'mact': { if (yield* this.runMythosAct(p, ch.f, false)) this.consume(p); break; }
  }
  this.flushPlayed(p);
};

// Mueve las cartas jugadas al descarte / obliterado y resuelve RESPONSEs
Game.prototype.flushPlayed = function (p) {
  const afterSanity = this.s.tm.afterSanity || [];
  for (const c of p.played.splice(0)) {
    if (c.obl) { c.obl = 0; this.obliterate(null, c); }
    else p.discard.push(c);
  }
};
Game.prototype.playCard = function (p, card) {
  const l = this.locate(p, card); if (!l || l.z !== 'hand') return false;
  p.hand.splice(l.i, 1); p.played.push(card); return true;
};

/* ---------- fuentes de recursos (cartas de la mano + fichas Whateley) ---------- */
Game.prototype.sources = function (p, exclude) {
  const ex = exclude || [];
  const out = [];
  for (const c of p.hand) if (ex.indexOf(c.u) < 0) out.push({ kind: 'card', card: c, u: c.u });
  if (p.wh) for (const k of ['old', 'wilbur', 'lavinia']) if (p.wh[k] === 'up') out.push({ kind: 'wh', key: k, u: 'wh_' + k });
  return out;
};
Game.prototype.srcAmt = function (p, src, type) {
  if (src.kind === 'card') return amtOf(defOf(src.card), type, p);
  const t = { old: ['inf', 3], wilbur: ['power', 2], lavinia: ['ritual+', 2] }[src.key];
  return t[0] === type ? t[1] : 0;
};
Game.prototype.totalAvail = function (p, type, exclude) { let n = 0; for (const s of this.sources(p, exclude)) n += this.srcAmt(p, s, type); return n; };
// enumera conjuntos válidos. need: número fijo (>=) ; eff: función total->efecto (modo variable)
Game.prototype.enumSets = function (p, type, o) {
  const srcs = this.sources(p, o.exclude).filter(s => this.srcAmt(p, s, type) > 0);
  const out = []; const N = srcs.length;
  const amt = srcs.map(s => this.srcAmt(p, s, type));
  if (o.need !== undefined && o.need <= 0) return [{ set: [], total: 0 }];
  for (let m = 1; m < (1 << N); m++) {
    let tot = 0; const idx = []; for (let i = 0; i < N; i++) if (m & (1 << i)) { tot += amt[i]; idx.push(i); }
    let ok = true;
    if (o.need !== undefined) {
      if (tot < o.need) continue;
      for (const i of idx) if (tot - amt[i] >= o.need) { ok = false; break; }
    } else {
      const e = o.eff(tot); if (e <= 0) continue;
      for (const i of idx) {
        const e2 = o.eff(tot - amt[i]);
        if (o.relaxOdd) { if (e2 >= e && !(tot % 2 === 1 && amt[i] === 1)) { ok = false; break; } }
        else if (e2 >= e) { ok = false; break; }
      }
    }
    if (ok) out.push({ set: idx.map(i => srcs[i]), total: tot });
  }
  return out;
};
Game.prototype.pickSources = function* (p, type, o) {
  const sets = this.enumSets(p, type, o);
  if (!sets.length) return null;
  const labels = sets.map(x => ({ v: x, label: x.set.length ? x.set.map(s => s.kind === 'card' ? defOf(s.card).name : 'Whateley:' + s.key).join(' + ') + ` (${x.total})` : '(ninguna carta)', cards: x.set.map(s => s.u) }));
  const r = yield* this.ask(p, 'cards', o.text || 'Elige las cartas a jugar.', labels, { show: !!o.show });
  return r;
};
Game.prototype.spend = function (p, set) {
  for (const s of set) {
    if (s.kind === 'wh') { p.wh[s.key] = 'down'; continue; }
    const c = s.card;
    if (!this.playCard(p, c)) continue;
    const d = defOf(c);
    if (d.name === 'TNT') c.obl = 1; // RESPONSE: se obliterará tras jugarse en una acción
    if (d.name === "R'lyeh") { this.s.tm.pendingSanity = (this.s.tm.pendingSanity || 0) + 1; }
  }
};
Game.prototype.afterResources = function* (p) {
  let n = this.s.tm.pendingSanity || 0; this.s.tm.pendingSanity = 0;
  while (n-- > 0) yield* this.sanityTest(p, { reason: "R'lyeh" });
};

/* ---------- posibilidades ---------- */
Game.prototype.canAddInf = function (p) { return p.sup > 0 && this.totalAvail(p, 'inf') > 0; };
Game.prototype.cubesOnBoard = function (p) { let n = this.limboOf(p.id); for (const c of this.s.cities) { n += c.cubes[p.id] || 0; n += c.pcubes[p.id] || 0; } for (const r of this.s.row) n += r.cubes[p.id] || 0; return n; };
Game.prototype.canRetrieve = function (p) { return this.cubesOnBoard(p) > 0 && this.totalAvail(p, 'inf') > 0; };
Game.prototype.canBuy = function (p) { return p.gen > 0 && this.totalAvail(p, 'gold') >= 2; };
Game.prototype.canTravel = function (p) { return (this.totalAvail(p, 'gold') > 0 || this.lilianFree(p)) && p.agents.some(a => this.canMoveAgent(a)); };
Game.prototype.canManip = function (p) { return ['ritual+', 'ritual-', 'invest+', 'invest-'].some(t => this.manipOK(t) && this.totalAvail(p, t) > 0); };
Game.prototype.manipOK = function (t) { const cur = t.startsWith('ritual') ? this.s.ritual : this.s.invest; return t.endsWith('+') ? cur < TRACK_END : cur > 0; };
Game.prototype.canMoveAgent = function (a) { return a.city >= 0 && a.city !== this.s.cthulhu; };

/* ---------- AÑADIR INFLUENCIA ---------- */
Game.prototype.targetOpts = function (p, o) {
  o = o || {};
  const opts = [];
  for (let i = 0; i < NC; i++) {
    if (!o.noCity) opts.push({ v: { t: 'city', c: i }, label: `Espacio de ${CITIES[i].name}` });
    if (!o.noPrim && this.primaryAt(i)) opts.push({ v: { t: 'prim', c: i }, label: `Carta: ${defOf(this.primaryAt(i)).name} (${CITIES[i].name})` });
  }
  if (!o.noMythos) this.s.row.forEach((r, i) => opts.push({ v: { t: 'myth', i }, label: `Mythos: ${D.mythos[r.card.g].name}` }));
  return opts;
};
Game.prototype.addInfluence = function* (p) {
  const tg = yield* this.ask(p, 'target', 'Añadir Influencia: elige carta o Espacio de Ciudad.', this.targetOpts(p), { show: true });
  const r = yield* this.pickSources(p, 'inf', { eff: t => Math.min(t, p.sup), text: 'Cartas con Influencia a jugar.', show: true });
  if (!r) return false;
  const n = Math.min(r.total, p.sup);
  yield* this.info(p, `Añades ${n} Influencia a ${this.locName(tg)}.`);
  this.spend(p, r.set); this.addCubes(p, tg, n); this.log(`${this.pname(p)} añade ${n} Influencia a ${this.locName(tg)}.`);
  yield* this.afterResources(p);
  yield* this.blackGoatBonus(p);
  return true;
};
// The Black Goat ONGOING: tras una acción para añadir Influencia, puedes añadir otro a una carta Primaria
Game.prototype.blackGoatBonus = function* (p) {
  if (!hasMythos(p, 'The Black Goat') || p.sup <= 0) return;
  const opts = []; for (let i = 0; i < NC; i++) if (this.primaryAt(i)) opts.push({ v: { t: 'prim', c: i }, label: `${defOf(this.primaryAt(i)).name} (${CITIES[i].name})` });
  if (!opts.length) return;
  opts.push({ v: null, label: 'No añadir' });
  const tg = yield* this.ask(p, 'target', 'The Black Goat: puedes añadir otro cubo a una carta Primaria.', opts, { show: true });
  if (tg) { this.addCubes(p, tg, 1); this.log(`${this.pname(p)} añade 1 cubo (The Black Goat).`); }
};
Game.prototype.locName = function (l) {
  if (l.t === 'city') return 'Espacio de ' + CITIES[l.c].name;
  if (l.t === 'prim') return (this.primaryAt(l.c) ? defOf(this.primaryAt(l.c)).name : 'carta') + ' (' + CITIES[l.c].name + ')';
  if (l.t === 'myth') return 'Mythos ' + (this.s.row[l.i] ? D.mythos[this.s.row[l.i].card.g].name : '');
  if (l.t === 'limbo') return 'Limbo';
  return '?';
};

/* ---------- RECUPERAR ---------- */
Game.prototype.retrieveLocs = function (p) {
  const out = [];
  if (this.limboOf(p.id) > 0) out.push({ t: 'limbo', n: this.limboOf(p.id) });
  for (let i = 0; i < NC; i++) {
    const c = this.city(i);
    if (c.cubes[p.id]) out.push({ t: 'city', c: i, n: c.cubes[p.id] });
    if (c.pcubes[p.id]) out.push({ t: 'prim', c: i, n: c.pcubes[p.id] });
  }
  this.s.row.forEach((r, i) => { if (r.cubes[p.id]) out.push({ t: 'myth', i, n: r.cubes[p.id] }); });
  return out;
};
Game.prototype.retrieveOne = function (p, loc) {
  if (loc.t === 'limbo') { if (this.s.limbo[p.id] > 0) { this.s.limbo[p.id]--; p.sup++; return true; } return false; }
  return this.retrieveFrom(loc, p.id, 1) > 0;
};
Game.prototype.retrieveAction = function* (p) {
  const avail = this.cubesOnBoard(p);
  const r = yield* this.pickSources(p, 'inf', { eff: t => Math.min(t, avail), text: 'Cartas con Influencia a jugar para recuperar.', show: true });
  if (!r) return false;
  const n = Math.min(r.total, avail);
  this.spend(p, r.set);
  yield* this.retrieveCubes(p, n, 'Recuperar');
  yield* this.afterResources(p);
  return true;
};
Game.prototype.retrieveCubes = function* (p, n, label) {
  for (let k = 0; k < n; k++) {
    const locs = this.retrieveLocs(p); if (!locs.length) break;
    const opts = locs.map(l => ({ v: l, label: `${l.t === 'limbo' ? 'Limbo' : this.locName(l)} (${l.n})` }));
    const l = yield* this.ask(p, 'retrieve', `${label}: recupera 1 cubo (${k + 1}/${n}).`, opts, { show: true });
    this.retrieveOne(p, l);
  }
  this.log(`${this.pname(p)} recupera ${n} Influencia.`);
};

/* ---------- COMPRAR ---------- */
Game.prototype.buyAction = function* (p) {
  const r = yield* this.pickSources(p, 'gold', { eff: t => Math.min(Math.floor(t / 2), p.gen), relaxOdd: true, text: 'Cartas con oro a jugar para comprar Influencia (2 oro = 1 cubo).', show: true });
  if (!r) return false;
  const n = Math.min(Math.floor(r.total / 2), p.gen);
  yield* this.info(p, `Compras ${n} cubo(s) de Influencia con ${r.total} de oro${r.total - 2 * n > 0 ? ' (el sobrante se pierde)' : ''}.`);
  this.spend(p, r.set); p.gen -= n; p.sup += n; this.log(`${this.pname(p)} compra ${n} Influencia.`);
  yield* this.afterResources(p);
  return true;
};

/* ---------- VIAJAR ---------- */
Game.prototype.lilianFree = function (p) { return !this.s.tm.lilian && p.agents.some(a => a.t === 'rec' && D.primary[a.g].name === 'Agent Lilian La France'); };
Game.prototype.travelAction = function* (p) {
  let gold = this.totalAvail(p, 'gold'); let spent = 0; const plan = []; const moved = new Set();
  let lilianUsed = false;
  while (true) {
    const opts = [{ v: null, label: plan.length ? 'Terminar movimientos' : 'Cancelar' }];
    p.agents.forEach((a, ai) => {
      if (moved.has(ai) || !this.canMoveAgent(a)) return;
      for (let c = 0; c < NC; c++) {
        if (c === a.city || c === this.s.cthulhu) continue;
        const cost = pathCost(a.city, c, v => v === this.s.cthulhu);
        let free = false, eff = cost;
        if (!lilianUsed && this.lilianFree(p) && a.t === 'rec' && D.primary[a.g].name === 'Agent Lilian La France' && ADJ[a.city].some(x => x[0] === c)) { eff = 0; free = true; }
        if (cost === Infinity || spent + eff > gold) continue;
        opts.push({ v: { ai, c, cost: eff, free }, label: `${this.agentName(a)}: ${CITIES[a.city].name} → ${CITIES[c].name} (${free ? 'gratis' : eff + ' oro'})` });
      }
    });
    if (opts.length === 1) break;
    const ch = yield* this.ask(p, 'travel', `Viajar: elige movimiento (oro usado ${spent}/${gold}).`, opts, { show: true });
    if (!ch) break;
    plan.push(ch); moved.add(ch.ai); spent += ch.cost; if (ch.free) lilianUsed = true;
  }
  if (!plan.length) return false;
  let r = { set: [], total: 0 };
  if (spent > 0) { r = yield* this.pickSources(p, 'gold', { need: spent, text: `Cartas con oro para pagar ${spent}.` }); if (!r) return false; }
  this.spend(p, r.set);
  for (const m of plan) {
    const a = p.agents[m.ai]; const from = a.city; a.city = m.c;
    this.log(`${this.pname(p)} mueve ${this.agentName(a)}: ${CITIES[from].name} → ${CITIES[m.c].name}.`);
    if (m.free) this.s.tm.lilian = true;
  }
  yield* this.afterResources(p);
  return true;
};

/* ---------- MANIPULAR RITUAL / INVESTIGACIÓN ---------- */
Game.prototype.manipAction = function* (p) {
  const opts = [];
  for (const t of ['ritual+', 'ritual-', 'invest+', 'invest-']) if (this.manipOK(t) && this.totalAvail(p, t) > 0) opts.push({ v: t, label: { 'ritual+': 'Subir Ritual', 'ritual-': 'Bajar Ritual', 'invest+': 'Subir Investigación', 'invest-': 'Bajar Investigación' }[t] });
  const t = yield* this.ask(p, 'manip', 'Manipular: elige pista y dirección.', opts, { show: true });
  const cur = () => t.startsWith('ritual') ? this.s.ritual : this.s.invest;
  const room = t.endsWith('+') ? TRACK_END - cur() : cur();
  const r = yield* this.pickSources(p, t, { eff: x => Math.min(x, room), text: 'Cartas a jugar.', show: true });
  if (!r) return false;
  const n = Math.min(r.total, room);
  this.spend(p, r.set);
  if (t.startsWith('ritual')) this.s.ritual += t.endsWith('+') ? n : -n; else this.s.invest += t.endsWith('+') ? n : -n;
  this.log(`${this.pname(p)} ${t.endsWith('+') ? 'sube' : 'baja'} ${t.startsWith('ritual') ? 'Ritual' : 'Investigación'} ${n}.`);
  this.checkTrackEnd();
  yield* this.afterResources(p);
  return true;
};
Game.prototype.checkTrackEnd = function () {
  if (this.s.ritual >= TRACK_END) this.trigger('Pista de Ritual en la última casilla');
  if (this.s.invest >= TRACK_END) this.trigger('Pista de Investigación en la última casilla');
};
Game.prototype.trigger = function (why) { if (!this.s.endTrig) { this.s.endTrig = why; this.log('FIN DE PARTIDA: ' + why); } };
Game.prototype.endCheck = function* () { if (this.s.endTrig && !this.s.over) { this.s.over = true; } };

/* ---------- DESCARTAR ---------- */
Game.prototype.discardAction = function* (p) {
  const opts = p.hand.map(c => ({ v: c, label: defOf(c).name }));
  const sel = yield* this.ask(p, 'discard', 'Descartar: elige las cartas de tu mano a descartar (puedes elegir 0 para cancelar).', opts, { multi: true, min: this.isHuman(p) ? 0 : 1, max: opts.length, show: true });
  if (!sel.length) return false;
  for (const c of sel) { const l = this.locate(p, c); if (l && l.z === 'hand') { p.hand.splice(l.i, 1); p.discard.push(c); } }
  this.log(`${this.pname(p)} descarta ${sel.length} carta(s).`);
  return true;
};
