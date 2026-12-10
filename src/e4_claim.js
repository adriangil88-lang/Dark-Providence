/* ===================== RECLAMAR ===================== */
Game.prototype.lockedAt = function (loc) {
  if (loc.t === 'city') return this.city(loc.c).lock;
  if (loc.t === 'prim') return this.city(loc.c).plock;
  return this.s.row[loc.i].lock;
};
Game.prototype.setLock = function (loc, v) {
  if (loc.t === 'city') this.city(loc.c).lock = v; else if (loc.t === 'prim') this.city(loc.c).plock = v; else this.s.row[loc.i].lock = v;
  this.s.locksLeft += v ? -1 : 1;
};
Game.prototype.agentCount = function (p) { return p.agents.length; };
Game.prototype.cultistAt = function (ci) {
  const sol = this.s.sol; if (!sol) return false;
  return sol.cult.some(c => c.city === ci && !c.revealed);
};
// Influencia total de cada jugador (y cultistas) en loc, para reclamar
Game.prototype.influenceTotals = function (loc) {
  const h = this.holder(loc); const tot = {};
  for (const k of Object.keys(h.cubes)) tot[k] = h.cubes[k];
  if (loc.t === 'city' || loc.t === 'prim') for (const p of this.P) { const a = this.agentInfluence(p, loc.c); if (a) tot[p.id] = (tot[p.id] || 0) + a; }
  return tot;
};
Game.prototype.claimOK = function (p, loc, o) {
  o = o || {};
  if (!o.noInfluence) {
    if (this.nCubes(loc, p.id) < 1) return false;
    const tot = this.influenceTotals(loc); const mine = tot[p.id] || 0;
    let best = 0; for (const k of Object.keys(tot)) if (String(k) !== String(p.id)) best = Math.max(best, tot[k]);
    const dagon = hasMythos(p, 'Dagon');
    if (!(mine > best || (dagon && mine === best && mine > 0))) return false;
  }
  if (this.lockedAt(loc) && !hasMythos(p, 'Nyarlathotep') && !o.ignoreLock) return false;
  if (loc.t === 'city') {
    const c = this.city(loc.c); if (c.ctl === p.id) return false;
    if (this.cultistAt(loc.c) && this.s.solo) return false;
    if (!this.cityCardFor(loc.c, p)) return false;
  }
  if (loc.t === 'prim') {
    const card = this.primaryAt(loc.c); if (!card) return false;
    if (this.cultistAt(loc.c)) return false;
    if (D.primary[card.g].agent && this.agentCount(p) >= 6) return false;
  }
  if (loc.t === 'myth') {
    const card = this.s.row[loc.i].card; if (D.mythos[card.g].name === 'Mi-Go' && this.agentCount(p) >= 6) return false;
  }
  return true;
};
Game.prototype.claimables = function (p, o) {
  const out = [];
  for (let i = 0; i < NC; i++) {
    for (const t of ['city', 'prim']) { const loc = { t, c: i }; if (this.claimOK(p, loc, o)) out.push(loc); }
  }
  this.s.row.forEach((r, i) => { const loc = { t: 'myth', i }; if (this.claimOK(p, loc, o)) out.push(loc); });
  return out;
};
Game.prototype.claimLabel = function (loc) {
  if (loc.t === 'city') return `Ciudad ${CITIES[loc.c].name} (valor ${CITIES[loc.c].control})`;
  return this.locName(loc);
};
Game.prototype.claimAction = function* (p) {
  const c = this.claimables(p);
  const opts = c.map(l => ({ v: l, label: this.claimLabel(l) }));
  if (this.isHuman(p)) opts.push({ v: null, label: 'Cancelar' });
  const loc = yield* this.ask(p, 'claim', 'Reclamar: elige qué reclamar.', opts, { show: true });
  if (!loc) return false;
  const tot = this.influenceTotals(loc);
  const tbl = Object.keys(tot).map(k => `${isNaN(+k) ? 'Cultista ' + k.slice(1) : this.pname(this.P[+k])}: ${tot[k]}`).join('  |  ');
  yield* this.info(p, `Reclamas ${this.claimLabel(loc)}. Influencia (con Agentes): ${tbl}.`);
  yield* this.doClaim(p, loc, {});
  return true;
};
Game.prototype.cityCardFor = function (ci, p) {
  const nm = CITIES[ci].name;
  let c = this.s.cityCards.find(x => D.cityCardGroups[x.g] === nm);
  if (c) return { card: c, from: null };
  for (const q of this.P) { const f = this.findCard(q, x => x.k === 'city' && D.cityCardGroups[x.g] === nm); if (f) return { card: f, from: q }; }
  return null;
};
Game.prototype.gainTesla = function (p) {
  const s = this.s;
  if (hasMythos(p, 'Nikola Tesla') && !s.tm.tesla) { s.tm.tesla = true; s.tm.actions++; this.log(`${this.pname(p)} gana 1 acción (Nikola Tesla).`); }
};
Game.prototype.revealNext = function (ci, p) {
  // la carta superior salió: se revela la siguiente. Si era la última: Ritual +2 y 1 Mythos a la fila
  const c = this.city(ci);
  this.dropPlock(ci);
  if (!c.deck.length) {
    this.s.ritual = Math.min(TRACK_END, this.s.ritual + 2);
    this.log(`Mazo de ${CITIES[ci].name} agotado: Ritual +2 y se añade una carta Mythos.`);
    this.addMythosToRow(1);
    this.checkTrackEnd();
  }
};
Game.prototype.dropPlock = function (ci) { const c = this.city(ci); if (c.plock) { c.plock = false; this.s.locksLeft++; } };
Game.prototype.addMythosToRow = function (n) {
  for (let i = 0; i < n; i++) { if (!this.s.mdeck.length) break; this.s.row.push({ card: this.s.mdeck.pop(), cubes: {}, lock: false }); }
};
Game.prototype.doClaim = function* (p, loc, o) {
  const s = this.s; o = o || {};
  const who = o.who || p;
  if (this.isHuman(p) && !o.noInfluence) {
    const rows = [['Jugador', 'Cubos de Influencia'].concat(loc.t === 'prim' || loc.t === 'city' ? ['Influencia de Agentes', 'Total'] : [])];
    for (const q of this.P) { const cu = this.nCubes(loc, q.id); const ai = (loc.t === 'prim' || loc.t === 'city') ? this.agentInfluence(q, loc.c) : 0; rows.push([this.pname(q), cu].concat(loc.t === 'prim' || loc.t === 'city' ? [ai, cu + ai] : [])); }
    yield* this.info(p, `Reclamación: ${this.locName(loc)}. Los cubos propios van al Limbo y los demás se recuperan.`, rows);
  }
  // paso 1: cubos
  let dagonTo = null;
  if (loc.t === 'myth' && D.mythos[s.row[loc.i].card.g].name === 'Dagon' && !o.noInfluence) {
    const n = this.nCubes(loc, p.id);
    if (n > 0) {
      const opts = this.targetOpts(p, { noMythos: true }); // carta Primaria o Espacio de Ciudad
      dagonTo = yield* this.ask(p, 'target', 'Dagon: en lugar de enviarlos al Limbo, añade los cubos a una carta Primaria o Espacio de Ciudad.', opts, { show: true });
    }
  }
  if (!o.noInfluence) {
    if (dagonTo) { const n = this.nCubes(loc, p.id); const h = this.holder(loc); delete h.cubes[p.id]; const h2 = this.holder(dagonTo); h2.cubes[p.id] = (h2.cubes[p.id] || 0) + n; this.log(`Dagon: ${n} cubo(s) a ${this.locName(dagonTo)}.`); }
    else this.toLimbo(loc, p.id);
    this.retrieveAllOthers(loc, p.id);
  } else if (!o.keepCubes) {
    // reclamaciones por efecto: los cubos de los demás siguen? (no se mueven)
  }
  if (this.lockedAt(loc)) { this.setLock(loc, false); this.log('Se retira el Lock al reclamar (Nyarlathotep).'); }
  s.tm.claimed = true;
  let sanity = false;
  if (loc.t === 'prim') sanity = yield* this.claimPrimary(p, loc.c, o);
  else if (loc.t === 'city') yield* this.claimCity(p, loc.c, o);
  else sanity = yield* this.claimMythos(p, loc.i, o);
  // Nikola Tesla: 1ª reclamación de cada turno
  if (!s.sol || true) this.gainTesla(p);
  yield* this.silverKey(p, o);
  if (sanity && !o.noSanity) yield* this.sanityTest(p, { reason: 'reclamar' });
  return true;
};
Game.prototype.claimPrimary = function* (p, ci, o) {
  const s = this.s, c = this.city(ci);
  const card = c.deck.shift(); const d = D.primary[card.g];
  this.log(`${this.pname(p)} reclama ${d.name} en ${CITIES[ci].name}.`);
  if (o.toHand) p.hand.push(card); else if (o.toDiscardOf) o.toDiscardOf.discard.push(card); else p.discard.push(card);
  if (d.agent) {
    p.agents.push({ t: 'rec', g: card.g, city: o.placeAt !== undefined ? o.placeAt : ci, rev: false, card }); p.frames--;
    if (o.placeAny) { /* Silver Key / Hastur: se coloca después */ }
  }
  this.revealNext(ci, p);
  if (d.name === 'Necronomicon') { this.addVP(p, 3); this.log(`${this.pname(p)} gana 3 PV (Necronomicon).`); }
  yield* this.claimEffectPrimary(p, card, d, ci);
  return !!d.sanity;
};
Game.prototype.claimCity = function* (p, ci, o) {
  const s = this.s, c = this.city(ci);
  const prevCtl = c.ctl; const cv = CITIES[ci].control;
  const res = this.cityCardFor(ci, p);
  // el jugador que pierde el control
  if (typeof prevCtl === 'string') { if (s.sol) s.sol.elderVP -= cv; this.log(`El Elder One pierde el control de ${CITIES[ci].name} (-${cv} PV).`); }
  else if (prevCtl !== null && prevCtl !== undefined) { const q = this.P[prevCtl]; delete q.control[ci]; this.addVP(q, -cv); this.log(`${this.pname(q)} pierde el control de ${CITIES[ci].name} (-${cv} PV).`); }
  c.ctl = p.id; p.control[ci] = true; this.addVP(p, cv);
  this.log(`${this.pname(p)} toma el control de ${CITIES[ci].name} (+${cv} PV).`);
  if (res.from) { this.takeCard(res.from, res.card); } else { s.cityCards.splice(s.cityCards.indexOf(res.card), 1); }
  if (o.toHand) p.hand.push(res.card); else p.discard.push(res.card);
};
Game.prototype.claimMythos = function* (p, i, o) {
  const s = this.s; const r = s.row[i]; const card = r.card; const d = D.mythos[card.g];
  s.row.splice(i, 1);
  if (s.solo && !s.row.length) this.addMythosToRow(1);
  p.mythos.push(card);
  this.log(`${this.pname(p)} reclama el Mythos ${d.name}.`);
  yield* this.claimEffectMythos(p, card, d);
  return !!d.sanity;
};

/* ---------- efectos CLAIM ---------- */
Game.prototype.claimEffectPrimary = function* (p, card, d, ci) {
  switch (d.name) {
    case 'Saboteur': {
      // mover hasta 2 cubos de una carta/Espacio al Limbo; colocar esta carta en el descarte de otro jugador
      const locs = []; for (let i = 0; i < NC; i++) { const c = this.city(i); if (Object.keys(c.cubes).length) locs.push({ t: 'city', c: i }); if (Object.keys(c.pcubes).length && this.primaryAt(i)) locs.push({ t: 'prim', c: i }); }
      this.s.row.forEach((r, i) => { if (Object.keys(r.cubes).length) locs.push({ t: 'myth', i }); });
      let moved = 0;
      while (moved < 2 && locs.length) {
        const opts = locs.map(l => ({ v: l, label: this.locName(l) })); opts.push({ v: null, label: 'Terminar' });
        const l = yield* this.ask(p, 'target', `Saboteur: mueve cubos al Limbo (${moved}/2).`, opts, { show: true });
        if (!l) break;
        const h = this.holder(l); const keys = Object.keys(h.cubes);
        const o2 = keys.map(k => ({ v: k, label: `${isNaN(+k) ? 'Cultista' : this.pname(this.P[+k])}: ${h.cubes[k]}` }));
        const k = yield* this.ask(p, 'target', 'Saboteur: ¿de qué jugador?', o2, { show: true });
        h.cubes[k]--; if (!h.cubes[k]) delete h.cubes[k];
        this.s.limbo[k] = (this.s.limbo[k] || 0) + 1; moved++;
        if (!Object.keys(h.cubes).length) locs.splice(locs.findIndex(x => x.t === l.t && x.c === l.c && x.i === l.i), 1);
      }
      if (!this.s.solo) {
        const others = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: this.pname(q) }));
        const q = yield* this.ask(p, 'target', 'Saboteur: coloca esta carta en el descarte de otro jugador.', others, { show: true });
        const l = this.locate(p, card); if (l) p[l.z].splice(l.i, 1); q.discard.push(card);
      }
      break;
    }
    case 'Dimensional Anomaly': {
      // obliterar todas las cartas Primarias bajo esta carta (resto del mazo de la Ciudad)
      const c = this.city(ci);
      const gone = c.deck.splice(0); for (const g of gone) this.s.removed.push(g); this.dropPlock(ci);
      if (gone.length) this.log(`Dimensional Anomaly: se obliteran ${gone.length} carta(s) Primarias de ${CITIES[ci].name}.`);
      this.addMythosToRow(1);
      break;
    }
    case 'Deep Ones': {
      const opts = []; for (let i = 0; i < NC; i++) opts.push({ v: i, label: CITIES[i].name });
      const n = Math.min(4, this.s.deepSupply);
      const city = yield* this.ask(p, 'place', `Deep Ones: coloca ${n} fichas Deep One en un Espacio de Ciudad.`, opts, { show: true });
      this.city(city).deep += n; this.s.deepSupply -= n; this.log(`${n} Deep Ones en ${CITIES[city].name}.`);
      break;
    }
    case 'Revenants': {
      const m = p.agents.find(a => a.t === 'main'); if (m) { m.rev = true; this.log(`${this.pname(p)} convierte a su Agente principal en Revenant.`); }
      break;
    }
    case 'Strange Aeons': {
      if (this.city(CID.arkham).ctl !== p.id && this.cityCardFor(CID.arkham, p)) {
        yield* this.claimCity(p, CID.arkham, { toHand: true });
        this.gainTesla(p);
      }
      break;
    }
  }
};
Game.prototype.claimEffectMythos = function* (p, card, d) {
  const s = this.s;
  switch (d.name) {
    case 'Randolph Carter': this.addMythosToRow(3); this.s.ritual = Math.min(TRACK_END, this.s.ritual + 1); this.checkTrackEnd(); break;
    case 'Henry Armitage': this.s.invest = Math.min(TRACK_END, this.s.invest + 1); this.checkTrackEnd(); break;
    case 'Yog-Sothoth': s.tm.actions++; this.log(`${this.pname(p)} gana 1 acción (Yog-Sothoth).`); break;
    case 'The Black Goat': if (p.gen > 0) { p.gen--; p.sup++; } break;
    case 'Lost City': {
      const r = this.s.cityCards.find(x => D.cityCardGroups[x.g] === "R'lyeh");
      if (r) { this.s.cityCards.splice(this.s.cityCards.indexOf(r), 1); p.discard.push(r); }
      this.addVP(p, 4); this.log(`${this.pname(p)} reclama R'lyeh y gana 4 PV.`);
      break;
    }
    case 'Danvers State Hospital': {
      const mine = p.sanity.indexOf('I');
      const opts = [];
      if (mine >= 0 && this.s.bag !== null) opts.push({ v: 'ret', label: 'Devolver una ficha de locura de tu zona a la bolsa' });
      for (const q of this.P) opts.push({ v: q, label: 'Obligar a ' + this.pname(q) + ' a hacer una prueba de cordura' });
      const ch = yield* this.ask(p, 'choice', 'Danvers State Hospital: elige.', opts, { show: true });
      if (ch === 'ret') { p.sanity.splice(mine, 1); s.bag.push('I'); shuffle(s.bag, this.rng); this.log('Una ficha de locura vuelve a la bolsa.'); }
      else yield* this.sanityTest(ch, { reason: 'Danvers' });
      break;
    }
    case 'Cthulhu': yield* this.claimCthulhu(p); break;
    case 'Mi-Go': {
      const opts = []; for (let i = 0; i < NC; i++) if (i !== this.s.cthulhu) opts.push({ v: i, label: CITIES[i].name });
      const city = yield* this.ask(p, 'place', 'Mi-Go: coloca la ficha en un Espacio de Ciudad.', opts, { show: true });
      p.agents.push({ t: 'migo', city, rev: false }); p.frames--; this.log(`Mi-Go en ${CITIES[city].name}.`);
      break;
    }
    case 'The Whateleys': p.wh = { old: 'up', wilbur: 'up', lavinia: 'up' }; break;
    case 'Nyarlathotep': {
      for (let k = 0; k < 2; k++) {
        if (s.locksLeft <= 0) break;
        const opts = this.lockTargets(false);
        if (!opts.length) break;
        const l = yield* this.ask(p, 'target', `Nyarlathotep: coloca un Lock (${k + 1}/2).`, opts, { show: true });
        this.setLock(l, true); this.log(`Lock en ${this.locName(l)}.`);
      }
      break;
    }
    case 'William Randolph Hearst': {
      const t = yield* this.ask(p, 'choice', 'William Randolph Hearst: elige.', [{ v: 'i', label: 'Investigación +2' }, { v: 'r', label: 'Ritual +2' }], { show: true });
      if (t === 'i') this.s.invest = Math.min(TRACK_END, this.s.invest + 2); else this.s.ritual = Math.min(TRACK_END, this.s.ritual + 2);
      this.checkTrackEnd(); break;
    }
    case 'Ceremony': {
      const top = []; for (let i = 0; i < 3 && s.mdeck.length; i++) top.push(s.mdeck.pop());
      // Ceremony se obliterará
      const idx = p.mythos.indexOf(card); if (idx >= 0) p.mythos.splice(idx, 1); s.removed.push(card);
      if (top.length) {
        const opts = top.map(c => ({ v: c, label: D.mythos[c.g].name }));
        const pick = yield* this.ask(p, 'choice', 'Ceremony: elige 1 de las 3 cartas Mythos para reclamar.', opts, { show: true });
        for (const c of top) if (c !== pick) s.removed.push(c);
        p.mythos.push(pick); this.log(`${this.pname(p)} reclama ${D.mythos[pick.g].name} (Ceremony).`);
        yield* this.claimEffectMythos(p, pick, D.mythos[pick.g]);
        if (D.mythos[pick.g].sanity) yield* this.sanityTest(p, { reason: 'Ceremony' });
      }
      // Ritual+ o Investigación+, la que esté más baja; empate: elige
      let t;
      if (s.ritual < s.invest) t = 'r'; else if (s.invest < s.ritual) t = 'i';
      else t = yield* this.ask(p, 'choice', 'Ceremony: empate, elige pista.', [{ v: 'r', label: 'Ritual +1' }, { v: 'i', label: 'Investigación +1' }], { show: true });
      if (t === 'r') s.ritual = Math.min(TRACK_END, s.ritual + 1); else s.invest = Math.min(TRACK_END, s.invest + 1);
      this.checkTrackEnd(); break;
    }
    case 'Hastur': {
      const rev = []; let found = null;
      while (s.cache.length) { const c = s.cache.pop(); if (D.primary[c.g].agent) { found = c; break; } rev.push(c); }
      for (const c of rev) s.removed.push(c);
      if (rev.length) this.log(`Hastur: se obliteran ${rev.length} carta(s) del Cache.`);
      if (found && this.agentCount(p) < 6) {
        const opts = []; for (let i = 0; i < NC; i++) if (i !== this.s.cthulhu) opts.push({ v: i, label: CITIES[i].name });
        const city = yield* this.ask(p, 'place', `Hastur: reclamas a ${D.primary[found.g].name}. Colócalo en un Espacio de Ciudad.`, opts, { show: true });
        p.discard.push(found); p.agents.push({ t: 'rec', g: found.g, city, rev: false, card: found }); p.frames--;
        this.log(`Hastur: ${D.primary[found.g].name} reclamado y colocado en ${CITIES[city].name}.`);
      } else if (found) s.removed.push(found);
      break;
    }
    case 'Carl Jung': {
      if (!s.solo) {
        const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: 'Dar a ' + this.pname(q) })); opts.push({ v: null, label: 'Quedártela' });
        const q = yield* this.ask(p, 'choice', 'Carl Jung: puedes darle esta carta a otro jugador.', opts, { show: true });
        if (q) { p.mythos.splice(p.mythos.indexOf(card), 1); q.mythos.push(card); }
      }
      break;
    }
    case 'Pandemonium': {
      const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: 'Dar a ' + this.pname(q) }));
      if (opts.length) { const q = yield* this.ask(p, 'choice', 'Pandemonium: da esta carta a otro jugador.', opts, { show: true }); p.mythos.splice(p.mythos.indexOf(card), 1); q.mythos.push(card); }
      break;
    }
    case 'Imposter': p.imposter = true; this.log(`${this.pname(p)} coloca su carta de Lealtad bajo Imposter.`); break;
  }
};
Game.prototype.claimCthulhu = function* (p) {
  const s = this.s;
  const opts = []; for (let i = 0; i < NC; i++) opts.push({ v: i, label: CITIES[i].name });
  const ci = yield* this.ask(p, 'place', 'Cthulhu: coloca la miniatura en un Espacio de Ciudad.', opts, { show: true });
  s.cthulhu = ci; const c = this.city(ci);
  // mover todos los cubos de esa Ciudad y de su carta Primaria al Limbo
  for (const loc of [{ t: 'city', c: ci }, { t: 'prim', c: ci }]) { const h = this.holder(loc); for (const k of Object.keys(h.cubes)) this.toLimbo(loc, isNaN(+k) ? k : +k); }
  // obliterar Agentes reclutados, Deep Ones y cartas Primarias de la Ciudad
  for (const q of this.P) for (let i = q.agents.length - 1; i >= 0; i--) { const a = q.agents[i]; if (a.city === ci && a.t === 'rec') { this.obliterate(q, a.card); } else if (a.city === ci && a.t === 'migo') { /* Mi-Go no se puede obliterar */ } }
  this.s.deepSupply += 0; c.deep = 0;
  const gone = c.deck.splice(0); for (const g of gone) s.removed.push(g); this.dropPlock(ci);
  if (gone.length) { this.log(`Cthulhu: se obliteran las cartas Primarias de ${CITIES[ci].name}.`); }
  // mover todos los Agentes principales a una Ciudad adyacente a elección
  const adj = ADJ[ci].map(x => x[0]);
  for (const q of this.P) for (const a of q.agents) if (a.city === ci && a.t === 'main') {
    const o2 = adj.map(i => ({ v: i, label: CITIES[i].name }));
    a.city = yield* this.ask(p, 'place', `Cthulhu: mueve el Agente principal de ${this.pname(q)} a una Ciudad adyacente.`, o2, { show: true });
  }
  if (c.ctl !== null && c.ctl !== undefined) { const q = this.P[c.ctl]; delete q.control[ci]; this.addVP(q, -CITIES[ci].control); c.ctl = null; this.log(`${this.pname(q)} pierde el control de ${CITIES[ci].name}.`); }
  this.log(`Cthulhu se alza en ${CITIES[ci].name}.`);
};
Game.prototype.lockTargets = function (removing) {
  const out = [];
  for (let i = 0; i < NC; i++) {
    const c = this.city(i);
    if (!!c.lock === removing) out.push({ t: 'city', c: i });
    if (this.primaryAt(i) && !!c.plock === removing) out.push({ t: 'prim', c: i });
  }
  this.s.row.forEach((r, i) => { if (!!r.lock === removing) out.push({ t: 'myth', i }); });
  return out.map(l => ({ v: l, label: this.locName(l) }));
};
// Silver Key: tras realizar una acción de reclamar
Game.prototype.silverKey = function* (p, o) {
  if (!hasMythos(p, 'Silver Key') || o.noSilver) return;
  const s = this.s; if (!s.cache.length) return;
  const card = s.cache.pop(); const d = D.primary[card.g];
  const opts = [{ v: 'obl', label: `Obliterar ${d.name}` }, { v: 'claim', label: `Reclamar ${d.name} sin prueba de cordura` }];
  if (d.agent && this.agentCount(p) >= 6) opts.pop();
  const ch = yield* this.ask(p, 'choice', `Silver Key: carta superior del Cache: ${d.name}.`, opts, { show: true });
  if (ch === 'obl') { s.removed.push(card); return; }
  p.discard.push(card); this.log(`Silver Key: ${this.pname(p)} reclama ${d.name} del Cache.`);
  if (d.agent) {
    const o2 = []; for (let i = 0; i < NC; i++) if (i !== s.cthulhu) o2.push({ v: i, label: CITIES[i].name });
    const city = yield* this.ask(p, 'place', 'Silver Key: coloca al Agente en un Espacio de Ciudad.', o2, { show: true });
    p.agents.push({ t: 'rec', g: card.g, city, rev: false, card }); p.frames--;
  }
  if (d.name === 'Necronomicon') this.addVP(p, 3);
  yield* this.claimEffectPrimary(p, card, d, 0);
};
