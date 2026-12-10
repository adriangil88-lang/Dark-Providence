/* ===================== ACCIONES DE CARTA ===================== */
Game.prototype.effAlleg = function (p) {
  const a = p.alleg;
  if (!p.imposter) return a;
  return { 'Cultist': 'Investigator', 'Investigator': 'Cultist', 'Dissident Investigator': 'Dissident Cultist', 'Dissident Cultist': 'Dissident Investigator' }[a];
};
Game.prototype.isCultistSide = function (p) { return this.effAlleg(p) === 'Cultist'; };
Game.prototype.performers = function (p, card, act) {
  const ag = p.agents.filter(a => a.city >= 0 && !this.blank(a, a.city));
  if (act.who === 'self') return ag.filter(a => a.card && a.card.u === card.u);
  if (act.who === 'main') return ag.filter(a => a.t === 'main');
  return ag;
};
// ---- comprobaciones de viabilidad ----
Game.prototype.canPayPower = function (p, ci, need, ex) { return this.agentPowerHere(p, ci) + this.totalAvail(p, 'power', ex) >= need; };
Game.prototype.canSealHere = function (p, a, ex) { const c = this.city(a.city); return c.gate.st === null && this.canPayPower(p, a.city, CITIES[a.city].gate, ex); };
Game.prototype.killTargets = function (p, a, o) {
  o = o || {}; const out = [];
  for (const q of this.P) {
    if (q.id === p.id) continue;
    q.agents.forEach((t, ti) => {
      if (t.city < 0) return;
      if (!o.any && t.city !== a.city) return;
      if (t.t === 'migo') return;
      if (t.t === 'rec' && D.primary[t.g].name === 'Agent Harry Houdini') return;
      if (t.rev && !hasMythos(p, 'Hastur')) return;
      if (t.t === 'main') { if (q.agents.length > 1 || q.vp < 5 || (q.revealed && this.isCultistSide(q))) return; }
      out.push({ q, t, ti });
    });
  }
  if (this.s.sol) for (const cu of this.s.sol.cult) if (!cu.revealed && (o.any || cu.city === a.city)) out.push({ q: null, cu });
  return out;
};
Game.prototype.canKill = function (p, a, ex, o) {
  const tg = this.killTargets(p, a, o); if (!tg.length) return false;
  if (o && o.free0) return true;
  return tg.some(t => this.canPayPower(p, o && o.any ? (t.t ? t.t.city : t.cu.city) : a.city, CITIES[o && o.any ? (t.t ? t.t.city : t.cu.city) : a.city].control, ex));
};
Game.prototype.canAct = function (p, card, act) {
  const ex = [card.u];
  const fn = act.fn;
  const per = fn === 'shoggoth' ? [] : (['sk_se', 'sk_pr', 'se_pr', 'sk', 'se', 'seNoSanity', 'otherGate', 'isabella', 'nelson', 'adsila', 'lachlan', 'moses', 'widow'].indexOf(fn) >= 0 ? this.performers(p, card, act) : null);
  switch (fn) {
    case 'sk_se': case 'sk_pr': case 'se_pr': case 'sk': case 'se': case 'seNoSanity': case 'otherGate': case 'isabella': case 'nelson': case 'adsila': case 'lachlan': case 'moses': case 'widow': {
      const wantSk = /sk|isabella|adsila|widow/.test(fn), wantSe = /se|pr|isabella|nelson|lachlan|moses|otherGate/.test(fn);
      return per.some(a => (wantSk && this.canKill(p, a, ex)) || (wantSe && this.canSealHere(p, a, ex)) ||
        (fn === 'nelson' && this.lockTargets(true).length) || (fn === 'adsila' && this.lockTargets(true).length && this.s.locksLeft >= 0) || (fn === 'lachlan' && this.limboOf(p.id) > 0) || (fn === 'moses' && p.sanity.indexOf('I') >= 0));
    }
    case 'shoggoth': return this.P.some(q => q.id !== p.id && q.agents.some(t => t.city >= 0 && t.t !== 'migo' && !(t.t === 'rec' && D.primary[t.g].name === 'Agent Harry Houdini') && (!t.rev || hasMythos(p, 'Hastur')) && !(t.t === 'main' && (q.agents.length > 1 || q.vp < 5 || (q.revealed && this.isCultistSide(q)))))) || (this.s.sol && this.s.sol.cult.some(c => !c.revealed));
    case 'lock': return this.s.locksLeft > 0 || this.lockTargets(true).length > 0;
    case 'eldersign': return this.s.locksLeft > 0 || this.lockTargets(true).length > 0;
    case 'draw2': case 'wallstreet': return p.deck.length + p.discard.length > 0;
    case 'freemasons': return p.hand.length > 1;
    case 'propaganda': return p.gen > 0 || p.sup > 0;
    case 'roadster': return p.agents.some(a => this.canMoveAgent(a));
    case 'martial': return Object.keys(p.control).length > 0;
    case 'secretOrder': return this.limboOf(p.id) > 0 || this.s.ritual < TRACK_END || this.s.invest < TRACK_END;
    case 'daiyu': return this.limboOf(p.id) > 0 && this.s.row.length > 0 && !!this.performers(p, card, act).length;
    case 'corruption': return this.corruptionOpts(p).length > 0;
    case 'nightgaunt': return !this.s.solo;
    case 'deepones': return this.s.deepSupply === 0 || this.s.deepSupply > 0;
    case 'revenants': return p.agents.some(a => a.t === 'rec' && !a.rev) || this.revenantClaims(p).length > 0;
    case 'hart': return p.hand.length > 1 || p.discard.length > 0 || this.hartCities().length > 0;
    case 'explorers': return p.sup > 0 || this.cubesOnBoard(p) > 0;
    case 'fbi': return true;
  }
  return true;
};
Game.prototype.useCardAct = function* (p, card, act, free) {
  const sTM = this.s.tm;
  if (!this.playCard(p, card)) return false;
  if (act.obl) card.obl = 1;
  let ok;
  try { ok = yield* this['act_' + act.fn](p, card, act); } finally { }
  if (!ok) { // cancelado: la carta vuelve a la mano
    const i = p.played.indexOf(card); if (i >= 0) { p.played.splice(i, 1); p.hand.push(card); card.obl = 0; }
    return false;
  }
  this.log(`${this.pname(p)} usa ${defOf(card).name}.`);
  yield* this.afterResources(p);
  return true;
};
Game.prototype.cancelOpt = function (p, opts) { if (this.isHuman(p)) opts.push({ v: null, label: 'Cancelar' }); return opts; };

// ---- sellar / proteger ----
Game.prototype.chooseKind = function* (p, kinds) {
  if (kinds.length === 1) return kinds[0];
  return yield* this.ask(p, 'choice', 'Elige acción.', kinds.map(k => ({ v: k, label: { sk: 'Asesinar', se: 'Sellar', pr: 'Proteger' }[k] })), { show: true });
};
Game.prototype.sealGeneric = function* (p, card, act, kinds, o) {
  o = o || {};
  const ex = [card.u];
  const per = this.performers(p, card, act);
  // opciones (agente, tipo) viables
  const opts = [];
  for (const a of per) for (const k of kinds) {
    if (k === 'sk' ? this.canKill(p, a, ex) : this.canSealHere(p, a, ex)) opts.push({ v: { a, k }, label: `${this.agentName(a)} en ${CITIES[a.city].name}: ${{ sk: 'Asesinar', se: 'Sellar', pr: 'Proteger' }[k]}` });
  }
  if (!opts.length) return false;
  this.cancelOpt(p, opts);
  const ch = yield* this.ask(p, 'sealkill', 'Elige Agente y acción.', opts, { show: true });
  if (!ch) return false;
  if (ch.k === 'sk') return yield* this.doAssassinate(p, ch.a, o);
  return yield* this.doSeal(p, ch.a, ch.k === 'se' ? 'sealed' : 'protected', o);
};
Game.prototype.payPower = function* (p, ci, need, label) {
  const base = this.agentPowerHere(p, ci);
  const extra = need - base;
  let set = [];
  if (extra > 0) { const r = yield* this.pickSources(p, 'power', { need: extra, text: label || `Cartas con Poder para alcanzar ${need} (los Agentes aportan ${base}).` }); if (!r) return null; set = r.set; }
  return set;
};
Game.prototype.doSeal = function* (p, agent, mode, o) {
  const s = this.s, ci = agent.city, c = this.city(ci); const gv = CITIES[ci].gate;
  const tbl = `Valor de Gate: ${gv} | Poder de tus Agentes aquí: ${this.agentPowerHere(p, ci)}`;
  yield* this.info(p, `${mode === 'sealed' ? 'Sellar' : 'Proteger'} el Gate de ${CITIES[ci].name}.`, [['Valor de Gate (Poder necesario)', 'Poder de tus Agentes aquí'], [gv, this.agentPowerHere(p, ci)]]);
  const set = yield* this.payPower(p, ci, gv);
  if (set === null) return false;
  this.spend(p, set);
  c.gate = { st: mode, by: p.id };
  this.log(`${this.pname(p)} ${mode === 'sealed' ? 'sella' : 'protege'} el Gate de ${CITIES[ci].name}.`);
  if (!o.noSanity) yield* this.sanityTest(p, { agent, gate: true, reason: 'Gate' });
  return true;
};
Game.prototype.doAssassinate = function* (p, agent, o) {
  o = o || {}; const s = this.s;
  const tg = this.killTargets(p, agent, o);
  const costOf = t => o.shoggoth ? 0 : CITIES[agent.city].control;
  const opts = tg.filter(t => o.shoggoth || this.canPayPower(p, agent.city, costOf(t), [])).map(t => ({ v: t, label: t.cu ? `Cultista ${s.sol.cult.indexOf(t.cu) + 1} (${CITIES[t.cu.city].name})` : `${this.pname(t.q)}: ${this.agentName(t.t)} (${CITIES[t.t.city].name})` }));
  if (!opts.length) return false;
  const t = yield* this.ask(p, 'target', 'Asesinar: elige el Agente.', opts, { show: true });
  const ci = o.shoggoth ? (t.t ? t.t.city : t.cu.city) : agent.city;
  const need = o.shoggoth ? 0 : CITIES[ci].control;
  if (this.isHuman(p)) yield* this.info(p, `Asesinar en ${CITIES[ci].name}.`, [['Valor de Control (Poder necesario)', 'Poder de tus Agentes aquí'], [need, this.agentPowerHere(p, ci)]]);
  yield* this.info(p, `Asesinar en ${CITIES[ci].name}: valor de control ${need}. Poder de tus Agentes aquí: ${this.agentPowerHere(p, ci)}.`);
  const set = yield* this.payPower(p, ci, need);
  if (set === null) return false;
  this.spend(p, set);
  if (t.cu) { yield* this.assassinateCultist(p, t.cu); return true; }
  const q = t.q, tok = t.t;
  if (tok.t === 'main') {
    // revelar Lealtad
    if (!q.imposter) q.revealed = true;
    this.log(`${this.pname(p)} asesina al Agente principal de ${this.pname(q)}; su Lealtad es ${q.imposter ? '(oculta)' : q.alleg}.`);
    if (this.isCultistSide(q)) { this.log('Es un Cultista: se cancela el asesinato.'); return true; }
    p.crypt.push({ owner: q.id, t: 'main' }); this.trigger('Agente principal asesinado'); return true;
  }
  // Agente reclutado
  const k = q.agents.indexOf(tok); q.agents.splice(k, 1); q.frames++;
  this.log(`${this.pname(p)} asesina a ${this.agentName(tok)} de ${this.pname(q)}.`);
  if (hasMythos(p, 'Herbert West') && this.agentCount(p) < 6) {
    const cl = yield* this.yesno(p, `Herbert West: ¿reclamas a ${this.agentName(tok)} en lugar de dejarlo en tu Cripta?`);
    if (cl) {
      this.takeCard(q, tok.card); p.discard.push(tok.card); p.agents.push(tok); p.frames--;
      this.log(`${this.pname(p)} reclama a ${this.agentName(tok)} (Herbert West).`);
      return true;
    }
  }
  p.crypt.push({ owner: q.id, t: 'rec', g: tok.g });
  this.obliterate(q, tok.card, { replace: true, reshuffle: true });
  return true;
};
Game.prototype.assassinateCultist = function* (p, cu) {
  const s = this.s; cu.revealed = true; s.sol.elderVP -= 3;
  this.log(`${this.pname(p)} asesina a un Cultista: su carta se revela y el Elder One pierde 3 PV.`);
};

/* ---------- Prueba de cordura ---------- */
Game.prototype.insaneLimit = function (p) { return hasMythos(p, 'Carl Jung') ? 5 : 3; };
Game.prototype.sanityTest = function* (p, ctx) {
  const s = this.s; ctx = ctx || {};
  if (!s.bag.length) { this.log('La bolsa de cordura está vacía.'); return; }
  { const nI = s.bag.filter(x => x === 'I').length, nS = s.bag.length - nI;
    yield* this.info(p, `Prueba de cordura de ${this.pname(p)} (${ctx.reason || 'efecto'}): se saca una ficha al azar de la bolsa.`, [['Fichas en la bolsa', 'Locura', 'Cordura'], [s.bag.length, nI, nS], ['Probabilidad de locura', Math.round(100 * nI / s.bag.length) + ' %', '']]); }
  const tok = s.bag.pop();
  p.sanity.push(tok);
  const ins = p.sanity.filter(x => x === 'I').length;
  yield* this.info(p, `Prueba de cordura de ${this.pname(p)}: sale una ficha de ${tok === 'I' ? 'LOCURA' : 'cordura'}. (Fichas de locura: ${ins})`);
  this.log(`Prueba de cordura de ${this.pname(p)}: ${tok === 'I' ? 'locura' : 'cordura'} (${ins}).`);
  if (tok !== 'I') return;
  if (ctx.gate && ctx.agent && ctx.agent.t === 'rec') {
    const i = p.agents.indexOf(ctx.agent);
    if (i >= 0) { p.agents.splice(i, 1); this.obliterate(p, ctx.agent.card, { replace: true, reshuffle: true }); p.frames++; this.log(`${this.agentName(ctx.agent)} es obliterado por la locura.`); }
  }
  if (ins >= this.insaneLimit(p) && !p.insaneDone) {
    p.insaneDone = true;
    this.log(`${this.pname(p)} es llevado a la locura.`);
    if (!p.imposter) p.revealed = true;
    if (this.isCultistSide(p)) { this.log('Su Lealtad (Cultista) queda revelada; la partida continúa.'); }
    else this.trigger('Un jugador es llevado a la locura');
  } else if (hasMythos(p, 'Pandemonium') && !this.s.solo) {
    const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: 'Dar a ' + this.pname(q) }));
    if (opts.length) {
      const q = yield* this.ask(p, 'choice', 'Pandemonium: da esta carta a otro jugador.', opts, { show: true });
      const i = p.mythos.findIndex(m => D.mythos[m.g].name === 'Pandemonium'); const card = p.mythos.splice(i, 1)[0]; q.mythos.push(card);
    }
  }
};

/* ---------- Revelar Lealtad ---------- */
Game.prototype.gateValueOf = function (p, st) { let n = 0; this.s.cities.forEach((c, i) => { if (c.gate.st === st && c.gate.by === p.id) n += CITIES[i].gate; }); return n; };
Game.prototype.alignScore = function (p) {
  // PV por Lealtad (rango de pista + Gates) — se usa al revelar y al final
  const a = this.effAlleg(p); let v = 0;
  const invR = VP_BY_IDX[this.s.invest], ritR = VP_BY_IDX[this.s.ritual];
  if (a === 'Investigator') v = invR + this.gateValueOf(p, 'sealed');
  else if (a === 'Cultist') v = ritR + this.gateValueOf(p, 'protected');
  else if (a === 'Dissident Investigator') v = invR + this.gateValueOf(p, 'sealed') + this.gateValueOf(p, 'protected');
  else v = ritR + this.gateValueOf(p, 'sealed') + this.gateValueOf(p, 'protected');
  return v;
};
Game.prototype.revealPot = function (p) { return this.alignScore(p) - 0; };
Game.prototype.canReveal = function (p) {
  if (p.revealed || p.imposter || this.s.solo) return false;
  const a = this.effAlleg(p);
  if (a === 'Cultist' && !this.opts.rules.cultistVpEnd) return false;
  return p.vp + this.revealPot(p) >= END_VP[this.s.n];
};
Game.prototype.revealAction = function* (p) {
  if (!this.canReveal(p)) return false;
  const pot = this.revealPot(p);
  yield* this.info(p, `${this.pname(p)} revela su Lealtad (${p.alleg}): +${pot} PV por pistas y Gates. Total ${p.vp + pot} (objetivo ${END_VP[this.s.n]}).`);
  p.vp += pot; p.revealed = true; p.scoredReveal = true;
  this.log(`${this.pname(p)} revela su Lealtad: ${p.alleg}. (${p.vp} PV)`);
  this.trigger('Un jugador alcanza los PV y revela su Lealtad');
  return true;
};
