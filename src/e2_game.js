/* ---------- Game: estado, prompts, ciclo ---------- */
class Game {
  constructor(opts) {
    this.opts = Object.assign({ n: 3, solo: false, seed: 1, humans: [], mains: null, randomStart: false, rules: {} }, opts || {});
    this.opts.rules = Object.assign({ cultistVpEnd: false }, this.opts.rules);
    if (this.opts.solo) this.opts.n = 1;
    this.rng = mulberry(this.opts.seed);
    this.s = null; this.pending = null; this.gen = null; this.responses = []; this.uid = 0;
    this.logs = [];
    this.gen = this.main();
    this._advance(undefined);
  }
  /* --- control del generador --- */
  _advance(resp) {
    let r = this.gen.next(resp);
    while (!r.done) {
      const pr = r.value;
      if (pr.auto !== undefined) { r = this.gen.next(pr.auto); continue; }
      this.pending = pr; return;
    }
    this.pending = null;
  }
  respond(idxOrList) {
    if (!this.pending) return;
    this.responses.push(idxOrList);
    const pr = this.pending; this.pending = null;
    this._advance(idxOrList);
  }
  get over() { return !!(this.s && this.s.over); }
  log(t) { this.logs.push(t); if (this.s) { this.s.log.push(t); if (this.s.log.length > 400) this.s.log.shift(); } }
  mk(k, g, extra) { const c = Object.assign({ u: ++this.uid, k, g }, extra); return c; }
  /* --- prompts --- */
  *ask(p, kind, text, opts, o) {
    o = o || {};
    if (!opts.length) return o.multi ? [] : undefined;
    const pr = { k: kind, p: p === null ? -1 : p.id, text, opts, min: o.min === undefined ? 1 : o.min, max: o.max === undefined ? 1 : o.max, multi: !!o.multi, table: o.table, forced: !!o.forced };
    if (!o.multi && opts.length === 1 && !o.show && pr.min === 1) return opts[0].v;
    const r = yield pr;
    if (o.multi) return (r || []).map(i => opts[i].v);
    return opts[r === undefined ? 0 : r].v;
  }
  *info(p, text, table) { const pr = { k: 'info', p: p === null ? -1 : p.id, text, table, opts: [{ v: 1, label: 'OK' }], min: 1, max: 1 }; yield pr; }
  *yesno(p, text, o) { return yield* this.ask(p, 'yesno', text, [{ v: true, label: 'Sí' }, { v: false, label: 'No' }], Object.assign({ show: true }, o)); }

  /* --- acceso a estado --- */
  get P() { return this.s.players; }
  cur() { return this.s.players[this.s.turn]; }
  city(i) { return this.s.cities[i]; }
  isHuman(p) { return this.opts.humans.indexOf(p.id) >= 0; }

  /* ===================== SETUP ===================== */
  *setup() {
    const o = this.opts, n = o.n, solo = o.solo, rng = this.rng;
    const s = this.s = { n, solo, players: [], cities: [], row: [], mdeck: [], cache: [], cityCards: [], limbo: {}, bag: [], ritual: 0, invest: 0, removed: [], log: [], turn: 0, round: 1, over: false, end: null, endTrig: null, whateley: null, cthulhu: -1, martial: -1, tm: {}, sol: null, result: null, started: false };
    s.deepSupply = 8;
    // jugadores
    const wds = o.mains ? o.mains.slice() : shuffle(WEEKDAYS.slice(), rng).slice(0, n);
    for (let i = 0; i < n; i++) {
      const wd = wds[i];
      const p = { id: i, color: COLORS[i], wd, alleg: null, revealed: false, scoredReveal: false, hand: [], deck: [], discard: [], played: [], sup: 7, gen: 12, vp: 0, control: {}, agents: [], crypt: [], mythos: [], sanity: [], frames: 5, wh: null };
      s.players.push(p); s.limbo[i] = 0;
      const deck = [];
      for (const [g, cnt] of Object.entries(D.startDecks[wd])) for (let k = 0; k < cnt; k++) deck.push(this.mk('start', g, { wd, owner: i }));
      p.deck = shuffle(deck, rng);
      p.agents.push({ t: 'main', city: -1, rev: false });
    }
    // tablero
    for (let i = 0; i < NC; i++) s.cities.push({ cubes: {}, lock: false, ctl: null, gate: { st: null, by: null }, deck: [], pcubes: {}, plock: false, deep: 0 });
    // cartas de ciudad
    const cc = Object.keys(D.cityCardGroups).map(g => this.mk('city', g));
    s.cityCards = cc;
    // primarias
    const prim = []; for (const g of Object.keys(D.primary)) for (let k = 0; k < D.primary[g].count; k++) prim.push(this.mk('primary', g));
    shuffle(prim, rng);
    const per = solo ? 2 : (n <= 3 ? 3 : 4);
    for (let i = 0; i < NC; i++) for (let k = 0; k < per; k++) s.cities[i].deck.push(prim.pop());
    s.cache = prim; // el resto: Cache
    // Mythos
    let myth = Object.keys(D.mythos).map(g => this.mk('mythos', g));
    if (solo) myth = myth.filter(m => SOLO_MYTHOS_OUT.indexOf(D.mythos[m.g].name) < 0);
    s.mdeck = shuffle(myth, rng);
    const rowN = solo ? 2 : (n <= 3 ? 3 : 4);
    for (let i = 0; i < rowN; i++) s.row.push({ card: s.mdeck.pop(), cubes: {}, lock: false });
    // cordura: 12 locura + 6 cordura
    s.bag = shuffle([...Array(12).fill('I'), ...Array(6).fill('S')], rng);
    // fichas auxiliares
    s.locksLeft = 12;
    s.gates = 12;
    // lealtades
    if (solo) { this.P[0].alleg = 'Investigator'; }
    else {
      let pool;
      if (n <= 3) pool = ['Cultist', 'Investigator', 'Dissident Investigator', 'Dissident Cultist'];
      else pool = ['Cultist', 'Cultist', 'Investigator', 'Investigator', rng() < 0.5 ? 'Dissident Investigator' : 'Dissident Cultist'];
      shuffle(pool, rng);
      for (let i = 0; i < n; i++) this.P[i].alleg = pool.pop();
    }
    for (const p of this.P) for (let k = 0; k < 5; k++) this.draw(p, 1);
    // Modo solitario
    if (solo) this.setupSolo();
    // primeras cartas visibles: si es Agente, colocar ficha (implícito: la carta superior es la visible)
    // primer jugador
    const first = Math.floor(rng() * n);
    s.first = first; s.turn = first;
    this.log('Primer jugador: ' + this.pname(this.P[first]));
    // colocar Agentes principales, sentido antihorario
    const used = new Set();
    for (let k = 0; k < n; k++) {
      const p = this.P[(first - k + n) % n];
      let city;
      if (o.randomStart) {
        const pool = cc.filter(c => D.cityCardGroups[c.g] !== "R'lyeh").map(c => CITY_BY_NAME[D.cityCardGroups[c.g]]).filter(ci => !used.has(ci));
        city = pool[Math.floor(rng() * pool.length)];
        if (this.isHuman(p)) yield* this.info(p, `Ciudad inicial al azar para ${this.pname(p)}: ${CITIES[city].name}.`);
      } else {
        const opts = []; for (let i = 0; i < NC; i++) if (!used.has(i)) opts.push({ v: i, label: CITIES[i].name });
        city = yield* this.ask(p, 'place', `${this.pname(p)}: coloca tu Agente principal en una Ciudad sin otro Agente.`, opts);
      }
      used.add(city); p.agents[0].city = city;
      this.log(`${this.pname(p)} coloca su Agente principal en ${CITIES[city].name}.`);
    }
    if (solo) { this.s.sol.cult[0].city = CID.arkham; this.s.sol.cult[1].city = CID.nyc; }
    s.started = true;
  }
  pname(p) { return p.wd ? `${p.wd}` : 'Jugador'; }

  /* ===================== cartas / mazo ===================== */
  draw(p, n) {
    let drawn = 0;
    for (let i = 0; i < n; i++) {
      if (!p.deck.length) { if (!p.discard.length) break; p.deck = shuffle(p.discard.splice(0), this.rng); }
      p.hand.push(p.deck.pop()); drawn++;
    }
    return drawn;
  }
  handLimit(p) { return hasMythos(p, 'Henry Armitage') ? 6 : 5; }
  locate(p, card) {
    for (const z of ['hand', 'deck', 'discard', 'played']) { const i = p[z].findIndex(c => c.u === card.u); if (i >= 0) return { z, i }; }
    return null;
  }
  // quita la carta de donde esté (para reclamación/obliteración ajena)
  takeCard(p, card) {
    const l = this.locate(p, card); if (!l) return null;
    p[l.z].splice(l.i, 1);
    if (l.z === 'hand') this.draw(p, 1);
    if (l.z === 'deck') p.deck = shuffle(p.deck, this.rng);
    return l.z;
  }
  findCard(p, pred) { for (const z of ['hand', 'deck', 'discard', 'played']) { const c = p[z].find(pred); if (c) return c; } return null; }
  // Obliterar una carta que posee p (en la zona donde esté)
  obliterate(owner, card, opt) {
    opt = opt || {};
    const d = defOf(card);
    if (card.k === 'city') { // las de ciudad no se obliteran: vuelven al área de City cards
      if (owner) this.removeFromZones(owner, card);
      this.s.cityCards.push(card); return;
    }
    let zone = null;
    if (owner) { const l = this.locate(owner, card); zone = l ? l.z : null; if (l) owner[l.z].splice(l.i, 1); }
    this.s.removed.push(card);
    if (owner && zone && (zone === 'hand' || zone === 'discard')) {
      if (d.name === 'Necronomicon') { this.addVP(owner, -3); this.log(`${this.pname(owner)} pierde 3 PV (Necronomicon obliterado).`); }
      if (d.name === "R'lyeh") { this.addVP(owner, -4); this.log(`${this.pname(owner)} pierde 4 PV (R'lyeh obliterado).`); }
    }
    if (owner && opt.replace && zone === 'hand') this.draw(owner, 1);
    if (owner && opt.reshuffle && zone === 'deck') owner.deck = shuffle(owner.deck, this.rng);
    // Agente: quitar ficha
    if (card.k === 'primary' && D.primary[card.g].agent && owner) {
      const i = owner.agents.findIndex(a => a.card && a.card.u === card.u);
      if (i >= 0) { owner.agents.splice(i, 1); owner.frames++; }
    }
  }
  removeFromZones(owner, card) { const l = this.locate(owner, card); if (l) owner[l.z].splice(l.i, 1); }
  addVP(p, n) { p.vp += n; }
  // cubos
  cubesAt(loc) { return this.holder(loc).cubes || {}; }
  holder(loc) {
    if (loc.t === 'city') { const c = this.city(loc.c); return { cubes: c.cubes }; }
    if (loc.t === 'prim') { const c = this.city(loc.c); return { cubes: c.pcubes }; }
    if (loc.t === 'myth') return this.s.row[loc.i];
    return null;
  }
  nCubes(loc, pid) { return (this.holder(loc).cubes[pid] || 0); }
  addCubes(p, loc, n) { const h = this.holder(loc); n = Math.min(n, p.sup); if (n <= 0) return 0; p.sup -= n; h.cubes[p.id] = (h.cubes[p.id] || 0) + n; return n; }
  retrieveFrom(loc, pid, n) {
    const h = this.holder(loc); const have = h.cubes[pid] || 0; n = n === undefined ? have : Math.min(n, have);
    if (n <= 0) return 0; h.cubes[pid] = have - n; if (!h.cubes[pid]) delete h.cubes[pid];
    this.P[pid] && (this.P[pid].sup += n); return n;
  }
  retrieveAllOthers(loc, exceptPid) {
    const h = this.holder(loc);
    for (const k of Object.keys(h.cubes)) {
      if (k === 'c0' || k === 'c1') { continue; }
      if (+k !== exceptPid) this.retrieveFrom(loc, +k);
    }
    if (this.s.sol && !(exceptPid === 'c0' || exceptPid === 'c1')) { /* cultistas */ for (const c of ['c0', 'c1']) if (c !== exceptPid && h.cubes[c]) { this.sol_retrieve(loc, c); } }
  }
  toLimbo(loc, pid) {
    const h = this.holder(loc); const n = h.cubes[pid] || 0; if (!n) return 0;
    delete h.cubes[pid];
    this.s.limbo[pid] = (this.s.limbo[pid] || 0) + n; return n;
  }
  limboOf(pid) { return this.s.limbo[pid] || 0; }
  agentsAt(p, ci) { return p.agents.filter(a => a.city === ci); }
  allAgentsAt(ci) { const r = []; for (const p of this.P) for (const a of p.agents) if (a.city === ci) r.push({ p, a }); return r; }
  primaryAt(ci) { return this.city(ci).deck[0] || null; }
  isRevenant(a) { return !!a.rev; }
  agentName(a) { return a.t === 'main' ? 'Agente principal' : a.t === 'migo' ? 'Mi-Go' : D.primary[a.g].name.replace('Agent ', ''); }
  agentPower(a) {
    if (a.t === 'main') return D.mainPower;
    if (a.t === 'migo') return 1;
    return D.agentTokens[a.g].power;
  }
  // Influencia de Agentes en una ciudad para reclamar (+1 cada Agente, Alice +2). Mi-Go anula a los demás reclutados.
  agentInfluence(p, ci) {
    const mg = this.allAgentsAt(ci).some(x => x.a.t === 'migo');
    let n = 0;
    for (const a of p.agents) if (a.city === ci) {
      if (mg && a.t === 'rec') continue;
      if (a.t === 'rec' && D.primary[a.g].name === 'Agent Alice Ochs') n += 2; else n += 1;
    }
    return n;
  }
  blank(a, ci) { return a.t === 'rec' && this.allAgentsAt(ci).some(x => x.a.t === 'migo'); }
  agentPowerHere(p, ci) {
    let n = 0; for (const a of p.agents) if (a.city === ci) { if (this.blank(a, ci)) continue; n += this.agentPower(a); } return n;
  }
  gateCount(st) { let n = 0; for (const c of this.s.cities) if (c.gate.st === st) n++; return n; }
}
