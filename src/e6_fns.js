/* ===================== funciones de ACTION / FREE ACTION ===================== */
const G = Game.prototype;
G.act_draw2 = function* (p) { this.draw(p, 2); return true; };
G.act_wallstreet = function* (p) {
  this.draw(p, 1);
  const tg = yield* this.ask(p, 'target', 'Wall Street: elige dónde añadir 2 cubos.', this.targetOpts(p), { show: true });
  this.addCubes(p, tg, 2); return true;
};
G.act_freemasons = function* (p) {
  const opts = p.hand.map(c => ({ v: c, label: defOf(c).name }));
  const sel = yield* this.ask(p, 'discard', 'Freemasons: descarta cualquier número de cartas para robar esa cantidad.', opts, { multi: true, min: 0, max: opts.length, show: true });
  for (const c of sel) { const l = this.locate(p, c); if (l && l.z === 'hand') { p.hand.splice(l.i, 1); p.discard.push(c); } }
  this.draw(p, sel.length); return true;
};
G.act_propaganda = function* (p) {
  if (p.gen > 0) { p.gen--; p.sup++; }
  const tg = yield* this.ask(p, 'target', 'Propaganda: añade un cubo.', this.targetOpts(p), { show: true });
  this.addCubes(p, tg, 1); return true;
};
G.act_explorers = function* (p) {
  yield* this.retrieveCubes(p, Math.min(2, this.cubesOnBoard(p)), 'Explorers Club');
  const tg = yield* this.ask(p, 'target', 'Explorers Club: añade 2 cubos.', this.targetOpts(p), { show: true });
  this.addCubes(p, tg, 2); return true;
};
G.act_lock = function* (p, card) {
  const opts = [];
  if (this.s.locksLeft > 0) opts.push({ v: 'place', label: 'Colocar un Lock' });
  if (this.lockTargets(true).length) opts.push({ v: 'remove', label: 'Retirar un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Lock: elige.', opts, { show: true });
  if (!m) return false;
  const tg = this.lockTargets(m === 'remove').filter(() => true);
  const l = yield* this.ask(p, 'target', m === 'place' ? 'Coloca un Lock (máx. 1 por carta/Espacio).' : 'Retira un Lock.', tg, { show: true });
  this.setLock(l, m === 'place'); this.log(`${m === 'place' ? 'Lock colocado en' : 'Lock retirado de'} ${this.locName(l)}.`); return true;
};
G.act_eldersign = function* (p) {
  const opts = [];
  if (this.s.locksLeft > 0) opts.push({ v: 'place', label: 'Colocar un Lock' });
  if (this.lockTargets(true).length) opts.push({ v: 'move', label: 'Mover un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Elder Sign: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'place') { const l = yield* this.ask(p, 'target', 'Coloca un Lock.', this.lockTargets(false), { show: true }); this.setLock(l, true); return true; }
  const from = yield* this.ask(p, 'target', 'Mueve un Lock desde...', this.lockTargets(true), { show: true });
  const to = this.lockTargets(false); if (!to.length) return true;
  const dst = yield* this.ask(p, 'target', '...hasta.', to, { show: true });
  this.setLock(from, false); this.setLock(dst, true); return true;
};
G.act_fbi = function* (p) {
  if (!this.s.solo) {
    const opts = [];
    for (const q of this.P) if (q.id !== p.id) {
      for (let i = 0; i < NC; i++) { if (this.city(i).cubes[q.id]) opts.push({ v: { q, l: { t: 'city', c: i } }, label: `${this.pname(q)}: ${this.locName({ t: 'city', c: i })} (${this.city(i).cubes[q.id]})` }); if (this.city(i).pcubes[q.id] && this.primaryAt(i)) opts.push({ v: { q, l: { t: 'prim', c: i } }, label: `${this.pname(q)}: ${this.locName({ t: 'prim', c: i })} (${this.city(i).pcubes[q.id]})` }); }
    }
    if (opts.length) { const t = yield* this.ask(p, 'target', 'FBI: otro jugador recupera 2 cubos de...', opts, { show: true }); this.retrieveFrom(t.l, t.q.id, 2); }
  }
  const opts2 = []; for (let i = 0; i < NC; i++) opts2.push({ v: { t: 'city', c: i }, label: this.locName({ t: 'city', c: i }) });
  if (p.sup > 0) { const l = yield* this.ask(p, 'target', 'FBI: añade 1 cubo a un Espacio de Ciudad.', opts2, { show: true }); this.addCubes(p, l, 1); }
  return true;
};
G.act_roadster = function* (p) {
  this.draw(p, 1);
  const ags = p.agents.map((a, i) => ({ v: i, label: `${this.agentName(a)} (${CITIES[a.city].name})` })).filter((x, i) => this.canMoveAgent(p.agents[i]));
  const ai = yield* this.ask(p, 'target', 'Roadster: elige un Agente para mover.', ags, { show: true });
  const opts = []; for (let i = 0; i < NC; i++) if (i !== this.s.cthulhu) opts.push({ v: i, label: CITIES[i].name });
  p.agents[ai].city = yield* this.ask(p, 'place', 'Roadster: mueve a cualquier Espacio de Ciudad.', opts, { show: true });
  return true;
};
G.act_martial = function* (p) {
  const cs = Object.keys(p.control).map(Number);
  const ci = yield* this.ask(p, 'place', 'Martial Law: elige una Ciudad que controlas.', cs.map(i => ({ v: i, label: CITIES[i].name })), { show: true });
  this.s.martial = ci;
  for (const q of this.P) if (q.id !== p.id) this.retrieveFrom({ t: 'city', c: ci }, q.id);
  if (this.s.sol) for (const k of ['c0', 'c1']) if (this.city(ci).cubes[k]) this.sol_retrieve({ t: 'city', c: ci }, k);
  for (const [a] of ADJ[ci]) {
    if (p.sup <= 0) break;
    this.addCubes(p, { t: 'city', c: a }, 1);
  }
  this.log(`Martial Law en ${CITIES[ci].name}.`); return true;
};
G.act_secretOrder = function* (p) {
  const lim = this.limboOf(p.id);
  if (lim > 0) {
    const opts = []; for (let i = 0; i <= lim; i++) opts.push({ v: i, label: `${i} cubo(s) del Limbo` });
    const n = yield* this.ask(p, 'number', 'Secret Order: cuántos cubos del Limbo añadir.', opts, { show: true });
    if (n > 0) {
      const tg = yield* this.ask(p, 'target', 'Secret Order: elige carta o Espacio.', this.targetOpts(p), { show: true });
      this.s.limbo[p.id] -= n; const h = this.holder(tg); h.cubes[p.id] = (h.cubes[p.id] || 0) + n;
    }
  }
  let t; const s = this.s;
  if (s.ritual < s.invest) t = 'r'; else if (s.invest < s.ritual) t = 'i';
  else t = yield* this.ask(p, 'choice', 'Secret Order: empate, elige pista.', [{ v: 'r', label: 'Ritual +1' }, { v: 'i', label: 'Investigación +1' }], { show: true });
  if (t === 'r') s.ritual = Math.min(TRACK_END, s.ritual + 1); else s.invest = Math.min(TRACK_END, s.invest + 1);
  this.checkTrackEnd(); return true;
};
G.corruptionOpts = function (p) {
  const out = [];
  for (let i = 0; i < NC; i++) { const c = this.city(i); if (c.ctl === null || c.ctl === undefined) { if (this.claimOK(p, { t: 'city', c: i }, { noInfluence: true }) ) out.push({ v: { k: 'city', c: i }, label: 'Reclamar ' + CITIES[i].name }); } }
  const mainA = p.agents.find(a => a.t === 'main');
  if (mainA && this.agentCount(p) < 6) for (const q of this.P) if (q.id !== p.id) for (const a of q.agents) if (a.t === 'rec' && a.city === mainA.city) out.push({ v: { k: 'agent', q, a }, label: `Reclamar a ${this.agentName(a)} de ${this.pname(q)}` });
  return out;
};
G.act_corruption = function* (p) {
  const opts = this.cancelOpt(p, this.corruptionOpts(p));
  const ch = yield* this.ask(p, 'target', 'Corruption: elige qué reclamar.', opts, { show: true });
  if (!ch) return false;
  if (ch.k === 'city') { yield* this.doClaim(p, { t: 'city', c: ch.c }, { noInfluence: true }); return true; }
  this.takeAgent(p, ch.q, ch.a); this.gainTesla(p); return true;
};
G.takeAgent = function (p, q, a) {
  const i = q.agents.indexOf(a); q.agents.splice(i, 1); q.frames++;
  this.takeCard(q, a.card);
  p.discard.push(a.card); p.agents.push(a); p.frames--;
  this.log(`${this.pname(p)} reclama a ${this.agentName(a)} de ${this.pname(q)}.`);
};
G.act_nightgaunt = function* (p) {
  const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: this.pname(q) }));
  const q = yield* this.ask(p, 'target', 'Night-Gaunt: elige a otro jugador.', opts, { show: true });
  yield* this.sanityTest(q, { reason: 'Night-Gaunt' });
  if (q.hand.length) { const i = Math.floor(this.rng() * q.hand.length); const c = q.hand.splice(i, 1)[0]; q.discard.push(c); this.log(`${this.pname(q)} descarta una carta al azar.`); }
  return true;
};
G.act_deepones = function* (p) {
  const s = this.s;
  if (s.deepSupply === 0) { this.trigger('Deep Ones: los 8 están en juego'); return true; }
  const copts = []; for (let i = 0; i < NC; i++) copts.push({ v: i, label: CITIES[i].name });
  const nopts = []; for (let i = 0; i <= Math.min(2, s.deepSupply); i++) nopts.push({ v: i, label: `${i}` });
  const n = yield* this.ask(p, 'number', 'Deep Ones: cuántos colocar (hasta 2).', nopts, { show: true });
  let ci = null;
  if (n > 0) { ci = yield* this.ask(p, 'place', 'Deep Ones: elige el Espacio de Ciudad.', copts, { show: true }); this.city(ci).deep += n; s.deepSupply -= n; this.log(`${n} Deep Ones en ${CITIES[ci].name}.`); }
  // reclamar 1 Ciudad con valor de control <= Deep Ones allí
  const co = []; for (let i = 0; i < NC; i++) if (CITIES[i].control <= this.city(i).deep && this.claimOK(p, { t: 'city', c: i }, { noInfluence: true })) co.push({ v: i, label: `${CITIES[i].name} (valor ${CITIES[i].control}, Deep Ones ${this.city(i).deep})` });
  if (co.length) {
    co.push({ v: null, label: 'No reclamar' });
    const c = yield* this.ask(p, 'claim', 'Deep Ones: reclama 1 Ciudad.', co, { show: true });
    if (c !== null && c !== undefined) yield* this.doClaim(p, { t: 'city', c }, { noInfluence: true });
  }
  return true;
};
G.revenantClaims = function (p) {
  const out = [];
  for (const q of this.P) if (q.id !== p.id) for (const a of q.agents) if (a.t === 'rec' && this.agentCount(p) < 6 && p.agents.some(m => m.rev && m.city === a.city)) out.push({ q, a });
  return out;
};
G.act_revenants = function* (p) {
  const opts = [];
  p.agents.forEach(a => { if (a.t === 'rec' && !a.rev) opts.push({ v: { k: 'flip', a }, label: `Convertir en Revenant a ${this.agentName(a)}` }); });
  for (const r of this.revenantClaims(p)) opts.push({ v: { k: 'claim', q: r.q, a: r.a }, label: `Reclamar a ${this.agentName(r.a)} de ${this.pname(r.q)}` });
  this.cancelOpt(p, opts);
  const ch = yield* this.ask(p, 'choice', 'Revenants: elige.', opts, { show: true });
  if (!ch) return false;
  if (ch.k === 'flip') { ch.a.rev = true; this.log(`${this.agentName(ch.a)} es ahora un Revenant.`); } else { this.takeAgent(p, ch.q, ch.a); this.gainTesla(p); }
  return true;
};
G.hartCities = function () { const o = []; for (let i = 0; i < NC; i++) if (this.primaryAt(i) && !Object.keys(this.city(i).cubes).length && !Object.keys(this.city(i).pcubes).length) o.push(i); return o; };
G.act_hart = function* (p) {
  const opts = [];
  p.hand.forEach(c => opts.push({ v: { z: 'hand', c }, label: `Mano: ${defOf(c).name}` }));
  p.discard.forEach(c => opts.push({ v: { z: 'discard', c }, label: `Descarte: ${defOf(c).name}` }));
  this.hartCities().forEach(i => opts.push({ v: { z: 'city', i }, label: `Carta Primaria: ${defOf(this.primaryAt(i)).name} (${CITIES[i].name})` }));
  this.cancelOpt(p, opts);
  const ch = yield* this.ask(p, 'target', 'Hart Island: obliterar 1 carta.', opts, { show: true });
  if (!ch) return false;
  if (ch.z === 'city') { const c = this.city(ch.i); const card = c.deck.shift(); this.s.removed.push(card); this.revealNext(ch.i, p); }
  else this.obliterate(p, ch.c, {});
  return true;
};
G.act_daiyu = function* (p) {
  const lim = this.limboOf(p.id);
  const mo = this.s.row.map((r, i) => ({ v: i, label: D.mythos[r.card.g].name }));
  const i = yield* this.ask(p, 'target', 'Daiyu Hark: elige una carta Mythos de la fila.', mo, { show: true });
  const opts = []; for (let k = 0; k <= Math.min(2, lim); k++) opts.push({ v: k, label: `${k} cubo(s)` });
  const n = yield* this.ask(p, 'number', 'Cubos del Limbo a añadir (hasta 2).', opts, { show: true });
  this.s.limbo[p.id] -= n; const h = this.holder({ t: 'myth', i }); h.cubes[p.id] = (h.cubes[p.id] || 0) + n; return true;
};
G.act_moses = function* (p, card, act) {
  const opts = [];
  if (this.performers(p, card, act).some(a => this.canSealHere(p, a, [card.u]))) opts.push({ v: 'se', label: 'Sellar' });
  if (p.sanity.indexOf('I') >= 0) opts.push({ v: 'ret', label: 'Devolver una ficha de locura a la bolsa' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Moses Fleet: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'ret') { p.sanity.splice(p.sanity.indexOf('I'), 1); this.s.bag.push('I'); shuffle(this.s.bag, this.rng); this.log('Una ficha de locura vuelve a la bolsa.'); return true; }
  return yield* this.sealGeneric(p, card, act, ['se']);
};
G.act_sk_se = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['sk', 'se']); };
G.act_sk_pr = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['sk', 'pr']); };
G.act_se_pr = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se', 'pr']); };
G.act_sk = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['sk']); };
G.act_se = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se']); };
G.act_seNoSanity = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se'], { noSanity: true }); };
G.act_otherGate = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se', 'pr'], { noSanity: true }); };
G.act_shoggoth = function* (p) {
  const dummy = { city: -1 };
  return yield* this.doAssassinate(p, dummy, { any: true, shoggoth: true });
};
G.act_isabella = function* (p, c, a) {
  const ok = yield* this.sealGeneric(p, c, a, ['sk', 'se']);
  if (!ok) return false;
  const opts = p.hand.map(x => ({ v: x, label: defOf(x).name }));
  if (opts.length) {
    const sel = yield* this.ask(p, 'discard', 'Isabella Impossible: descarta cualquier número de cartas (opcional).', opts, { multi: true, min: 0, max: opts.length, show: true });
    for (const x of sel) { const l = this.locate(p, x); if (l && l.z === 'hand') { p.hand.splice(l.i, 1); p.discard.push(x); } }
  }
  return true;
};
G.act_widow = function* (p, c, a) {
  const before = p.crypt.length; const peekTargets = [];
  const ok = yield* this.sealGeneric(p, c, a, ['sk']);
  if (ok && p.crypt.length > before) {
    const e = p.crypt[p.crypt.length - 1]; const q = this.P[e.owner];
    if (e.t === 'rec') yield* this.info(p, `The Widow: la Lealtad de ${this.pname(q)} es ${q.imposter ? '(oculta por Imposter)' : q.alleg}.`);
  }
  return ok;
};
G.act_nelson = function* (p, c, a) {
  const opts = [];
  if (this.performers(p, c, a).some(x => this.canSealHere(p, x, [c.u]))) opts.push({ v: 'se', label: 'Sellar' });
  if (this.lockTargets(true).length) opts.push({ v: 'rm', label: 'Retirar un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Nelson Coin: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'rm') { const l = yield* this.ask(p, 'target', 'Retira un Lock.', this.lockTargets(true), { show: true }); this.setLock(l, false); return true; }
  return yield* this.sealGeneric(p, c, a, ['se']);
};
G.act_adsila = function* (p, c, a) {
  const opts = [];
  if (this.performers(p, c, a).some(x => this.canKill(p, x, [c.u]))) opts.push({ v: 'sk', label: 'Asesinar' });
  if (this.lockTargets(true).length) opts.push({ v: 'mv', label: 'Mover un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Adsila Chavos: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'mv') {
    const from = yield* this.ask(p, 'target', 'Mueve un Lock desde...', this.lockTargets(true), { show: true });
    const to = this.lockTargets(false); if (!to.length) return true;
    const dst = yield* this.ask(p, 'target', '...hasta.', to, { show: true });
    this.setLock(from, false); this.setLock(dst, true); return true;
  }
  return yield* this.sealGeneric(p, c, a, ['sk']);
};
G.act_lachlan = function* (p, c, a) {
  const opts = [];
  if (this.performers(p, c, a).some(x => this.canSealHere(p, x, [c.u]))) opts.push({ v: 'se', label: 'Sellar' });
  if (this.limboOf(p.id) > 0) opts.push({ v: 'ret', label: 'Recuperar todos tus cubos del Limbo' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Father Lachlan: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'ret') { p.sup += this.s.limbo[p.id]; this.s.limbo[p.id] = 0; return true; }
  return yield* this.sealGeneric(p, c, a, ['se']);
};

/* ---------- Mythos con ACCIÓN / GRATIS ---------- */
G.mythosActions = function (p) {
  const out = [];
  if (hasMythos(p, 'The Whateleys') && p.wh && Object.values(p.wh).some(v => v === 'down')) out.push({ id: 'wh', label: 'The Whateleys: voltear las fichas boca abajo a boca arriba' });
  return out;
};
G.mythosFree = function (p) {
  const out = [], tm = this.s.tm;
  if (hasMythos(p, 'Disciples') && !tm.disciples && p.sup > 0 && p.agents.some(a => a.city >= 0)) out.push({ id: 'disciples', label: 'Disciples: añadir 1 cubo a un Espacio con un Agente' });
  if (hasMythos(p, 'Offering') && !tm.offering && p.hand.length) out.push({ id: 'offering', label: 'Offering: descartar 1 carta y robar 1' });
  if (hasMythos(p, 'J. Edgar Hoover') && !tm.hoover) { p.hoover = p.hoover || []; if ((p.hand.length && p.hoover.length < 3) || p.hoover.length) out.push({ id: 'hoover', label: 'J. Edgar Hoover: guardar carta / recuperar cartas' }); }
  if (hasMythos(p, 'De Vermis Mysteriis')) { const t = this.claimables(p, { noInfluence: true }).filter(l => l.t !== 'city' && this.nCubes(l, p.id) >= 2); if (t.length) out.push({ id: 'devermis', label: 'De Vermis Mysteriis: obliterar y reclamar carta con 2+ cubos tuyos' }); }
  return out;
};
G.runMythosAct = function* (p, f, free) {
  const tm = this.s.tm;
  switch (f.id) {
    case 'wh': for (const k of Object.keys(p.wh)) p.wh[k] = 'up'; this.log('Fichas Whateley boca arriba.'); return true;
    case 'disciples': {
      const opts = []; p.agents.forEach(a => { if (a.city >= 0 && !opts.some(o => o.v === a.city)) opts.push({ v: a.city, label: CITIES[a.city].name }); });
      const c = yield* this.ask(p, 'place', 'Disciples: añade 1 cubo a un Espacio con uno de tus Agentes.', this.cancelOpt(p, opts), { show: true });
      if (c === null || c === undefined) return false;
      tm.disciples = true; this.addCubes(p, { t: 'city', c }, 1); return true;
    }
    case 'offering': {
      const opts = p.hand.map(c => ({ v: c, label: defOf(c).name }));
      const c = yield* this.ask(p, 'discard', 'Offering: descarta 1 carta de tu mano para robar 1.', this.cancelOpt(p, opts), { show: true });
      if (!c) return false;
      tm.offering = true; const l = this.locate(p, c); p.hand.splice(l.i, 1); p.discard.push(c); this.draw(p, 1); return true;
    }
    case 'hoover': {
      p.hoover = p.hoover || [];
      const opts = [];
      if (p.hand.length && p.hoover.length < 3) opts.push({ v: 'put', label: 'Guardar 1 carta de la mano boca abajo' });
      if (p.hoover.length) opts.push({ v: 'ret', label: `Devolver las ${p.hoover.length} cartas a la mano` });
      this.cancelOpt(p, opts);
      const m = yield* this.ask(p, 'choice', 'J. Edgar Hoover: elige.', opts, { show: true });
      if (!m) return false;
      tm.hoover = true;
      if (m === 'ret') { for (const c of p.hoover.splice(0)) p.hand.push(c); return true; }
      const c = yield* this.ask(p, 'discard', 'Elige la carta a guardar.', p.hand.map(x => ({ v: x, label: defOf(x).name })), { show: true });
      const l = this.locate(p, c); p.hand.splice(l.i, 1); p.hoover.push(c); return true;
    }
    case 'devermis': {
      const t = this.claimables(p, { noInfluence: true }).filter(l => l.t !== 'city' && this.nCubes(l, p.id) >= 2);
      const l = yield* this.ask(p, 'claim', 'De Vermis Mysteriis: elige qué reclamar.', this.cancelOpt(p, t.map(x => ({ v: x, label: this.claimLabel(x) }))), { show: true });
      if (!l) return false;
      const i = p.mythos.findIndex(m => D.mythos[m.g].name === 'De Vermis Mysteriis'); const card = p.mythos.splice(i, 1)[0]; this.s.removed.push(card);
      yield* this.doClaim(p, l, {}); return true;
    }
  }
  return false;
};
