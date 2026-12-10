/* ===================== PUNTUACIÓN FINAL ===================== */
Game.prototype.vpOfMythos = function (p, m, forSide) {
  const d = D.mythos[m.g]; let v = 0;
  const vp = d.vp;
  if (vp === 'generic1') v += 1;
  else if (vp === 'generic-3') v -= 3;
  else if (vp === 'cultist1') { if (forSide === 'C') v += 1; }
  else if (vp === 'cultist2') { if (forSide === 'C') v += 2; }
  return v;
};
Game.prototype.scoreDetail = function (p) {
  const a = this.effAlleg(p); const det = []; let v = 0;
  const add = (n, why) => { if (n) { v += n; det.push([why, n]); } };
  const side = a === 'Investigator' ? 'I' : a === 'Cultist' ? 'C' : 'D';
  if (!p.revealed) add(3, 'Lealtad no revelada');
  // cartas/Agentes con PV genéricos
  for (const m of p.mythos) add(this.vpOfMythos(p, m, side), D.mythos[m.g].name);
  for (const ag of p.agents) if (ag.t === 'rec') { const vp = D.primary[ag.g].vp; if (vp === 'generic1') add(1, this.agentName(ag)); }
  // END GAME de Mythos
  if (hasMythos(p, 'Randolph Carter')) add(p.mythos.length, 'Randolph Carter (END GAME)');
  if (side === 'I') {
    if (!p.scoredReveal) { add(VP_BY_IDX[this.s.invest], 'Pista de Investigación'); add(this.gateValueOf(p, 'sealed'), 'Gates sellados'); }
    for (const ag of p.agents) if (ag.t === 'rec') { const vp = D.primary[ag.g].vp; if (vp === 'investigator1') add(1, this.agentName(ag)); if (vp === 'investigator2') add(2, this.agentName(ag)); }
  } else if (side === 'C') {
    if (!p.scoredReveal) { add(VP_BY_IDX[this.s.ritual], 'Pista de Ritual'); add(this.gateValueOf(p, 'protected'), 'Gates protegidos'); }
    add(p.crypt.length, 'Agentes asesinados');
    add(p.agents.filter(x => x.rev).length, 'Revenants');
    if (p.discard.concat(p.hand, p.deck, p.played).some(c => c.k === 'primary' && D.primary[c.g].name === 'Deep Ones') && this.s.deepSupply === 0) add(8, 'Deep Ones (8 en juego)');
  } else {
    if (p.revealed) add(-3, 'Disidente revelado');
    if (!p.scoredReveal) { add(a === 'Dissident Investigator' ? VP_BY_IDX[this.s.invest] : VP_BY_IDX[this.s.ritual], 'Pista de su antigua lealtad'); add(this.gateValueOf(p, 'sealed') + this.gateValueOf(p, 'protected'), 'Gates sellados y protegidos'); }
    add(p.crypt.length, 'Agentes asesinados');
  }
  return { v, det, total: p.vp + v };
};
Game.prototype.finalScoring = function* () {
  const s = this.s; s.over = true;
  const res = { players: [], winners: [], eliminated: [] };
  if (s.solo) {
    const p = this.P[0]; const sd = this.scoreDetail(p);
    res.players.push({ id: 0, total: sd.total, det: sd.det, base: p.vp });
    res.elder = s.sol.elderVP; res.winners = sd.total >= s.sol.elderVP ? [0] : []; s.result = res;
    this.log(`FIN. Jugador ${sd.total} PV, Elder One ${s.sol.elderVP} PV.`);
    return;
  }
  for (const p of this.P) { const sd = this.scoreDetail(p); res.players.push({ id: p.id, total: sd.total, det: sd.det, base: p.vp, alleg: p.alleg, eff: this.effAlleg(p), mythos: p.mythos.length, dagon: hasMythos(p, 'Dagon') }); }
  const rank = pl => pl.eff.startsWith('Dissident') ? 0 : pl.eff === 'Cultist' ? 1 : 2;
  const better = (x, y) => { // x gana a y en empate
    if (x.dagon !== y.dagon) return x.dagon;
    return rank(x) > rank(y);
  };
  const min = Math.min(...res.players.map(x => x.total));
  let lows = res.players.filter(x => x.total === min);
  // en empate por el último puesto: pierde primero Disidente, luego Cultista, luego Investigador (Dagon gana empates)
  lows.sort((a, b) => (a.dagon !== b.dagon) ? (a.dagon ? 1 : -1) : rank(a) - rank(b));
  const worst = lows[0];
  const elimSet = new Set();
  if (worst.eff.startsWith('Dissident')) { for (const x of lows) if (x.eff.startsWith('Dissident') && x.dagon === worst.dagon) elimSet.add(x.id); }
  else for (const x of res.players) if (x.eff === worst.eff) elimSet.add(x.id);
  res.eliminated = [...elimSet];
  let rem = res.players.filter(x => !elimSet.has(x.id));
  if (!rem.length) rem = res.players.slice();
  const top = Math.max(...rem.map(x => x.total));
  let tied = rem.filter(x => x.total === top);
  if (tied.length > 1) { const mm = Math.max(...tied.map(x => x.mythos)); const d1 = tied.filter(x => x.dagon); if (d1.length && d1.length < tied.length) tied = d1; else tied = tied.filter(x => x.mythos === mm); }
  if (tied.length > 1) { const rk = Math.max(...tied.map(rank)); tied = tied.filter(x => rank(x) === rk); }
  res.winners = tied.map(x => x.id); s.result = res;
  this.log(`FIN. Ganador(es): ${res.winners.map(i => this.pname(this.P[i])).join(', ')}`);
};

/* ===================== MODO SOLITARIO ===================== */
Game.prototype.setupSolo = function () {
  const s = this.s, rng = this.rng;
  const names = Object.keys(D.elder);
  const elder = names[Math.floor(rng() * names.length)];
  const beh = shuffle(Object.keys(D.behavior), rng);
  s.sol = { elder, elderVP: 6, ins: 0, deck: beh, disc: [], effSeen: 0, cult: [{ city: -1, sup: 7, revealed: false, bag: [] }, { city: -1, sup: 7, revealed: false, bag: [] }], claimed: [], agentsClaimed: 0, mythos: [], sanityCards: 0, endAfter: false, cur: null };
  s.limbo.c0 = 0; s.limbo.c1 = 0;
  this.log(`Elder One: ${elder}.`);
};
Game.prototype.sol_retrieve = function (loc, k) {
  const h = this.holder(loc); const n = h.cubes[k] || 0; if (!n) return 0;
  delete h.cubes[k]; this.s.sol.cult[+k[1]].sup += n; return n;
};
Game.prototype.cultKey = i => 'c' + i;
Game.prototype.pathFrom = function (ci) { // ciudades en orden de camino empezando por ci (inclusive), con ciclo y portal Nueva Orleans->Arkham
  const i = CULT_PATH.indexOf(ci); const out = [];
  for (let k = 0; k < NC; k++) out.push(CULT_PATH[(i + k) % NC]);
  return out;
};
Game.prototype.cultPower = function (i, beh) {
  const s = this.s.sol; const cu = s.cult[i]; const cd = D.solo_cultists['cultist' + (i + 1)][cu.revealed ? 'revealed' : 'unrevealed'];
  return { power: cd.power, gold: cd.gold, inf: cd.inf };
};
Game.prototype.tokenPowerAt = function (ci) { return this.s.sol.cult.filter(c => c.city === ci).length * 1; };
Game.prototype.elderTurn = function* () {
  const s = this.s, sol = s.sol;
  if (!sol.deck.length) { sol.deck = shuffle(sol.disc.splice(0), this.rng); }
  const g = sol.deck.pop(); const beh = D.behavior[g]; sol.cur = g;
  this.log(`— Turno del Elder One (${sol.elder}) —`);
  const ops = BEH[g];
  yield* this.info(this.P[0], `Elder One: carta de comportamiento revelada.\nCultista 1: ${beh.c1}\nCultista 2: ${beh.c2}`);
  for (let i = 0; i < 2; i++) {
    const ok = yield* this.cultistRun(i, ops[i], beh);
    if (s.over) break;
  }
  sol.disc.push(g);
  if (ops[0][0] === 'effect' || ops[1][0] === 'effect') { sol.effSeen++; if (sol.effSeen >= 2) { sol.effSeen = 0; sol.deck = shuffle(sol.deck.concat(sol.disc.splice(0)), this.rng); } }
  // condiciones de fin
  if (sol.ins >= 5) { this.revealSolo(); this.trigger('El Elder One acumula 5 fichas de locura'); }
  if (this.elderGoal()) this.trigger(`Meta del Elder One (${sol.elder}) cumplida`);
  if (sol.elderVP >= 35) this.trigger('El Elder One alcanza 35 PV');
  if (this.P[0].vp >= 35) this.trigger('El jugador alcanza 35 PV');
  if (s.endTrig) s.over = true;
};
Game.prototype.revealSolo = function () { this.P[0].revealed = true; };
const BEH = {
  75: [['effect'], ['claimMythos', 'addPrim']],
  35: [['claimCity', 'skull'], ['claimPrim', 'addCity']],
  68: [['claimMythos', 'addPrim'], ['effect']],
  116: [['claimCity', 'addMythos'], ['protect', 'addPrim']],
  137: [['claimPrim', 'addMythos'], ['skull', 'addCity']],
  118: [['skull', 'addCity'], ['claimPrim', 'addMythos']],
  148: [['claimPrim', 'addCity'], ['claimCity', 'skull']],
  132: [['protect', 'addPrim'], ['claimCity', 'addMythos']],
};
Game.prototype.cultistRun = function* (i, ops, beh) {
  const s = this.s, sol = s.sol, cu = sol.cult[i];
  let failed = false, travelled = false;
  if (ops[0] === 'effect') {
    const ok = yield* this.elderEffect(i, beh);
    if (!ok) failed = true;
    yield* this.cultTravel(i); return;
  }
  for (const op of ops) {
    const ok = yield* this.cultOp(i, op, beh);
    if (!ok) { failed = true; break; }
  }
  if (failed) yield* this.cultTravel(i);
};
Game.prototype.cultTravel = function* (i, steps) {
  const cu = this.s.sol.cult[i]; steps = steps || 1;
  for (let k = 0; k < steps; k++) {
    const path = this.pathFrom(cu.city).slice(1);
    const nxt = path.find(c => c !== this.s.cthulhu && c !== this.s.martial);
    if (nxt !== undefined) cu.city = nxt;
  }
  this.log(`Cultista ${i + 1} viaja a ${CITIES[cu.city].name}.`);
};
Game.prototype.cultInfTotals = function (loc, i) {
  // Influencia del Cultista i vs. el jugador (con sus Agentes)
  const h = this.holder(loc); const mine = h.cubes['c' + i] || 0; const p = this.P[0];
  let pl = h.cubes[p.id] || 0; if (loc.t !== 'myth') pl += this.agentInfluence(p, loc.c);
  return { mine, pl };
};
Game.prototype.cultAdd = function (i, loc, n) {
  const cu = this.s.sol.cult[i]; const k = Math.min(n, cu.sup);
  if (k <= 0) { // sin cubos: recuperar todo el Limbo y falla
    cu.sup += this.s.limbo['c' + i]; this.s.limbo['c' + i] = 0; return false;
  }
  cu.sup -= k; const h = this.holder(loc); h.cubes['c' + i] = (h.cubes['c' + i] || 0) + k; return true;
};
Game.prototype.cultOp = function* (i, op, beh, extra) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], cp = this.cultPower(i, beh); extra = extra || {};
  const infTotal = extra.inf !== undefined ? extra.inf : beh.inf + cp.inf;
  const ci = cu.city;
  switch (op) {
    case 'addCity': {
      const c = this.city(ci); if (c.ctl === 'c0' || c.ctl === 'c1') return false;
      const ok = this.cultAdd(i, { t: 'city', c: ci }, infTotal); this.log(`Cultista ${i + 1} añade Influencia a ${CITIES[ci].name}.`); return ok;
    }
    case 'addPrim': {
      if (!this.primaryAt(ci)) return false;
      const ok = this.cultAdd(i, { t: 'prim', c: ci }, infTotal); this.log(`Cultista ${i + 1} añade Influencia a la carta de ${CITIES[ci].name}.`); return ok;
    }
    case 'addMythos': {
      const row = s.row; if (!row.length) return false;
      let idx = row.findIndex(r => !r.cubes.c0 && !r.cubes.c1);
      if (idx < 0) idx = row.findIndex(r => !r.cubes['c' + i]);
      if (idx < 0) idx = 0;
      return this.cultAdd(i, { t: 'myth', i: idx }, infTotal);
    }
    case 'claimCity': {
      const order = this.pathFrom(ci);
      let target = null;
      for (const c of order) { const st = this.city(c); if (st.lock) continue; const t = this.cultInfTotals({ t: 'city', c }, i); if (t.mine > 0 && t.mine > t.pl && st.ctl !== 'c' + i) { target = c; break; } }
      if (target === null) {
        for (const c of order) { const st = this.city(c); const t = this.cultInfTotals({ t: 'city', c }, i); if (st.lock && t.mine > t.pl) { this.setLock({ t: 'city', c }, false); this.log(`Cultista ${i + 1} retira un Lock de ${CITIES[c].name}.`); return true; } }
        return false;
      }
      yield* this.cultClaimCity(i, target, beh); return true;
    }
    case 'claimPrim': {
      const order = this.pathFrom(ci);
      for (const c of order) { const st = this.city(c); if (!this.primaryAt(c) || st.plock) continue; const t = this.cultInfTotals({ t: 'prim', c }, i); if (t.mine > 0 && t.mine > t.pl) { yield* this.cultClaimPrim(i, c, beh); return true; } }
      for (const c of order) { const st = this.city(c); if (!this.primaryAt(c)) continue; const t = this.cultInfTotals({ t: 'prim', c }, i); if (st.plock && t.mine > t.pl) { this.setLock({ t: 'prim', c }, false); return true; } }
      return false;
    }
    case 'claimMythos': {
      const row = s.row;
      for (let k = 0; k < row.length; k++) { const r = row[k]; if (r.lock) continue; const t = this.cultInfTotals({ t: 'myth', i: k }, i); if (t.mine > 0 && t.mine > t.pl) { yield* this.cultClaimMythos(i, k, beh); return true; } }
      for (let k = 0; k < row.length; k++) { const r = row[k]; const t = this.cultInfTotals({ t: 'myth', i: k }, i); if (r.lock && t.mine > t.pl) { this.setLock({ t: 'myth', i: k }, false); return true; } }
      return false;
    }
    case 'skull': return yield* this.cultKill(i, beh, extra);
    case 'protect': return yield* this.cultProtect(i, beh, extra);
  }
  return false;
};
Game.prototype.cultKill = function* (i, beh, extra) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], p = this.P[0], ci = cu.city;
  if (p.vp < 5) return false;
  const here = p.agents.filter(a => a.city === ci);
  const rec = here.filter(a => a.t === 'rec' && !(D.primary[a.g].name === 'Agent Harry Houdini') && (!a.rev || false));
  const mains = here.filter(a => a.t === 'main' && p.agents.length === 1);
  const cand = rec.concat(mains);
  if (!cand.length) return false;
  const cp = this.cultPower(i, beh);
  const pw = beh.power + cp.power + this.tokenPowerAt(ci) + (extra && extra.power || 0);
  if (pw < CITIES[ci].control) return false;
  let t = cand[0];
  if (rec.length > 1) t = yield* this.ask(p, 'target', 'El Cultista asesina: elige qué Agente reclutado cae.', rec.map(a => ({ v: a, label: this.agentName(a) })), { show: true });
  else if (rec.length === 1) t = rec[0];
  sol.elderVP += 1;
  if (t.t === 'main') { p.revealed = true; this.log('El Agente principal es asesinado.'); sol.endAfter = true; this.trigger('Agente principal asesinado'); return true; }
  p.agents.splice(p.agents.indexOf(t), 1); p.frames++; this.obliterate(p, t.card, { replace: true, reshuffle: true });
  this.log(`El Cultista ${i + 1} asesina a ${this.agentName(t)}. Elder One +1 PV.`); return true;
};
Game.prototype.cultProtect = function* (i, beh, extra) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], ci = cu.city, c = this.city(ci);
  if (c.gate.st !== null) return false;
  const cp = this.cultPower(i, beh);
  const pw = beh.power + cp.power + this.tokenPowerAt(ci) + (extra && extra.power || 0);
  if (pw < CITIES[ci].gate) return false;
  c.gate = { st: 'protected', by: 'c' + i }; sol.elderVP += CITIES[ci].gate;
  this.log(`Cultista ${i + 1} protege el Gate de ${CITIES[ci].name}. Elder One +${CITIES[ci].gate} PV.`);
  yield* this.cultSanity(i); return true;
};
Game.prototype.cultSanity = function* (i) {
  const s = this.s, sol = s.sol; if (!s.bag.length) return;
  const t = s.bag.pop();
  if (t === 'I') { sol.ins++; this.log(`Prueba de cordura del Cultista ${i + 1}: locura (${sol.ins}).`); } else { s.removed.push('S'); this.log(`Prueba de cordura del Cultista ${i + 1}: cordura (la ficha se retira).`); }
};
Game.prototype.cultClaimCity = function* (i, ci, beh) {
  const s = this.s, sol = s.sol, st = this.city(ci), p = this.P[0];
  const loc = { t: 'city', c: ci };
  this.toLimbo(loc, 'c' + i); this.retrieveAllOthers(loc, 'c' + i);
  const cv = CITIES[ci].control;
  if (st.ctl === p.id) { delete p.control[ci]; this.addVP(p, -cv); }
  st.ctl = 'c' + i;
  if (s.locksLeft > 0 && !st.lock) { st.lock = true; s.locksLeft--; }
  sol.elderVP += cv; this.log(`Cultista ${i + 1} reclama ${CITIES[ci].name}. Elder One +${cv} PV.`);
  const res = this.cityCardFor(ci, p);
  let card = null;
  if (res) { card = res.card; if (res.from) this.takeCard(res.from, card); else s.cityCards.splice(s.cityCards.indexOf(card), 1); }
  if (card) { yield* this.cultIcons(i, defOf(card), beh); s.cityCards.push(card); }
};
Game.prototype.cultClaimPrim = function* (i, ci, beh, noReveal) {
  const s = this.s, sol = s.sol;
  const loc = { t: 'prim', c: ci };
  this.toLimbo(loc, 'c' + i); this.retrieveAllOthers(loc, 'c' + i);
  const card = this.city(ci).deck.shift();
  const d = D.primary[card.g];
  this.revealNext(ci, null);
  sol.claimed.push(card);
  this.log(`Cultista ${i + 1} reclama ${d.name} en ${CITIES[ci].name}.`);
  if (d.agent) sol.agentsClaimed++;
  if (d.sanity) sol.sanityCards++;
  yield* this.cultIcons(i, d, beh);
  s.removed.push(card);
  if (d.sanity) yield* this.cultSanity(i);
  return card;
};
Game.prototype.cultClaimMythos = function* (i, k, beh) {
  const s = this.s, sol = s.sol;
  const loc = { t: 'myth', i: k }; const r = s.row[k]; const d = D.mythos[r.card.g];
  this.toLimbo(loc, 'c' + i); this.retrieveAllOthers(loc, 'c' + i);
  s.row.splice(k, 1); sol.mythos.push(r.card);
  this.log(`Cultista ${i + 1} reclama el Mythos ${d.name}.`);
  yield* this.cultIcons(i, d, beh);
  sol.elderVP += 1; if (d.name === sol.elder) sol.elderVP += 3;
  if (d.sanity) sol.sanityCards++;
  if (!s.row.length) this.addMythosToRow(1);
  if (d.sanity) yield* this.cultSanity(i);
};
// iconos de una carta reclamada por un Cultista
Game.prototype.cultIcons = function* (i, def, beh) {
  const s = this.s, cu = s.sol.cult[i]; const cp = this.cultPower(i, beh);
  const cnt = t => (def.res || []).filter(r => r === t).length;
  // 1. influencia
  if (cnt('inf') > 0 && this.primaryAt(cu.city)) { this.cultAdd(i, { t: 'prim', c: cu.city }, cp.inf + cnt('inf')); }
  // 2. oro: viaje
  if (cnt('gold') > 0) yield* this.cultTravel(i, cp.gold + cnt('gold'));
  // 3. poder: proteger Gate
  if (cnt('power') > 0) yield* this.cultProtect(i, beh, { power: cnt('power') });
  // 4. Ritual (ambos sentidos) / 5. Investigación (reduce)
  const r = cnt('ritual+') + cnt('ritual-'); if (r) { s.ritual = Math.min(TRACK_END, s.ritual + r); this.checkTrackEnd(); }
  const v = cnt('invest+') + cnt('invest-'); if (v) s.invest = Math.max(0, s.invest - v);
};
Game.prototype.elderGoal = function () {
  const s = this.s, sol = s.sol;
  switch (sol.elder) {
    case 'Dagon': return s.ritual - s.invest >= 8;
    case 'Hastur': return sol.agentsClaimed >= 4;
    case 'Cthulhu': return s.cities.filter(c => !c.deck.length).length >= 5;
    case 'Nyarlathotep': return this.gateCount('protected') >= 5; // abiertos = protegidos
    case 'Yog-Sothoth': return sol.mythos.length >= 5;
    case 'The Black Goat': return sol.sanityCards >= 4;
  }
  return false;
};
// efectos de cultista propios de cada Elder One
Game.prototype.elderEffect = function* (i, beh) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], cp = this.cultPower(i, beh), n = i; // n: 0 = Cultista 1
  const E = sol.elder;
  const primsFrom = () => this.pathFrom(cu.city).filter(c => this.primaryAt(c));
  switch (E) {
    case 'Dagon':
      if (i === 0) {
        for (let c = 0; c < NC; c++) { const st = this.city(c); if (st.lock && st.ctl !== 'c0' && st.ctl !== 'c1') { st.lock = false; s.locksLeft++; } }
        return yield* this.cultOp(i, 'claimCity', beh);
      }
      if (s.invest > 0) { s.invest--; return true; }
      s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
    case 'Hastur':
      if (i === 0) { let ok = false; for (const c of primsFrom().slice(0, 3)) { if (this.cultAdd(i, { t: 'prim', c }, 1)) ok = true; } return ok; }
      {
        for (const c of this.pathFrom(cu.city)) { if (this.primaryAt(c) && (this.city(c).pcubes['c' + i] || 0) >= 4) { yield* this.cultClaimPrim(i, c, beh); const top = s.cache.pop(); if (top) { const d = D.primary[top.g]; if (d.agent) sol.agentsClaimed++; if (d.sanity) sol.sanityCards++; yield* this.cultIcons(i, d, beh); s.removed.push(top); } return true; } }
        s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
    case 'Cthulhu':
      if (i === 0) { let ok = false; for (const [a] of ADJ[cu.city]) if (this.primaryAt(a)) { if (this.cultAdd(i, { t: 'prim', c: a }, 1)) ok = true; } return ok; }
      {
        const c = this.pathFrom(cu.city).find(x => this.city(x).deck.length); if (c === undefined) return false;
        const card = this.city(c).deck.shift(); s.removed.push(card);
        const h = this.holder({ t: 'prim', c }); for (const k of Object.keys(h.cubes)) { this.s.limbo[k] = (this.s.limbo[k] || 0) + h.cubes[k]; delete h.cubes[k]; }
        this.revealNext(c, null); return true;
      }
    case 'Nyarlathotep':
      if (i === 0) {
        const c = this.pathFrom(cu.city).find(x => this.city(x).gate.st === null); if (c === undefined) return false;
        cu.city = c; s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
      { const ok = yield* this.cultProtect(i, beh, { power: 2 }); if (!ok) { s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); } return true; }
    case 'Yog-Sothoth':
      if (i === 0) { cu.sup += s.limbo['c0']; s.limbo['c0'] = 0; let ok = false; s.row.forEach((r, k) => { if (this.cultAdd(i, { t: 'myth', i: k }, 1)) ok = true; }); return ok; }
      {
        const before = cu.sup; let moved = 0;
        const target = this.pathFrom(cu.city).find(c => this.primaryAt(c) && !this.city(c).plock && (this.cultInfTotals({ t: 'prim', c }, i).mine > this.cultInfTotals({ t: 'prim', c }, i).pl));
        if (target !== undefined) {
          const n = this.city(target).pcubes['c' + i] || 0; yield* this.cultClaimPrim(i, target, beh);
          // el cubo del Cultista que estaba en esa carta pasa a una carta Mythos disponible
          if (s.row.length) { const idx = s.row.findIndex(r => !r.cubes['c0'] && !r.cubes['c1']); this.cultAdd(i, { t: 'myth', i: idx < 0 ? 0 : idx }, n); }
          return true;
        }
        return this.cultAdd(i, { t: 'myth', i: Math.max(0, s.row.findIndex(r => !r.cubes['c0'] && !r.cubes['c1'])) }, 1);
      }
    case 'The Black Goat':
      if (i === 0) {
        const c = this.pathFrom(cu.city).find(x => this.primaryAt(x) && D.primary[this.primaryAt(x).g].sanity);
        if (c !== undefined) return this.cultAdd(i, { t: 'prim', c }, 1);
        s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
      {
        this.addMythosToRow(1);
        const k = s.row.findIndex(r => D.mythos[r.card.g].sanity);
        if (k >= 0) return this.cultAdd(i, { t: 'myth', i: k }, 2);
        s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
  }
  return false;
};
